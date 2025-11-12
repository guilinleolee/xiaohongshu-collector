import { BaseCollector } from './base-collector.js';
import { ContentProcessor } from '../processors/content-processor.js';

/**
 * 快手内容收集器
 * 专门处理快手平台的数据采集
 */
export class KuaishouCollector extends BaseCollector {
  constructor(config, browserController) {
    super(config.kuaishou, browserController);
    this.contentProcessor = new ContentProcessor(config);
  }

  /**
   * 收集指定关键词的内容
   */
  async collect(keyword) {
    try {
      console.log(`🚀 开始收集快手关键词: ${keyword}`);

      // 1. 导航到快手搜索页面
      await this.navigateToSearchPage(keyword);

      // 2. 执行搜索
      await this.performSearch(keyword);

      // 3. 等待搜索结果加载
      await this.waitForSearchResults();

      // 4. 提取内容列表
      const contents = await this.extractContentList(keyword);

      // 5. 筛选出最优质的内容
      const selectedContents = this.selectBestContents(contents);

      console.log(`✅ 快手关键词 ${keyword} 收集完成，共选择 ${selectedContents.length} 条内容`);
      return selectedContents;

    } catch (error) {
      console.error(`❌ 收集快手关键词 ${keyword} 时出错:`, error.message);
      throw error;
    }
  }

  /**
   * 导航到快手搜索页面
   */
  async navigateToSearchPage(keyword) {
    try {
      // 直接导航到快手搜索页面
      const searchUrl = `${this.config.search_url}?searchKey=${encodeURIComponent(keyword)}`;
      await this.browser.navigate(searchUrl);
      await this.browser.waitForTimeout(3000);
      console.log('✅ 已导航到快手搜索页面');
    } catch (error) {
      console.warn('⚠️ 直接导航失败，尝试先访问首页再搜索:', error.message);
      await this.navigateToPlatform();
    }
  }

