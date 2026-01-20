# 三年级打字比赛系统（Flask + Vue 3 + Element Plus + SQLite）

一个专为小学三年级学生设计的打字练习与比赛系统，主要练习键盘主键位（ASDFGHJKL + 空格），带有实时键盘高亮提示和班级排行榜。系统采用服务端渲染 (SSR) 架构，无需构建步骤，所有前端依赖已本地化。

## 功能特性

### 学生端
- 🎯 **主键位练习**：80% 的字符为 ASDFGHJKL + 空格键，20% 为其他字母
- ⌨️ **可视化键盘**：实时高亮显示下一个要按的键，支持空格键提示
- 📊 **实时统计**：正确率、正确数、错误数、用时实时显示
- 🏆 **班级排行榜**：自动更新，显示班级前 20 名（每 10 秒刷新）
- ⏱️ **计时系统**：记录完成时间，保存个人最佳成绩和尝试次数
- 🎨 **趣味界面**："键盘游乐场" 主题，色彩活泼
- 🔄 **会话管理**：基于 Cookie 的会话系统，自动记住登录状态

### 管理员端
- 📈 **全局统计**：查看所有班级的参与人数、平均成绩和准确率
- ⚙️ **字符数设置**：可调整练习字符数量（10-200 个）
- 📥 **数据导出**：导出班级成绩或全部数据为 CSV 文件（UTF-8 with BOM）
- 🗑️ **数据清除**：清除指定班级的所有数据
- 🔐 **密码保护**：所有管理员操作需要密码验证（24 小时会话）

## 系统要求

- **Python**：3.9+
- **操作系统**：Windows / macOS / Linux
- **浏览器**：现代浏览器（Chrome、Firefox、Safari、Edge 最新版）

## 快速开始

### 1. 安装后端依赖

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r server/requirements.txt
```

### 2. 配置管理员密码（可选）

设置环境变量 `ADMIN_PASSWORD`（默认：`9876`）。

### 3. 启动服务（生产/演示）

```bash
cd server
python app.py
```

浏览器访问 http://localhost:5000。

> Vue 3 与 Element Plus 已本地化到 `server/static/vendor/`，无需额外构建工具或联网依赖。

## 使用说明

### 学生使用流程

1. **登录**
   - 打开系统首页
   - 选择班级（三1班 至 三6班）
   - 输入姓名
   - 点击“开始练习”

2. **练习打字**
   - 查看屏幕上显示的字符
   - 键盘上会高亮提示下一个要按的键
   - 按下对应的键，系统自动判断正确或错误
   - 绿色波浪线表示正确，红色闪烁表示错误

3. **完成比赛**
   - 完成所有字符后自动显示成绩
   - 查看用时、正确率和班级排名
   - 可以点击“再来一次”继续练习

4. **查看排行榜**
   - 练习页面右侧显示班级前 20 名
   - 排行榜每 10 秒自动更新
   - 显示学生姓名、最佳用时、准确率和尝试次数

### 管理员使用流程

1. **登录管理后台**
   - 访问 `http://[服务器地址]/admin`
   - 输入管理员密码（默认：9876）
   - 点击“登录”

2. **查看统计数据**
   - 查看各班级参与人数
   - 查看各班级平均用时和正确率
   - 选择班级查看详细排行榜

3. **调整字符数**
   - 在“字符数设置”输入框修改数量（10-200）
   - 输入管理员密码
   - 点击“更新设置”

4. **导出成绩**
   - 点击班级对应的“导出 CSV”按钮
   - 下载包含学生姓名、用时、正确率的 CSV 文件

5. **清除数据**
   - 选择需要清除的班级
   - 输入管理员密码
   - 点击“清除数据”（此操作不可恢复）

## 配置说明

### 班级设置

在 `server/constants.py` 中修改班级列表：

```python
CLASSES = ['三1班', '三2班', '三3班', '三4班', '三5班', '三6班']
```

