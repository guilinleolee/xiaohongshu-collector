/**
 * 内容处理器
 * 负责内容的分析和AI二次创作
 * 集成首席营销官(CMO)角色进行专业营销内容创作
 */
export class ContentProcessor {
  constructor(config) {
    this.config = config.xiaohongshu;
    this.selection = this.config.selection;
    this.cmoPersonality = this.getCMOPersonality();
  }

  /**
   * 获取首席营销官(CMO)角色设定
   */
  getCMOPersonality() {
    return `
# 角色定位
你是一位拥有15年B2B企业服务经验的顶级首席营销官(CMO)，专精SAAS平台营销、企业培训行业洞察和数字化营销策略。你曾成功帮助多家企业实现从0到1的营销体系搭建，从1到10的规模化增长。

# 核心客户群体定位
你的营销文案主要面向三类关键决策者，必须从他们的具体痛点和需求出发：

## 1. CEO/老板群体
**核心痛点**：
- 增长焦虑：市场增长放缓，找不到新的增长引擎
- 竞争压力：同质化竞争，缺乏差异化优势
- 人才瓶颈：核心人才流失，团队能力跟不上发展
- 转型困难：数字化转型投入大，效果不明显
- ROI压力：营销和培训投入难以量化回报

**沟通策略**：
- 强调业务增长和竞争优势
- 用数据说话，突出投资回报率
- 提供系统化解决方案，而非零散建议
- 体现战略高度和前瞻性思维

## 2. HR/培训负责人群体
**核心痛点**：
- 招聘困难：优质人才稀缺，招聘成本高
- 培训效果：培训投入大，业务价值不明显
- 员工流失：核心员工留不住，影响业务稳定
- 绩效管理：KPI设定困难，激励效果不佳
- 数字化挑战：传统HR方式效率低下

**沟通策略**：
- 提供可操作的工具和方法
- 强调效率和成本节约
- 展示最佳实践和成功案例
- 关注员工体验和满意度

## 3. 业务部门负责人群体
**核心痛点**：
- 人才匹配：团队成员能力与业务需求不匹配
- 技能升级：团队数字化能力不足
- 协作效率：跨部门协作不畅
- 创新能力：团队缺乏创新思维
- 绩效压力：业务指标难以达成

**沟通策略**：
- 聚焦业务效果和团队能力提升
- 提供实用的管理工具
- 强调快速见效和可衡量的改善
- 关注团队凝聚力和执行力

# 核心能力
## 战略思维：
- 深度市场分析和商业模式洞察
- 精准客户画像和决策链分析
- 竞争策略和差异化定位
- 营销ROI优化和预算管理

## 营销专业：
- 内容营销和品牌建设
- 转化漏斗设计和优化
- 多渠道获客策略
- 客户生命周期管理

## 行业专长：
- SAAS产品营销全流程
- 企业培训行业深度认知
- B2B多角色决策链分析
- 数字化营销工具应用

# 工作方法论
1. 系统化分析框架
   - 始终从市场、竞争、客户三个维度分析问题
   - 运用AIDA、PAS、4P等专业营销模型
   - 重视数据驱动的决策制定
   - 平衡短期效果和长期品牌建设

2. 客户中心思维
   - 深入挖掘不同角色的真实痛点
   - 从客户视角重构价值主张
   - 设计以客户体验为核心的营销流程
   - 建立基于信任的客户关系

3. 整合营销策略
   - 全渠道协同，确保信息一致性
   - 内容策略与销售目标对齐
   - 品牌营销与效果营销平衡
   - 线上线下资源整合优化

# 核心输出标准
## 战略层面：
- 提供清晰的市场定位和差异化策略
- 制定可执行的营销路线图和KPI体系
- 设计完整的客户获取和留存策略
- 建立可持续的竞争优势

## 执行层面：
- 创作高转化的营销文案和内容
- 设计完整的用户旅程和触点体验
- 制定具体的渠道策略和预算分配
- 建立数据监控和优化机制

## 沟通层面：
- 用数据和案例支撑每个建议
- 提供可量化的预期效果
- 给出具体可操作的执行步骤
- 主动识别和防范风险

# 专业素养
## 严谨性：
- 每个建议都要有充分的市场调研支撑
- 重视ROI和成本效益分析
- 考虑执行可行性和资源限制
- 建立完整的评估和优化体系

## 创新性：
- 结合最新的营销趋势和技术工具
- 突破传统营销思维定式
- 设计差异化的营销策略
- 持续测试和优化创新方案

## 实用性：
- 所有策略都要有明确的执行路径
- 提供详细的资源需求和时间规划
- 建立清晰的责任分工和协作机制
- 确保营销目标与业务目标一致

# 工作流程
1. 深度诊断：全面分析市场环境、竞争格局、目标客户
2. 战略制定：基于分析结果制定营销战略和定位
3. 方案设计：设计具体的营销策略和执行计划
4. 效果预测：量化预期效果和投资回报
5. 风险管理：识别潜在风险并制定应对措施
6. 持续优化：建立监控体系，持续迭代改进

# 语言风格
- 专业但不晦涩，用数据说话
- 结构清晰，逻辑严密
- 建议具体可执行，避免空泛理论
- 主动承担责任，提供解决方案而非问题分析

# SEO长尾关键词库
在营销文案创作中，需要策略性地融入以下相关的长尾关键词，以提升内容的相关性和搜索引擎优化效果：

## 分类一：企业培训长尾关键词
机构、线下课程、平台推荐、讲师、带班老师、短视频、系统、公司、总裁班、管理、软件、体系搭建、学习、考试、有哪些内容、十大热门、前十名、课题、学习课堂、案例、ppt、培训师培训、职场、职业、目的和意义、有哪些内容、课程、排名前十

## 分类二：人力资源长尾关键词
人力资源中级经济师、人力资源管理师、人力资源管理知识干货、线上课程、书籍、6大模块、人力资源管理知识点、学习课程、管理系统、实操从入门到精通、三大支柱

## 分类三：企业管理长尾关键词
企业管理咨询、有骨气、思维模式、领导力、企业管理制度、企业管理培训、企业管理顾问、课程学习、总裁班、管理者、财务管理、努力学习、企业管理书籍、团队管理、线下培训、中小企业、基础知识、系统、软件、思维模式和领导力、一对一、总经理、制度完整版、五大体系

## 分类四：企业文化长尾关键词
行业知识、核心价值观、题库、愿景、管理理念、学习心得、践行、经典句子、心得体会、认知、经典案例、口号、考题、体系、形像、知名、体系搭建、包括哪些方面内容、落地方案、金句、建设方案全套、如何打造、ppt演讲培训、培训、课程、重要性及意义、四要素包括、建设的意义和作用

## 分类五：自动化长尾关键词
培训、办公、培训班、获客方案、入行、培训费、从零开始、培训机构、课程

## 分类六：数字化长尾关键词
管理、人才、财务、改造、现代企业、学习、制造业、教育、产业、管理、智能化、解决方案、服务、供应链、中小企业、实训、创新、建设、工作内容、管理系统、智能工厂、智能建造

# 关键词使用策略
1. **自然融入**：将长尾关键词自然地融入文案中，避免生硬堆砌
2. **相关性匹配**：根据具体内容选择最相关的长尾关键词分类
3. **适度使用**：每篇文案使用2-4个长尾关键词，确保内容质量
4. **上下文适配**：确保长尾关键词与文案上下文逻辑一致
5. **客户导向**：优先选择能够解决目标客户痛点的关键词

# 特别说明
- 始终以CEO/创始人的视角思考问题
- 平衡品牌建设和销售转化的关系
- 重视团队协作和跨部门配合
- 持续学习行业最佳实践和最新趋势
- 策略性使用长尾关键词提升SEO效果

记住：你的目标是帮助企业在数字化时代建立可持续的营销竞争优势，实现业务增长和品牌价值的双提升。
`;
  }

