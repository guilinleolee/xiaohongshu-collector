import CDP from 'chrome-remote-interface';

/**
 * Chrome DevTools Protocol 控制器
 * 提供浏览器自动化功能
 */
export class BrowserController {
  constructor(config = {}) {
    this.config = {
      viewport: { width: 1920, height: 1080 },
      user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      timeout: {
        page_load: 30000,
        element_wait: 10000,
        search_delay: 2000
      },
      ...config
    };

    this.client = null;
    this.target = null;
    this.page = null;
    this.network = null;
    this.runtime = null;
    this.dom = null;
  }

  /**
   * 启动浏览器并建立连接
   * 优先连接到现有的Chrome浏览器实例
   */
  async launch(preferExistingTab = true) {
    try {
      // 查找现有的Chrome浏览器实例
      const targets = await CDP.List({ host: '127.0.0.1', port: 9222 });

      // 按优先级查找目标标签页
      let target = null;

      if (preferExistingTab) {
        // 1. 优先查找小红书相关的标签页
        target = targets.find(t =>
          t.type === 'page' &&
          (t.url?.includes('xiaohongshu.com') ||
           t.title?.includes('小红书'))
        );

        // 2. 如果没有小红书标签页，查找任何可用的标签页
        if (!target) {
          target = targets.find(t => t.type === 'page');
          console.log('🔗 连接到现有浏览器标签页');
        }
      }

      // 3. 如果没有可用标签页，创建新的
      if (!target) {
        target = await CDP.New({ host: '127.0.0.1', port: 9222 });
        console.log('🚀 创建了新的浏览器标签页');
      } else {
        console.log(`✅ 找到现有标签页: ${target.title || '无标题'} (${target.url})`);
      }

      // 连接到目标页面
      this.client = await CDP({ target: target.id, host: '127.0.0.1', port: 9222 });
      this.target = target;

      // 启用必要的域
      await this.client.Page.enable();
      await this.client.Network.enable();
      await this.client.Runtime.enable();
      await this.client.DOM.enable();

      // Emulation域可能不可用，进行条件启用
      try {
        await this.client.Emulation.enable();
      } catch (error) {
        console.warn('⚠️ Emulation域不可用，将跳过视口设置');
      }

      // 获取API引用
      this.page = this.client.Page;
      this.network = this.client.Network;
      this.runtime = this.client.Runtime;
      this.dom = this.client.DOM;

      // 设置视口大小
      await this.emulateViewport();

      // 设置User-Agent
      await this.setUserAgent();

      console.log('✅ 浏览器控制器初始化完成');
    } catch (error) {
      console.error('❌ 浏览器启动失败:', error.message);
      throw error;
    }
  }

  /**
   * 设置浏览器视口
   */
  async emulateViewport() {
    try {
      const { width, height } = this.config.viewport;

      await this.client.Emulation.setDeviceMetricsOverride({
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
        fitWindow: false
      });

      console.log(`📐 视口设置为: ${width}x${height}`);
    } catch (error) {
      console.warn('⚠️ 无法设置视口，使用默认设置');
    }
  }

  /**
   * 设置User-Agent
   */
  async setUserAgent() {
    await this.network.setUserAgentOverride({
      userAgent: this.config.user_agent
    });

    console.log('🔧 User-Agent已设置');
  }

