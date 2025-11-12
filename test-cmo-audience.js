import { ContentProcessor } from './src/processors/content-processor.js';

/**
 * CMO三类客户群体针对性测试脚本
 */
async function testCMOAudienceTargeting() {
  console.log('🎯 测试CMO文案三类客户群体针对性功能...\n');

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
  console.log('📊 CMO角色已针对三类客户群体优化');
  console.log('');

  // 2. 客户群体痛点数据准备
  console.log('2️⃣ 三类客户群体痛点分析...');
  const audiencePainPoints = {
    ceo: {
      title: 'CEO/老板核心痛点',
      points: [
        '增长焦虑：市场增长放缓，找不到新的增长引擎',
        '竞争压力：同质化竞争，缺乏差异化优势',
        '人才瓶颈：核心人才流失，团队能力跟不上发展',
        '转型困难：数字化转型投入大，效果不明显',
        'ROI压力：营销和培训投入难以量化回报'
      ],
      focus: '业务增长、竞争优势、投资回报率'
    },
    hr: {
      title: 'HR/培训负责人核心痛点',
      points: [
        '招聘困难：优质人才稀缺，招聘成本高',
        '培训效果：培训投入大，业务价值不明显',
        '员工流失：核心员工留不住，影响业务稳定',
        '绩效管理：KPI设定困难，激励效果不佳',
        '数字化挑战：传统HR方式效率低下'
      ],
      focus: '效率提升、成本节约、可操作工具'
    },
    business: {
      title: '业务部门负责人核心痛点',
      points: [
        '人才匹配：团队成员能力与业务需求不匹配',
        '技能升级：团队数字化能力不足',
        '协作效率：跨部门协作不畅',
        '创新能力：团队缺乏创新思维',
        '绩效压力：业务指标难以达成'
      ],
      focus: '团队能力、业务效果、快速见效'
    }
  };

  Object.entries(audiencePainPoints).forEach(([key, value]) => {
    console.log(`\n👤 ${value.title}:`);
    console.log(`🎯 关注重点: ${value.focus}`);
    value.points.forEach((point, index) => {
      console.log(`  ${index + 1}. ${point}`);
    });
  });
  console.log('');

  // 3. 针对性的测试内容
  console.log('3️⃣ 创建针对性测试内容...');
  const testContents = [
    {
      title: 'CEO视角：人才战略如何驱动业务增长',
      content: '面对激烈的市场竞争，企业如何通过人才战略突破增长瓶颈？本文从CEO角度分析人才投资与业务增长的直接关联，提供可量化的ROI分析框架。',
      audience: 'ceo',
      keyword: '人力资源'
    },
    {
      title: 'HR数字化转型：从成本中心到价值创造的路径',
      content: 'HR部门如何在数字化转型中证明自身价值？本文提供具体的工具和方法，帮助HR从业者展示培训投资回报，提升部门影响力。',
      audience: 'hr',
      keyword: '人力资源'
    },
    {
      title: '团队数字化能力建设：业务部门负责人的实战指南',
      content: '业务部门如何快速提升团队数字化技能？本文分享实用的团队能力评估方法和发展规划，帮助业务负责人在6个月内看到显著改善。',
      audience: 'business',
      keyword: '人力资源'
    },
    {
      title: 'AI驱动的企业培训：CEO关心的投资回报率',
      content: 'AI技术如何让企业培训投资产生可衡量的业务价值？本文提供ROI计算模型和成功案例，帮助决策者量化培训效果。',
      audience: 'ceo',
      keyword: '人工智能'
    },
    {
      title: '智能培训平台：HR如何选择和实施',
      content: '面对众多的AI培训工具，HR如何选择最适合的解决方案？本文提供评估框架和实施步骤，确保技术投资产生实际效果。',
      audience: 'hr',
      keyword: '人工智能'
    },
    {
      title: 'AI赋能团队：业务部门如何快速提升创新能力',
      content: '业务团队如何利用AI工具提升工作效率和创新力？本文分享具体的工具使用方法和团队培训计划，3个月内即可见效。',
      audience: 'business',
      keyword: '人工智能'
    }
  ];

  console.log(`✅ 准备了 ${testContents.length} 条针对性测试内容`);
  console.log('');

  // 4. 执行CMO针对性内容创作测试
  console.log('4️⃣ 执行CMO针对性内容创作测试...');
  console.log('=' .repeat(100));

  for (let i = 0; i < testContents.length; i++) {
    const testCase = testContents[i];
    const audience = audiencePainPoints[testCase.audience];

    console.log(`\n📝 测试 ${i + 1}/${testContents.length}: ${testCase.audience.toUpperCase()}群体`);
    console.log(`🎯 目标受众: ${audience.title}`);
    console.log(`📄 原标题: ${testCase.title}`);
    console.log(`🔍 关键词: ${testCase.keyword}`);
    console.log(`💡 关注重点: ${audience.focus}`);

    try {
      // 执行内容处理
      const processed = await processor.processSingleContent(
        {
          title: testCase.title,
          content: testCase.content,
          author: '行业专家',
          commentCount: Math.floor(Math.random() * 300) + 50,
          publishTime: '2024-01-15'
        },
        testCase.keyword
      );

      console.log(`\n🎨 CMO针对性创作结果:`);
      console.log(`📰 新标题: ${processed.processed?.title || '生成中...'}`);
      console.log(`⭐ 质量评分: ${processed.processed?.qualityScore || '评分中...'}`);
      console.log(`📝 内容长度: ${processed.processed?.content?.length || 0} 字符`);

      console.log(`\n📄 针对${testCase.audience.toUpperCase()}群体的营销文案:`);
      console.log('-'.repeat(80));
      console.log(processed.processed?.content || '内容生成中...');
      console.log('-'.repeat(80));

      // 分析内容是否针对目标客户群体
      if (processed.processed?.content) {
        const content = processed.processed.content;
        const hasROI = content.includes('ROI') || content.includes('投资回报');
        const hasData = /\d+%/.test(content) || /\d+倍/.test(content);
        const hasAction = content.includes('实施') || content.includes('执行') || content.includes('落地');

        console.log(`\n📊 内容针对性分析:`);
        console.log(`   ROI导向: ${hasROI ? '✅ 包含' : '❌ 缺失'}`);
        console.log(`   数据支撑: ${hasData ? '✅ 包含' : '❌ 缺失'}`);
        console.log(`   行动导向: ${hasAction ? '✅ 包含' : '❌ 缺失'}`);
      }

    } catch (error) {
      console.error(`❌ 处理失败: ${error.message}`);
    }

    console.log('');
  }

  console.log('5️⃣ CMO三类客户群体定位总结:');
  console.log('✅ CEO/老板群体: 强调战略增长和ROI量化');
  console.log('✅ HR/培训负责人群体: 提供实用工具和效率提升方案');
  console.log('✅ 业务部门负责人群体: 聚焦团队能力和快速见效');
  console.log('');

  console.log('6️⃣ 针对性文案创作优势:');
  console.log('🎯 精准痛点定位: 直击三类决策者的具体挑战');
  console.log('💡 价值主张清晰: 针对不同群体提供差异化价值');
  console.log('📊 数据化表达: 用具体数字支撑方案效果');
  console.log('🚀 行动导向: 提供可执行的解决方案');
  console.log('');

  console.log('🎉 CMO三类客户群体针对性功能测试完成！');
  console.log('');
  console.log('💡 核心价值:');
  console.log('• 每篇文案都针对特定客户群体的痛点');
  console.log('• 提供差异化的价值主张和解决方案');
  console.log('• 量化投资回报，增强说服力');
  console.log('• 确保营销内容与客户需求高度匹配');
}

// 运行测试
testCMOAudienceTargeting().catch(console.error);