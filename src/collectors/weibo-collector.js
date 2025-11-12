import { BaseCollector } from './base-collector.js';
import { ContentProcessor } from '../processors/content-processor.js';

/**
 * 微博内容收集器
 * 专门处理微博平台的数据采集
 */
export class WeiboCollector extends BaseCollector {
  constructor(config, browserController) {
    super(config.weibo, browserController);
    this.contentProcessor = new ContentProcessor(config);
  }

  /**
   * 收集指定关键词的内容
   */
  async collect(keyword) {
    try {
      console.log(`🚀 开始收集微博关键词: ${keyword}`);

      // 1. 导航到微博搜索页面
      await this.navigateToSearchPage(keyword);

      // 2. 执行搜索
      await this.performSearch(keyword);

      // 3. 等待搜索结果加载
      await this.waitForSearchResults();

      // 4. 提取内容列表
      const contents = await this.extractContentList(keyword);

      // 5. 筛选出最优质的内容
      const selectedContents = this.selectBestContents(contents);

      console.log(`✅ 微博关键词 ${keyword} 收集完成，共选择 ${selectedContents.length} 条内容`);
      return selectedContents;

    } catch (error) {
      console.error(`❌ 收集微博关键词 ${keyword} 时出错:`, error.message);
      throw error;
    }
  }

  /**
   * 导航到微博搜索页面
   */
  async navigateToSearchPage(keyword) {
    try {
      // 直接导航到微博搜索页面
      const searchUrl = `${this.config.search_url}?q=${encodeURIComponent(keyword)}`;
      await this.browser.navigate(searchUrl);
      await this.browser.waitForTimeout(3000);
      console.log('✅ 已导航到微博搜索页面');
    } catch (error) {
      console.warn('⚠️ 直接导航失败，尝试先访问首页再搜索:', error.message);
      await this.navigateToPlatform();
    }
  }

  /**
   * 执行微博搜索
   */
  async performSearch(keyword) {
    try {
      console.log(`🔍 在微博搜索关键词: ${keyword}`);

      // 检查是否已经显示了搜索结果
      const hasResults = await this.browser.executeScript(`
        return document.querySelector('.card-wrap, .feed-item, .search-result') !== null;
      `);

      if (hasResults) {
        console.log('✅ 微博搜索结果已显示');
        return;
      }

      // 如果没有搜索结果，尝试执行搜索
      const searchSelectors = [
        'input[name="q"]',
        '#search_input',
        '.search-input',
        'input[placeholder*="搜索"]'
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
          '.search-btn',
          '.btn_search',
          'button[type="submit"]',
          '.search-button'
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

      console.log('✅ 微博搜索完成');
    } catch (error) {
      console.error('❌ 微博搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 提取微博内容列表
   */
  async extractContentList(keyword) {
    const code = `
      // 微博内容提取逻辑
      const contentItems = [];

      // 尝试多种可能的内容容器选择器
      const containerSelectors = [
        '.card-wrap',
        '.feed-item',
        '.search-result-item',
        '.WB_cardwrap',
        '.WB_detail'
      ];

      let items = [];
      for (const selector of containerSelectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          items = Array.from(elements).slice(0, 30);
          break;
        }
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        try {
          // 微博通常没有标题，直接使用内容作为标题
          const content = item.querySelector('.feed-text, .WB_text, .content')?.textContent?.trim() || '';
          const commentsText = item.querySelector('.comment-num, .act-comm, .comment-count')?.textContent?.trim() || '';
          const author = item.querySelector('.name, .author, .WB_name')?.textContent?.trim() || '';
          const publishTime = item.querySelector('.time, .from, .WB_time')?.textContent?.trim() || '';

          // 提取评论数
          const commentCount = this.extractCommentCount(commentsText);

          // 微博使用内容的前20个字符作为标题
          const title = content.substring(0, 20) + (content.length > 20 ? '...' : '');

          if (content) {
            contentItems.push({
              index: i + 1,
              title,
              content,
              commentCount,
              author,
              publishTime,
              commentsText,
              url: item.querySelector('a')?.href || '',
              platform: '微博'
            });
          }
        } catch (error) {
          console.warn('提取微博内容项时出错:', error);
        }
      }

      return contentItems;

      // 提取评论数的辅助函数
      function extractCommentCount(text) {
        const match = text.match(/(\\d+)/);
        return match ? parseInt(match[0]) : 0;
      }
    `;

    try {
      const contents = await this.browser.executeScript(code);
      console.log(`📊 微博提取到 ${contents.length} 条内容`);

      // 过滤不需要的内容
      const filteredContents = this.filterContents(contents, keyword);
      console.log(`🔍 微博过滤后剩余 ${filteredContents.length} 条内容`);

      return filteredContents;
    } catch (error) {
      console.error('❌ 微博提取内容列表失败:', error.message);
      return [];
    }
  }

  /**
   * 检测微博登录状态
   */
  async checkLoginStatus() {
    try {
      const loginStatus = await this.browser.executeScript(`
        // 微博特定的登录状态检测
        const hasAvatar = document.querySelector('.avatar, .WB_face_radius') !== null;
        const hasUserMenu = document.querySelector('.gn_name, .WB_name') !== null;
        const hasLoginBtn = document.querySelector('.login-btn, .W_login') !== null;
        const hasLoginForm = document.querySelector('.login_form') !== null;

        return {
          isLoggedIn: hasAvatar || hasUserMenu,
          hasLoginButton: hasLoginBtn || hasLoginForm,
          pageTitle: document.title,
          url: window.location.href
        };
      `);

      return loginStatus;
    } catch (error) {
      console.warn('⚠️ 无法检测微博登录状态:', error.message);
      return { isLoggedIn: false, error: error.message };
    }
  }

  /**
   * 选择最优质的内容（微博特定的选择逻辑）
   */
  selectBestContents(contents) {
    const selectCount = this.config.search.select_count;

    if (contents.length <= selectCount) {
      return contents;
    }

    // 微博内容选择策略：考虑评论数、转发数、点赞数等
    return contents
      .sort((a, b) => {
        // 优先按评论数排序
        if (b.commentCount !== a.commentCount) {
          return b.commentCount - a.commentCount;
        }
        // 如果评论数相同，按内容长度排序（更长的内容可能更有价值）
        return b.content.length - a.content.length;
      })
      .slice(0, selectCount);
  }

  /**
   * 过滤微博内容
   */
  filterContents(contents, keyword) {
    return contents.filter(item => {
      // 使用ContentProcessor的过滤功能
      return this.contentProcessor.shouldIncludeContent(item, keyword);
    });
  }

  /**
   * 获取微博内容详情
   */
  async getContentDetail(url) {
    if (!url) return null;

    try {
      await this.browser.navigate(url);
      await this.browser.waitForTimeout(3000);

      const code = `
        return {
          title: document.querySelector('h1, .title, .feed-text')?.textContent?.trim() || '',
          content: document.querySelector('.feed-text, .WB_text, .content')?.textContent?.trim() || '',
          author: document.querySelector('.name, .author, .WB_name')?.textContent?.trim() || '',
          publishTime: document.querySelector('.time, .from, .WB_time')?.textContent?.trim() || '',
          likes: this.extractCount(document.querySelector('.like-count, .act-like')),
          comments: this.extractCount(document.querySelector('.comment-count, .act-comm')),
          shares: this.extractCount(document.querySelector('.share-count, .act-share')),
          tags: Array.from(document.querySelectorAll('.tag, .topic, .hashtag')).map(tag => tag.textContent.trim())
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
      console.error('❌ 获取微博内容详情失败:', error.message);
      return null;
    }
  }
}