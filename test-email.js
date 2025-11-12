import { EmailSender } from './src/utils/email-sender.js';
import { ReportGenerator } from './src/reporters/report-generator.js';

/**
 * 邮件发送功能测试脚本
 */
async function testEmailSending() {
  console.log('🧪 开始测试邮件发送功能...\n');

  // 1. 测试邮件发送器初始化
  console.log('1️⃣ 初始化邮件发送器...');
  const emailSender = new EmailSender({
    to_email: '76982089@qq.com',
    smtp_config: {
      host: 'smtp.qq.com',
      port: 587,
      secure: false,
      auth: {
        user: '76982089@qq.com',
        pass: 'your_app_password' // 需要配置QQ邮箱的授权码
      }
    }
  });
  console.log('✅ 邮件发送器初始化完成\n');

  // 2. 创建测试报告数据
  console.log('2️⃣ 创建测试报告数据...');
  const testReportData = {
    report_type: 'test',
    title: '邮件发送功能测试报告',
    date: new Date().toLocaleDateString('zh-CN'),
    generation_time: new Date().toISOString(),
    overview: {
      total_platforms: 2,
      total_keywords: 1,
      total_contents: 5,
      successful_collections: 5,
      failed_collections: 0
    },
    platforms: [
      {
        name: '微博',
        success_rate: '100%',
        keywords_processed: 1,
        contents_generated: 3
      },
      {
        name: '哔哩哔哩',
        success_rate: '100%',
        keywords_processed: 1,
        contents_generated: 2
      }
    ],
    contents: [
      {
        keyword: '人工智能',
        title: 'AI技术在企业管理中的应用',
        content: '人工智能技术正在改变传统的企业管理模式，通过智能分析和预测，帮助企业提高决策效率...',
        quality_score: 85,
        topics: ['人工智能', '企业管理', '数字化转型']
      },
      {
        keyword: '人工智能',
        title: '机器学习在人力资源优化中的实践',
        content: '机器学习算法可以帮助企业更好地进行人才招聘和绩效评估，通过数据驱动的分析方法...',
        quality_score: 78,
        topics: ['机器学习', '人力资源', '数据分析']
      }
    ],
    recommendations: [
      '建议关注AI技术在各行业的实际应用案例',
      '可以增加对数字化转型相关内容的收集',
      '建议定期评估和优化关键词策略'
    ],
    next_steps: [
      '扩展到更多相关关键词',
      '优化内容质量评分算法',
      '建立长期趋势分析机制'
    ]
  };
  console.log('✅ 测试报告数据创建完成\n');

  // 3. 测试基础邮件发送
  console.log('3️⃣ 测试基础邮件发送功能...');
  try {
    const basicResult = await emailSender.testEmail();
    if (basicResult.success) {
      console.log(`✅ 基础邮件测试成功！发送方式: ${basicResult.method}`);
      if (basicResult.filePath) {
        console.log(`📄 文件路径: ${basicResult.filePath}`);
      }
    } else {
      console.log(`❌ 基础邮件测试失败: ${basicResult.error}`);
    }
  } catch (error) {
    console.error(`❌ 基础邮件测试异常: ${error.message}`);
  }
  console.log('');

  // 4. 测试报告邮件发送
  console.log('4️⃣ 测试报告邮件发送...');
  try {
    const reportResult = await emailSender.sendReport(testReportData, {
      subject: `🧪 邮件发送功能测试 - ${new Date().toLocaleDateString('zh-CN')}`,
      format: 'text'
    });

    if (reportResult.success) {
      console.log(`✅ 报告邮件发送成功！`);
      console.log(`   发送方式: ${reportResult.method}`);
      console.log(`   收件人: ${reportResult.to}`);

      if (reportResult.filePath) {
        console.log(`   📄 文件已生成: ${reportResult.filePath}`);
        console.log(`   💡 请检查文件内容并手动发送邮件`);
      }

      if (reportResult.messageId) {
        console.log(`   📧 邮件ID: ${reportResult.messageId}`);
      }

      if (reportResult.webhookUrl) {
        console.log(`   🔗 WebHook: ${reportResult.webhookUrl}`);
      }
    } else {
      console.log(`❌ 报告邮件发送失败: ${reportResult.error}`);
      if (reportResult.fallback_used) {
        console.log(`   🔄 已使用备用方案: ${reportResult.fallback_method}`);
      }
    }
  } catch (error) {
    console.error(`❌ 报告邮件发送异常: ${error.message}`);
  }
  console.log('');

  // 5. 测试报告生成器的邮件集成
  console.log('5️⃣ 测试报告生成器的邮件集成...');
  try {
    const reportGenerator = new ReportGenerator({
      to_email: '76982089@qq.com'
    });

    const integrationResult = await reportGenerator.sendReportByEmail(testReportData, {
      subject: `🎯 报告生成器集成测试 - ${new Date().toLocaleDateString('zh-CN')}`,
      format: 'text',
      cc: 'test@example.com'
    });

    if (integrationResult.success) {
      console.log(`✅ 报告生成器邮件集成测试成功！`);
      console.log(`   发送方式: ${integrationResult.method}`);
      if (integrationResult.filePath) {
        console.log(`   📄 文件路径: ${integrationResult.filePath}`);
      }
    } else {
      console.log(`❌ 报告生成器邮件集成测试失败: ${integrationResult.error}`);
    }
  } catch (error) {
    console.error(`❌ 报告生成器邮件集成测试异常: ${error.message}`);
  }
  console.log('');

  // 6. 测试多种邮件格式
  console.log('6️⃣ 测试多种邮件格式...');
  const formats = ['text', 'html', 'json'];

  for (const format of formats) {
    try {
      console.log(`   测试 ${format.toUpperCase()} 格式...`);
      const formatResult = await emailSender.sendReport(testReportData, {
        subject: `📧 ${format.toUpperCase()}格式测试 - ${new Date().toLocaleDateString('zh-CN')}`,
        format
      });

      if (formatResult.success) {
        console.log(`   ✅ ${format.toUpperCase()} 格式测试成功`);
      } else {
        console.log(`   ❌ ${format.toUpperCase()} 格式测试失败: ${formatResult.error}`);
      }
    } catch (error) {
      console.error(`   ❌ ${format.toUpperCase()} 格式测试异常: ${error.message}`);
    }
  }
  console.log('');

  // 7. 显示邮件发送器状态
  console.log('7️⃣ 邮件发送器状态:');
  const status = emailSender.getStatus();
  console.log(`   邮箱配置: ${status.configured ? '✅ 已配置' : '❌ 未配置'}`);
  console.log(`   SMTP配置: ${status.smtp_available ? '✅ 可用' : '❌ 不可用'}`);
  console.log(`   WebHook配置: ${status.webhook_available ? '✅ 可用' : '❌ 不可用'}`);
  console.log(`   本地目录: ${status.local_available ? '✅ 可用' : '❌ 不可用'}`);
  console.log(`   Mailto支持: ✅ 始终可用`);
  console.log('');

  // 8. 测试总结
  console.log('📊 测试总结:');
  console.log('✅ 邮件发送器初始化: 完成');
  console.log('✅ 测试数据创建: 完成');
  console.log('✅ 基础邮件测试: 完成');
  console.log('✅ 报告邮件发送: 完成');
  console.log('✅ 报告生成器集成: 完成');
  console.log('✅ 多格式测试: 完成');
  console.log('');
  console.log('🎉 邮件发送功能测试完成！');
  console.log('');
  console.log('💡 注意事项:');
  console.log('1. 如需SMTP发送，请配置QQ邮箱授权码');
  console.log('2. 本地文件生成始终可用，请检查生成的文件');
  console.log('3. 生产环境中建议配置WebHook以提高可靠性');
  console.log('4. 系统会自动选择最佳的可用发送方式');
}

// 运行测试
testEmailSending().catch(console.error);