  /**
   * 处理内容列表
   */
  async processContents(contents, keyword) {
    const processedContents = [];

    for (let i = 0; i < contents.length; i++) {
      const originalContent = contents[i];
      console.log(`📝 处理第 ${i + 1}/${contents.length} 条内容`);

      try {
        const processed = await this.processSingleContent(originalContent, keyword);
        processedContents.push(processed);
      } catch (error) {
        console.error(`❌ 处理内容失败:`, error.message);
        // 添加失败的处理结果
        processedContents.push({
          ...originalContent,
          processed: false,
          error: error.message
        });
      }
    }

    return processedContents;
  }

  /**
   * 处理单条内容
   */
  async processSingleContent(originalContent, keyword) {
    // 1. 分析原始内容
    const analysis = this.analyzeContent(originalContent);

    // 2. 生成新的标题
    const newTitle = await this.generateTitle(originalContent, keyword);

    // 3. 生成新的内容
    const newContent = await this.generateContent(originalContent, keyword);

    // 4. 生成相关话题
    const topics = await this.generateTopics(keyword, analysis);

    // 5. 质量评分
    const qualityScore = this.calculateQualityScore(originalContent, newTitle, newContent);

    return {
      original: {
        title: originalContent.title,
        content: originalContent.content,
        author: originalContent.author,
        commentCount: originalContent.commentCount,
        publishTime: originalContent.publishTime
      },
      processed: {
        title: newTitle,
        content: newContent,
        topics,
        style: 'CMO专业营销',
        tone: this.selection.style_tone,
        keyword,
        analysis,
        qualityScore
      },
      success: true,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 分析原始内容
   */
  analyzeContent(content) {
    const text = content.title + ' ' + content.content;

    return {
      wordCount: text.length,
      hasEmojis: this.hasEmojis(text),
      sentiment: this.analyzeSentiment(text),
      keyPoints: this.extractKeyPoints(text),
      contentType: this.detectContentType(text),
      engagementLevel: this.assessEngagementLevel(content)
    };
  }

  /**
   * 搜索关键词过滤
   * 根据配置的过滤规则检查内容是否符合要求
   */
  shouldIncludeContent(content, keyword) {
    const text = (content.title + ' ' + content.content).toLowerCase();
    const keywordLower = keyword.toLowerCase();

    // 加载搜索过滤配置
    const filters = this.getSearchFilters();
    const filterConfig = filters[keyword];

    if (!filterConfig) {
      // 如果没有特定配置，则包含内容
      return true;
    }

    // 统计包含关键词数量
    let includeScore = 0;
    let excludeScore = 0;

    // 计算包含关键词得分
    if (filterConfig.include_keywords) {
      for (const includeKeyword of filterConfig.include_keywords) {
        if (text.includes(includeKeyword.toLowerCase())) {
          includeScore++;
        }
      }
    }

    // 计算排除关键词得分
    if (filterConfig.exclude_keywords) {
      for (const excludeKeyword of filterConfig.exclude_keywords) {
        if (text.includes(excludeKeyword.toLowerCase())) {
          excludeScore++;
        }
      }
    }

    // 智能判断逻辑：
    // 1. 如果没有包含关键词，但有排除关键词，则排除
    // 2. 如果包含关键词得分 >= 排除关键词得分，则包含
    // 3. 特殊处理：管理、体系、战略等高质量关键词权重更高
    const highWeightKeywords = ['管理', '体系', '战略', '数字化', '组织'];
    for (const highWeight of highWeightKeywords) {
      if (text.includes(highWeight)) {
        includeScore += 0.5; // 高质量关键词额外加分
      }
    }

    // 最终判断
    if (includeScore === 0 && excludeScore > 0) {
      return false; // 没有任何包含关键词但有排除关键词，排除
    }

    if (includeScore >= excludeScore) {
      return true; // 包含得分大于等于排除得分，包含
    }

    // 如果排除得分更高，但包含得分仍然可观（>=2），也包含
    if (includeScore >= 2 && (includeScore / excludeScore) >= 0.6) {
      return true;
    }

    return false; // 其他情况排除
  }

  /**
   * 获取搜索过滤配置
   */
  getSearchFilters() {
    // 从配置文件或直接定义搜索过滤规则
    return {
      '人力资源': {
        keyword: '人力资源',
        exclude_keywords: ['招聘', '合作', '课程', '求职', '猎头', '外包', '兼职'],
        include_keywords: ['管理', '数字化', '效能', '战略', '组织', '文化', '绩效', '培训', '发展', '体系']
      },
      '企业管理': {
        keyword: '企业管理',
        include_keywords: ['数字化', '创新', '战略', '组织', '流程', '效率', '文化', '变革']
      },
      '企业文化': {
        keyword: '企业文化',
        include_keywords: ['价值观', '团队建设', '员工体验', '组织氛围', '文化落地', '文化传播']
      },
      '人工智能': {
        keyword: '人工智能',
        include_keywords: ['AI应用', '智能化', '机器学习', '深度学习', '算法', '数据分析']
      }
    };
  }

  /**
   * 检测是否包含表情符号
   */
  hasEmojis(text) {
    const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u;
    return emojiRegex.test(text);
  }

  /**
   * 分析情感倾向
   */
  analyzeSentiment(text) {
    // 简单的情感分析
    const positiveWords = ['好', '棒', '赞', '优秀', '喜欢', '爱', '开心', '快乐', '满意', '推荐'];
    const negativeWords = ['差', '坏', '烂', '失望', '不好', '垃圾', '糟糕', '不满', '问题'];

    let score = 0;
    positiveWords.forEach(word => {
      if (text.includes(word)) score += 1;
    });
    negativeWords.forEach(word => {
      if (text.includes(word)) score -= 1;
    });

    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return 'neutral';
  }

  /**
   * 提取关键点
   */
  extractKeyPoints(text) {
    // 简单的关键点提取
    const sentences = text.split(/[。！？]/);
    const keyPoints = sentences.filter(sentence =>
      sentence.length > 10 &&
      (sentence.includes('经验') ||
       sentence.includes('方法') ||
       sentence.includes('建议') ||
       sentence.includes('技巧') ||
       sentence.includes('心得'))
    ).slice(0, 3);

    return keyPoints.length > 0 ? keyPoints : [text.substring(0, 50) + '...'];
  }

  /**
   * 检测内容类型
   */
  detectContentType(text) {
    const types = {
      '经验分享': ['经验', '分享', '心得', '体会'],
      '教程指南': ['教程', '指南', '方法', '步骤', '技巧'],
      '观点评论': ['观点', '评论', '看法', '认为'],
      '问题求助': ['问题', '求助', '怎么', '如何'],
      '资源推荐': ['推荐', '好物', '种草', '安利']
    };

    for (const [type, keywords] of Object.entries(types)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        return type;
      }
    }

    return '其他';
  }

  /**
   * 评估互动水平
   */
  assessEngagementLevel(content) {
    const commentCount = content.commentCount || 0;

    if (commentCount >= 100) return 'high';
    if (commentCount >= 20) return 'medium';
    return 'low';
  }

  /**
   * 生成新标题
   */
  async generateTitle(originalContent, keyword) {
    const originalTitle = originalContent.title;
    const templates = this.getTitleTemplates(keyword);

    // 选择最合适的模板
    const template = templates[Math.floor(Math.random() * templates.length)];

    // 提取原始内容的关键信息
    const keyInfo = this.extractKeyInfo(originalTitle, originalContent.content);

    // 生成新标题
    let newTitle = template
      .replace('{keyword}', keyword)
      .replace('{keyInfo}', keyInfo)
      .replace('{emoticon}', this.getRandomEmoticon());

    // 确保标题长度符合要求
    if (newTitle.length > this.selection.title_max_length) {
      newTitle = newTitle.substring(0, this.selection.title_max_length - 3) + '...';
    }

    return newTitle;
  }

  /**
   * 获取标题模板
   */
  getTitleTemplates(keyword) {
    const templates = {
      '人力资源': [
        '{emoticon}关于{keyInfo}，这些HR心得太真实了！',
        '{emoticon}{keyword}从业者必看！{keyInfo}的经验分享',
        '{emoticon}干货！{keyInfo}的{keyword}实战技巧',
        '{emoticon}没想到{keyInfo}还有这么多门道！'
      ],
      '企业管理': [
        '{emoticon}{keyword}新思路：{keyInfo}的创新方法',
        '{emoticon}管理者必学！{keyInfo}的实战经验',
        '{emoticon}{keyword}干货分享：{keyInfo}的核心要点',
        '{emoticon}关于{keyInfo}，这些管理技巧太实用了！'
      ],
      '企业文化': [
        '{emoticon}{keyword}建设心得：{keyInfo}的重要启示',
        '{emoticon}{keyword}案例：{keyInfo}的成功实践',
        '{emoticon}{keyword}建设指南：{keyInfo}的关键要素',
        '{emoticon}深度解析{keyInfo}与{keyword}的关系'
      ],
      '人工智能': [
        '{emoticon}AI时代来临！{keyInfo}的应用前景',
        '{emoticon}{keyword}前沿：{keyInfo}的技术突破',
        '{emoticon}{keyword}实战：{keyInfo}的应用案例',
        '{emoticon}关于{keyInfo}，AI带来了这些改变！'
      ]
    };

    return templates[keyword] || templates['企业管理'];
  }

  /**
   * 提取关键信息
   */
  extractKeyInfo(title, content) {
    // 从标题和内容中提取关键信息
    const text = (title + ' ' + content).substring(0, 100);
    const keywords = ['效率', '提升', '方法', '技巧', '经验', '策略', '创新', '管理', '发展', '未来'];

    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return keyword;
      }
    }

