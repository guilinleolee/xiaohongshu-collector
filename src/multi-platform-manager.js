import { XiaohongshuCollector } from './collectors/xiaohongshu-collector.js';
import { DouyinCollector } from './collectors/douyin-collector.js';
import { WeiboCollector } from './collectors/weibo-collector.js';
import { BilibiliCollector } from './collectors/bilibili-collector.js';
import { KuaishouCollector } from './collectors/kuaishou-collector.js';
import { ContentProcessor } from './processors/content-processor.js';
import { ReportGenerator } from './reporters/report-generator.js';
import { BrowserController } from './browser/browser-controller.js';
import { SmartHybridCollector } from './smart-hybrid-collector.js';

/**
 * 多平台收集管理器
 * 统一管理所有平台的内容收集
 */
export class MultiPlatformManager {
  constructor(config, mode = 'browser') {
    this.config = config;
    this.mode = mode; // 'browser', 'hybrid', 'smart'
    this.browserController = null;
    this.collectors = {};
    this.hybridCollector = null;
    this.processor = null;
    this.reporter = null;
  }

  /**
   * 初始化多平台管理器
   */
  async initialize() {
    try {
      console.log(`🔧 初始化多平台收集管理器 (模式: ${this.mode})...`);

      // 根据模式初始化
      if (this.mode === 'smart' || this.mode === 'hybrid') {
        // 初始化浏览器控制器
        this.browserController = new BrowserController(this.config.chrome);
        await this.browserController.launch(true);

        // 初始化浏览器收集器
        this.collectors = {
          xiaohongshu: new XiaohongshuCollector(this.config, this.browserController),
          douyin: new DouyinCollector(this.config, this.browserController),
          weibo: new WeiboCollector(this.config, this.browserController),
          bilibili: new BilibiliCollector(this.config, this.browserController),
          kuaishou: new KuaishouCollector(this.config, this.browserController)
        };

        // 初始化智能混合收集器
        const browserManager = {
          collectPlatform: (platform, keyword) => this.collectPlatform(platform, keyword)
        };

        this.hybridCollector = new SmartHybridCollector(
          browserManager,
          this.config.rsshub || {}
        );

        console.log('✅ 智能混合收集器初始化完成');
      } else {
        // 传统浏览器模式
        this.browserController = new BrowserController(this.config.chrome);
        await this.browserController.launch(true);

        this.collectors = {
          xiaohongshu: new XiaohongshuCollector(this.config, this.browserController),
          douyin: new DouyinCollector(this.config, this.browserController),
          weibo: new WeiboCollector(this.config, this.browserController),
          bilibili: new BilibiliCollector(this.config, this.browserController),
          kuaishou: new KuaishouCollector(this.config, this.browserController)
        };
      }

      // 初始化内容处理器和报告生成器
      this.processor = new ContentProcessor(this.config);
      this.reporter = new ReportGenerator();

      console.log('✅ 多平台收集管理器初始化完成');
    } catch (error) {
      console.error('❌ 多平台管理器初始化失败:', error.message);
      throw error;
    }
  }

