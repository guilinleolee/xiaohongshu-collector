import { BaseCollector } from './base-collector.js';
import { ContentProcessor } from '../processors/content-processor.js';

/**
 * 小红书内容收集器
 * 专门处理小红书平台的数据采集
 */
export class XiaohongshuCollector extends BaseCollector {
  constructor(config, browserController) {
    super(config.xiaohongshu, browserController);
    this.contentProcessor = new ContentProcessor(config);
  }

  /**
   * 收集指定关键词的内容
   */
  async collect(keyword) {
    try {
      console.log(`🔍 开始收集关键词: ${keyword}`);

      // 1. 导航到小红书
      await this.navigateToXiaohongshu();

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

      console.log(`✅ 关键词 ${keyword} 收集完成，共选择 ${selectedContents.length} 条内容`);
      return selectedContents;

    } catch (error) {
      console.error(`❌ 收集关键词 ${keyword} 时出错:`, error.message);
      throw error;
    }
  }

  /**
   * 导航到小红书
   */
  async navigateToXiaohongshu() {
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
      await this.browser.waitForTimeout(this.config.chrome.timeout.search_delay);

      console.log('✅ 搜索完成');
    } catch (error) {
      console.error('❌ 搜索失败:', error.message);
      throw error;
    }
  }

  /**
   * 应用筛选条件
   */
  async applyFilters() {
    try {
      console.log('🎯 应用筛选条件');

      // 时间筛选 - 一天内
      await this.applyTimeFilter('1day');

      // 排序筛选 - 最多评论
      await this.applySortFilter('most_comments');

      console.log('✅ 筛选条件应用完成');
    } catch (error) {
      console.warn('⚠️ 筛选条件应用失败，继续使用默认排序:', error.message);
    }
  }

  /**
   * 应用时间筛选
   */
  async applyTimeFilter(timeRange) {
    const code = `
      // 尝试找到时间筛选按钮
      const timeFilter = document.querySelector('${this.selectors.filter_time}');
      if (timeFilter) {
        timeFilter.click();
        // 等待选项出现并点击"一天内"
        setTimeout(() => {
          const oneDayOption = Array.from(document.querySelectorAll('[data-value="1day"], [role="option"]'))
            .find(el => el.textContent.includes('一天') || el.textContent.includes('1day'));
          if (oneDayOption) {
            oneDayOption.click();
          }
        }, 500);
      }
    `;

    await this.browser.executeScript(code);
    await this.browser.waitForTimeout(2000);
  }

  /**
   * 应用排序筛选
   */
  async applySortFilter(sortType) {
    const code = `
      // 尝试找到排序筛选按钮
      const sortFilter = document.querySelector('${this.selectors.filter_sort}');
      if (sortFilter) {
        sortFilter.click();
        // 等待选项出现并点击"最多评论"
        setTimeout(() => {
          const mostCommentsOption = Array.from(document.querySelectorAll('[data-value="most_comments"], [role="option"]'))
            .find(el => el.textContent.includes('评论') || el.textContent.includes('最热'));
          if (mostCommentsOption) {
            mostCommentsOption.click();
          }
        }, 500);
      }
    `;

    await this.browser.executeScript(code);
    await this.browser.waitForTimeout(2000);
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
   */
  async extractContentList(keyword) {
    const code = `
      // 提取前20个内容项
      const contentItems = [];
      const items = document.querySelectorAll('${this.selectors.content_list}').slice(0, 20);

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        try {
          const title = item.querySelector('${this.selectors.title}')?.textContent?.trim() || '';
          const content = item.querySelector('${this.selectors.content}')?.textContent?.trim() || '';
          const commentsText = item.querySelector('${this.selectors.comments}')?.textContent?.trim() || '';
          const author = item.querySelector('${this.selectors.author}')?.textContent?.trim() || '';
          const publishTime = item.querySelector('${this.selectors.publish_time}')?.textContent?.trim() || '';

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
              imageUrl: item.querySelector('img')?.src || ''
            });
          }
        } catch (error) {
          console.warn('提取内容项时出错:', error);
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
      console.log(`📊 提取到 ${contents.length} 条内容`);

      // 过滤不需要的内容
      const filteredContents = this.filterContents(contents, keyword);
      console.log(`🔍 过滤后剩余 ${filteredContents.length} 条内容`);

      return filteredContents;
    } catch (error) {
      console.error('❌ 提取内容列表失败:', error.message);
      return [];
    }
  }

  /**
   * 过滤内容
   */
  filterContents(contents, keyword) {
    return contents.filter(item => {
      // 使用ContentProcessor的过滤功能
      return this.contentProcessor.shouldIncludeContent(item, keyword);
    });
  }

  /**
   * 选择最优质的内容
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
}