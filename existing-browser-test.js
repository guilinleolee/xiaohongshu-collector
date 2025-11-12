#!/usr/bin/env node

/**
 * 测试使用现有浏览器的功能
 * 这个脚本专门测试连接到已打开并登录的Chrome浏览器
 */

import { XiaohongshuSkill } from './src/index.js';

async function testWithExistingBrowser() {
  console.log('🎯 测试使用现有浏览器功能');
  console.log('=' .repeat(60));

  const skill = new XiaohongshuSkill();

  try {
    console.log('📋 使用说明:');
    console.log('1. 确保Chrome浏览器已启动');
    console.log('2. 确保Chrome开启了远程调试: --remote-debugging-port=9222');
    console.log('3. 确保已登录小红书账号');
    console.log('4. 可以打开小红书页面或任何其他页面\n');

    // 初始化Skill
    console.log('🔧 正在初始化小红书收集器Skill...');
    await skill.initialize();

    // 测试浏览器连接和登录检测
    console.log('\n🔍 测试浏览器连接和登录状态检测...');

    // 这里只测试浏览器连接，不执行完整收集
    const browserController = skill.browserController;

    // 列出所有可用标签页
    console.log('📋 扫描现有浏览器标签页:');
    const tabs = await browserController.listAvailableTabs();

    if (tabs.length === 0) {
      console.log('❌ 没有找到可用的浏览器标签页');
      console.log('💡 请确保:');
      console.log('   - Chrome浏览器已启动');
      console.log('   - 开启了远程调试端口9222');
      console.log('   - 至少打开了一个网页标签页');
      return;
    }

    console.log(`\n✅ 找到 ${tabs.length} 个可用标签页`);

    // 测试登录状态检测
    for (const tab of tabs.slice(0, 3)) {  // 只测试前3个标签页
      console.log(`\n🔍 测试标签页: ${tab.title || '无标题'}`);

      try {
        // 切换到该标签页
        await browserController.switchToTab(tab.id);

        // 检测登录状态
        const loginStatus = await browserController.checkLoginStatus('xiaohongshu');

        console.log(`   📍 当前页面: ${tab.url}`);
        console.log(`   🔐 登录状态: ${loginStatus.isLoggedIn ? '✅ 已登录' : '❌ 未登录'}`);

        if (loginStatus.isLoggedIn) {
          console.log('   🎉 太好了！发现已登录的标签页，可以开始收集内容');

          // 如果当前不是小红书页面，询问是否导航
          if (!tab.url.includes('xiaohongshu.com')) {
            console.log('   🌐 当前不是小红书页面，将导航到小红书首页...');
            await browserController.navigate('https://www.xiaohongshu.com');
            await browserController.waitForTimeout(3000);
          }

          // 执行一个简单的测试搜索
          console.log('   🧪 执行测试搜索（人力资源）...');
          await browserController.type('input[placeholder*="搜索"]', '人力资源');
          await browserController.waitForTimeout(2000);

          // 尝试提交搜索
          const searchButtons = await browserController.executeScript(`
            return Array.from(document.querySelectorAll('button, [role="button"]'))
              .filter(btn => btn.textContent.includes('搜索') || btn.type === 'submit')
              .map(btn => ({ text: btn.textContent, tagName: btn.tagName }));
          `);

          if (searchButtons.length > 0) {
            console.log(`   🔍 找到搜索按钮: ${searchButtons[0].text}`);
            // 这里可以执行搜索，但为了测试先不执行
            console.log('   ✅ 搜索功能可用，准备就绪！');
          } else {
            console.log('   ⚠️ 未找到搜索按钮，可能需要手动操作');
          }

          break; // 找到已登录的标签页后就停止测试
        }

      } catch (error) {
        console.log(`   ❌ 测试失败: ${error.message}`);
      }
    }

    console.log('\n🎯 测试建议:');
    console.log('1. 如果找到已登录的小红书标签页，可以直接使用Claude Code调用:');
    console.log('   "启动小红书内容收集器，搜索关键词：人工智能"');
    console.log('2. 如果没有登录，请先在浏览器中登录小红书账号');
    console.log('3. 确保小红书页面可以正常访问和搜索');

  } catch (error) {
    console.error('❌ 测试过程中出错:', error.message);
    console.error('\n💡 可能的解决方案:');
    console.error('1. 检查Chrome是否启动: chrome --remote-debugging-port=9222');
    console.error('2. 确认小红书网站可以正常访问');
    console.error('3. 检查网络连接状态');
  } finally {
    // 注意：不关闭浏览器连接，保持浏览器继续运行
    console.log('\n✅ 测试完成，浏览器保持运行状态');
  }
}

// 添加一些帮助信息
console.log('🚀 现有浏览器连接测试');
console.log('这个测试将验证是否可以成功连接到您已打开的Chrome浏览器');
console.log('并检测小红书的登录状态。\n');

testWithExistingBrowser().catch(console.error);