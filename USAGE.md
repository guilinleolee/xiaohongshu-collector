# 小红书收集器使用指南

## 🚀 快速开始

### 1. 准备工作

确保您的环境满足以下要求：

```bash
# 检查Node.js版本
node --version  # 建议v18+

# 检查Chrome浏览器
google-chrome --version
```

### 2. 启动Chrome浏览器

在使用前，需要启动Chrome并开启远程调试：

**Windows:**
```bash
"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\temp\chrome-debug"
```

**macOS:**
```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-debug
```

### 3. 安装依赖

```bash
cd .claude/skills/xiaohongshu-collector
npm install
```

### 4. 运行演示

```bash
npm run demo
```

## 📋 详细使用说明

### 单关键词收集

```bash
node src/index.js "人力资源"
```

**输出示例：**
```
🎯 开始收集关键词: 人力资源
🚀 创建了新的浏览器页面
✅ 浏览器控制器初始化完成
🌐 正在导航到: https://www.xiaohongshu.com
✅ 页面导航完成
🔍 搜索关键词: 人力资源
✅ 搜索完成
📊 提取到 15 条内容
🔍 过滤后剩余 12 条内容
✨ 完成 3 条内容的二次创作
📝 处理第 1/3 条内容
📝 处理第 2/3 条内容
📝 处理第 3/3 条内容
✅ 关键词 人力资源 收集完成，共选择 3 条内容
🔌 浏览器连接已关闭
```

### 批量收集所有关键词

```bash
node src/index.js all
```

### 在Claude Code中使用

在Claude Code会话中，您可以直接使用自然语言调用：

```
启动小红书内容收集器，搜索关键词：企业管理
```

或

```
帮我收集小红书上关于人工智能的热门内容
```

## ⚙️ 配置自定义

### 修改关键词

编辑 `config/platforms.yml` 文件：

```yaml
xiaohongshu:
  search:
    keywords:
      - "人力资源"
      - "企业管理"
      - "企业文化"
      - "人工智能"
      # 添加新关键词
      - "数字化转型"
```

### 调整筛选条件

```yaml
filters:
  time_range: "7days"     # 改为一周内
  sort_type: "most_likes" # 改为最多点赞
  max_results: 50         # 增加到前50名
  select_count: 5         # 选择5条内容
```

### 自定义内容风格

```yaml
selection:
  title_max_length: 25    # 标题长度
  content_max_length: 500 # 内容长度
  topics_count: 8         # 话题数量
  style_tone: "专业化"    # 改为专业风格
```

## 📊 结果解读

### 质量评分说明

内容质量评分范围0-100，计算方式：
- **标题质量 (30%)**：长度、表情符号、标点符号
- **内容质量 (40%)**：长度、分段、表情符号
- **相关性 (30%)**：关键词匹配、互动数据

### 报告格式

生成的报告包含：
- 📊 **收集概况**：原始数量、处理数量、成功率
- 📈 **质量统计**：平均质量分、互动数据
- 📝 **生成内容**：新标题、新内容、话题标签
- 💡 **优化建议**：基于数据的改进建议

## 🔧 故障排除

### 连接问题

**错误：** `连接Chrome失败`

**解决方案：**
1. 确保Chrome已启动并开启远程调试
2. 检查端口9222是否被占用
3. 尝试使用不同的用户数据目录

### 页面加载问题

**错误：** `页面加载超时`

**解决方案：**
1. 检查网络连接
2. 确认小红书网站可访问
3. 增加超时时间配置

### 内容提取失败

**错误：** `提取内容列表失败`

**解决方案：**
1. 小红书页面结构可能已更新
2. 检查DOM选择器配置
3. 手动检查页面元素

## 📈 性能优化

### 提高收集效率

1. **并行处理**：同时处理多个关键词
2. **智能等待**：根据页面加载速度调整等待时间
3. **缓存机制**：避免重复处理相同内容

### 减少被检测风险

1. **随机延迟**：在操作间添加随机延迟
2. **User-Agent轮换**：定期更换浏览器标识
3. **IP代理**：使用代理IP池

## 🚨 最佳实践

### 1. 合理使用频率

```yaml
chrome:
  timeout:
    search_delay: 3000  # 增加搜索间隔
    element_wait: 15000 # 增加元素等待时间
```

### 2. 错误处理

```javascript
// 在代码中添加重试机制
try {
  await collector.collect(keyword);
} catch (error) {
  console.error('收集失败，尝试重试...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  await collector.collect(keyword);
}
```

### 3. 数据备份

```javascript
// 定期保存收集的数据
const saveData = (data) => {
  const timestamp = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(`data/backup_${timestamp}.json`, JSON.stringify(data, null, 2));
};
```

## 📱 扩展到其他平台

本架构设计支持扩展到其他平台：

1. **添加平台配置**：在 `config/platforms.yml` 中添加新平台
2. **创建收集器**：参考 `xiaohongshu-collector.js` 创建新平台收集器
3. **更新配置**：调整选择器和筛选条件

## 🤝 自动化集成

### 定时任务

使用cron定时执行：

```bash
# 每天上午9点执行
0 9 * * * cd /path/to/project && node src/index.js all
```

### 与其他工具集成

```javascript
// 导出结果到其他系统
import { sendToWeChat } from './utils/wechat-sender.js';

const result = await skill.collectAllKeywords();
await sendToWeChat(result.summary_report);
```

---

如有其他问题，请查看 [README.md](README.md) 或创建Issue获取帮助。