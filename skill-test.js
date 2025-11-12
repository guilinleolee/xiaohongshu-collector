#!/usr/bin/env node

/**
 * Skill测试脚本 - 模拟在Claude Code中的调用
 */

import { XiaohongshuSkill } from './src/index.js';

async function testSkillCall(keyword = "人力资源") {
  console.log(`🤖 Claude Code Skill 调用测试`);
  console.log(`📝 执行命令: 启动小红书内容收集器，搜索关键词：${keyword}`);
  console.log('=' .repeat(60));

  const skill = new XiaohongshuSkill();

  try {
    // 初始化Skill
    console.log('🔧 正在初始化小红书收集器Skill...');
    await skill.initialize();

    // 执行收集任务
    console.log(`🚀 开始执行关键词收集: ${keyword}`);
    const result = await skill.collectContent(keyword);

    // 显示结果
    console.log('\n✅ Skill执行完成！');
    console.log('📊 收集结果统计:');
    console.log(`   • 关键词: ${result.keyword}`);
    console.log(`   • 成功状态: ${result.success ? '成功' : '失败'}`);
    console.log(`   • 原始内容: ${result.data.raw_contents.length} 条`);
    console.log(`   • 处理内容: ${result.data.processed_contents.length} 条`);

    if (result.data.processed_contents.length > 0) {
      console.log('\n📝 处理后的内容预览:');
      result.data.processed_contents.slice(0, 2).forEach((content, index) => {
        console.log(`\n${index + 1}. ${content.processed.title}`);
        console.log(`   质量分: ${content.processed.qualityScore}`);
        console.log(`   内容: ${content.processed.content.substring(0, 100)}...`);
        console.log(`   话题: ${content.processed.topics.slice(0, 5).join(', ')}`);
      });
    }

    // 生成格式化报告
    const { ReportGenerator } = await import('./src/reporters/report-generator.js');
    const reporter = new ReportGenerator();
    const formattedReport = reporter.formatReportAsText(result.data, 'keyword');

    console.log('\n' + '=' .repeat(60));
    console.log('📋 完整报告:');
    console.log(formattedReport);

    return result;

  } catch (error) {
    console.error('❌ Skill执行失败:', error.message);
    console.error('\n💡 可能的解决方案:');
    console.error('1. 确保Chrome浏览器已启动并开启远程调试');
    console.error('2. 检查网络连接和小红书网站访问');
    console.error('3. 验证Chrome DevTools Protocol是否可用');
    return { success: false, error: error.message };
  }
}

// 处理命令行参数
const keyword = process.argv[2] || "人力资源";

console.log(`🎯 测试命令: node skill-test.js "${keyword}"`);
console.log('相当于在Claude Code中说: "启动小红书内容收集器，搜索关键词：' + keyword + '"\n');

testSkillCall(keyword).then(result => {
  console.log('\n🎉 测试完成！');
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('💥 测试过程中出现严重错误:', error);
  process.exit(1);
});