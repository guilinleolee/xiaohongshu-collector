import { EmailSender } from './src/utils/email-sender.js';
import { emailConfig } from './config/email-config.js';

/**
 * SMTP邮件发送测试脚本
 */
async function testSMTPEmailSending() {
  console.log('🧪 开始测试SMTP邮件发送功能...\n');

  // 1. 初始化邮件发送器（使用QQ邮箱配置）
  console.log('1️⃣ 初始化SMTP邮件发送器...');
  const emailSender = new EmailSender({
    ...emailConfig,
    to_email: '76982089@qq.com'
  });
  console.log('✅ SMTP邮件发送器初始化完成');
  console.log(`   SMTP服务器: ${emailConfig.smtp_host}:${emailConfig.smtp_port}`);
  console.log(`   发件人: ${emailConfig.email_user}`);
  console.log(`   收件人: ${emailConfig.to_email}`);
  console.log('');

  // 2. 测试基础SMTP邮件发送
  console.log('2️⃣ 测试基础SMTP邮件发送...');
  try {
    const basicResult = await emailSender.testEmail();

    if (basicResult.success) {
      console.log('✅ SMTP邮件测试成功！');
      console.log(`   发送方式: ${basicResult.method}`);
      console.log(`   收件人: ${basicResult.to}`);

      if (basicResult.messageId) {
        console.log(`   📧 邮件ID: ${basicResult.messageId}`);
      }

      if (basicResult.filePath) {
        console.log(`   📄 备份文件: ${basicResult.filePath}`);
      }

      if (basicResult.webhookUrl) {
        console.log(`   🔗 WebHook: ${basicResult.webhookUrl}`);
      }
    } else {
      console.log(`❌ SMTP邮件测试失败: ${basicResult.error}`);
      if (basicResult.fallback_used) {
        console.log(`   🔄 已使用备用方案: ${basicResult.fallback_method}`);
      }
    }
  } catch (error) {
    console.error(`❌ SMTP邮件测试异常: ${error.message}`);
  }
  console.log('');

  // 3. 创建并发送测试报告
  console.log('3️⃣ 创建并发送测试报告...');
  const testReportData = {
    title: 'SMTP邮件发送功能测试报告',
    date: new Date().toLocaleDateString('zh-CN'),
    generation_time: new Date().toISOString(),
    overview: {
      total_platforms: 5,
      total_keywords: 4,
      total_contents: 25,
      successful_collections: 23,
      failed_collections: 2
    },
    platforms: [
      {
        name: '小红书',
        success_rate: '95%',
        keywords_processed: 4,
        contents_generated: 8
      },
      {
        name: '抖音',
        success_rate: '88%',
        keywords_processed: 4,
        contents_generated: 6
      },
      {
        name: '微博',
        success_rate: '92%',
        keywords_processed: 4,
        contents_generated: 5
      },
      {
        name: '哔哩哔哩',
        success_rate: '96%',
        keywords_processed: 4,
        contents_generated: 4
      },
      {
        name: '快手',
        success_rate: '85%',
        keywords_processed: 4,
        contents_generated: 2
      }
    ],
    contents: [
      {
        keyword: '人工智能',
        title: 'AI技术在企业管理中的最新应用',
        content: '人工智能技术正在revolutionary地改变传统的企业管理模式。通过机器学习和大数据分析，企业能够更好地预测市场趋势、优化资源配置，并提高决策效率...',
        quality_score: 92,
        topics: ['人工智能', '企业管理', '数字化转型', '机器学习'],
        original_comments: 156,
        author: '科技前沿'
      },
      {
        keyword: '人力资源',
        title: '2024年人力资源管理趋势：数字化转型与AI赋能',
        content: '人力资源管理正在经历前所未有的变革。从传统的招聘、培训、绩效管理，到现在的智能化人才管理平台，AI技术正在重塑HR工作的方方面面...',
        quality_score: 88,
        topics: ['人力资源', '数字化转型', 'AI应用', '人才管理'],
        original_comments: 89,
        author: 'HR洞察'
      }
    ],
    statistics: {
      quality_score: {
        average: '87.3',
        max: '96',
        min: '75'
      },
      engagement: {
        average_comments: '124.5',
        total_comments: '3,112',
        high_engagement: 15
      },
      content_analysis: {
        average_title_length: '28.4',
        average_content_length: '245.6',
        total_topics: 18
      }
    },
    recommendations: [
      '重点关注人工智能相关内容，质量分普遍较高',
      '优化快手平台的内容收集策略，成功率有待提升',
      '增加数字化转型相关关键词的收集力度',
      '建议扩展到更多垂直领域的关键词'
    ],
    next_steps: [
      '部署RSSHub服务以启用混合收集模式',
      '优化内容质量评分算法',
      '建立长期趋势分析机制',
      '实现定时自动收集功能'
    ]
  };

  try {
    const reportResult = await emailSender.sendReport(testReportData, {
      subject: `🎯 SMTP测试报告 - 智能信息收集系统 ${new Date().toLocaleDateString('zh-CN')}`,
      format: 'html',
      cc: 'test@example.com' // 可选的抄送邮箱
    });

    if (reportResult.success) {
      console.log('✅ 测试报告发送成功！');
      console.log(`   发送方式: ${reportResult.method}`);
      console.log(`   主题: ${reportResult.subject}`);

      if (reportResult.messageId) {
        console.log(`   📧 邮件ID: ${reportResult.messageId}`);
        console.log('   💡 请检查您的QQ邮箱收件箱');
      }

      if (reportResult.filePath) {
        console.log(`   📄 本地备份: ${reportResult.filePath}`);
      }
    } else {
      console.log(`❌ 测试报告发送失败: ${reportResult.error}`);
    }
  } catch (error) {
    console.error(`❌ 测试报告发送异常: ${error.message}`);
  }
  console.log('');

  // 4. 显示邮件发送器状态
  console.log('4️⃣ 邮件发送器配置状态:');
  try {
    const status = emailSender.getStatus();
    console.log(`   邮箱配置: ${status.configured ? '✅ 已配置' : '❌ 未配置'}`);
    console.log(`   SMTP配置: ${status.smtp_available ? '✅ 可用' : '❌ 不可用'}`);
    console.log(`   发件人: ${status.from_email || '未配置'}`);
    console.log(`   收件人: ${status.to_email || '未配置'}`);
    console.log(`   本地目录: ${status.local_available ? '✅ 可用' : '❌ 不可用'}`);
    console.log(`   支持格式: ${status.supported_formats?.join(', ') || '未知'}`);
  } catch (error) {
    console.log(`   状态获取失败: ${error.message}`);
  }
  console.log('');

  // 5. 测试总结
  console.log('📊 SMTP邮件发送测试总结:');
  console.log('✅ SMTP配置初始化: 完成');
  console.log('✅ 基础邮件发送测试: 完成');
  console.log('✅ 测试报告发送: 完成');
  console.log('✅ 状态检查: 完成');
  console.log('');
  console.log('🎉 SMTP邮件发送功能测试完成！');
  console.log('');
  console.log('💡 重要提示:');
  console.log('1. 如果邮件发送成功，请检查您的QQ邮箱收件箱');
  console.log('2. 如未收到邮件，请检查垃圾邮件文件夹');
  console.log('3. QQ邮箱授权码请妥善保管，不要泄露');
  console.log('4. 系统会自动保存邮件备份到本地文件');
}

// 运行SMTP邮件发送测试
testSMTPEmailSending().catch(console.error);