/**
 * 混合收集器 - 结合Chrome收集器和RSSHub
 * 优势互补，提供最佳的数据收集方案
 */

export class HybridCollector {
  constructor(browserCollector, rsshubClient) {
    this.browserCollector = browserCollector;
    this.rsshubClient = rsshubClient;
    this.fallbackStrategy = 'browser'; // 备用策略
  }

  /**
   * 智能选择收集策略
   */
  async collectContent(platform, keyword, options = {}) {
    console.log(`🤖 混合收集器启动：${platform} - ${keyword}`);

    try {
      // 优先尝试RSSHub
      if (this.shouldUseRSSHub(platform, options)) {
        console.log('📡 尝试使用RSSHub收集...');
        const rsshubResult = await this.collectWithRSSHub(platform, keyword, options);

        if (this.isRSSDataValid(rsshubResult)) {
          console.log('✅ RSSHub收集成功');
          return {
            strategy: 'rsshub',
            data: rsshubResult,
            success: true
          };
        }
      }

      // RSSHub失败或不可用时，回退到浏览器收集器
      console.log('🌐 回退到Chrome收集器...');
      const browserResult = await this.collectWithBrowser(platform, keyword, options);

      return {
        strategy: 'browser',
        data: browserResult,
        success: true
      };

    } catch (error) {
      console.error('❌ 混合收集器失败:', error.message);

      // 最后的备用方案
      if (this.fallbackStrategy === 'browser') {
        console.log('🔄 尝试备用浏览器收集...');
        return await this.collectWithBrowser(platform, keyword, options);
      }

      throw error;
    }
  }

  /**
   * 判断是否应该使用RSSHub
   */
  shouldUseRSSHub(platform, options) {
    // RSSHub适用场景：
    // 1. 公开内容
    // 2. 不需要特殊筛选
    // 3. 平台有良好的RSS支持
    // 4. 不需要复杂交互

    const rsshubSupportedPlatforms = [
      'weibo',      // 微博搜索
      'bilibili',   // B站搜索
      'zhihu',      // 知乎
      'github'      // GitHub
    ];

    const needsComplexInteraction = options.needLogin ||
                                    options.needFilter ||
                                    options.needSort;

    return rsshubSupportedPlatforms.includes(platform) && !needsComplexInteraction;
  }

