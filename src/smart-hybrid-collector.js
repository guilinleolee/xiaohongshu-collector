import { RSSHubClient } from './hybrid-collector.js';

/**
 * 智能混合收集器
 * 根据平台特性和数据质量自动选择最优收集策略
 */
export class SmartHybridCollector {
  constructor(browserCollector, config = {}) {
    this.browserCollector = browserCollector;
    this.rsshubClient = new RSSHubClient(config.rsshub || {});
    this.strategy = config.strategy || {};
    this.performance = new Map(); // 记录各策略性能
    this.failures = new Map(); // 记录失败情况
    this.lastSuccess = new Map(); // 记录最后成功时间

    // 平台策略配置
    this.platformStrategies = {
      xiaohongshu: { primary: 'browser', fallback: 'none' },
      douyin: { primary: 'browser', fallback: 'none' },
      weibo: { primary: 'rsshub', fallback: 'browser' },
      bilibili: { primary: 'rsshub', fallback: 'browser' },
      kuaishou: { primary: 'browser', fallback: 'none' }
    };
  }

  /**
   * 智能收集内容
   */
  async collectContent(platform, keyword, options = {}) {
    console.log(`🤖 智能混合收集器启动：${platform} - ${keyword}`);
    const startTime = Date.now();
    const requestId = `${platform}-${keyword}-${Date.now()}`;

    try {
      // 确定最优策略
      const strategy = await this.determineOptimalStrategy(platform, keyword, options);
      console.log(`🎯 选择策略: ${strategy}`);

      // 执行收集
      let result;
      switch (strategy) {
        case 'rsshub':
          result = await this.collectWithRSSHub(platform, keyword, { ...options, requestId });
          break;
        case 'browser':
          result = await this.collectWithBrowser(platform, keyword, { ...options, requestId });
          break;
        case 'hybrid':
          result = await this.collectWithHybrid(platform, keyword, { ...options, requestId });
          break;
        default:
          throw new Error(`未知策略: ${strategy}`);
      }

      // 记录成功统计
      this.recordSuccess(platform, strategy, Date.now() - startTime);

      return {
        platform,
        keyword,
        strategy,
        requestId,
        data: result,
        success: true,
        duration: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      // 记录失败
      this.recordFailure(platform, 'unknown', error);
      console.error(`❌ 智能收集失败: ${error.message}`);

      // 尝试备用策略
      const fallbackResult = await this.tryFallbackStrategy(platform, keyword, options, requestId);
      if (fallbackResult) {
        return fallbackResult;
      }

      // 所有策略都失败
      throw new Error(`所有收集策略都失败: ${error.message}`);
    }
  }

  /**
   * 确定最优策略
   */
  async determineOptimalStrategy(platform, keyword, options) {
    const platformConfig = this.platformStrategies[platform];
    if (!platformConfig) {
      throw new Error(`不支持的平台: ${platform}`);
    }

    // 1. 检查是否有复杂交互需求
    if (options.needLogin || options.needFilter || options.needSort) {
      console.log('🔧 检测到复杂交互需求，使用浏览器收集器');
      return 'browser';
    }

    // 2. 检查RSSHub可用性
    if (platformConfig.primary === 'rsshub') {
      const isRSSHubAvailable = await this.rsshubClient.testConnection();
      const isPlatformAvailable = this.rsshubClient.isPlatformAvailable(platform);

      if (isRSSHubAvailable && isPlatformAvailable) {
        console.log('📡 RSSHub可用，优先使用RSSHub');
        return 'rsshub';
      }

      console.log('⚠️ RSSHub不可用，回退到浏览器');
    }

    // 3. 基于历史性能选择
    const bestStrategy = this.getBestPerformingStrategy(platform);
    if (bestStrategy) {
      console.log(`📈 基于历史性能选择: ${bestStrategy}`);
      return bestStrategy;
    }

    // 4. 使用平台默认策略
    console.log(`🎯 使用平台默认策略: ${platformConfig.primary}`);
    return platformConfig.primary;
  }

  /**
   * 使用RSSHub收集
   */
  async collectWithRSSHub(platform, keyword, options) {
    console.log(`📡 RSSHub收集: ${platform} - ${keyword}`);

    try {
      let data;
      switch (platform) {
        case 'weibo':
          data = await this.rsshubClient.getWeiboSearch(keyword);
          break;
        case 'bilibili':
          data = await this.rsshubClient.getBilibiliSearch(keyword);
          break;
        case 'zhihu':
          data = await this.rsshubClient.getZhihuSearch(keyword);
          break;
        default:
          throw new Error(`RSSHub不支持平台: ${platform}`);
      }

      if (!this.isDataValid(data)) {
        throw new Error(`RSSHub返回数据无效: ${data.error || '未知错误'}`);
      }

      return {
        source: 'rsshub',
        items: data.items,
        totalItems: data.totalItems,
        collectedAt: data.collectedAt,
        ...options
      };

    } catch (error) {
      console.error(`❌ RSSHub收集失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 使用浏览器收集
   */
  async collectWithBrowser(platform, keyword, options) {
    console.log(`🌐 浏览器收集: ${platform} - ${keyword}`);

    try {
      const result = await this.browserCollector.collectPlatform(platform, keyword);

      return {
        source: 'browser',
        items: result.data.raw_contents,
        totalItems: result.data.raw_contents.length,
        processedItems: result.data.processed_contents,
        collectedAt: new Date().toISOString(),
        ...options
      };

    } catch (error) {
      console.error(`❌ 浏览器收集失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 混合收集（先用RSSHub，不足时用浏览器补充）
   */
  async collectWithHybrid(platform, keyword, options) {
    console.log(`🔄 混合收集: ${platform} - ${keyword}`);

    try {
      // 1. 先尝试RSSHub
      let rsshubData = [];
      try {
        const rsshubResult = await this.collectWithRSSHub(platform, keyword, options);
        rsshubData = rsshubResult.items || [];
        console.log(`📡 RSSHub收集到 ${rsshubData.length} 条数据`);
      } catch (error) {
        console.warn(`⚠️ RSSHub收集失败: ${error.message}`);
      }

      // 2. 评估是否需要浏览器补充
      const minItemsRequired = options.minItems || 10;
      if (rsshubData.length >= minItemsRequired) {
        console.log('✅ RSSHub数据充足，无需浏览器补充');
        return {
          source: 'hybrid',
          items: rsshubData,
          totalItems: rsshubData.length,
          rsshubItems: rsshubData.length,
          browserItems: 0,
          collectedAt: new Date().toISOString(),
          ...options
        };
      }

      // 3. 使用浏览器补充数据
      console.log(`📊 RSSHub数据不足，使用浏览器补充 (${rsshubData.length}/${minItemsRequired})`);
      const browserResult = await this.collectWithBrowser(platform, keyword, options);
      const browserData = browserResult.items || [];

      // 4. 合并数据
      const allItems = this.mergeData(rsshubData, browserData, minItemsRequired);

      return {
        source: 'hybrid',
        items: allItems,
        totalItems: allItems.length,
        rsshubItems: rsshubData.length,
        browserItems: browserData.length,
        collectedAt: new Date().toISOString(),
        ...options
      };

    } catch (error) {
      console.error(`❌ 混合收集失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 合并数据，去重并限制数量
   */
  mergeData(rsshubData, browserData, maxItems) {
    const merged = [...rsshubData];

    // 去重（基于URL）
    const seenUrls = new Set(rsshubData.map(item => item.url || item.link));

    for (const item of browserData) {
      const itemUrl = item.url || item.link;
      if (!seenUrls.has(itemUrl)) {
        merged.push({
          ...item,
          source: 'browser'
        });
        seenUrls.add(itemUrl);
      }

      if (merged.length >= maxItems) {
        break;
      }
    }

    return merged.slice(0, maxItems);
  }

  /**
   * 尝试备用策略
   */
  async tryFallbackStrategy(platform, keyword, options, requestId) {
    const platformConfig = this.platformStrategies[platform];

    if (!platformConfig.fallback || platformConfig.fallback === 'none') {
      return null;
    }

    console.log(`🔄 尝试备用策略: ${platformConfig.fallback}`);

    try {
      let fallbackResult;
      if (platformConfig.fallback === 'browser') {
        fallbackResult = await this.collectWithBrowser(platform, keyword, { ...options, requestId, fallback: true });
      } else if (platformConfig.fallback === 'rsshub') {
        fallbackResult = await this.collectWithRSSHub(platform, keyword, { ...options, requestId, fallback: true });
      }

      this.recordSuccess(platform, platformConfig.fallback, 0, true); // 标记为备用成功

      return {
        platform,
        keyword,
        strategy: platformConfig.fallback,
        requestId,
        data: fallbackResult,
        success: true,
        isFallback: true,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error(`❌ 备用策略也失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 获取最佳性能策略
   */
  getBestPerformingStrategy(platform) {
    const platformPerformance = this.performance.get(platform);
    if (!platformPerformance || platformPerformance.size < 3) {
      return null; // 数据不足，无法判断
    }

    let bestStrategy = null;
    let bestScore = -1;

    for (const [strategy, stats] of platformPerformance) {
      // 综合评分：成功率 * 0.6 + 速度评分 * 0.4
      const successRate = stats.successCount / stats.totalCount;
      const speedScore = Math.max(0, 1 - stats.avgDuration / 30000); // 30秒为基准
      const score = successRate * 0.6 + speedScore * 0.4;

      if (score > bestScore) {
        bestScore = score;
        bestStrategy = strategy;
      }
    }

    return bestScore > 0.5 ? bestStrategy : null; // 最低评分要求
  }

  /**
   * 验证数据有效性
   */
  isDataValid(data) {
    return data &&
           data.items &&
           Array.isArray(data.items) &&
           data.items.length > 0 &&
           data.items.some(item => item.title && (item.url || item.link));
  }

  /**
   * 记录成功统计
   */
  recordSuccess(platform, strategy, duration, isFallback = false) {
    if (!this.performance.has(platform)) {
      this.performance.set(platform, new Map());
    }

    const platformPerf = this.performance.get(platform);
    if (!platformPerf.has(strategy)) {
      platformPerf.set(strategy, {
        totalCount: 0,
        successCount: 0,
        totalDuration: 0,
        avgDuration: 0,
        lastSuccess: null
      });
    }

    const stats = platformPerf.get(strategy);
    stats.totalCount++;
    stats.successCount++;
    stats.totalDuration += duration;
    stats.avgDuration = stats.totalDuration / stats.successCount;
    stats.lastSuccess = Date.now();

    // 清除失败记录
    this.failures.delete(`${platform}-${strategy}`);
    this.lastSuccess.set(`${platform}-${strategy}`, Date.now());

    console.log(`📊 统计更新: ${platform}-${strategy} 成功率 ${(stats.successCount / stats.totalCount * 100).toFixed(1)}%`);
  }

  /**
   * 记录失败统计
   */
  recordFailure(platform, strategy, error) {
    const key = `${platform}-${strategy}`;
    const currentFailures = (this.failures.get(key) || 0) + 1;
    this.failures.set(key, currentFailures);

    console.warn(`❌ 失败记录: ${key} - 第 ${currentFailures} 次失败`);
  }

  /**
   * 批量收集多平台
   */
  async collectBatch(platforms, keyword, options = {}) {
    console.log(`🎯 批量收集: ${platforms.join(', ')} - ${keyword}`);

    const results = [];
    const startTime = Date.now();

    for (const platform of platforms) {
      try {
        console.log(`📱 收集平台: ${platform}`);
        const result = await this.collectContent(platform, keyword, options);
        results.push(result);

        // 平台间延迟
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`❌ 平台 ${platform} 收集失败:`, error.message);
        results.push({
          platform,
          keyword,
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }

    return {
      keyword,
      totalPlatforms: platforms.length,
      successfulPlatforms: results.filter(r => r.success).length,
      totalDuration: Date.now() - startTime,
      results,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 获取收集器状态
   */
  getStatus() {
    return {
      rsshub: this.rsshubClient.getStatus(),
      performance: Object.fromEntries(
        Array.from(this.performance.entries()).map(([platform, strategies]) => [
          platform,
          Object.fromEntries(
            Array.from(strategies.entries()).map(([strategy, stats]) => [
              strategy,
              {
                ...stats,
                successRate: stats.totalCount > 0 ? (stats.successCount / stats.totalCount * 100).toFixed(1) + '%' : '0%'
              }
            ])
          )
        ])
      ),
      failures: Object.fromEntries(this.failures),
      platformStrategies: this.platformStrategies
    };
  }
}