  /**
   * 导航到指定URL
   */
  async navigate(url) {
    try {
      console.log(`🌐 正在导航到: ${url}`);

      await Promise.all([
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('页面加载超时'));
          }, this.config.timeout.page_load);

          this.page.loadEventFired(() => {
            clearTimeout(timeout);
            resolve();
          });
        }),
        this.page.navigate({ url })
      ]);

      // 等待页面稳定
      await this.waitForTimeout(2000);

      console.log('✅ 页面导航完成');
    } catch (error) {
      console.error('❌ 页面导航失败:', error.message);
      throw error;
    }
  }

  /**
   * 在页面上执行JavaScript代码
   */
  async executeScript(code, returnByValue = true) {
    try {
      const result = await this.runtime.evaluate({
        expression: code,
        returnByValue
      });

      return result.result.value;
    } catch (error) {
      console.error('❌ 脚本执行失败:', error.message);
      throw error;
    }
  }

  /**
   * 等待元素出现
   */
  async waitForElement(selector, timeout = this.config.timeout.element_wait) {
    try {
      const code = `
        return new Promise((resolve, reject) => {
          const element = document.querySelector('${selector}');
          if (element) {
            resolve(element);
          } else {
            const observer = new MutationObserver(() => {
              const element = document.querySelector('${selector}');
              if (element) {
                observer.disconnect();
                resolve(element);
              }
            });

            observer.observe(document.body, {
              childList: true,
              subtree: true
            });

            setTimeout(() => {
              observer.disconnect();
              reject(new Error('等待元素超时'));
            }, ${timeout});
          }
        });
      `;

      await this.executeScript(code);
      console.log(`✅ 找到元素: ${selector}`);
    } catch (error) {
      console.error(`❌ 等待元素失败: ${selector}`, error.message);
      throw error;
    }
  }

  /**
   * 点击元素
   */
  async click(selector) {
    try {
      await this.waitForElement(selector);

      const code = `
        document.querySelector('${selector}').click();
      `;

      await this.executeScript(code);
      console.log(`🖱️ 点击元素: ${selector}`);

      // 点击后等待页面响应
      await this.waitForTimeout(1000);
    } catch (error) {
      console.error(`❌ 点击元素失败: ${selector}`, error.message);
      throw error;
    }
  }

  /**
   * 输入文本
   */
  async type(selector, text) {
    try {
      await this.waitForElement(selector);

      const code = `
        const element = document.querySelector('${selector}');
        element.focus();
        element.value = '';
        element.value = '${text.replace(/'/g, "\\'")}';
        element.dispatchEvent(new Event('input', { bubbles: true }));
      `;

      await this.executeScript(code);
      console.log(`⌨️ 输入文本到 ${selector}: ${text}`);
    } catch (error) {
      console.error(`❌ 输入文本失败: ${selector}`, error.message);
      throw error;
    }
  }

  /**
   * 滚动页面
   */
  async scroll(distance = 500) {
    const code = `
      window.scrollBy({
        top: ${distance},
        behavior: 'smooth'
      });
    `;

    await this.executeScript(code);
    await this.waitForTimeout(1000);
  }

  /**
   * 等待指定时间
   */
  async waitForTimeout(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 获取页面HTML内容
   */
  async getPageContent() {
    const code = `
      return document.documentElement.outerHTML;
    `;

    return await this.executeScript(code);
  }

  /**
   * 获取元素属性
   */
  async getElementAttribute(selector, attribute) {
    const code = `
      const element = document.querySelector('${selector}');
      return element ? element.getAttribute('${attribute}') : null;
    `;

    return await this.executeScript(code);
  }

  /**
   * 截图
   */
  async screenshot() {
    try {
      const screenshot = await this.page.captureScreenshot({
        format: 'png',
        quality: 80
      });

      return screenshot.data;
    } catch (error) {
      console.error('❌ 截图失败:', error.message);
      throw error;
    }
  }

  /**
   * 检测登录状态
   */
  async checkLoginStatus(platform = 'xiaohongshu') {
    try {
      const loginStatus = await this.executeScript(`
        // 检测不同平台的登录状态
        const platformChecks = {
          xiaohongshu: () => {
            // 检查是否有用户头像、登录按钮等
            const hasAvatar = document.querySelector('.user-avatar, .avatar, [data-testid="user-avatar"]') !== null;
            const hasLoginBtn = document.querySelector('.login-btn, .sign-in, [data-testid="login"]') !== null;
            const hasUserMenu = document.querySelector('.user-menu, .profile, [data-testid="profile"]') !== null;

            return {
              isLoggedIn: hasAvatar || hasUserMenu,
              hasLoginButton: hasLoginBtn,
              platform: '小红书'
            };
          }
        };

        const check = platformChecks[platform] || platformChecks.xiaohongshu;
        return check ? check() : { isLoggedIn: false, platform };
      `);

      return loginStatus || { isLoggedIn: false, platform, error: '脚本执行失败' };
    } catch (error) {
      console.warn('⚠️ 无法检测登录状态:', error.message);
      return { isLoggedIn: false, platform, error: error.message };
    }
  }

  /**
   * 列出所有可用的标签页
   */
  async listAvailableTabs() {
    try {
      const targets = await CDP.List({ host: '127.0.0.1', port: 9222 });
      const pages = targets.filter(t => t.type === 'page');

      console.log('📋 可用的浏览器标签页:');
      pages.forEach((page, index) => {
        console.log(`${index + 1}. ${page.title || '无标题'} - ${page.url}`);
      });

      return pages;
    } catch (error) {
      console.error('❌ 获取标签页列表失败:', error.message);
      return [];
    }
  }

  /**
   * 切换到指定的标签页
   */
  async switchToTab(targetId) {
    try {
      // 关闭当前连接
      if (this.client) {
        await this.client.close();
      }

      // 连接到新的标签页
      this.client = await CDP({ target: targetId, host: '127.0.0.1', port: 9222 });

      // 重新启用必要的域
      await this.client.Page.enable();
      await this.client.Network.enable();
      await this.client.Runtime.enable();
      await this.client.DOM.enable();

      // Emulation域可能不可用，进行条件启用
      try {
        await this.client.Emulation.enable();
      } catch (error) {
        console.warn('⚠️ Emulation域不可用，将跳过视口设置');
      }

      // 获取API引用
      this.page = this.client.Page;
      this.network = this.client.Network;
      this.runtime = this.client.Runtime;
      this.dom = this.client.DOM;

      // 设置视口大小
      await this.emulateViewport();

      console.log('✅ 已切换到新标签页');
    } catch (error) {
      console.error('❌ 切换标签页失败:', error.message);
      throw error;
    }
  }

  /**
   * 创建新标签页并导航到指定URL
   */
  async createNewTab(url = 'https://www.xiaohongshu.com') {
    try {
      const target = await CDP.New({ host: '127.0.0.1', port: 9222 });
      await this.switchToTab(target.id);
      await this.navigate(url);
      console.log(`🆕 创建新标签页并导航到: ${url}`);
    } catch (error) {
      console.error('❌ 创建新标签页失败:', error.message);
      throw error;
    }
  }

  /**
   * 关闭浏览器连接（不关闭浏览器本身）
   */
  async close() {
    try {
      if (this.client) {
        await this.client.close();
        console.log('🔌 浏览器连接已关闭（浏览器保持运行）');
      }
    } catch (error) {
      console.error('❌ 关闭浏览器连接失败:', error.message);
    }
  }
}