  /**
   * 收集单个平台的内容
   */
  async collectPlatform(platform, keyword, options = {}) {
    if (!this.collectors[platform]) {
      throw new Error(`不支持的平台: ${platform}`);
    }

    console.log(`🚀 开始收集 ${this.config[platform].name} 平台关键词: ${keyword}`);

    try {
      let rawContents, strategy, collectionData;

      if (this.mode === 'smart' && this.hybridCollector) {
        // 使用智能混合收集器
        const hybridResult = await this.hybridCollector.collectContent(platform, keyword, options);
        strategy = hybridResult.strategy;
        collectionData = hybridResult.data;
        rawContents = collectionData.items || [];

        console.log(`📊 ${this.config[platform].name} 智能收集 (${strategy}) 完成: ${rawContents.length} 条原始内容`);

      } else if (this.mode === 'hybrid' && this.hybridCollector) {
        // 使用混合收集器
        const hybridResult = await this.hybridCollector.collectContent(platform, keyword, {
          ...options,
          minItems: options.minItems || 10
        });
        strategy = hybridResult.strategy;
        collectionData = hybridResult.data;
        rawContents = collectionData.items || [];

        console.log(`📊 ${this.config[platform].name} 混合收集 (${strategy}) 完成: ${rawContents.length} 条原始内容`);

      } else {
        // 传统浏览器收集
        strategy = 'browser';
        rawContents = await this.collectors[platform].collect(keyword);
        collectionData = { source: 'browser', items: rawContents };

        console.log(`📊 ${this.config[platform].name} 浏览器收集完成: ${rawContents.length} 条原始内容`);
      }

      // 处理和二次创作
      const processedContents = await this.processor.processContents(
        rawContents,
        keyword,
        this.config[platform].selection
      );
      console.log(`✨ ${this.config[platform].name} 完成 ${processedContents.length} 条内容的二次创作`);

      // 生成平台报告
      const report = await this.reporter.generateKeywordReport({
        platform: this.config[platform].name,
        keyword,
        total_collected: rawContents.length,
        total_processed: processedContents.length,
        contents: processedContents,
        strategy,
        collection_data: collectionData,
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        platform,
        keyword,
        strategy,
        data: {
          raw_contents: rawContents,
          processed_contents: processedContents,
          collection_data: collectionData,
          report
        }
      };

    } catch (error) {
      console.error(`❌ ${this.config[platform].name} 平台收集失败:`, error.message);
      return {
        success: false,
        platform,
        keyword,
        strategy: 'unknown',
        error: error.message
      };
    }
  }

  /**
   * 收集所有平台的内容
   */
  async collectAllPlatforms(keyword) {
    const platforms = ['xiaohongshu', 'douyin', 'weibo', 'bilibili', 'kuaishou'];
    const results = [];

    console.log(`🎯 开始收集所有平台关键词: ${keyword}`);

    for (const platform of platforms) {
      try {
        console.log(`\n📱 正在处理 ${this.config[platform].name} 平台...`);
        const result = await this.collectPlatform(platform, keyword);
        results.push(result);

        // 平台间延迟，避免请求过于频繁
        if (platforms.indexOf(platform) < platforms.length - 1) {
          console.log('⏳ 等待 3 秒后处理下一个平台...');
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } catch (error) {
        console.error(`❌ 平台 ${platform} 收集失败:`, error.message);
        results.push({
          success: false,
          platform,
          keyword,
          error: error.message
        });
      }
    }

    // 生成汇总报告
    const summaryReport = await this.reporter.generateSummaryReport(results);

    // 发送汇总报告到邮箱
    if (options.sendEmail !== false) {
      try {
        console.log('\n📧 发送汇总报告到邮箱...');
        const emailResult = await this.reporter.sendReportByEmail(summaryReport, {
          subject: `${keyword} 多平台收集报告 - ${new Date().toLocaleDateString('zh-CN')}`,
          cc: options.ccEmail
        });

        if (emailResult.success) {
          console.log('✅ 汇总报告已发送到邮箱');
        } else {
          console.log('⚠️ 邮件发送失败，报告已生成');
        }
      } catch (emailError) {
        console.warn('⚠️ 邮件发送出错:', emailError.message);
      }
    }

    return {
      success: true,
      keyword,
      summary: {
        total_platforms: platforms.length,
        successful_platforms: results.filter(r => r.success).length,
        failed_platforms: results.filter(r => !r.success).length,
        total_contents: results.reduce((sum, r) =>
          sum + (r.success ? r.data.processed_contents.length : 0), 0)
      },
      results,
      summary_report: summaryReport,
      email_sent: options.sendEmail !== false
    };
  }

  /**
   * 批量收集所有关键词和平台
   */
  async collectAllKeywordsAllPlatforms() {
    const keywords = this.config.xiaohongshu.search.keywords; // 使用小红书的关键词配置
    const platforms = ['xiaohongshu', 'douyin', 'weibo', 'bilibili', 'kuaishou'];
    const allResults = [];

    console.log(`🎯 开始批量收集 ${keywords.length} 个关键词 × ${platforms.length} 个平台`);

    for (const keyword of keywords) {
      console.log(`\n🔍 处理关键词: ${keyword}`);
      const keywordResult = await this.collectAllPlatforms(keyword);
      allResults.push(keywordResult);

      // 关键词间延迟
      if (keywords.indexOf(keyword) < keywords.length - 1) {
        console.log('⏳ 等待 5 秒后处理下一个关键词...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    // 生成每日总报告
    const dailyReport = await this.generateDailyReport(allResults);

    // 发送每日总报告到邮箱
    if (options.sendEmail !== false) {
      try {
        console.log('\n📧 发送每日总报告到邮箱...');
        const emailResult = await this.reporter.sendDailyReportEmail(dailyReport, {
          cc: options.ccEmail
        });

        if (emailResult.success) {
          console.log('✅ 每日总报告已发送到邮箱');
        } else {
          console.log('⚠️ 邮件发送失败，报告已生成');
        }
      } catch (emailError) {
        console.warn('⚠️ 邮件发送出错:', emailError.message);
      }
    }

    return {
      success: true,
      daily_summary: {
        total_keywords: keywords.length,
        total_platforms: platforms.length,
        total_collections: allResults.reduce((sum, kr) => sum + kr.summary.total_contents, 0),
        generation_time: new Date().toISOString()
      },
      keyword_results: allResults,
      daily_report: dailyReport,
      email_sent: options.sendEmail !== false
    };
  }

  /**
   * 生成每日总报告
   */
  async generateDailyReport(allResults) {
    const platformData = {};

    // 汇总各平台数据
    allResults.forEach(keywordResult => {
      keywordResult.results.forEach(platformResult => {
        if (platformResult.success) {
          const platform = platformResult.platform;
          if (!platformData[platform]) {
            platformData[platform] = {
              name: this.config[platform].name,
              keywords_processed: 0,
              contents_generated: 0,
              total_quality_score: 0
            };
          }

          platformData[platform].keywords_processed++;
          platformData[platform].contents_generated += platformResult.data.processed_contents.length;

          // 计算平均质量分
          const avgScore = platformResult.data.processed_contents.reduce((sum, c) =>
            sum + (c.processed?.qualityScore || 0), 0) / platformResult.data.processed_contents.length;
          platformData[platform].total_quality_score += avgScore;
        }
      });
    });

    // 生成报告数据
    const reportData = {
      platform_results: Object.values(platformData),
      timestamp: new Date().toISOString()
    };

    return await this.reporter.generateDailyReport(reportData);
  }

  /**
   * 列出可用标签页
   */
  async listAvailableTabs() {
    return await this.browserController.listAvailableTabs();
  }

  /**
   * 检查各平台登录状态
   */
  async checkAllLoginStatus() {
    const loginStatus = {};

    for (const [platform, collector] of Object.entries(this.collectors)) {
      try {
        console.log(`🔍 检查 ${this.config[platform].name} 登录状态...`);

        // 尝试切换到对应平台的标签页
        const tabs = await this.browserController.listAvailableTabs();
        const platformTab = tabs.find(tab =>
          tab.url?.includes(platform) ||
          tab.title?.includes(this.config[platform].name)
        );

        if (platformTab) {
          await this.browserController.switchToTab(platformTab.id);
          loginStatus[platform] = await collector.checkLoginStatus();
        } else {
          loginStatus[platform] = {
            isLoggedIn: false,
            hasLoginButton: false,
            error: '未找到对应标签页'
          };
        }
      } catch (error) {
        loginStatus[platform] = {
          isLoggedIn: false,
          error: error.message
        };
      }
    }

    return loginStatus;
  }

  /**
   * 关闭连接
   */
  async close() {
    try {
      if (this.browserController) {
        await this.browserController.close();
        console.log('🔌 多平台管理器连接已关闭');
      }
    } catch (error) {
      console.error('❌ 关闭多平台管理器连接失败:', error.message);
    }
  }
}