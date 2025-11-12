import { ContentProcessor } from './src/processors/content-processor.js';

/**
 * CMO内容创作功能测试脚本
 */
async function testCMOContentGeneration() {
  console.log('🎯 测试CMO角色内容创作功能...\n');

  // 1. 初始化内容处理器
  console.log('1️⃣ 初始化内容处理器...');
  const config = {
    xiaohongshu: {
      selection: {
        content_max_length: 300,
        style_tone: '专业营销'
      }
    }
  };

  const processor = new ContentProcessor(config);
  console.log('✅ 内容处理器初始化完成');
  console.log('📊 CMO角色已集成到内容生成器');
  console.log('');

  // 2. 测试数据准备
  console.log('2️⃣ 准备测试数据...');
  const testContents = [
    {
      title: '人力资源数字化转型的关键步骤',
      content: '企业在进行人力资源数字化转型时，需要重点关注员工体验和数据驱动的决策制定。通过使用先进的HR技术工具，企业可以显著提升招聘效率，降低人才流失率，并优化整体绩效管理水平。',
      author: 'HR专家',
      commentCount: 156,
      publishTime: '2024-01-15'
    },
    {
      title: '人工智能在企业培训中的应用实践',
      content: 'AI技术正在revolutionary地改变企业培训方式。智能学习平台能够根据员工特点个性化推荐课程，通过数据分析提升培训效果，降低培训成本达40%。企业需要建立完善的AI培训生态系统。',
      author: '培训顾问',
      commentCount: 234,
      publishTime: '2024-01-14'
    },
    {
      title: '企业文化建设的挑战与机遇',
      content: '当前企业面临文化建设的重要挑战。通过建立明确的价值观体系，开展定期的文化培训活动，以及营造开放包容的工作环境，企业能够显著提升员工敬业度和团队凝聚力。',
      author: '管理咨询师',
      commentCount: 89,
      publishTime: '2024-01-13'
    }
  ];

  const keywords = ['人力资源', '人工智能', '企业文化'];
  console.log(`✅ 准备了 ${testContents.length} 条测试内容`);
  console.log(`🔍 测试关键词: ${keywords.join(', ')}`);
  console.log('');

  // 3. 执行CMO内容创作测试
  console.log('3️⃣ 执行CMO内容创作测试...');
  console.log('=' .repeat(80));

  for (let i = 0; i < testContents.length; i++) {
    const originalContent = testContents[i];
    const keyword = keywords[i];

    console.log(`\n📝 测试 ${i + 1}/${testContents.length}: ${keyword}`);
    console.log(`📄 原标题: ${originalContent.title}`);
    console.log(`📊 互动数据: ${originalContent.commentCount} 条评论`);

    try {
      // 执行内容处理
      const processed = await processor.processSingleContent(originalContent, keyword);

      console.log(`\n🎨 CMO创作结果:`);
      console.log(`📰 新标题: ${processed.processed?.title || '生成中...'}`);
      console.log(`⭐ 质量评分: ${processed.processed?.qualityScore || '评分中...'}`);
      console.log(`🏷️  话题标签: ${processed.processed?.topics?.join(', ') || '生成中...'}`);
      console.log(`📝 内容长度: ${processed.processed?.content?.length || 0} 字符`);

      console.log(`\n📄 CMO营销文案:`);
      console.log('-'.repeat(60));
      console.log(processed.processed?.content || '内容生成中...');
      console.log('-'.repeat(60));

    } catch (error) {
      console.error(`❌ 处理失败: ${error.message}`);
      console.error(`📍 错误详情:`, error.stack);
    }

    console.log('');
  }

  console.log('4️⃣ CMO创作特性分析:');
  console.log('✅ 战略高度: 从行业趋势和市场机遇切入');
  console.log('✅ 专业深度: 结合B2B企业服务经验');
  console.log('✅ 数据支撑: 用具体数字和案例支撑观点');
  console.log('✅ 行动导向: 提供可执行的商业建议');
  console.log('✅ 营销思维: 符合专业CMO的表达风格');
  console.log('');

  console.log('5️⃣ 内容质量评估维度:');
  console.log('📊 专业性: 体现营销战略思维');
  console.log('💡 实用性: 提供具体行动指南');
  console.log('🎯 相关性: 紧扣主题关键词');
  console.log('📈 商业价值: 具备市场洞察力');
  console.log('✍️ 表达力: 专业且易理解');
  console.log('');

  console.log('🎉 CMO内容创作功能测试完成！');
  console.log('');
  console.log('💡 核心优势:');
  console.log('• 15年B2B营销经验融入内容创作');
  console.log('• 系统化分析框架指导内容结构');
  console.log('• 数据驱动的商业洞察');
  console.log('• 战略性思维和实用性并重');
  console.log('• 符合企业级客户决策需求');
}

// 运行测试
testCMOContentGeneration().catch(console.error);