### 练习键位

在 `server/constants.py` 中修改：

```python
PRACTICE_KEYS = 'ASDFGHJKL '
OTHER_KEYS = 'QWERTYUIOPZXCVBNM'
```

### 字符数量

- 默认：50 个字符
- 可通过管理员后台动态调整（10-200）
- 或在 `server/constants.py` 修改 `CHAR_COUNT`

## 数据存储

### 数据库位置

- 文件路径：`data/scores.db`
- 类型：SQLite 数据库
- 首次运行时自动创建

### 备份数据

```bash
cp data/scores.db data/scores.db.backup
```

### 恢复数据

```bash
cp data/scores.db.backup data/scores.db
```

## 常见问题

### Q: 无法访问页面？

**A:**
- 访问 Flask 监听的端口（默认 5000）

### Q: 忘记管理员密码？

**A:**
1. 停止服务器
2. 设置环境变量 `ADMIN_PASSWORD`
3. 重启服务器

### Q: 如何修改端口号？

**A:**
- Flask 默认 5000，可用 `PORT=8080 python app.py` 覆盖

## 技术栈

### 后端
- **Flask** 2.3+ - Python Web 框架
- **SQLite 3** - 数据库（WAL 模式）
- **Waitress** 2.1+ - 生产级 WSGI 服务器
- **Python** 3.9+

### 前端
- **Vue 3** - 渐进式 JavaScript 框架（CDN 版本，已本地化）
- **Element Plus** - Vue 3 UI 组件库（CDN 版本，已本地化）
- **原生 JavaScript (ES6+)** - 游戏逻辑和交互
- **CSS3** - 自定义样式与动画

### 架构模式
- **服务端渲染 (SSR)** - Jinja2 模板引擎
- **客户端增强** - Vue 3 用于模态框和交互组件
- **RESTful API** - JSON 格式数据交换

## 项目结构

```
typing_competition_flask/
├── server/                          # Flask 应用主目录
│   ├── app.py                       # Flask 路由与 API（495 行，14 个端点）
│   ├── db.py                        # 数据库操作（含 WAL 优化）
│   ├── constants.py                 # 配置常量（班级、键位、密码）
│   ├── __init__.py
│   ├── requirements.txt             # Python 依赖
│   ├── templates/                   # Jinja2 模板（SSR）
│   │   ├── base.html               # 基础模板
│   │   ├── home.html               # 学生登录页
│   │   ├── play.html               # 游戏页面
│   │   ├── rank.html               # 排行榜页面
│   │   ├── admin.html              # 管理员控制台
│   │   └── admin_login.html        # 管理员登录页
│   └── static/                      # 静态资源
│       ├── css/
│       │   └── style.css           # 主样式文件（800+ 行）
│       ├── js/
│       │   ├── game.js             # 游戏逻辑（722 行）
│       │   ├── admin.js            # 管理员控制台（362 行）
│       │   ├── admin-login.js      # 管理员登录（80 行）
│       │   ├── login.js            # 学生登录（117 行）
│       │   └── rank.js             # 排行榜（74 行）
│       ├── images/                 # 图片资源
│       └── vendor/                 # 前端库本地化
│           ├── vue.global.prod.js  # Vue 3 生产版
│           └── element-plus/       # Element Plus 完整包
├── data/                            # 数据库目录
│   └── scores.db                   # SQLite 数据库（自动创建）
├── scripts/                         # 实用脚本
│   └── test_concurrency.py         # 并发负载测试工具
├── README.md                        # 项目文档
├── AGENTS.md                        # 开发指南
└── .gitignore                       # Git 忽略文件
```

## 安全说明

- ✅ 管理员操作需要密码验证
- ✅ 重要数据仍存储在 SQLite
- ⚠️ 未实现频率限制（生产环境建议添加）

---

**祝同学们打字练习愉快！** ⌨️✨
