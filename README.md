# 小红书内容收集器

基于Chrome DevTools MCP的智能内容收集和二次创作工具，专门用于小红书平台的信息采集和分析。

## 🚀 功能特性

- 🔍 **智能搜索**：自动搜索指定关键词并应用筛选条件
- 📊 **质量评估**：基于互动数据评估内容质量
- 🎯 **精准过滤**：智能排除不需要的内容类型
- ✨ **AI创作**：基于原始内容进行二次创作
- 📝 **风格适配**：生成符合小红书平台特色的内容
- 🏷️ **话题生成**：智能生成相关话题标签
- 📈 **数据报告**：生成详细的收集和处理报告

## 📋 支持的关键词

- 人力资源（排除：招聘、课程、考试、合作）
- 企业管理
- 企业文化
- 人工智能

## 🛠️ 安装和使用

### 前置要求

1. **Chrome浏览器**：确保已安装并可以启动Chrome
2. **Node.js**：建议使用Node.js 18+
3. **网络环境**：确保可以正常访问小红书网站

### 安装依赖

```bash
cd .claude/skills/xiaohongshu-collector
npm install
```

### 使用方法

#### 1. 单关键词收集
```bash
npm run demo
# 或
node src/index.js "人力资源"
```

#### 2. 批量收集所有关键词
```bash
node src/index.js all
```

#### 3. 在Claude Code中使用
```
启动小红书内容收集器，搜索关键词：人工智能
```

## 📁 项目结构

```
xiaohongshu-collector/
├── src/
│   ├── index.js                 # 主入口文件
│   ├── demo.js                  # 演示脚本
│   ├── browser/
│   │   └── browser-controller.js    # Chrome DevTools控制器
│   ├── collectors/
│   │   └── xiaohongshu-collector.js # 小红书收集器
│   ├── processors/
│   │   └── content-processor.js     # 内容处理器
│   └── reporters/
│       └── report-generator.js     # 报告生成器
├── config/
│   └── platforms.yml           # 平台配置文件
├── skill.md                    # Skill定义文件
├── manifest.json               # Skill配置
├── package.json               # 项目配置
└── README.md                  # 说明文档
```

## ⚙️ 配置说明

### 平台配置 (config/platforms.yml)

```yaml
xiaohongshu:
  search:
    keywords: ["人力资源", "企业管理", "企业文化", "人工智能"]
    exclude_keywords: ["招聘", "课程", "考试", "合作"] # 仅人力资源关键词
    filters:
      time_range: "1day"      # 一天内
      sort_type: "most_comments"  # 最多评论
      max_results: 20         # 前二十名
      select_count: 3         # 选三个内容
  selection:
    title_max_length: 20      # 标题最大长度
    content_max_length: 300   # 内容最大长度
    topics_count: 10          # 话题数量
    style_tone: "口语化"      # 风格要求
```

## 🎯 工作流程

1. **启动浏览器**：使用Chrome DevTools Protocol连接到浏览器
2. **执行搜索**：自动输入关键词并执行搜索
3. **应用筛选**：设置时间范围和排序方式
4. **提取内容**：从搜索结果中提取标题、内容、互动数据
5. **智能过滤**：根据关键词和条件过滤不需要的内容
6. **质量排序**：按评论数排序，选择最优质内容
7. **二次创作**：基于原始内容生成新的标题和内容
8. **生成报告**：输出详细的收集和处理结果

## 📊 输出格式

### 单条内容输出示例

```json
{
  "original": {
    "title": "原内容标题",
    "content": "原内容正文...",
    "author": "原作者",
    "commentCount": 156
  },
  "processed": {
    "title": "✨HR必看！员工管理的3个实用技巧",
    "content": "今天想和大家聊聊人力资源领域的话题...",
    "topics": ["职场经验", "HR干货", "管理心得", ...],
    "style": "小红书风格",
    "tone": "口语化",
    "qualityScore": 85
  }
}
```

## 🔧 故障排除

### 常见问题

1. **连接Chrome失败**
   ```
   解决方案：
   - 确保Chrome浏览器已启动
   - 检查Chrome远程调试端口是否开启
   - 尝试使用 --remote-debugging-port=9222 启动Chrome
   ```

2. **搜索无结果**
   ```
   解决方案：
   - 检查网络连接
   - 确认小红书网站可正常访问
   - 尝试手动搜索验证关键词
   ```

3. **内容提取失败**
   ```
   解决方案：
   - 小红书页面结构可能已更新
   - 检查config/platforms.yml中的选择器
   - 更新DOM选择器配置
   ```

## 📈 性能优化建议

1. **并发控制**：避免同时处理过多请求
2. **请求间隔**：设置合理的请求间隔时间
3. **错误重试**：实现自动重试机制
4. **缓存策略**：缓存已处理的内容

## 🚨 注意事项

- 请遵守小红书的使用条款和robots.txt
- 控制请求频率，避免对服务器造成压力
- 仅收集公开信息，尊重用户隐私
- 建议在非高峰时段使用

## 🤝 贡献指南

1. Fork 本项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 在项目仓库中创建Issue
- 发送邮件至项目维护者

---

**免责声明**：本工具仅用于学习和研究目的，请遵守相关法律法规和平台使用条款。