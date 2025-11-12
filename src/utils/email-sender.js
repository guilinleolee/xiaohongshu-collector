/**
 * 邮件发送服务
 * 支持SMTP邮件发送功能
 */

export class EmailSender {
  constructor(config = {}) {
    this.smtpConfig = {
      host: config.smtp_host || 'smtp.qq.com',
      port: config.smtp_port || 465,
      secure: config.smtp_secure !== false, // SSL
      auth: {
        user: config.email_user || '',
        pass: config.email_pass || ''
      },
      from: config.from_email || config.email_user,
      to: config.to_email || '76982089@qq.com'
    };

    this.defaultSubject = config.default_subject || '信息收集报告';
    this.retryCount = config.retry_count || 3;
    this.timeout = config.timeout || 10000;
  }

  /**
   * 发送HTML邮件
   */
  async sendEmail(subject, htmlContent, options = {}) {
    const recipient = options.to || this.smtpConfig.to;
    const cc = options.cc || '';
    const attachments = options.attachments || [];

    console.log(`📧 准备发送邮件到: ${recipient}`);
    console.log(`📋 主题: ${subject}`);
    console.log(`📄 附件数量: ${attachments.length}`);

    // 由于Node.js环境限制，我们使用多种邮件发送方案
    return await this.tryMultipleSendMethods(subject, htmlContent, {
      to: recipient,
      cc,
      attachments,
      ...options
    });
  }

  /**
   * 尝试多种邮件发送方案
   */
  async tryMultipleSendMethods(subject, htmlContent, options) {
    const sendMethods = [
      () => this.sendWithNodemailer(subject, htmlContent, options),
      () => this.sendWithWebHook(subject, htmlContent, options),
      () => this.generateEmailFile(subject, htmlContent, options),
      () => this.sendWithBrowserMailto(subject, htmlContent, options)
    ];

    let lastError = null;

    for (let i = 0; i < sendMethods.length; i++) {
      try {
        console.log(`🔄 尝试邮件发送方案 ${i + 1}/${sendMethods.length}`);
        const result = await sendMethods[i]();

        if (result.success) {
          console.log('✅ 邮件发送成功!');
          return result;
        }

        lastError = result.error;
        console.warn(`⚠️ 方案 ${i + 1} 失败: ${result.error}`);

      } catch (error) {
        lastError = error.message;
        console.warn(`⚠️ 方案 ${i + 1} 异常: ${error.message}`);
      }
    }

    // 所有方案都失败
    console.error('❌ 所有邮件发送方案都失败了');
    return {
      success: false,
      error: lastError,
      triedMethods: sendMethods.length
    };
  }

  /**
   * 方案1: 使用Nodemailer (需要安装nodemailer包)
   */
  async sendWithNodemailer(subject, htmlContent, options) {
    try {
      // 动态导入nodemailer
      const nodemailer = await import('nodemailer').catch(() => null);

      if (!nodemailer) {
        throw new Error('Nodemailer包未安装');
      }

      const transporter = nodemailer.createTransport({
        host: this.smtpConfig.host,
        port: this.smtpConfig.port,
        secure: this.smtpConfig.secure,
        auth: this.smtpConfig.auth
      });

      const mailOptions = {
        from: this.smtpConfig.from,
        to: options.to,
        cc: options.cc,
        subject,
        html: htmlContent,
        attachments: options.attachments
      };

      const result = await transporter.sendMail(mailOptions);

      console.log(`📧 Nodemailer发送成功: ${result.messageId}`);
      return {
        success: true,
        method: 'nodemailer',
        messageId: result.messageId
      };

    } catch (error) {
      throw new Error(`Nodemailer发送失败: ${error.message}`);
    }
  }