  /**
   * 使用RSSHub收集
   */
  async collectWithRSSHub(platform, keyword, options) {
    const rsshubRoutes = {
      weibo: `/weibo/search/${encodeURIComponent(keyword)}`,
      bilibili: `/bilibili/search/${encodeURIComponent(keyword)}`,
      zhihu: `/zhihu/search/${encodeURIComponent(keyword)}`
    };

    const route = rsshubRoutes[platform];
    if (!route) {
      throw new Error(`RSSHub不支持平台: ${platform}`);
    }

    try {
      // 调用本地RSSHub实例
      const rssUrl = `http://localhost:1200${route}`;
      const response = await fetch(rssUrl);

      if (!response.ok) {
        throw new Error(`RSSHub请求失败: ${response.status}`);
      }

      const rssData = await response.text();
      return this.parseRSSData(rssData, platform);

    } catch (error) {
      console.warn(`⚠️ RSSHub收集失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 使用浏览器收集器收集
   */
  async collectWithBrowser(platform, keyword, options) {
    return await this.browserCollector.collectPlatform(platform, keyword);
  }

  /**
   * 验证RSS数据有效性
   */
  isRSSDataValid(data) {
    return data &&
           data.items &&
           Array.isArray(data.items) &&
           data.items.length > 0;
  }

  /**
   * 解析RSS数据
   */
  parseRSSData(rssXml, platform) {
    // 简化的RSS解析逻辑
    // 实际项目中建议使用专门的RSS解析库
    const items = [];

    // 解析XML并提取内容
    // 这里是示例实现
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(rssXml, "text/xml");
      const rssItems = xmlDoc.querySelectorAll('item');

      rssItems.forEach((item, index) => {
        const title = item.querySelector('title')?.textContent || '';
        const link = item.querySelector('link')?.textContent || '';
        const description = item.querySelector('description')?.textContent || '';
        const pubDate = item.querySelector('pubDate')?.textContent || '';

        if (title && link) {
          items.push({
            index,
            title: title.trim(),
            content: description.replace(/<[^>]*>/g, '').trim(),
            url: link.trim(),
            publishTime: pubDate.trim(),
            platform,
            source: 'rsshub'
          });
        }
      });

      return { items, platform, source: 'rsshub' };

    } catch (error) {
      console.error('RSS解析失败:', error);
      return { items: [], platform, source: 'rsshub', error: error.message };
    }
  }

  /**
   * 批量收集多平台内容
   */
  async collectBatch(platforms, keyword, options = {}) {
    console.log(`🎯 批量收集: ${platforms.join(', ')} - ${keyword}`);

    const results = [];

    for (const platform of platforms) {
      try {
        console.log(`📱 处理平台: ${platform}`);
        const result = await this.collectContent(platform, keyword, options);
        results.push({
          platform,
          ...result
        });

        // 平台间延迟
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`❌ 平台 ${platform} 收集失败:`, error.message);
        results.push({
          platform,
          success: false,
          error: error.message
        });
      }
    }

    return {
      keyword,
      total_platforms: platforms.length,
      successful_platforms: results.filter(r => r.success).length,
      results
    };
  }
}

/**
 * RSSHub客户端
 */
export class RSSHubClient {
  constructor(config = {}) {
    this.baseURL = config.base_url || 'http://localhost:1200';
    this.timeout = config.timeout || 10000;
    this.retryCount = config.retry_count || 3;
    this.failures = new Map(); // 记录各平台失败次数
    this.lastSuccess = new Map(); // 记录各平台最后成功时间
  }

  /**
   * 测试RSSHub连接
   */
  async testConnection() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseURL}/api/health`, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const isHealthy = response.ok;
      console.log(`📡 RSSHub连接状态: ${isHealthy ? '✅ 正常' : '❌ 异常'}`);
      return isHealthy;
    } catch (error) {
      console.warn('⚠️ RSSHub连接失败:', error.message);
      return false;
    }
  }

  /**
   * 获取RSSHub路由数据
   */
  async getRoute(route, options = {}) {
    const { platform = 'unknown', retry = 0 } = options;
    const maxRetries = options.max_retries || this.retryCount;

    try {
      console.log(`📡 请求RSSHub路由: ${route}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseURL}${route}`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; HybridCollector/1.0)'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.text();

      // 记录成功
      this.failures.delete(platform);
      this.lastSuccess.set(platform, Date.now());

      return this.parseRSSData(data, platform);

    } catch (error) {
      // 记录失败
      const currentFailures = (this.failures.get(platform) || 0) + 1;
      this.failures.set(platform, currentFailures);

      console.error(`❌ RSSHub请求失败 (${platform}): ${error.message}`);

      // 重试逻辑
      if (retry < maxRetries) {
        console.log(`🔄 重试 RSSHub 请求 (${retry + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retry + 1)));
        return this.getRoute(route, { ...options, retry: retry + 1 });
      }

      throw error;
    }
  }

  /**
   * 检查平台是否可用
   */
  isPlatformAvailable(platform, maxFailures = 3) {
    const failures = this.failures.get(platform) || 0;
    const lastSuccess = this.lastSuccess.get(platform) || 0;
    const timeSinceLastSuccess = Date.now() - lastSuccess;

    // 如果失败次数过多，暂时禁用
    if (failures >= maxFailures) {
      // 但如果距离上次成功时间较长，可以重新尝试
      if (timeSinceLastSuccess > 5 * 60 * 1000) { // 5分钟
        this.failures.set(platform, 0);
        return true;
      }
      return false;
    }

    return true;
  }

  /**
   * 获取微博搜索结果
   */
  async getWeiboSearch(keyword) {
    const route = `/weibo/search/${encodeURIComponent(keyword)}`;
    return this.getRoute(route, { platform: 'weibo' });
  }

  /**
   * 获取哔哩哔哩搜索结果
   */
  async getBilibiliSearch(keyword) {
    const route = `/bilibili/search/${encodeURIComponent(keyword)}`;
    return this.getRoute(route, { platform: 'bilibili' });
  }

  /**
   * 获取知乎搜索结果
   */
  async getZhihuSearch(keyword) {
    const route = `/zhihu/search/${encodeURIComponent(keyword)}`;
    return this.getRoute(route, { platform: 'zhihu' });
  }

  /**
   * 解析RSS数据
   */
  parseRSSData(rssXml, platform) {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(rssXml, "text/xml");

      // 检查解析错误
      const parseError = xmlDoc.querySelector('parsererror');
      if (parseError) {
        throw new Error('RSS XML解析错误');
      }

      const items = [];
      const rssItems = xmlDoc.querySelectorAll('item');

      rssItems.forEach((item, index) => {
        try {
          const title = item.querySelector('title')?.textContent?.trim() || '';
          const link = item.querySelector('link')?.textContent?.trim() || '';
          const description = item.querySelector('description')?.textContent?.trim() || '';
          const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';
          const guid = item.querySelector('guid')?.textContent?.trim() || '';

          // 提取作者信息
          const author = item.querySelector('author')?.textContent?.trim() ||
                        this.extractAuthorFromDescription(description) ||
                        '未知作者';

          // 提取互动数据
          const comments = this.extractCountFromDescription(description, ['评论', 'comment']);
          const likes = this.extractCountFromDescription(description, ['赞', 'like']);

          if (title && link) {
            items.push({
              index,
              title,
              content: this.cleanDescription(description),
              url: link,
              guid,
              author,
              publishTime: pubDate,
              commentCount: comments,
              likeCount: likes,
              platform,
              source: 'rsshub',
              collectedAt: new Date().toISOString()
            });
          }
        } catch (itemError) {
          console.warn(`⚠️ RSS项目解析失败 (${platform}, index ${index}):`, itemError.message);
        }
      });

      console.log(`📊 RSSHub解析完成: ${platform}, ${items.length} 条数据`);

      return {
        items,
        platform,
        source: 'rsshub',
        totalItems: items.length,
        collectedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`❌ RSS解析失败 (${platform}):`, error);
      return {
        items: [],
        platform,
        source: 'rsshub',
        error: error.message,
        totalItems: 0
      };
    }
  }

  /**
   * 清理描述文本
   */
  cleanDescription(description) {
    if (!description) return '';
    return description
      .replace(/<[^>]*>/g, '') // 移除HTML标签
      .replace(/&nbsp;/g, ' ') // 替换HTML空格
      .replace(/&[a-zA-Z0-9#]+;/g, '') // 移除HTML实体
      .trim()
      .substring(0, 500); // 限制长度
  }

  /**
   * 从描述中提取作者信息
   */
  extractAuthorFromDescription(description) {
    if (!description) return null;

    // 常见的作者模式
    const patterns = [
      /作者[：:]\s*([^\s\n]+)/,
      /by\s+([^\s\n]+)/,
      /(@\w+)/,
      /用户[：:]\s*([^\s\n]+)/
    ];

    for (const pattern of patterns) {
      const match = description.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * 从描述中提取数字
   */
  extractCountFromDescription(description, keywords) {
    if (!description) return 0;

    for (const keyword of keywords) {
      const regex = new RegExp(`${keyword}[：:)?]?\\s*([\\d.]+万?|[\\d,]+)`, 'i');
      const match = description.match(regex);

      if (match) {
        const count = match[1];
        if (count.includes('万')) {
          return Math.floor(parseFloat(count) * 10000);
        }
        return parseInt(count.replace(/,/g, '')) || 0;
      }
    }

    return 0;
  }

  /**
   * 获取客户端状态
   */
  getStatus() {
    return {
      baseURL: this.baseURL,
      availablePlatforms: ['weibo', 'bilibili', 'zhihu'],
      failures: Object.fromEntries(this.failures),
      lastSuccess: Object.fromEntries(this.lastSuccess),
      isHealthy: this.testConnection().then(healthy => healthy)
    };
  }
}