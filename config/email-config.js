/**
 * 邮件发送配置
 */
export const emailConfig = {
  // SMTP 配置
  smtp_host: 'smtp.qq.com',
  smtp_port: 465,
  smtp_secure: true, // SSL

  // 邮箱认证信息
  email_user: '76982089@qq.com',
  email_pass: 'sdwamdlcqkimbiba', // 用户提供的QQ邮箱授权码
  from_email: '76982089@qq.com',
  to_email: '76982089@qq.com',

  // 默认设置
  default_subject: '智能信息收集报告',
  retry_count: 3,
  timeout: 10000,

  // WebHook 配置 (可选)
  webhook_url: '',

  // 报告目录
  reports_dir: './reports'
};

export default emailConfig;