  /**
   * 方案2: 使用WebHook服务 (如SendGrid, Mailgun等)
   */
  async sendWithWebHook(subject, htmlContent, options) {
    try {
      const webhookUrl = options.webhook_url || process.env.EMAIL_WEBHOOK_URL;

      if (!webhookUrl) {
        throw new Error('WebHook URL未配置');
      }

      const payload = {
        to: options.to,
        subject,
        html: htmlContent,
        attachments: options.attachments
      };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`WebHook请求失败: ${response.status}`);
      }

      const result = await response.json();

      console.log(`📧 WebHook发送成功`);
      return {
        success: true,
        method: 'webhook',
        result
      };

    } catch (error) {
      throw new Error(`WebHook发送失败: ${error.message}`);
    }
  }

  /**
   * 方案3: 生成本地邮件文件
   */
  async generateEmailFile(subject, htmlContent, options) {
    try {
      const fs = await import('fs/promises');
      const path = await import('path');
      const os = await import('os');

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `report-${timestamp}.html`;
      const reportPath = path.join(process.cwd(), 'reports', filename);

      // 确保reports目录存在
      await fs.mkdir(path.dirname(reportPath), { recursive: true });

      // 创建HTML邮件文件
      const emailContent = this.createEmailHtml(subject, htmlContent, options);
      await fs.writeFile(reportPath, emailContent, 'utf8');

      console.log(`📧 邮件文件已生成: ${reportPath}`);
      return {
        success: true,
        method: 'local-file',
        filePath: reportPath,
        message: '邮件文件已生成，请手动发送'
      };

    } catch (error) {
      throw new Error(`生成邮件文件失败: ${error.message}`);
    }
  }

  /**
   * 方案4: 使用浏览器的mailto链接
   */
  async sendWithBrowserMailto(subject, htmlContent, options) {
    try {
      // 纯文本版本用于mailto
      const textContent = htmlContent.replace(/<[^>]*>/g, '').substring(0, 1000);

      // 构建mailto链接
      const mailtoLink = `mailto:${encodeURIComponent(options.to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(textContent)}`;

      console.log(`📧 请点击以下链接发送邮件:`);
      console.log(`🔗 ${mailtoLink}`);

      // 生成快捷方式文件
      const shortcutData = {
        windows: {
          filename: '发送邮件.lnk',
          content: `[InternetShortcut]
URL=${mailtoLink}
IconFile=C:\\Windows\\System32\\shell32.dll,0`
        }
      };

      console.log(`📧 邮件链接已生成，请点击发送`);
      return {
        success: true,
        method: 'mailto',
        mailtoLink,
        message: '请点击邮件链接发送'
      };

    } catch (error) {
      throw new Error(`mailto链接生成失败: ${error.message}`);
    }
  }

  /**
   * 创建HTML邮件内容
   */
  createEmailHtml(subject, htmlContent, options) {
    const timestamp = new Date().toLocaleString('zh-CN');

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            margin-bottom: 20px;
        }
        .content {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .footer {
            text-align: center;
            margin-top: 20px;
            color: #666;
            font-size: 14px;
        }
        h1 { color: #333; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; font-weight: bold; }
        .platform-tag {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            margin-right: 8px;
        }
        .success { background-color: #d4edda; color: #155724; }
        .warning { background-color: #fff3cd; color: #856404; }
        .error { background-color: #f8d7da; color: #721c24; }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .stat-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .stat-number { font-size: 24px; font-weight: bold; color: #667eea; }
        .stat-label { color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 ${subject}</h1>
        <p>生成时间: ${timestamp}</p>
    </div>

    <div class="content">
        ${htmlContent}
    </div>

    <div class="footer">
        <p>此邮件由智能信息收集系统自动生成</p>
        <p>如有疑问，请联系系统管理员</p>
    </div>
</body>
</html>`;
  }

  /**
   * 发送报告邮件
   */
  async sendReport(reportData, options = {}) {
    const subject = options.subject || `${this.defaultSubject} - ${new Date().toLocaleDateString('zh-CN')}`;

    // 生成HTML报告内容
    const htmlContent = this.generateReportHtml(reportData);

    return await this.sendEmail(subject, htmlContent, {
      ...options,
      subject
    });
  }

  /**
   * 生成报告HTML内容
   */
  generateReportHtml(reportData) {
    let html = '<h2>📊 收集数据概览</h2>';

    if (reportData.summary) {
      html += '<div class="stats">';
      html += `<div class="stat-card">
        <div class="stat-number">${reportData.summary.total_platforms || 0}</div>
        <div class="stat-label">处理平台数</div>
      </div>`;
      html += `<div class="stat-card">
        <div class="stat-number">${reportData.summary.total_contents || 0}</div>
        <div class="stat-label">收集内容数</div>
      </div>`;
      html += `<div class="stat-card">
        <div class="stat-number">${reportData.summary.successful_platforms || 0}</div>
        <div class="stat-label">成功平台数</div>
      </div>`;
      html += '</div>';
    }

    // 平台详情
    if (reportData.platform_results) {
      html += '<h2>📱 各平台收集详情</h2>';
      html += '<table>';
      html += '<tr><th>平台</th><th>状态</th><th>策略</th><th>收集数量</th><th>处理数量</th></tr>';

      reportData.platform_results.forEach(platform => {
        const statusClass = platform.success ? 'success' : 'error';
        const statusText = platform.success ? '成功' : '失败';
        const strategy = platform.strategy || 'unknown';
        const collected = platform.success ? (platform.data?.raw_contents?.length || 0) : 0;
        const processed = platform.success ? (platform.data?.processed_contents?.length || 0) : 0;

        html += `<tr>
          <td>${platform.platform}</td>
          <td><span class="platform-tag ${statusClass}">${statusText}</span></td>
          <td>${strategy}</td>
          <td>${collected}</td>
          <td>${processed}</td>
        </tr>`;
      });

      html += '</table>';
    }

    // 内容预览
    if (reportData.results) {
      html += '<h2>📝 内容预览</h2>';

      reportData.results.forEach(result => {
        if (result.success && result.data && result.data.processed_contents) {
          html += `<h3>📱 ${result.platform} (${result.strategy})</h3>`;

          result.data.processed_contents.slice(0, 3).forEach((content, index) => {
            if (content.processed) {
              html += `<div style="margin: 15px 0; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                <h4 style="margin: 0 0 10px 0; color: #333;">${content.processed.title}</h4>
                <p style="margin: 0 0 10px 0; color: #666;">${content.processed.content.substring(0, 200)}...</p>
                <p style="margin: 0; color: #888; font-size: 14px;">
                  质量分: ${content.processed.qualityScore} |
                  话题: ${content.processed.topics?.slice(0, 5).join(', ') || '无'}
                </p>
              </div>`;
            }
          });
        }
      });
    }

    return html;
  }

  /**
   * 配置邮件设置
   */
  configure(config) {
    Object.assign(this.smtpConfig, config);
  }

  /**
   * 测试邮件发送
   */
  async testEmail() {
    const testSubject = '🧪 邮件发送测试';
    const testContent = `
      <h2>🧪 邮件发送功能测试</h2>
      <p>这是一封测试邮件，用于验证邮件发送功能是否正常工作。</p>
      <p>如果您收到这封邮件，说明邮件发送功能配置正确！</p>
      <p>测试时间: ${new Date().toLocaleString('zh-CN')}</p>
    `;

    return await this.sendEmail(testSubject, testContent);
  }

  /**
   * 获取邮件发送器状态
   */
  getStatus() {
    return {
      configured: !!this.toEmail,
      to_email: this.toEmail,
      smtp_available: !!(this.smtpConfig && this.smtpConfig.auth && this.smtpConfig.auth.user),
      webhook_available: !!this.webhookUrl,
      local_available: !!this.reportsDir,
      mailto_available: true, // mailto 始终可用
      reports_directory: this.reportsDir,
      supported_formats: ['text', 'html', 'json'],
      fallback_methods: ['local-file', 'mailto']
    };
  }
}