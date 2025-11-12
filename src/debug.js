#!/usr/bin/env node

/**
 * 调试脚本 - 用于检查小红书页面结构
 */

import { BrowserController } from './browser/browser-controller.js';

async function debugPageStructure() {
  console.log('🔍 开始调试小红书页面结构...\n');

  const browser = new BrowserController();

  try {
    await browser.launch();
    await browser.navigate('https://www.xiaohongshu.com');
    await browser.waitForTimeout(5000);

    console.log('📝 检查页面基本信息...');

    // 检查页面基本信息
    const pageInfo = await browser.executeScript(`
      try {
        return {
          title: document.title,
          url: window.location.href,
          readyState: document.readyState
        };
      } catch (error) {
        return { error: error.message };
      }
    `);

    console.log(`📄 页面标题: ${pageInfo.title}`);
    console.log(`🌐 当前URL: ${pageInfo.url}`);
    console.log(`📋 页面状态: ${pageInfo.readyState}`);

    // 检查是否有登录或验证页面
    const hasLoginForm = await browser.executeScript(`
      try {
        return document.querySelector('input[type="password"], button[type="submit"], .login, .auth') !== null;
      } catch (error) {
        return false;
      }
    `);

    if (hasLoginForm) {
      console.log('⚠️ 检测到登录或验证页面，可能需要手动登录');
    }

    // 等待用户手动登录（如果需要）
    if (hasLoginForm) {
      console.log('⏳ 等待30秒，请手动登录小红书...');
      await browser.waitForTimeout(30000);
    }

    console.log('\n🔍 检查搜索相关元素...');

    // 检查搜索框
    const searchInputs = await browser.executeScript(`
      try {
        return Array.from(document.querySelectorAll('input')).map(input => ({
          placeholder: input.placeholder || '',
          className: input.className || '',
          id: input.id || '',
          type: input.type || ''
        }));
      } catch (error) {
        return [];
      }
    `);

    console.log(`📝 找到 ${searchInputs.length} 个输入框`);

    const searchInput = searchInputs.find(input =>
      input.placeholder && (input.placeholder.includes('搜索') || input.placeholder.includes('search'))
    );

    if (searchInput) {
      console.log('✅ 找到搜索框:');
      console.log(`   placeholder: ${searchInput.placeholder}`);
      console.log(`   className: ${searchInput.className}`);
      console.log(`   id: ${searchInput.id}`);
    } else {
      console.log('❌ 未找到搜索框，尝试其他方法...');

      // 列出所有输入框
      searchInputs.forEach((input, index) => {
        console.log(`${index + 1}. placeholder: "${input.placeholder}" | className: "${input.className}"`);
      });
    }

    // 检查按钮
    const buttons = await browser.executeScript(`
      try {
        return Array.from(document.querySelectorAll('button, [role="button"]')).map(btn => ({
          text: btn.textContent ? btn.textContent.trim() : '',
          className: btn.className || '',
          id: btn.id || '',
          type: btn.type || ''
        }));
      } catch (error) {
        return [];
      }
    `);

    console.log(`\n🔘 找到 ${buttons.length} 个按钮`);

    if (searchInput) {
      console.log('\n🚀 尝试执行搜索...');

      // 构建搜索框选择器
      let searchSelector = '';
      if (searchInput.id) {
        searchSelector = `#${searchInput.id}`;
      } else if (searchInput.className) {
        searchSelector = `.${searchInput.className.split(' ').join('.')}`;
      } else {
        searchSelector = 'input[placeholder*="搜索"]';
      }

      try {
        await browser.type(searchSelector, '人力资源');
        await browser.waitForTimeout(2000);

        // 查找并点击搜索按钮
        const searchButton = buttons.find(btn =>
          btn.text.includes('搜索') || btn.type === 'submit' || btn.text.includes('Search')
        );

        if (searchButton) {
          let buttonSelector = '';
          if (searchButton.id) {
            buttonSelector = `#${searchButton.id}`;
          } else if (searchButton.className) {
            buttonSelector = `.${searchButton.className.split(' ').join('.')}`;
          } else {
            buttonSelector = 'button[type="submit"]';
          }

          await browser.click(buttonSelector);
          await browser.waitForTimeout(5000);
          console.log('✅ 搜索执行完成');
        } else {
          console.log('⚠️ 未找到搜索按钮，尝试按回车键');
          await browser.executeScript(`
            document.querySelector('${searchSelector}').dispatchEvent(new KeyboardEvent('keydown', {
              key: 'Enter',
              keyCode: 13,
              which: 13,
              bubbles: true
            }));
          `);
          await browser.waitForTimeout(5000);
        }
      } catch (error) {
        console.error('❌ 搜索执行失败:', error.message);
      }
    }

    // 检查搜索结果
    console.log('\n📊 检查页面内容和可能的搜索结果...');

    const contentAnalysis = await browser.executeScript(`
      try {
        // 查找可能的内容容器
        const possibleSelectors = [
          '[data-testid*="search"]',
          '[class*="search"]',
          '[id*="search"]',
          '[data-testid*="result"]',
          '[class*="result"]',
          '[class*="feed"]',
          '[class*="list"]',
          'article',
          '[role="article"]'
        ];

        const containers = [];
        possibleSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            containers.push({
              selector,
              count: elements.length,
              sample: Array.from(elements).slice(0, 2).map(el => ({
                text: el.textContent ? el.textContent.trim().substring(0, 100) : '',
                className: el.className || ''
              }))
            });
          }
        });

        // 查找链接
        const links = Array.from(document.querySelectorAll('a[href]')).slice(0, 10).map(link => ({
          href: link.href,
          text: link.textContent ? link.textContent.trim().substring(0, 50) : '',
          className: link.className || ''
        }));

        return {
          containers,
          links,
          totalLinks: document.querySelectorAll('a[href]').length,
          pageText: document.body ? document.body.textContent.trim().substring(0, 200) : ''
        };
      } catch (error) {
        return { error: error.message };
      }
    `);

    if (contentAnalysis.containers && contentAnalysis.containers.length > 0) {
      console.log('📦 找到的内容容器:');
      contentAnalysis.containers.forEach(container => {
        console.log(`   ${container.selector}: ${container.count} 个`);
        if (container.sample.length > 0) {
          console.log(`     示例: ${container.sample[0].text.substring(0, 50)}...`);
        }
      });
    }

    console.log(`\n🔗 总链接数: ${contentAnalysis.totalLinks}`);
    console.log('前10个链接:');
    contentAnalysis.links.forEach((link, index) => {
      if (link.text.length > 0) {
        console.log(`   ${index + 1}. ${link.text} -> ${link.href}`);
      }
    });

    console.log(`\n📄 页面文本预览: ${contentAnalysis.pageText.substring(0, 100)}...`);

  } catch (error) {
    console.error('❌ 调试过程中出错:', error.message);
    console.error('错误堆栈:', error.stack);
  } finally {
    await browser.close();
  }
}

debugPageStructure().catch(console.error);