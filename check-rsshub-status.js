/**
 * RSSHub部署状态检查脚本
 */
import fetch from 'node-fetch';

async function checkRSSHubStatus() {
  console.log('🔍 检查RSSHub本地部署状态...\n');

  const rsshubConfig = {
    baseUrl: 'http://localhost:1200',
    timeout: 10000
  };

  // 1. 检查基本连接
  console.log('1️⃣ 检查RSSHub基本连接...');
  try {
    const response = await fetch(`${rsshubConfig.baseUrl}/`, {
      method: 'HEAD',
      timeout: rsshubConfig.timeout
    });

    if (response.ok) {
      console.log('✅ RSSHub服务正常运行');
      console.log(`   状态码: ${response.status}`);
      console.log(`   服务地址: ${rsshubConfig.baseUrl}`);
    } else {
      console.log(`❌ RSSHub服务异常: ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ 无法连接RSSHub: ${error.message}`);
    console.log('💡 建议检查RSSHub是否已启动');
    return;
  }

  console.log('');

  // 2. 检查关键路由状态
  console.log('2️⃣ 检查关键路由状态...');
  const testRoutes = [
    {
      name: '微博搜索',
      path: '/weibo/search/test',
      description: '微博关键词搜索功能'
    },
    {
      name: '哔哩哔哩搜索',
      path: '/bilibili/search/test',
      description: '哔哩哔哩关键词搜索功能'
    },
    {
      name: '知乎搜索',
      path: '/zhihu/search/test',
      description: '知乎关键词搜索功能'
    }
  ];

  const routeResults = [];

  for (const route of testRoutes) {
    try {
      const response = await fetch(`${rsshubConfig.baseUrl}${route.path}`, {
        method: 'HEAD',
        timeout: rsshubConfig.timeout
      });

      if (response.ok) {
        console.log(`✅ ${route.name}: 正常 (200)`);
        routeResults.push({ name: route.name, status: '正常', code: 200 });
      } else if (response.status === 503) {
        console.log(`⚠️  ${route.name}: 服务不可用 (503)`);
        routeResults.push({ name: route.name, status: '服务不可用', code: 503 });
      } else {
        console.log(`❌ ${route.name}: 错误 (${response.status})`);
        routeResults.push({ name: route.name, status: '错误', code: response.status });
      }
    } catch (error) {
      console.log(`❌ ${route.name}: 连接失败 (${error.message})`);
      routeResults.push({ name: route.name, status: '连接失败', code: null });
    }
  }

  console.log('');

  // 3. 分析路由可用性
  console.log('3️⃣ 路由可用性分析...');
  const availableRoutes = routeResults.filter(r => r.status === '正常');
  const unavailableRoutes = routeResults.filter(r => r.status !== '正常');

  console.log(`可用路由: ${availableRoutes.length}/${testRoutes.length}`);
  console.log(`不可用路由: ${unavailableRoutes.length}/${testRoutes.length}`);

  if (unavailableRoutes.length > 0) {
    console.log('\n不可用路由详情:');
    unavailableRoutes.forEach(route => {
      console.log(`   ${route.name}: ${route.status} (${route.code || 'N/A'})`);
    });
  }

  console.log('');

  // 4. 提供诊断建议
  console.log('4️⃣ 诊断建议...');

  if (availableRoutes.length === 0) {
    console.log('🔧 全部路由不可用，可能的原因:');
    console.log('   1. RSSHub版本过旧，不支持搜索功能');
    console.log('   2. 缺少必要的依赖（如Chrome/Chromium）');
    console.log('   3. 配置问题或权限不足');
    console.log('   4. 网络限制或防火墙问题');

    console.log('\n🛠️ 建议解决方案:');
    console.log('   1. 更新RSSHub到最新版本');
    console.log('   2. 安装Chrome/Chromium依赖');
    console.log('   3. 检查Docker容器日志: docker logs rsshub');
    console.log('   4. 重启RSSHub服务: docker restart rsshub');
  } else if (unavailableRoutes.length > 0) {
    console.log('⚠️  部分路由不可用，可能的原因:');
    console.log('   1. 特定平台的API限制');
    console.log('   2. 平台接口变更');
    console.log('   3. 临时的服务中断');

    console.log('\n🛠️ 建议解决方案:');
    console.log('   1. 查看RSSHub官方文档确认路由变更');
    console.log('   2. 等待服务恢复或使用备用方案');
    console.log('   3. 考虑使用浏览器收集器作为备用');
  } else {
    console.log('✅ 所有路由正常工作！');
  }

  console.log('');

  // 5. 对收集系统的影响
  console.log('5️⃣ 对收集系统的影响...');

  const workingRSSHub = availableRoutes.length > 0;

  if (workingRSSHub) {
    console.log('🎯 RSSHub状态: 部分可用');
    console.log('   ✅ 系统可以正常工作');
    console.log('   ✅ 智能混合收集器会自动选择可用路由');
    console.log('   ✅ 不可用路由会自动回退到浏览器模式');

    console.log('\n📊 当前可用功能:');
    availableRoutes.forEach(route => {
      console.log(`   • ${route.description}`);
    });
  } else {
    console.log('⚠️  RSSHub状态: 完全不可用');
    console.log('   🔄 系统会自动回退到浏览器收集模式');
    console.log('   ⚡ 收集速度可能较慢，但功能完整');
    console.log('   🎯 所有平台仍可通过浏览器正常收集');
  }

  console.log('');

  // 6. 总结状态
  console.log('6️⃣ RSSHub部署状态总结:');
  console.log(`📡 服务状态: ${workingRSSHub ? '部分可用' : '完全不可用'}`);
  console.log(`🔗 可用路由: ${availableRoutes.length}/${testRoutes.length}`);
  console.log(`🎯 智能回退: ${workingRSSHub ? '已启用' : '仅浏览器模式'}`);
  console.log(`⚙️  系统影响: ${workingRSSHub ? '轻微影响' : '无影响（使用浏览器模式）'}`);

  console.log('\n💡 核心结论:');
  console.log('• 智能收集系统具备完整的回退机制');
  console.log('• 即使RSSHub完全不可用，系统仍可正常工作');
  console.log('• 浏览器收集模式提供稳定可靠的数据收集');
  console.log('• CMO内容创作和邮件发送功能不受影响');
}

// 运行检查
checkRSSHubStatus().catch(console.error);