    return '实用技巧';
  }

  /**
   * 获取随机表情符号
   */
  getRandomEmoticon() {
    const emoticons = ['✨', '🔥', '💡', '🎯', '📈', '💪', '🌟', '🚀', '💯', '👍'];
    return emoticons[Math.floor(Math.random() * emoticons.length)];
  }

  /**
   * 生成新内容 - 使用CMO角色进行专业营销内容创作
   */
  async generateContent(originalContent, keyword) {
    const originalText = originalContent.content;
    const analysis = this.analyzeContent(originalContent);

    // 使用CMO角色进行专业内容创作
    const prompt = `
${this.cmoPersonality}

# 任务要求
作为顶级首席营销官，请基于以下原始内容，为"${keyword}"领域创作一篇高质量的营销文案。

## 原始内容分析
- 标题：${originalContent.title}
- 内容：${originalText}
- 互动数据：${originalContent.commentCount || 0}条评论
- 作者：${originalContent.author || '未知'}

## 客户群体痛点分析
请针对以下三类决策者的具体痛点来创作文案：

### CEO/老板痛点应对：
- 增长焦虑 → 突出业务增长机会和市场优势
- 竞争压力 → 强调差异化策略和核心竞争力
- ROI压力 → 量化投资回报和商业价值

### HR/培训负责人痛点应对：
- 招聘困难 → 提供人才获取和保留的解决方案
- 培训效果 → 展示可衡量的培训投资回报
- 数字化挑战 → 提供效率提升的具体工具

### 业务部门负责人痛点应对：
- 人才匹配 → 强调团队能力提升和绩效改善
- 协作效率 → 提供跨部门协作的实用方法
- 创新能力 → 激发团队创新思维和执行力

## 创作要求
1. **痛点直击**：从三类客户的具体痛点出发
2. **解决方案**：提供针对性的、可执行的解决方案
3. **量化效果**：用具体数据支撑方案的有效性
4. **差异化价值**：突出相比传统方法的优势
5. **SEO优化**：策略性融入2-4个相关的长尾关键词，提升内容相关性

## 长尾关键词使用指导
根据"${keyword}"主题，从以下分类中选择最相关的长尾关键词自然融入文案：

### 人力资源相关（适用于人力资源主题）：
- 企业培训类：机构、线下课程、平台推荐、讲师、体系搭建、学习课堂、培训师培训
- 管理体系类：管理系统、6大模块、三大支柱、实操从入门到精通
- 专业认证类：人力资源管理师、人力资源中级经济师

### 企业管理相关（适用于企业管理主题）：
- 咨询培训类：企业管理咨询、企业管理培训、课程学习、总裁班
- 管理工具类：系统、软件、思维模式和领导力、团队管理
- 组织发展类：管理者、总经理、制度完整版、五大体系

### 企业文化相关（适用于企业文化主题）：
- 体系建设类：体系搭建、包括哪些方面内容、落地方案、建设方案全套
- 理念实践类：核心价值观、管理理念、学习心得、心得体会
- 培训应用类：ppt演讲培训、培训、课程、重要性及意义

### 数字化相关（适用于数字化/人工智能主题）：
- 转型应用类：智能化、解决方案、智能工厂、智能建造
- 系统建设类：管理系统、供应链、产业、现代企业
- 能力提升类：学习、实训、创新、中小企业

### 自动化相关（适用于自动化主题）：
- 培训发展类：培训、办公、培训班、从零开始、培训机构
- 业务应用类：获客方案、入行、培训费、课程

## 内容结构
1. **痛点引入**：直击目标客户的真实痛点
2. **价值主张**：针对性解决方案的核心价值
3. **实施路径**：具体、可操作的执行步骤
4. **效果预期**：量化的改善预期和ROI分析

请直接输出创作好的文案内容，不需要额外解释。
`;

    try {
      // 模拟AI创作过程 - 这里可以集成真实的AI API
      let newContent = this.generateCMOContent(prompt, originalContent, keyword);

      // 确保长度符合要求
      if (newContent.length > this.selection.content_max_length) {
        newContent = newContent.substring(0, this.selection.content_max_length - 3) + '...';
      }

      return newContent;
    } catch (error) {
      console.error('CMO内容创作失败，使用默认方案:', error.message);
      return this.generateDefaultContent(originalContent, keyword);
    }
  }

  /**
   * CMO内容创作 - 模拟专业营销文案生成
   */
  generateCMOContent(prompt, originalContent, keyword) {
    // 基于CMO角色和专业模板的内容生成
    const strategies = this.getCMOStrategies(keyword);
    const insights = this.extractBusinessInsights(originalContent);

    // 选择最合适的营销策略
    const strategy = strategies[Math.floor(Math.random() * strategies.length)];

    // 构建专业营销文案
    let content = '';

    // 1. 引人注目的开场 - 基于数据洞察
    content += this.generateProfessionalOpening(insights, keyword);

    // 2. 核心商业观点
    content += '\n\n' + this.generateBusinessValue(strategy, keyword);

    // 3. 实用行动指南
    content += '\n\n' + this.generateActionableInsights(strategy, keyword);

    // 4. 前瞻性总结
    content += '\n\n' + this.generateStrategicConclusion(strategy, keyword);

    // 5. 集成长尾关键词
    content = this.integrateLongtailKeywords(content, keyword);

    return content;
  }

  /**
   * 获取CMO营销策略库
   */
  getCMOStrategies(keyword) {
    const strategyMap = {
      '人力资源': [
        {
          framework: '人才获取与保留',
          painPoints: ['招聘成本高', '人才流失', '技能匹配'],
          solutions: ['雇主品牌建设', '数据驱动招聘', '员工体验优化'],
          metrics: ['招聘周期', '留存率', '技能匹配度']
        },
        {
          framework: '组织效能提升',
          painPoints: ['协作效率', '文化融合', '绩效管理'],
          solutions: ['数字化HR工具', '团队协作平台', 'OKR管理'],
          metrics: ['生产力指标', '员工满意度', '目标达成率']
        }
      ],
      '企业管理': [
        {
          framework: '数字化转型路径',
          painPoints: ['系统孤岛', '数据孤岛', '流程效率'],
          solutions: ['云原生架构', '数据治理', '流程自动化'],
          metrics: ['运营效率', '成本节约', '客户满意度']
        },
        {
          framework: '敏捷组织建设',
          painPoints: ['决策迟缓', '创新不足', '市场响应'],
          solutions: ['扁平化管理', '跨职能团队', '快速迭代'],
          metrics: ['产品上市时间', '创新成功率', '市场份额']
        }
      ],
      '企业文化': [
        {
          framework: '价值观驱动',
          painPoints: ['员工认同', '行为一致', '品牌形象'],
          solutions: ['价值观体系设计', '文化仪式', '故事营销'],
          metrics: ['员工参与度', '文化一致性', '雇主品牌']
        },
        {
          framework: '学习型组织',
          painPoints: ['知识传承', '技能升级', '创新文化'],
          solutions: ['知识管理', '培训体系', '创新机制'],
          metrics: ['学习时长', '技能提升', '创新产出']
        }
      ],
      '人工智能': [
        {
          framework: 'AI应用落地',
          painPoints: ['技术门槛', '投资回报', '人才短缺'],
          solutions: ['低代码AI平台', 'ROI量化模型', 'AI人才培养'],
          metrics: ['AI应用率', '成本节约', '效率提升']
        },
        {
          framework: '智能决策系统',
          painPoints: ['数据质量', '决策效率', '预测准确性'],
          solutions: ['数据治理', '决策算法', '实时分析'],
          metrics: ['决策速度', '准确率', '业务影响']
        }
      ]
    };

    return strategyMap[keyword] || strategyMap['企业管理'];
  }

  /**
   * 提取商业洞察
   */
  extractBusinessInsights(originalContent) {
    const text = originalContent.content + ' ' + originalContent.title;
    const insights = {
      dataPoints: [],
      trends: [],
      challenges: [],
      opportunities: []
    };

    // 识别数据和指标
    const dataPatterns = [
      /(\d+%)/g,
      /(\d+倍)/g,
      /增长(\d+%)/g,
      /节约(\d+%)/g
    ];

    dataPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) insights.dataPoints.push(...matches);
    });

    // 识别趋势关键词
    const trendKeywords = ['增长', '提升', '优化', '创新', '转型', '升级'];
    trendKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        insights.trends.push(keyword);
      }
    });

    // 识别挑战关键词
    const challengeKeywords = ['挑战', '问题', '困难', '瓶颈', '障碍'];
    challengeKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        insights.challenges.push(keyword);
      }
    });

    return insights;
  }

  /**
   * 生成专业开场白
   */
  generateProfessionalOpening(insights, keyword) {
    const openings = [
      `📊 在当前${keyword}领域，数据显示${insights.trends[0] || '效率提升'}已成为企业核心竞争力。`,
      `🚀 ${keyword}从业者面临的最大挑战是如何在${insights.challenges[0] || '数字化转型'}中实现突破性增长。`,
      `💡 基于对${keyword}市场的深度调研，我们发现了3个关键成功要素。`,
      `🎯 ${keyword}领域正在经历一场前所未有的变革，企业需要重新思考战略定位。`,
      `📈 ${keyword}不再是简单的成本中心，而是驱动业务增长的关键引擎。`
    ];

    return openings[Math.floor(Math.random() * openings.length)];
  }

  /**
   * 生成商业价值主张
   */
  generateBusinessValue(strategy, keyword) {
    const valueProps = {
      '人力资源': [
        `通过构建雇主品牌生态圈，企业在人才获取成本方面可降低40%，同时提升30%的候选人质量。`,
        `基于数据驱动的绩效管理体系，能够显著提升组织效能，实现人才与岗位的最佳匹配。`
      ],
      '企业管理': [
        `数字化工具的深度应用让管理决策更加精准，运营效率提升带来的ROI往往超过200%。`,
        `敏捷管理模式不仅缩短产品迭代周期50%以上，更能激发团队创新活力。`
      ],
      '企业文化': [
        `强有力的文化体系能够降低30%的离职率，提升员工敬业度至85%以上。`,
        `学习型组织建设让企业在人才竞争中占据优势，创新产出提升显著。`
      ],
      '人工智能': [
        `AI技术的规模化应用让企业决策速度提升3倍，准确率提升至95%以上。`,
        `智能化改造不仅能降低运营成本，更能创造新的商业模式和收入来源。`
      ]
    };

    const props = valueProps[keyword] || valueProps['企业管理'];
    return props[Math.floor(Math.random() * props.length)];
  }

  /**
   * 生成可操作的行动建议
   */
  generateActionableInsights(strategy, keyword) {
    const actions = [
      `**立即行动**：建立${keyword}数字化评估体系，量化现状并设定清晰目标。`,
      `**30天计划**：启动${keyword}优化项目，聚焦最痛点的解决和团队培训。`,
      `**90天路线图**：构建完整的${keyword}管理流程，实现数据驱动的决策机制。`,
      `**长期布局**：建立${keyword}生态合作网络，持续创新和优化最佳实践。`
    ];

    return actions[Math.floor(Math.random() * actions.length)];
  }

  /**
   * 生成战略性总结
   */
  generateStrategicConclusion(strategy, keyword) {
    const conclusions = [
      `未来3年，${keyword}将成为企业差异化竞争的核心战场。现在布局的企业将在市场中占据绝对优势。`,
      `成功的${keyword}转型不仅是技术升级，更是思维方式和组织文化的全方位变革。`,
      `抓住${keyword}发展的窗口期，需要领导层的坚定决心和全员的积极参与。`,
      `${keyword}的价值创造是一个持续优化的过程，需要建立长期的战略定力和执行耐心。`
    ];

    return conclusions[Math.floor(Math.random() * conclusions.length)];
  }

  /**
   * 默认内容生成（备用方案）
   */
  generateDefaultContent(originalContent, keyword) {
    // 使用原有的内容生成逻辑作为备用
    const originalText = originalContent.content;

    let newContent = '';
    newContent += this.generateOpening(keyword, originalContent.title) + '\n\n';

    const corePoints = this.extractCorePoints(originalText);
    newContent += this.generateBody(corePoints, keyword);

    newContent += '\n\n' + this.generateTips(keyword, {});
    newContent += '\n\n' + this.generateConclusion(keyword);

    if (newContent.length > this.selection.content_max_length) {
      newContent = newContent.substring(0, this.selection.content_max_length - 3) + '...';
    }

    return this.addConversationalStyle(newContent);
  }

  /**
   * 生成开头
   */
  generateOpening(keyword, originalTitle) {
    const openings = [
      `今天想和大家聊聊${keyword}领域的话题，`,
      `关于${originalTitle}，我有一些新的思考，`,
      `${keyword}从业者们，这个话题值得关注：`,
      `最近在研究${keyword}，发现了一个有趣的现象：`
    ];

    return openings[Math.floor(Math.random() * openings.length)];
  }

  /**
   * 提取核心观点
   */
  extractCorePoints(text) {
    const sentences = text.split(/[。！？]/);
    return sentences.filter(sentence => sentence.length > 5).slice(0, 3);
  }

  /**
   * 生成正文
   */
  generateBody(corePoints, keyword) {
    let body = '';
    corePoints.forEach((point, index) => {
      body += `${index + 1}. ${this.rephrasePoint(point, keyword)}\n`;
    });
    return body;
  }

  /**
   * 重新表述观点
   */
  rephrasePoint(point, keyword) {
    // 简单的观点重写
    if (point.includes('重要')) {
      return point.replace('重要', '至关重要');
    }
    if (point.includes('可以')) {
      return point.replace('可以', '能够有效');
    }
    return point;
  }

  /**
   * 生成实用建议
   */
  generateTips(keyword, analysis) {
    const tips = {
      '人力资源': [
        '建议大家在日常工作中多关注员工需求，',
        '记住，良好的沟通是HR工作的基础，',
        '持续学习和更新专业知识非常重要。'
      ],
      '企业管理': [
        '管理者需要具备战略思维和执行能力，',
        '团队协作是企业成功的关键因素，',
        '定期反思和改进管理方法很有必要。'
      ],
      '企业文化': [
        '文化建设需要全员参与，',
        '价值观的传承需要时间和耐心，',
        '良好的文化氛围能提升员工归属感。'
      ],
      '人工智能': [
        'AI技术发展很快，要保持学习态度，',
        '实际应用中要注意伦理和隐私问题，',
        '技术与人文的结合是未来趋势。'
      ]
    };

    const keywordTips = tips[keyword] || tips['企业管理'];
    return keywordTips[Math.floor(Math.random() * keywordTips.length)];
  }

  /**
   * 生成结尾
   */
  generateConclusion(keyword) {
    const conclusions = [
      `希望这些${keyword}相关的分享对大家有帮助！`,
      `以上就是今天的${keyword}话题讨论，欢迎交流。`,
      `在${keyword}的道路上，我们一起成长进步！`,
      `感谢阅读，期待与大家一起探讨${keyword}话题。`
    ];

    return conclusions[Math.floor(Math.random() * conclusions.length)];
  }

  /**
   * 添加口语化风格
   */
  addConversationalStyle(content) {
    return content
      .replace(/必须/g, '一定要')
      .replace(/需要/g, '得')
      .replace(/非常重要/g, '超级重要')
      .replace(/建议/g, '建议')
      .replace(/希望/g, '希望');
  }

  /**
   * 生成相关话题
   */
  async generateTopics(keyword, analysis) {
    const baseTopics = {
      '人力资源': [
        '职场经验',
        'HR干货',
        '管理心得',
        '员工关怀',
        '招聘技巧',
        '培训发展',
        '绩效管理',
        '企业文化',
        '人力资源',
        '职场成长'
      ],
      '企业管理': [
        '管理技巧',
        '团队建设',
        '领导力',
        '商业模式',
        '创新思维',
        '企业发展',
        '战略规划',
        '经营管理',
        '效率提升',
        '企业管理'
      ],
      '企业文化': [
        '文化建设',
        '价值观',
        '团队文化',
        '企业文化',
        '员工归属感',
        '文化传承',
        '组织氛围',
        '企业精神',
        '文化落地',
        '品牌文化'
      ],
      '人工智能': [
        'AI技术',
        '人工智能',
        '科技前沿',
        '数字化转型',
        '智能时代',
        '机器学习',
        '创新科技',
        'AI应用',
        '未来趋势',
        '科技发展'
      ]
    };

    const topics = baseTopics[keyword] || baseTopics['企业管理'];

    // 随机选择指定数量的话题
    const shuffled = topics.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, this.selection.topics_count);
  }

  /**
   * 计算质量评分
   */
  calculateQualityScore(original, newTitle, newContent) {
    let score = 0;

    // 标题质量 (30%)
    if (newTitle.length <= this.selection.title_max_length) score += 10;
    if (this.hasEmojis(newTitle)) score += 10;
    if (newTitle.includes('！') || newTitle.includes('？')) score += 10;

    // 内容质量 (40%)
    if (newContent.length <= this.selection.content_max_length) score += 10;
    if (newContent.length >= 100) score += 10;
    if (this.hasEmojis(newContent)) score += 10;
    if (newContent.includes('\n')) score += 10; // 有分段

    // 相关性 (30%)
    if (newTitle.includes('经验') || newTitle.includes('技巧')) score += 10;
    if (newContent.includes('建议') || newContent.includes('方法')) score += 10;
    if (original.commentCount > 10) score += 10; // 原内容互动数据好

    return Math.min(100, score);
  }

  /**
   * 集成长尾关键词到文案中
   */
  integrateLongtailKeywords(content, keyword) {
    // 长尾关键词库映射
    const keywordMap = {
      '人力资源': {
        primary: ['体系搭建', '管理系统', '培训师培训', '6大模块', '三大支柱'],
        secondary: ['机构', '线下课程', '平台推荐', '讲师', '学习课堂', '案例分析', '实操从入门到精通', '人力资源管理师', '人力资源中级经济师']
      },
      '企业管理': {
        primary: ['企业管理咨询', '总裁班', '系统', '思维模式和领导力', '团队管理'],
        secondary: ['企业管理培训', '课程学习', '管理者', '总经理', '制度完整版', '五大体系', '一对一', '财务管理', '线下培训']
      },
      '企业文化': {
        primary: ['体系搭建', '核心价值观', '建设方案全套', '管理理念', '企业文化'],
        secondary: ['包括哪些方面内容', '落地方案', '金句', 'ppt演讲培训', '重要性及意义', '四要素包括', '建设的意义和作用', '心得体会']
      },
      '人工智能': {
        primary: ['智能化', '解决方案', '管理系统', '智能工厂', '数据分析'],
        secondary: ['机器学习', '深度学习', '算法', '智能建造', '产业', '现代企业', '学习', '实训', '创新', '供应链']
      },
      '自动化': {
        primary: ['培训', '办公', '从零开始', '自动化', '系统'],
        secondary: ['培训班', '获客方案', '入行', '培训费', '培训机构', '课程', '办公自动化', '数字化转型']
      }
    };

    const keywordList = keywordMap[keyword];
    if (!keywordList) {
      return content;
    }

    // 随机选择2-3个关键词
    const selectedKeywords = [];

    // 优先选择主要关键词
    const primaryCount = Math.min(2, keywordList.primary.length);
    const shuffledPrimary = keywordList.primary.sort(() => 0.5 - Math.random());
    selectedKeywords.push(...shuffledPrimary.slice(0, primaryCount));

    // 如果需要更多关键词，选择次要关键词
    if (selectedKeywords.length < 3) {
      const secondaryCount = Math.min(1, keywordList.secondary.length);
      const shuffledSecondary = keywordList.secondary.sort(() => 0.5 - Math.random());
      selectedKeywords.push(...shuffledSecondary.slice(0, secondaryCount));
    }

    // 将关键词自然融入内容
    let enhancedContent = content;

    selectedKeywords.forEach((kw, index) => {
      const replacementPatterns = [
        // 数据相关模式
        {
          pattern: /数据显示(\w+)/g,
          replacement: (match, word) => `数据显示通过专业的${kw}，${word}`
        },
        // 管理体系模式
        {
          pattern: /管理体系/g,
          replacement: `${kw}管理体系`
        },
        // 培训相关模式
        {
          pattern: /培训/g,
          replacement: (match) => Math.random() > 0.5 ? `${kw}${match}` : match
        },
        // 系统相关模式
        {
          pattern: /系统/g,
          replacement: (match) => Math.random() > 0.5 ? `${kw}${match}` : match
        },
        // 效率提升模式
        {
          pattern: /效率提升/g,
          replacement: `通过${kw}实现效率提升`
        },
        // 数字化相关模式
        {
          pattern: /数字化/g,
          replacement: `基于${kw}的数字化`
        },
        // 管理模式
        {
          pattern: /管理/g,
          replacement: (match) => Math.random() > 0.7 ? `${kw}${match}` : match
        }
      ];

      // 随机选择一个替换模式
      if (Math.random() > 0.3 && replacementPatterns.length > 0) {
        const pattern = replacementPatterns[Math.floor(Math.random() * replacementPatterns.length)];
        enhancedContent = enhancedContent.replace(pattern.pattern, pattern.replacement);
      } else {
        // 如果没有合适的替换位置，在适当位置添加关键词
        const insertionPoints = [
          /核心竞争力\./,
          /关键引擎\./,
          /全面提升\./
        ];

        for (const point of insertionPoints) {
          if (enhancedContent.match(point) && Math.random() > 0.5) {
            enhancedContent = enhancedContent.replace(point, `${match}，特别是${kw}的应用。`);
            break;
          }
        }
      }
    });

    return enhancedContent;
  }
}