#!/usr/bin/env node

import { XiaohongshuCollector } from './collectors/xiaohongshu-collector.js';
import { ContentProcessor } from './processors/content-processor.js';
import { ReportGenerator } from './reporters/report-generator.js';
import { BrowserController } from './browser/browser-controller.js';
import yaml from 'js-yaml';
import fs from 'fs/promises';
import path from 'path';

/**
 * 小红书内容收集器主入口
 */
class XiaohongshuSkill {
  constructor() {
    this.config = null;
    this.browserController = null;
    this.collector = null;
    this.processor = null;
    this.reporter = null;
  }

  async initialize() {
    try {
      // 加载配置
      await this.loadConfig();

      // 初始化组件
      this.browserController = new BrowserController(this.config.xiaohongshu.chrome);
      this.collector = new XiaohongshuCollector(this.config, this.browserController);
      this.processor = new ContentProcessor(this.config);
      this.reporter = new ReportGenerator();

      console.log('✅ 小红书收集器初始化完成');
    } catch (error) {
      console.error('❌ 初始化失败:', error.message);
      throw error;
    }
  }

  async loadConfig() {
    try {
      const configPath = path.join(process.cwd(), 'config', 'platforms.yml');
      const configContent = await fs.readFile(configPath, 'utf8');
      this.config = yaml.load(configContent);
      console.log('✅ 配置文件加载完成');
    } catch (error) {
      console.error('❌ 配置文件加载失败:', error.message);
      throw error;
    }
  }

  /**
   * 执行完整的内容收集流程
   * @param {string} keyword - 搜索关键词
   * @returns {Object} 处理结果
   */
  async collectContent(keyword) {
    if (!this.config.xiaohongshu.search.keywords.includes(keyword)) {
      throw new Error(`不支持的关键词: ${keyword}`);
    }

    console.log(`🚀 开始收集关键词: ${keyword}`);

    try {
      // 1. 连接到浏览器（优先使用现有实例）
      await this.browserController.launch(true);

      // 2. 检查登录状态
      const loginStatus = await this.browserController.checkLoginStatus('xiaohongshu');
      if (!loginStatus.isLoggedIn) {
        console.log('⚠️ 检测到未登录状态，建议先在浏览器中登录小红书');
        console.log('📝 提示：您可以在现有浏览器中手动登录，然后重新运行此命令');
      } else {
        console.log(`✅ 检测到已登录状态 (${loginStatus.platform})`);
      }

      // 3. 列出可用标签页（调试信息）
      await this.browserController.listAvailableTabs();

      // 4. 收集原始内容
      const rawContents = await this.collector.collect(keyword);
      console.log(`📊 收集到 ${rawContents.length} 条原始内容`);

      // 3. 处理和二次创作
      const processedContents = await this.processor.processContents(rawContents, keyword);
      console.log(`✨ 完成 ${processedContents.length} 条内容的二次创作`);

      // 4. 生成报告
      const report = await this.reporter.generateKeywordReport({
        platform: '小红书',
        keyword,
        total_collected: rawContents.length,
        total_processed: processedContents.length,
        contents: processedContents,
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        keyword,
        data: {
          raw_contents: rawContents,
          processed_contents: processedContents,
          report
        }
      };

    } catch (error) {
      console.error(`❌ 收集关键词 ${keyword} 时出错:`, error.message);
      throw error;
    } finally {
      // 5. 清理资源
      await this.browserController.close();
    }
  }

  /**
   * 批量收集所有关键词的内容
   */
  async collectAllKeywords() {
    const keywords = this.config.xiaohongshu.search.keywords;
    const results = [];

    console.log(`🎯 开始批量收集 ${keywords.length} 个关键词的内容`);

    for (const keyword of keywords) {
      try {
        const result = await this.collectContent(keyword);
        results.push(result);

        // 关键词间延迟，避免请求过于频繁
        if (keywords.indexOf(keyword) < keywords.length - 1) {
          console.log('⏳ 等待 3 秒后处理下一个关键词...');
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } catch (error) {
        console.error(`❌ 关键词 ${keyword} 收集失败:`, error.message);
        results.push({
          success: false,
          keyword,
          error: error.message
        });
      }
    }

    // 生成汇总报告
    const summaryReport = await this.reporter.generateSummaryReport(results);

    return {
      success: true,
      summary: {
        total_keywords: keywords.length,
        successful_keywords: results.filter(r => r.success).length,
        failed_keywords: results.filter(r => !r.success).length,
        total_contents: results.reduce((sum, r) =>
          sum + (r.success ? r.data.processed_contents.length : 0), 0)
      },
      results,
      summary_report: summaryReport
    };
  }
}

// 导出技能实例
export { XiaohongshuSkill };

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  const skill = new XiaohongshuSkill();

  // 处理命令行参数
  const keyword = process.argv[2];

  if (keyword) {
    skill.initialize().then(() => {
      return skill.collectContent(keyword);
    }).then(result => {
      console.log('\n🎉 收集完成!');
      console.log('处理结果:', JSON.stringify(result, null, 2));
    }).catch(error => {
      console.error('💥 执行失败:', error.message);
      process.exit(1);
    });
  } else {
    console.log(`
🎯 小红书内容收集器使用说明:

单一关键词收集:
  node src/index.js "人力资源"

批量收集所有关键词:
  node src/index.js all

支持的关键词: ${['人力资源', '企业管理', '企业文化', '人工智能'].join(', ')}
    `);
  }
}