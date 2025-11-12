import { BaseCollector } from './base-collector.js';
import { ContentProcessor } from '../processors/content-processor.js';

/**
 * 抖音内容收集器
 * 专门处理抖音平台的数据采集
 */
export class DouyinCollector extends BaseCollector {
  constructor(config, browserController) {
    super(config.douyin, browserController);
    this.contentProcessor = new ContentProcessor(config);
  }

  /**
   * 收集指定关键词的内容
   */
  async collect(keyword) {
    try {
      console.log(`🚀 开始收集抖音关键词: ${keyword}`);

      // 1. 导航到抖音
      await this.navigateToPlatform();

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

      console.log(`✅ 抖音关键词 ${keyword} 收集完成，共选择 ${selectedContents.length} 条内容`);
      return selectedContents;

    } catch (error) {
      console.error(`❌ 收集抖音关键词 ${keyword} 时出错:`, error.message);
      throw error;
    }
  }

  /**
   * 执行抖音特定搜索
   */
  async performSearch(keyword) {
    try {
      console.log(`🔍 在抖音搜索关键词: ${keyword}`);

      // 抖音的搜索可能需要特殊处理
      // 尝试多种可能的搜索框选择器
      const searchSelectors = [
        'input[placeholder*="搜索"]',
        'input[type="search"]',
        '.search-input',
        '[data-e2e="search-input"]',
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

      if (!searchInput) {
        throw new Error('未找到抖音搜索框');
      }

      // 输入关键词
      await this.browser.type(searchInput, keyword);
      await this.browser.waitForTimeout(1000);

      // 尝试提交搜索（可能按回车或点击按钮）
      const searchButtons = [
        'button[data-e2e="search-button"]',
        '.search-btn',
        '.search-button',
        'button[type="submit"]'
      ];

      let searchButton = null;
      for (const selector of searchButtons) {
        try {
          await this.browser.waitForElement(selector, 1000);
          searchButton = selector;
          break;
        } catch (e) {
          continue;
        }
      }

      if (searchButton) {
        await this.browser.click(searchButton);
      } else {
        // 如果没有找到按钮，尝试按回车
        await this.browser.executeScript(`
          document.querySelector('${searchInput}').dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
          }));
        `);
      }

      // 等待搜索结果加载
      await this.browser.waitForTimeout(3000);

      console.log('✅ 抖音搜索完成');
    } catch (error) {
      console.error('❌ 抖音搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 应用抖音特定筛选条件
   */
  async applyFilters() {
    try {
      console.log('🎯 应用抖音筛选条件');

      // 抖音可能需要特殊的筛选逻辑
      // 时间筛选：半年内
      await this.applyTimeFilter('6months');

      // 排序筛选：最多评论
      await this.applySortFilter('most_comments');

      console.log('✅ 抖音筛选条件应用完成');
    } catch (error) {
      console.warn('⚠️ 抖音筛选条件应用失败，继续使用默认排序:', error.message);
    }
  }

  /**
   * 提取抖音内容列表
   */
  async extractContentList(keyword) {
    const code = `
      // 抖音内容提取逻辑
      const contentItems = [];

      // 尝试多种可能的内容容器选择器
      const containerSelectors = [
        '[data-e2e="search-result-list"] > div',
        '.video-card',
        '.feed-card',
        '.content-item',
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
          // 尝试多种选择器提取信息
          const title = item.querySelector('.video-title, h3, .title, a[title]')?.textContent?.trim() || '';
          const content = item.querySelector('.video-desc, .content, .desc')?.textContent?.trim() || '';
          const commentsText = item.querySelector('.comment-count, [data-e2e="comment-count"]')?.textContent?.trim() || '';
          const author = item.querySelector('.author-name, .username, .up-name')?.textContent?.trim() || '';
          const publishTime = item.querySelector('.publish-time, .time, .upload-time')?.textContent?.trim() || '';

          // 提取评论数
          const commentCount = this.extractCommentCount(commentsText);

          if (title && content) {
            contentItems.push({
              index: i + 1,
              title,
              content,
              commentCount,
              author,
              publishTime,
              commentsText,
              url: item.querySelector('a')?.href || '',
              videoUrl: item.querySelector('video')?.src || '',
              platform: '抖音'
            });
          }
        } catch (error) {
          console.warn('提取抖音内容项时出错:', error);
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
      console.log(`📊 抖音提取到 ${contents.length} 条内容`);

      // 过滤不需要的内容
      const filteredContents = this.filterContents(contents, keyword);
      console.log(`🔍 抖音过滤后剩余 ${filteredContents.length} 条内容`);

      return filteredContents;
    } catch (error) {
      console.error('❌ 抖音提取内容列表失败:', error.message);
      return [];
    }
  }

  /**
   * 应用抖音时间筛选
   */
  async applyTimeFilter(timeRange) {
    try {
      const code = `
        // 尝试找到时间筛选按钮
        const timeFilters = document.querySelectorAll('[data-e2e="filter-time"], .time-filter, .filter-time');

        if (timeFilters.length > 0) {
          // 查找"半年内"或类似选项
          const timeOptions = Array.from(document.querySelectorAll('[data-value="6months"], .time-option'));
          const targetOption = timeOptions.find(el =>
            el.textContent.includes('半年') ||
            el.textContent.includes('6月') ||
            el.textContent.includes('month')
          );

          if (targetOption) {
            targetOption.click();
          } else {
            // 点击时间筛选器然后选择选项
            timeFilters[0].click();
            setTimeout(() => {
              const options = Array.from(document.querySelectorAll('.dropdown-option, .filter-option'));
              const option = options.find(el => el.textContent.includes('半年'));
              if (option) option.click();
            }, 500);
          }
        }
      `;

      await this.browser.executeScript(code);
      await this.browser.waitForTimeout(2000);
    } catch (error) {
      console.warn('⚠️ 抖音时间筛选失败:', error.message);
    }
  }

  /**
   * 应用抖音排序筛选
   */
  async applySortFilter(sortType) {
    try {
      const code = `
        // 尝试找到排序筛选按钮
        const sortFilters = document.querySelectorAll('[data-e2e="filter-sort"], .sort-filter, .filter-sort');

        if (sortFilters.length > 0) {
          // 查找"最多评论"或类似选项
          const sortOptions = Array.from(document.querySelectorAll('[data-value="most_comments"], .sort-option'));
          const targetOption = sortOptions.find(el =>
            el.textContent.includes('评论') ||
            el.textContent.includes('热门') ||
            el.textContent.includes('最热')
          );

          if (targetOption) {
            targetOption.click();
          } else {
            // 点击排序筛选器然后选择选项
            sortFilters[0].click();
            setTimeout(() => {
              const options = Array.from(document.querySelectorAll('.dropdown-option, .filter-option'));
              const option = options.find(el => el.textContent.includes('评论'));
              if (option) option.click();
            }, 500);
          }
        }
      `;

      await this.browser.executeScript(code);
      await this.browser.waitForTimeout(2000);
    } catch (error) {
      console.warn('⚠️ 抖音排序筛选失败:', error.message);
    }
  }

  /**
   * 过滤抖音内容
   */
  filterContents(contents, keyword) {
    return contents.filter(item => {
      // 使用ContentProcessor的过滤功能
      return this.contentProcessor.shouldIncludeContent(item, keyword);
    });
  }

  /**
   * 选择最优质的抖音内容
   */
  selectBestContents(contents) {
    if (contents.length <= this.config.search.select_count) {
      return contents;
    }

    // 按评论数排序，选择前N条
    return contents
      .sort((a, b) => b.commentCount - a.commentCount)
      .slice(0, this.config.search.select_count);
  }

  /**
   * 导航到抖音
   */
  async navigateToPlatform() {
    await this.browser.navigate(this.config.base_url);
    await this.browser.waitForTimeout(3000);
  }

  /**
   * 等待搜索结果加载
   */
  async waitForSearchResults() {
    try {
      // 等待内容容器出现
      const containerSelectors = [
        '[data-e2e="search-result-list"]',
        '.video-card',
        '.feed-card'
      ];

      for (const selector of containerSelectors) {
        try {
          await this.browser.waitForElement(selector, 8000);
          await this.browser.waitForTimeout(2000);
          return;
        } catch (e) {
          continue;
        }
      }

      console.warn('⚠️ 等待抖音搜索结果超时，尝试继续提取内容');
    } catch (error) {
      console.warn('⚠️ 等待抖音搜索结果时出错:', error.message);
    }
  }

  /**
   * 获取抖音内容详情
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
          author: document.querySelector('.author-name, .username, .up-name')?.textContent?.trim() || '',
          publishTime: document.querySelector('.publish-time, .time, .upload-time')?.textContent?.trim() || '',
          likes: this.extractCount(document.querySelector('.like-count, [data-e2e="like-count"]')),
          comments: this.extractCount(document.querySelector('.comment-count, [data-e2e="comment-count"]')),
          shares: this.extractCount(document.querySelector('.share-count, [data-e2e="share-count"]')),
          tags: Array.from(document.querySelectorAll('.tag, .topic-tag, .hashtag')).map(tag => tag.textContent.trim())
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
      console.error('❌ 获取抖音内容详情失败:', error.message);
      return null;
    }
  }
}