# inspection-drill-arena

飞检应答演练场 — 模拟医保局飞检官或等级评审核查员的提问逻辑，医院科室在线练习应答并获得结构化反馈，练习记录存档供管理层查看。

## 项目简介

本项目旨在帮助医院科室人员备战医保飞行检查和等级评审，提供仿真演练环境。核心功能：

- **飞检题库**：覆盖医保飞行检查常见场景（基金监管、诊疗规范、物价收费等）
- **等级评审题库**：覆盖医院管理、院感防控、病案质量、护理管理、药事管理等
- **交互式演练**：选择题、判断题、简答题多种题型，限时作答
- **智能评分**：关键词匹配 + 语义相似度评分，支持简答题结构化评语
- **存档与统计**：SQLite 本地存档，支持科室/个人查询和 CSV 导出
- **可视化看板**：HTML 看板展示练习趋势、科室对比、薄弱环节分布
- **弱项推荐**：基于历史记录分析薄弱环节，推荐相关条款加强练习

## 技术栈

- **题库生成器**：Python + Faker（模拟数据生成）
- **演练引擎**：TypeScript / Node.js + TypeScript + inquirer + better-sqlite3
- **评分引擎**：关键词匹配 + 语义相似度算法
- **可视化看板**：HTML + Chart.js + Express API

## 快速开始

### 前置要求

- Node.js >= 18
- Python >= 3.9

### 安装

```bash
# 安装 Node.js 依赖
npm install

# 安装 Python 依赖（可选，用于生成题库）
pip install -r requirements.txt

# 生成题库
npm run generate-questions
npm run generate-review
```

### 使用

```bash
# 启动 CLI 演练
npm run drill

# 启动 API 服务（供看板使用）
npm run api

# 启动可视化看板
npm run dashboard
```

## 目录结构

```
inspection-drill-arena/
├── README.md
├── .gitignore
├── buymeacoffee.png
├── package.json
├── tsconfig.json
├── requirements.txt
├── data/                    # 题库 JSON 文件
│   ├── flying_inspection_questions.json
│   └── review_questions.json
├── src/                     # TypeScript 源码
│   ├── cli.ts              # CLI 主入口
│   ├── question_loader.ts  # 题库加载
│   ├── scorer.ts           # 评分引擎
│   ├── database.ts         # SQLite 存档
│   ├── prompt_handler.ts   # 交互式提问
│   ├── rich_output.ts      # 彩色输出
│   ├── report.ts           # 统计报告
│   ├── history.ts          # 历史查询
│   ├── api_server.ts       # Express API
│   ├── question_manager.ts # 题库管理
│   ├── weakness_analyzer.ts # 弱项分析
│   ├── progress_tracker.ts # 进度追踪
│   └── sprint_mode.ts      # 考前冲刺
├── public/                  # 前端资源
│   ├── dashboard.html      # 可视化看板
│   └── live_dashboard.html # 实时大屏
└── bin/                     # 命令行入口脚本
```

## 命令说明

| 命令 | 说明 |
|------|------|
| `npm run drill` | 启动 CLI 演练（主流程） |
| `npm run api` | 启动 Express API 服务 |
| `npm run dashboard` | 启动可视化看板 |
| `npm run generate-questions` | 生成飞检题库 |
| `npm run generate-review` | 生成等级评审题库 |
| `npm run manage` | 题库管理 CLI |
| `npm run history` | 查看练习历史 |
| `npm run sprint` | 考前冲刺模式 |

## 许可

MIT License

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |