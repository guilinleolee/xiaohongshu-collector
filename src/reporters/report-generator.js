import { EmailSender } from '../utils/email-sender.js';

/**
 * 报告生成器
 * 负责生成各种格式的报告
 */
export class ReportGenerator {
  constructor(emailConfig = {}) {
    // 初始化邮件发送器
    this.emailSender = new EmailSender({
      to_email: '76982089@qq.com',
      ...emailConfig
    });
  }

  /**
   * 生成单关键词报告
   */
  async generateKeywordReport(data) {
    const { platform, keyword, total_collected, total_processed, contents, timestamp } = data;

    const report = {
      summary: {
        platform,
        keyword,
        collection_time: timestamp,
        total_collected,
        total_processed,
        success_rate: total_collected > 0 ? (total_processed / total_collected * 100).toFixed(1) + '%' : '0%'
      },
      contents: contents.map(content => ({
        original_title: content.original.title,
        new_title: content.processed.title,
        new_content: content.processed.content,
        topics: content.processed.topics,
        quality_score: content.processed.qualityScore,
        original_comments: content.original.commentCount,
        author: content.original.author
      })),
      statistics: this.generateStatistics(contents),
      timestamp: new Date().toISOString()
    };

    return report;
  }

  /**
   * 生成汇总报告
   */
  async generateSummaryReport(results) {
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    const summary = {
      overview: {
        total_keywords: results.length,
        successful_keywords: successful.length,
        failed_keywords: failed.length,
        total_contents_processed: successful.reduce((sum, r) =>
          sum + (r.success ? r.data.processed_contents.length : 0), 0),
        generation_time: new Date().toISOString()
      },
      keyword_results: successful.map(r => ({
        keyword: r.keyword,
        processed_count: r.data.processed_contents.length,
        average_quality: this.calculateAverageQuality(r.data.processed_contents)
      })),
      failed_keywords: failed.map(r => ({
        keyword: r.keyword,
        error: r.error
      })),
      top_contents: this.getTopContents(successful),
      statistics: this.generateSummaryStatistics(successful)
    };

    return summary;
  }

  /**
   * 生成每日总报告
   */
  async generateDailyReport(data) {
    const { platform_results, timestamp } = data;

    return {
      title: '今日信息收集总报告',
      date: new Date().toLocaleDateString('zh-CN'),
      generation_time: timestamp,
      overview: {
        total_platforms: platform_results.length,
        total_keywords: platform_results.reduce((sum, p) => sum + p.keywords.length, 0),
        total_contents: platform_results.reduce((sum, p) =>
          sum + p.contents.reduce((s, c) => s + c.processed_contents.length, 0), 0)
      },
      platforms: platform_results.map(platform => ({
        name: platform.name,
        success_rate: platform.success_rate,
        keywords_processed: platform.keywords_processed,
        contents_generated: platform.contents_generated
      })),
      recommendations: this.generateRecommendations(platform_results),
      next_steps: this.generateNextSteps(platform_results)
    };
  }

  /**
   * 生成统计数据
   */
  generateStatistics(contents) {
    if (contents.length === 0) return {};

    const qualityScores = contents.map(c => c.processed.qualityScore);
    const commentCounts = contents.map(c => c.original.commentCount);

    return {
      quality_score: {
        average: (qualityScores.reduce((a, b) => a + b, 0) / qualityScores.length).toFixed(1),
        max: Math.max(...qualityScores),
        min: Math.min(...qualityScores)
      },
      engagement: {
        average_comments: (commentCounts.reduce((a, b) => a + b, 0) / commentCounts.length).toFixed(1),
        max_comments: Math.max(...commentCounts),
        total_comments: commentCounts.reduce((a, b) => a + b, 0)
      },
      content_analysis: {
        average_title_length: (contents.reduce((sum, c) => sum + c.processed.title.length, 0) / contents.length).toFixed(1),
        average_content_length: (contents.reduce((sum, c) => sum + c.processed.content.length, 0) / contents.length).toFixed(1),
        total_topics: contents.reduce((sum, c) => sum + c.processed.topics.length, 0)
      }
    };
  }

  /**
   * 生成汇总统计数据
   */
  generateSummaryStatistics(successful) {
    const allContents = successful.flatMap(r => r.data.processed_contents);

    return {
      overall_quality_score: this.calculateAverageQuality(allContents),
      topic_distribution: this.analyzeTopicDistribution(allContents),
      content_length_analysis: this.analyzeContentLengths(allContents),
      engagement_analysis: this.analyzeEngagement(allContents)
    };
  }

  /**
   * 计算平均质量分
   */
  calculateAverageQuality(contents) {
    if (contents.length === 0) return 0;
    const totalScore = contents.reduce((sum, c) => sum + c.processed.qualityScore, 0);
    return (totalScore / contents.length).toFixed(1);
  }

  /**
   * 获取优质内容
   */
  getTopContents(successful) {
    const allContents = successful.flatMap(r =>
      r.data.processed_contents.map(c => ({
        ...c,
        keyword: r.keyword
      }))
    );

    return allContents
      .sort((a, b) => b.processed.qualityScore - a.processed.qualityScore)
      .slice(0, 10)
      .map(c => ({
        keyword: c.keyword,
        title: c.processed.title,
        content: c.processed.content.substring(0, 100) + '...',
        quality_score: c.processed.qualityScore,
        topics: c.processed.topics.slice(0, 5)
      }));
  }

  /**
   * 分析话题分布
   */
  analyzeTopicDistribution(contents) {
    const topicCount = {};

    contents.forEach(content => {
      content.processed.topics.forEach(topic => {
        topicCount[topic] = (topicCount[topic] || 0) + 1;
      });
    });

    return Object.entries(topicCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([topic, count]) => ({ topic, count }));
  }

  /**
   * 分析内容长度
   */
  analyzeContentLengths(contents) {
    const lengths = contents.map(c => c.processed.content.length);

    return {
      average: (lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1),
      max: Math.max(...lengths),
      min: Math.min(...lengths),
      within_limit: lengths.filter(l => l <= 300).length
    };
  }

  /**
   * 分析互动数据
   */
  analyzeEngagement(contents) {
    const comments = contents.map(c => c.original.commentCount);

    return {
      total_comments: comments.reduce((a, b) => a + b, 0),
      average_comments: (comments.reduce((a, b) => a + b, 0) / comments.length).toFixed(1),
      high_engagement: comments.filter(c => c >= 100).length,
      medium_engagement: comments.filter(c => c >= 20 && c < 100).length,
      low_engagement: comments.filter(c => c < 20).length
    };
  }

  /**
   * 生成建议
   */
  generateRecommendations(platform_results) {
    const recommendations = [];

    // 基于成功率生成建议
    const averageSuccessRate = platform_results.reduce((sum, p) =>
      sum + parseFloat(p.success_rate), 0) / platform_results.length;

    if (averageSuccessRate < 80) {
      recommendations.push('建议优化内容筛选策略，提高数据收集成功率');
    }

    // 基于内容数量生成建议
    const totalContents = platform_results.reduce((sum, p) =>
      sum + p.contents_generated, 0);

    if (totalContents < 10) {
      recommendations.push('建议扩大搜索范围或调整筛选条件，增加内容收集量');
    }

    // 基于平台表现生成建议
    const worstPlatform = platform_results.reduce((worst, current) =>
      parseFloat(current.success_rate) < parseFloat(worst.success_rate) ? current : worst
    );

    if (parseFloat(worstPlatform.success_rate) < 70) {
      recommendations.push(`重点关注${worstPlatform.name}平台，优化该平台的收集策略`);
    }

    return recommendations;
  }

  /**
   * 生成下一步行动
   */
  generateNextSteps(_platform_results) {
    return [
      '分析今日收集内容的热点和趋势',
      '优化内容质量评分算法',
      '扩展到更多平台和关键词',
      '建立内容质量监控机制',
      '定期评估和调整收集策略'
    ];
  }

  /**
   * 格式化报告为可读文本
   */
  formatReportAsText(report, type = 'keyword') {
    switch (type) {
      case 'keyword':
        return this.formatKeywordReportText(report);
      case 'summary':
        return this.formatSummaryReportText(report);
      case 'daily':
        return this.formatDailyReportText(report);
      default:
        return JSON.stringify(report, null, 2);
    }
  }

  /**
   * 格式化关键词报告文本
   */
  formatKeywordReportText(report) {
    let text = `🎯 关键词报告：${report.summary.keyword}\n`;
    text += `📱 平台：${report.summary.platform}\n`;
    text += `⏰ 收集时间：${new Date(report.timestamp).toLocaleString('zh-CN')}\n\n`;

    text += `📊 收集概况：\n`;
    text += `• 原始内容：${report.summary.total_collected} 条\n`;
    text += `• 处理成功：${report.summary.total_processed} 条\n`;
    text += `• 成功率：${report.summary.success_rate}\n\n`;

    text += `📈 质量统计：\n`;
    text += `• 平均质量分：${report.statistics.quality_score.average}\n`;
    text += `• 最高质量分：${report.statistics.quality_score.max}\n`;
    text += `• 平均评论数：${report.statistics.engagement.average_comments}\n\n`;

    text += `📝 生成内容：\n`;
    report.contents.forEach((content, index) => {
      text += `\n${index + 1}. ${content.new_title}\n`;
      text += `   质量分：${content.quality_score} | 原评论：${content.original_comments}\n`;
      text += `   内容：${content.new_content.substring(0, 50)}...\n`;
      text += `   话题：${content.topics.slice(0, 5).join(', ')}\n`;
    });

    return text;
  }

