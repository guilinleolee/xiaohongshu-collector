import { BaseCollector } from './base-collector.js';
import { ContentProcessor } from '../processors/content-processor.js';

/**
 * 哔哩哔哩内容收集器
 * 专门处理哔哩哔哩平台的数据采集
 */
export class BilibiliCollector extends BaseCollector {
  constructor(config, browserController) {
    super(config.bilibili, browserController);
    this.contentProcessor = new ContentProcessor(config);
  }

  /**
   * 收集指定关键词的内容
   */
  async collect(keyword) {
    try {
      console.log(`🚀 开始收集哔哩哔哩关键词: ${keyword}`);

      // 1. 导航到B站搜索页面
      await this.navigateToSearchPage(keyword);

      // 2. 执行搜索
      await this.performSearch(keyword);

      // 3. 应用筛选条件
      await this.applyFilters();

      // 4. 等待搜索结果加载
      await this.waitForSearchResults();

      // 5. 提取内容列表
      const contents = await this.extractContentList(keyword);

      // 6. 筛选出最优质的内容
      const selectedContents = this.selectBestContents(contents);

      console.log(`✅ 哔哩哔哩关键词 ${keyword} 收集完成，共选择 ${selectedContents.length} 条内容`);
      return selectedContents;

    } catch (error) {
      console.error(`❌ 收集哔哩哔哩关键词 ${keyword} 时出错:`, error.message);
      throw error;
    }
  }

  /**
   * 导航到B站搜索页面
   */
  async navigateToSearchPage(keyword) {
    try {
      // 直接导航到B站搜索页面
      const searchUrl = `${this.config.search_url}?keyword=${encodeURIComponent(keyword)}`;
      await this.browser.navigate(searchUrl);
      await this.browser.waitForTimeout(3000);
      console.log('✅ 已导航到哔哩哔哩搜索页面');
    } catch (error) {
      console.warn('⚠️ 直接导航失败，尝试先访问首页再搜索:', error.message);
      await this.navigateToPlatform();
    }
  }

