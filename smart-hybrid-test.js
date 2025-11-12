#!/usr/bin/env node

/**
 * 智能混合收集器测试脚本
 * 测试RSSHub + Chrome浏览器的智能切换功能
 */

import { MultiPlatformManager } from './src/multi-platform-manager.js';
import yaml from 'js-yaml';
import fs from 'fs/promises';
import path from 'path';

async function testSmartHybridCollection() {
  console.log('🤖 智能混合收集器测试');
  console.log('=' .repeat(80));

  const manager = new MultiPlatformManager({}, 'smart'); // 使用智能模式

  try {
    // 加载配置
    const configPath = path.join(process.cwd(), 'config', 'platforms.yml');
    const configContent = await fs.readFile(configPath, 'utf8');
    const config = yaml.load(configContent);
    manager.config = config;

    // 初始化管理器
    console.log('🔧 初始化智能混合收集管理器...');
    await manager.initialize();

    // 测试RSSHub连接
    console.log('\n📡 测试RSSHub连接...');
    if (manager.hybridCollector && manager.hybridCollector.rsshubClient) {
      const rsshubStatus = await manager.hybridCollector.rsshubClient.testConnection();
      console.log(`RSSHub状态: ${rsshubStatus ? '✅ 连接正常' : '❌ 连接失败'}`);

      if (rsshubStatus) {
        console.log('📋 RSSHub支持的平台:');
        console.log('  • 微博 (weibo)');
        console.log('  • 哔哩哔哩 (bilibili)');
        console.log('  • 知乎 (zhihu)');
      }
    }

    // 测试单个平台收集（优先使用RSSHub的平台）
    console.log('\n🧪 测试微博收集 (应优先使用RSSHub)...');
    const weiboResult = await manager.collectPlatform('weibo', '人工智能', {
      minItems: 5
    });

    if (weiboResult.success) {
      console.log('✅ 微博收集测试成功');
      console.log(`   策略: ${weiboResult.strategy}`);
      console.log(`   原始内容: ${weiboResult.data.raw_contents.length} 条`);
      console.log(`   处理内容: ${weiboResult.data.processed_contents.length} 条`);

      if (weiboResult.data.collection_data) {
        console.log(`   收集源: ${weiboResult.data.collection_data.source}`);
      }
    } else {
      console.log('❌ 微博收集测试失败:', weiboResult.error);
    }

    // 测试B站收集
    console.log('\n🧪 测试哔哩哔哩收集 (应优先使用RSSHub)...');
    const bilibiliResult = await manager.collectPlatform('bilibili', '企业管理', {
      minItems: 5
    });

    if (bilibiliResult.success) {
      console.log('✅ 哔哩哔哩收集测试成功');
      console.log(`   策略: ${bilibiliResult.strategy}`);
      console.log(`   原始内容: ${bilibiliResult.data.raw_contents.length} 条`);
      console.log(`   处理内容: ${bilibiliResult.data.processed_contents.length} 条`);
    } else {
      console.log('❌ 哔哩哔哩收集测试失败:', bilibiliResult.error);
    }

    // 测试需要登录的平台（应该使用浏览器）
    console.log('\n🧪 测试小红书收集 (应使用浏览器)...');
    const xiaohongshuResult = await manager.collectPlatform('xiaohongshu', '企业文化');

    if (xiaohongshuResult.success) {
      console.log('✅ 小红书收集测试成功');
      console.log(`   策略: ${xiaohongshuResult.strategy}`);
      console.log(`   原始内容: ${xiaohongshuResult.data.raw_contents.length} 条`);
      console.log(`   处理内容: ${xiaohongshuResult.data.processed_contents.length} 条`);
    } else {
      console.log('❌ 小红书收集测试失败:', xiaohongshuResult.error);
    }

    // 测试多平台批量收集
    console.log('\n🎯 测试多平台智能批量收集...');
    const platforms = ['weibo', 'bilibili']; // 选择RSSHub支持的平台
    const batchResult = await manager.collectAllPlatforms('人力资源', platforms);

    console.log('\n📊 多平台收集结果汇总:');
    console.log(`• 总平台数: ${batchResult.summary.total_platforms}`);
    console.log(`• 成功平台: ${batchResult.summary.successful_platforms}`);
    console.log(`• 失败平台: ${batchResult.summary.failed_platforms}`);
    console.log(`• 总内容数: ${batchResult.summary.total_contents}`);
    console.log(`• 总耗时: ${batchResult.totalDuration}ms`);

    // 显示各平台策略
    console.log('\n🎯 各平台使用策略:');
    batchResult.results.forEach(result => {
      const platformName = config[result.platform]?.name || result.platform;
      if (result.success) {
        console.log(`✅ ${platformName}: ${result.strategy} (${result.data.raw_contents.length} 条)`);
      } else {
        console.log(`❌ ${platformName}: 失败 - ${result.error}`);
      }
    });

    // 显示收集器状态
    if (manager.hybridCollector) {
      console.log('\n📈 智能收集器状态:');
      const status = manager.hybridCollector.getStatus();

      if (status.performance) {
        console.log('性能统计:');
        Object.entries(status.performance).forEach(([platform, strategies]) => {
          console.log(`  ${platform}:`);
          Object.entries(strategies).forEach(([strategy, stats]) => {
            console.log(`    ${strategy}: 成功率 ${stats.successRate}`);
          });
        });
      }
    }

  } catch (error) {
    console.error('❌ 智能混合收集器测试失败:', error.message);
    console.error('\n💡 可能的解决方案:');
    console.error('1. 确保Chrome浏览器已启动并开启远程调试');
    console.error('2. 检查RSSHub是否在 http://localhost:1200 运行');
    console.error('3. 确认各平台已登录（如需要）');
    console.error('4. 检查网络连接和平台访问');
  } finally {
    // 关闭连接
    await manager.close();
    console.log('\n✅ 智能混合收集器测试完成，浏览器保持运行状态');
  }
}

// 处理命令行参数
const args = process.argv.slice(2);
const keyword = args[0] || '人工智能';
const platforms = args[1] ? args[1].split(',') : ['weibo', 'bilibili', 'xiaohongshu'];

console.log('🚀 智能混合收集器测试');
console.log(`📝 测试关键词: ${keyword}`);
console.log(`📱 测试平台: ${platforms.join(', ')}`);
console.log('=' .repeat(80));

testSmartHybridCollection().catch(console.error);