  /**
   * 格式化汇总报告文本
   */
  formatSummaryReportText(report) {
    let text = `📋 信息收集汇总报告\n`;
    text += `📅 日期：${new Date().toLocaleDateString('zh-CN')}\n`;
    text += `⏰ 生成时间：${new Date(report.overview.generation_time).toLocaleString('zh-CN')}\n\n`;

    text += `📊 总体概况：\n`;
    text += `• 关键词总数：${report.overview.total_keywords}\n`;
    text += `• 成功处理：${report.overview.successful_keywords}\n`;
    text += `• 失败数量：${report.overview.failed_keywords}\n`;
    text += `• 内容总数：${report.overview.total_contents_processed}\n\n`;

    text += `🎯 各关键词表现：\n`;
    report.keyword_results.forEach(result => {
      text += `• ${result.keyword}：${result.processed_count} 条内容，平均质量分 ${result.average_quality}\n`;
    });

    if (report.failed_keywords.length > 0) {
      text += `\n❌ 失败关键词：\n`;
      report.failed_keywords.forEach(failed => {
        text += `• ${failed.keyword}：${failed.error}\n`;
      });
    }

    text += `\n🏆 优质内容推荐：\n`;
    report.top_contents.slice(0, 5).forEach((content, index) => {
      text += `${index + 1}. [${content.keyword}] ${content.title}\n`;
      text += `   质量分：${content.quality_score}\n`;
    });

    return text;
  }

  /**
   * 格式化每日报告文本
   */
  formatDailyReportText(report) {
    let text = `${report.title}\n`;
    text += `📅 ${report.date}\n`;
    text += `⏰ ${report.generation_time}\n\n`;

    text += `📊 今日数据概况：\n`;
    text += `• 处理平台数：${report.overview.total_platforms}\n`;
    text += `• 关键词总数：${report.overview.total_keywords}\n`;
    text += `• 生成内容数：${report.overview.total_contents}\n\n`;

    text += `📱 各平台表现：\n`;
    report.platforms.forEach(platform => {
      text += `• ${platform.name}：成功率 ${platform.success_rate}，生成 ${platform.contents_generated} 条内容\n`;
    });

    text += `\n💡 优化建议：\n`;
    report.recommendations.forEach((rec, index) => {
      text += `${index + 1}. ${rec}\n`;
    });

    text += `\n🎯 下一步计划：\n`;
    report.next_steps.forEach((step, index) => {
      text += `${index + 1}. ${step}\n`;
    });

    return text;
  }

  /**
   * 发送报告到邮箱
   */
  async sendReportByEmail(reportData, options = {}) {
    try {
      const subject = options.subject || `信息收集报告 - ${new Date().toLocaleDateString('zh-CN')}`;

      console.log('📧 开始发送报告到邮箱...');

      const result = await this.emailSender.sendReport(reportData, {
        subject,
        ...options
      });

      if (result.success) {
        console.log('✅ 报告发送成功!');
        console.log(`   发送方式: ${result.method}`);

        if (result.filePath) {
          console.log(`   文件路径: ${result.filePath}`);
          console.log('   请检查文件并手动发送邮件');
        }
      } else {
        console.log('❌ 报告发送失败:', result.error);
      }

      return result;
    } catch (error) {
      console.error('❌ 邮件发送过程中出错:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 发送每日总报告
   */
  async sendDailyReportEmail(dailyData, options = {}) {
    const subject = `📊 今日信息收集总报告 - ${new Date().toLocaleDateString('zh-CN')}`;

    // 添加时间范围
    const reportDataWithMeta = {
      ...dailyData,
      report_type: 'daily',
      date_range: new Date().toLocaleDateString('zh-CN'),
      generated_at: new Date().toISOString()
    };

    return await this.sendReportByEmail(reportDataWithMeta, {
      subject,
      ...options
    });
  }

  /**
   * 发送多平台汇总报告
   */
  async sendMultiPlatformReportEmail(multiPlatformData, options = {}) {
    const subject = `🎯 多平台信息收集报告 - ${new Date().toLocaleDateString('zh-CN')}`;

    const reportDataWithMeta = {
      ...multiPlatformData,
      report_type: 'multiplatform',
      platforms: multiPlatformData.results?.map(r => r.platform) || [],
      date_range: new Date().toLocaleDateString('zh-CN'),
      generated_at: new Date().toISOString()
    };

    return await this.sendReportByEmail(reportDataWithMeta, {
      subject,
      ...options
    });
  }

  /**
   * 测试邮件发送功能
   */
  async testEmailSending() {
    console.log('🧪 测试邮件发送功能...');

    const result = await this.emailSender.testEmail();

    if (result.success) {
      console.log('✅ 邮件发送功能正常');
    } else {
      console.log('❌ 邮件发送功能异常:', result.error);
    }

    return result;
  }
}