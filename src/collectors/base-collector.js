/**
 * 平台收集器基类
 * 提供通用的收集功能，各个平台继承并实现特定逻辑
 */
export class BaseCollector {
  constructor(platformConfig, browserController) {
    this.config = platformConfig;
    this.browser = browserController;
    this.selectors = this.config.selectors;
  }

  /**
   * 收集指定关键词的内容
   * 子类需要实现具体的收集逻辑
   */
  async collect(keyword) {
    throw new Error('子类必须实现collect方法');
  }

  /**
   * 导航到平台首页
   */
  async navigateToPlatform() {
    await this.browser.navigate(this.config.base_url);
    await this.browser.waitForTimeout(3000);
  }

  /**
   * 执行搜索
   */
  async performSearch(keyword) {
    try {
      console.log(`🔍 搜索关键词: ${keyword}`);

      // 找到搜索框并输入关键词
      await this.browser.type(this.selectors.search_input, keyword);

      // 点击搜索按钮
      await this.browser.click(this.selectors.search_button);

      // 等待搜索结果加载
      await this.browser.waitForTimeout(this.config.chrome?.timeout?.search_delay || 2000);

      console.log('✅ 搜索完成');
    } catch (error) {
      console.error('❌ 搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 应用筛选条件
   * 子类可以重写此方法实现平台特定的筛选逻辑
   */
  async applyFilters() {
    try {
      console.log('🎯 应用筛选条件');

      // 应用时间筛选
      if (this.selectors.filter_time) {
        await this.applyTimeFilter(this.config.search.filters.time_range);
      }

      // 应用排序筛选
      if (this.selectors.filter_sort) {
        await this.applySortFilter(this.config.search.filters.sort_type);
      }

      console.log('✅ 筛选条件应用完成');
    } catch (error) {
      console.warn('⚠️ 筛选条件应用失败，继续使用默认排序:', error.message);
    }
  }

  /**
   * 应用时间筛选 - 基础实现
   */
  async applyTimeFilter(timeRange) {
    // 子类可以重写此方法
    console.log(`⏰ 应用时间筛选: ${timeRange}`);
  }

  /**
   * 应用排序筛选 - 基础实现
   */
  async applySortFilter(sortType) {
    // 子类可以重写此方法
    console.log(`📊 应用排序筛选: ${sortType}`);
  }

  /**
   * 等待搜索结果加载
   */
  async waitForSearchResults() {
    try {
      await this.browser.waitForElement(this.selectors.content_list, 10000);
      await this.browser.waitForTimeout(2000);
    } catch (error) {
      console.warn('⚠️ 等待搜索结果超时，尝试继续提取内容');
    }
  }

  /**
   * 提取内容列表
   * 子类需要实现具体的内容提取逻辑
   */
  async extractContentList(keyword) {
    throw new Error('子类必须实现extractContentList方法');
  }

  /**
   * 过滤内容
   */
  filterContents(contents, keyword) {
    // 如果是人力资源关键词，需要排除特定词汇
    if (keyword === '人力资源') {
      const excludeWords = this.config.search.exclude_keywords;
      return contents.filter(item => {
        const titleAndContent = (item.title + ' ' + item.content).toLowerCase();
        return !excludeWords.some(word => titleAndContent.includes(word));
      });
    }

    return contents;
  }

  /**
   * 选择最优质的内容
   */
  selectBestContents(contents) {
    const selectCount = this.config.search.select_count;

    if (contents.length <= selectCount) {
      return contents;
    }

    // 按评论数排序，选择前N条
    return contents
      .sort((a, b) => b.commentCount - a.commentCount)
      .slice(0, selectCount);
  }

  /**
   * 获取内容详情
   */
  async getContentDetail(url) {
    if (!url) return null;

    try {
      await this.browser.navigate(url);
      await this.browser.waitForTimeout(3000);

      const code = `
        return {
          title: document.querySelector('h1, .title')?.textContent?.trim() || '',
          content: document.querySelector('.content, .note-text')?.textContent?.trim() || '',
          author: document.querySelector('.author, .username')?.textContent?.trim() || '',
          publishTime: document.querySelector('.time, .publish-time')?.textContent?.trim() || '',
          likes: this.extractCount(document.querySelector('.like-count')),
          comments: this.extractCount(document.querySelector('.comment-count')),
          shares: this.extractCount(document.querySelector('.share-count')),
          tags: Array.from(document.querySelectorAll('.tag, .topic-tag')).map(tag => tag.textContent.trim())
        };

        function extractCount(element) {
          if (!element) return 0;
          const text = element.textContent;
          const match = text.match(/(\\d+)/);
          return match ? parseInt(match[0]) : 0;
        }
      `;

      return await this.browser.executeScript(code);
    } catch (error) {
      console.error('❌ 获取内容详情失败:', error.message);
      return null;
    }
  }

  /**
   * 检测平台登录状态
   */
  async checkLoginStatus() {
    try {
      const loginStatus = await this.browser.executeScript(`
        // 检测是否已登录
        const hasAvatar = document.querySelector('.user-avatar, .avatar, [data-testid="user-avatar"]') !== null;
        const hasUserMenu = document.querySelector('.user-menu, .profile, [data-testid="profile"]') !== null;
        const hasLoginBtn = document.querySelector('.login-btn, .sign-in, [data-testid="login"]') !== null;

        return {
          isLoggedIn: hasAvatar || hasUserMenu,
          hasLoginButton: hasLoginBtn,
          pageTitle: document.title,
          url: window.location.href
        };
      `);

      return loginStatus;
    } catch (error) {
      console.warn('⚠️ 无法检测登录状态:', error.message);
      return { isLoggedIn: false, error: error.message };
    }
  }
}