  /**
   * 执行B站搜索
   */
  async performSearch(keyword) {
    try {
      console.log(`🔍 在哔哩哔哩搜索关键词: ${keyword}`);

      // 检查是否已经显示了搜索结果
      const hasResults = await this.browser.executeScript(`
        return document.querySelector('.video-page-card, .bili-video-card, .search-result') !== null;
      `);

      if (hasResults) {
        console.log('✅ 哔哩哔哩搜索结果已显示');
        return;
      }

      // 如果没有搜索结果，尝试执行搜索
      const searchSelectors = [
        'input[name="keyword"]',
        '.search-input-el',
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
          '.bili-search-btn',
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

      console.log('✅ 哔哩哔哩搜索完成');
    } catch (error) {
      console.error('❌ 哔哩哔哩搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 应用B站特定筛选条件
   */
  async applyFilters() {
    try {
      console.log('🎯 应用哔哩哔哩筛选条件');

      // B站的时间筛选：最近一周
      await this.applyTimeFilter('1week');

      // B站的排序筛选：最多弹幕
      await this.applySortFilter('most_danmaku');

      console.log('✅ 哔哩哔哩筛选条件应用完成');
    } catch (error) {
      console.warn('⚠️ 哔哩哔哩筛选条件应用失败，继续使用默认排序:', error.message);
    }
  }

  /**
   * 提取B站内容列表
   */
  async extractContentList(keyword) {
    const code = `
      // 哔哩哔哩内容提取逻辑
      const contentItems = [];

      // 尝试多种可能的内容容器选择器
      const containerSelectors = [
        '.video-page-card',
        '.bili-video-card',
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
          const title = item.querySelector('.bili-video-card__info--tit, a.title, h3')?.textContent?.trim() || '';

          // 提取视频描述
          const content = item.querySelector('.bili-video-card__info--desc, .desc')?.textContent?.trim() || '';

          // 提取弹幕数（B站特色）
          const danmakuText = item.querySelector('.bili-video-card__stats--item, .dm-count')?.textContent?.trim() || '';

          // 提取其他互动数据
          const viewsText = item.querySelector('.play-count, .view-count')?.textContent?.trim() || '';
          const author = item.querySelector('.up-name, .author')?.textContent?.trim() || '';
          const publishTime = item.querySelector('.bili-video-card__info--date, .pubdate')?.textContent?.trim() || '';

          // 提取弹幕数作为主要互动指标
          const commentCount = this.extractCommentCount(danmakuText) || this.extractCommentCount(viewsText);

          if (title) {
            contentItems.push({
              index: i + 1,
              title,
              content: content || title, // 如果没有描述，使用标题
              commentCount,
              author,
              publishTime,
              commentsText: danmakuText,
              viewsText,
              url: item.querySelector('a')?.href || '',
              videoUrl: item.querySelector('video')?.src || '',
              platform: '哔哩哔哩'
            });
          }
        } catch (error) {
          console.warn('提取哔哩哔哩内容项时出错:', error);
        }
      }

      return contentItems;

      // 提取弹幕数的辅助函数
      function extractCommentCount(text) {
        if (!text) return 0;
        // 处理B站的数字格式，如"1.2万"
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
      console.log(`📊 哔哩哔哩提取到 ${contents.length} 条内容`);

      // 过滤不需要的内容
      const filteredContents = this.filterContents(contents, keyword);
      console.log(`🔍 哔哩哔哩过滤后剩余 ${filteredContents.length} 条内容`);

      return filteredContents;
    } catch (error) {
      console.error('❌ 哔哩哔哩提取内容列表失败:', error.message);
      return [];
    }
  }

  /**
   * 应用B站时间筛选
   */
  async applyTimeFilter(timeRange) {
    try {
      const code = `
        // 尝试找到时间筛选选项
        const timeFilters = document.querySelectorAll('.vui_tabs--nav-item, .filter-time, .time-filter');

        if (timeFilters.length > 0) {
          // 查找"最近一周"或类似选项
          const timeOptions = Array.from(timeFilters).filter(el =>
            el.textContent.includes('周') ||
            el.textContent.includes('week') ||
            el.textContent.includes('7天')
          );

          if (timeOptions.length > 0) {
            timeOptions[0].click();
          }
        }
      `;

      await this.browser.executeScript(code);
      await this.browser.waitForTimeout(2000);
    } catch (error) {
      console.warn('⚠️ 哔哩哔哩时间筛选失败:', error.message);
    }
  }

  /**
   * 应用B站排序筛选
   */
  async applySortFilter(sortType) {
    try {
      const code = `
        // 尝试找到排序筛选选项
        const sortFilters = document.querySelectorAll('.vui_tabs--nav-item, .filter-sort, .sort-filter');

        if (sortFilters.length > 0) {
          // 查找"最多弹幕"或类似选项
          const sortOptions = Array.from(sortFilters).filter(el =>
            el.textContent.includes('弹幕') ||
            el.textContent.includes('热门') ||
            el.textContent.includes('最热')
          );

          if (sortOptions.length > 0) {
            sortOptions[0].click();
          }
        }
      `;

      await this.browser.executeScript(code);
      await this.browser.waitForTimeout(2000);
    } catch (error) {
      console.warn('⚠️ 哔哩哔哩排序筛选失败:', error.message);
    }
  }

  /**
   * 选择最优质的内容（B站特定的选择逻辑）
   */
  selectBestContents(contents) {
    const selectCount = this.config.search.select_count;

    if (contents.length <= selectCount) {
      return contents;
    }

    // B站内容选择策略：优先按弹幕数，然后按播放量
    return contents
      .sort((a, b) => {
        // 优先按弹幕数排序
        if (b.commentCount !== a.commentCount) {
          return b.commentCount - a.commentCount;
        }
        // 如果弹幕数相同，按播放量排序
        const aViews = this.extractCount(a.viewsText);
        const bViews = this.extractCount(b.viewsText);
        return bViews - aViews;
      })
      .slice(0, selectCount);
  }

  /**
   * 提取数字（处理万、千等单位）
   */
  extractCount(text) {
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

  /**
   * 过滤哔哩哔哩内容
   */
  filterContents(contents, keyword) {
    return contents.filter(item => {
      // 使用ContentProcessor的过滤功能
      return this.contentProcessor.shouldIncludeContent(item, keyword);
    });
  }

  /**
   * 获取哔哩哔哩内容详情
   */
  async getContentDetail(url) {
    if (!url) return null;

    try {
      await this.browser.navigate(url);
      await this.browser.waitForTimeout(3000);

      const code = `
        return {
          title: document.querySelector('h1, .video-title, .title')?.textContent?.trim() || '',
          content: document.querySelector('.video-desc, .desc-info, .content')?.textContent?.trim() || '',
          author: document.querySelector('.up-name, .author, .username')?.textContent?.trim() || '',
          publishTime: document.querySelector('.publish-time, .time, .pubdate')?.textContent?.trim() || '',
          likes: this.extractCount(document.querySelector('.like-count, .like')),
          comments: this.extractCount(document.querySelector('.comment-count, .dm-count')),
          shares: this.extractCount(document.querySelector('.share-count, .share')),
          views: this.extractCount(document.querySelector('.view-count, .play')),
          tags: Array.from(document.querySelectorAll('.tag, .topic-tag, .tag-item')).map(tag => tag.textContent.trim())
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
      console.error('❌ 获取哔哩哔哩内容详情失败:', error.message);
      return null;
    }
  }
}