  /**
   * 执行快手搜索
   */
  async performSearch(keyword) {
    try {
      console.log(`🔍 在快手搜索关键词: ${keyword}`);

      // 检查是否已经显示了搜索结果
      const hasResults = await this.browser.executeScript(`
        return document.querySelector('.video-card, .photo-item, .search-result') !== null;
      `);

      if (hasResults) {
        console.log('✅ 快手搜索结果已显示');
        return;
      }

      // 如果没有搜索结果，尝试执行搜索
      const searchSelectors = [
        'input[placeholder*="搜索"]',
        '.search-input',
        'input[type="search"]',
        'input[name="search"]'
      ];

      let searchInput = null;
      for (const selector of searchSelectors) {
        try {
          await this.browser.waitForElement(selector, 2000);
          searchInput = selector;
          break;
        } catch (e) {
          continue;
        }
      }

      if (searchInput) {
        await this.browser.type(searchInput, keyword);
        await this.browser.waitForTimeout(1000);

        // 尝试点击搜索按钮
        const searchButtons = [
          '.search-button',
          '.search-btn',
          'button[type="submit"]',
          '.search-icon'
        ];

        for (const selector of searchButtons) {
          try {
            await this.browser.click(selector);
            break;
          } catch (e) {
            continue;
          }
        }

        await this.browser.waitForTimeout(3000);
      }

      console.log('✅ 快手搜索完成');
    } catch (error) {
      console.error('❌ 快手搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 提取快手内容列表
   */
  async extractContentList(keyword) {
    const code = `
      // 快手内容提取逻辑
      const contentItems = [];

      // 尝试多种可能的内容容器选择器
      const containerSelectors = [
        '.video-card',
        '.photo-item',
        '.video-item',
        '.search-item'
      ];

      let items = [];
      for (const selector of containerSelectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          items = Array.from(elements).slice(0, 20);
          break;
        }
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        try {
          // 提取视频标题
          const title = item.querySelector('.video-title, .caption')?.textContent?.trim() || '';

          // 提取视频描述
          const content = item.querySelector('.video-desc, .caption')?.textContent?.trim() || '';

          // 提取点赞数（快手主要互动指标）
          const likesText = item.querySelector('.like-count, .comment-count')?.textContent?.trim() || '';

          // 提取其他信息
          const author = item.querySelector('.user-name, .author')?.textContent?.trim() || '';
          const publishTime = item.querySelector('.upload-time, .time')?.textContent?.trim() || '';

          // 提取点赞数作为主要互动指标
          const commentCount = this.extractCommentCount(likesText);

          if (title || content) {
            contentItems.push({
              index: i + 1,
              title: title || content.substring(0, 30),
              content: content || title,
              commentCount,
              author,
              publishTime,
              commentsText: likesText,
              url: item.querySelector('a')?.href || '',
              videoUrl: item.querySelector('video')?.src || '',
              platform: '快手'
            });
          }
        } catch (error) {
          console.warn('提取快手内容项时出错:', error);
        }
      }

      return contentItems;

      // 提取点赞数的辅助函数
      function extractCommentCount(text) {
        if (!text) return 0;
        // 处理快手的数字格式，如"1.2万"
        if (text.includes('万')) {
          const num = parseFloat(text.replace(/[^0-9.]/g, ''));
          return Math.floor(num * 10000);
        }
        const match = text.match(/(\\d+)/);
        return match ? parseInt(match[0]) : 0;
      }
    `;

    try {
      const contents = await this.browser.executeScript(code);
      console.log(`📊 快手提取到 ${contents.length} 条内容`);

      // 过滤不需要的内容
      const filteredContents = this.filterContents(contents, keyword);
      console.log(`🔍 快手过滤后剩余 ${filteredContents.length} 条内容`);

      return filteredContents;
    } catch (error) {
      console.error('❌ 快手提取内容列表失败:', error.message);
      return [];
    }
  }

  /**
   * 选择最优质的内容（快手特定的选择逻辑）
   */
  selectBestContents(contents) {
    const selectCount = this.config.search.select_count;

    if (contents.length <= selectCount) {
      return contents;
    }

    // 快手内容选择策略：按点赞数排序
    return contents
      .sort((a, b) => b.commentCount - a.commentCount)
      .slice(0, selectCount);
  }

  /**
   * 检测快手登录状态
   */
  async checkLoginStatus() {
    try {
      const loginStatus = await this.browser.executeScript(`
        // 快手特定的登录状态检测
        const hasAvatar = document.querySelector('.avatar, .user-avatar') !== null;
        const hasUserMenu = document.querySelector('.user-menu, .profile') !== null;
        const hasLoginBtn = document.querySelector('.login-btn, .sign-in') !== null;

        return {
          isLoggedIn: hasAvatar || hasUserMenu,
          hasLoginButton: hasLoginBtn,
          pageTitle: document.title,
          url: window.location.href
        };
      `);

      return loginStatus;
    } catch (error) {
      console.warn('⚠️ 无法检测快手登录状态:', error.message);
      return { isLoggedIn: false, error: error.message };
    }
  }

  /**
   * 过滤快手内容
   */
  filterContents(contents, keyword) {
    return contents.filter(item => {
      // 使用ContentProcessor的过滤功能
      return this.contentProcessor.shouldIncludeContent(item, keyword);
    });
  }

  /**
   * 获取快手内容详情
   */
  async getContentDetail(url) {
    if (!url) return null;

    try {
      await this.browser.navigate(url);
      await this.browser.waitForTimeout(3000);

      const code = `
        return {
          title: document.querySelector('h1, .video-title, .title')?.textContent?.trim() || '',
          content: document.querySelector('.video-desc, .content, .desc')?.textContent?.trim() || '',
          author: document.querySelector('.user-name, .author, .username')?.textContent?.trim() || '',
          publishTime: document.querySelector('.publish-time, .time, .upload-time')?.textContent?.trim() || '',
          likes: this.extractCount(document.querySelector('.like-count, .like')),
          comments: this.extractCount(document.querySelector('.comment-count, .comment')),
          shares: this.extractCount(document.querySelector('.share-count, .share')),
          views: this.extractCount(document.querySelector('.view-count, .play')),
          tags: Array.from(document.querySelectorAll('.tag, .topic-tag, .hashtag')).map(tag => tag.textContent.trim())
        };

        function extractCount(text) {
          if (!text) return 0;
          if (text.includes('万')) {
            const num = parseFloat(text.replace(/[^0-9.]/g, ''));
            return Math.floor(num * 10000);
          }
          if (text.includes('千')) {
            const num = parseFloat(text.replace(/[^0-9.]/g, ''));
            return Math.floor(num * 1000);
          }
          const match = text.match(/(\\d+)/);
          return match ? parseInt(match[0]) : 0;
        }
      `;

      return await this.browser.executeScript(code);
    } catch (error) {
      console.error('❌ 获取快手内容详情失败:', error.message);
      return null;
    }
  }
}