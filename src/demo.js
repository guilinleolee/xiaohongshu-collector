#!/usr/bin/env node

/**
 * 小红书收集器演示脚本
 * 用于测试和展示功能
 */

import { XiaohongshuSkill } from './index.js';

async function runDemo() {
  console.log('🎯 小红书内容收集器演示开始\n');

  const skill = new XiaohongshuSkill();

  try {
    // 初始化
    console.log('🔧 正在初始化收集器...');
    await skill.initialize();

    // 演示单关键词收集
    console.log('\n📝 开始演示：收集"人力资源"相关内容');
    const result = await skill.collectContent('人力资源');

    // 显示结果
    console.log('\n✅ 收集完成！结果如下：');
    console.log('=' .repeat(50));

    // 格式化输出
    const { ReportGenerator } = await import('./reporters/report-generator.js');
    const reporter = new ReportGenerator();
    const formattedReport = reporter.formatReportAsText(result.data, 'keyword');

    console.log(formattedReport);

    console.log('\n' + '=' .repeat(50));
    console.log('🎉 演示完成！');

  } catch (error) {
    console.error('❌ 演示过程中出现错误：');
    console.error(error.message);
    console.error('\n💡 可能的解决方案：');
    console.error('1. 确保Chrome浏览器已打开');
    console.error('2. 检查网络连接');
    console.error('3. 确认小红书网站可正常访问');
    console.error('4. 检查Chrome DevTools Protocol是否可用');
  }
}

// 运行演示
runDemo().catch(console.error);