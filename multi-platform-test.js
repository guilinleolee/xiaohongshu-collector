#!/usr/bin/env node

/**
 * 多平台收集器测试脚本
 * 测试所有平台的内容收集功能
 */

import { MultiPlatformManager } from './src/multi-platform-manager.js';
import yaml from 'js-yaml';
import fs from 'fs/promises';
import path from 'path';

async function testMultiPlatformCollection() {
  console.log('🎯 多平台内容收集器测试');
  console.log('=' .repeat(80));

  const manager = new MultiPlatformManager();

  try {
    // 加载配置
    const configPath = path.join(process.cwd(), 'config', 'platforms.yml');
    const configContent = await fs.readFile(configPath, 'utf8');
    const config = yaml.load(configContent);
    manager.config = config;

    // 初始化管理器
    console.log('🔧 初始化多平台收集管理器...');
    await manager.initialize();

    // 检查登录状态
    console.log('\n🔍 检查各平台登录状态...');
    const loginStatus = await manager.checkAllLoginStatus();

    console.log('\n📋 登录状态汇总:');
    const platforms = ['xiaohongshu', 'douyin', 'weibo', 'bilibili', 'kuaishou'];
    const platformNames = {
      xiaohongshu: '小红书',
      douyin: '抖音',
      weibo: '微博',
      bilibili: '哔哩哔哩',
      kuaishou: '快手'
    };

    platforms.forEach(platform => {
      const status = loginStatus[platform];
      const name = platformNames[platform];
      if (status.isLoggedIn) {
        console.log(`✅ ${name}: 已登录`);
      } else {
        console.log(`⚠️ ${name}: 未登录${status.error ? ' - ' + status.error : ''}`);
      }
    });

    // 列出可用标签页
    console.log('\n📋 可用浏览器标签页:');
    await manager.listAvailableTabs();

    // 测试单个平台收集
    console.log('\n🧪 测试单个平台收集 (小红书 - 人力资源)...');
    const singlePlatformResult = await manager.collectPlatform('xiaohongshu', '人力资源');

    if (singlePlatformResult.success) {
      console.log('✅ 单平台收集测试成功');
      console.log(`   原始内容: ${singlePlatformResult.data.raw_contents.length} 条`);
      console.log(`   处理内容: ${singlePlatformResult.data.processed_contents.length} 条`);
    } else {
      console.log('❌ 单平台收集测试失败:', singlePlatformResult.error);
    }

    // 测试多平台收集
    console.log('\n🎯 测试多平台收集 (人力资源)...');
    const multiPlatformResult = await manager.collectAllPlatforms('人力资源');

    console.log('\n📊 多平台收集结果汇总:');
    console.log(`• 总平台数: ${multiPlatformResult.summary.total_platforms}`);
    console.log(`• 成功平台: ${multiPlatformResult.summary.successful_platforms}`);
    console.log(`• 失败平台: ${multiPlatformResult.summary.failed_platforms}`);
    console.log(`• 总内容数: ${multiPlatformResult.summary.total_contents}`);

    // 显示各平台结果
    multiPlatformResult.results.forEach(result => {
      const platformName = platformNames[result.platform];
      if (result.success) {
        console.log(`✅ ${platformName}: ${result.data.processed_contents.length} 条内容`);
      } else {
        console.log(`❌ ${platformName}: ${result.error}`);
      }
    });

    // 生成汇总报告
    if (multiPlatformResult.summary_report) {
      console.log('\n📋 汇总报告:');
      const { ReportGenerator } = await import('./src/reporters/report-generator.js');
      const reporter = new ReportGenerator();
      const formattedReport = reporter.formatReportAsText(multiPlatformResult.summary_report, 'summary');
      console.log(formattedReport);
    }

  } catch (error) {
    console.error('❌ 多平台测试过程中出错:', error.message);
    console.error('\n💡 可能的解决方案:');
    console.error('1. 确保Chrome浏览器已启动并开启远程调试');
    console.error('2. 确保各平台已登录');
    console.error('3. 检查网络连接和平台访问');
    console.error('4. 验证Chrome DevTools Protocol是否可用');
  } finally {
    // 关闭连接
    await manager.close();
    console.log('\n✅ 多平台测试完成，浏览器保持运行状态');
  }
}

// 处理命令行参数
const args = process.argv.slice(2);
const keyword = args[0] || '人力资源';
const platform = args[1] || null;

console.log('🚀 多平台内容收集器测试');
console.log(`📝 测试关键词: ${keyword}`);
if (platform) {
  console.log(`🎯 指定平台: ${platform}`);
}
console.log('=' .repeat(80));

testMultiPlatformCollection().catch(console.error);