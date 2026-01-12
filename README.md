# 三年级打字比赛系统

一个专为小学三年级学生设计的打字练习与比赛系统，主要练习键盘主键位（ASDFGHJKL），带有实时键盘高亮提示和班级排行榜。

## 功能特性

### 学生端
- 🎯 **主键位练习**：80% 的字符为 ASDFGHJKL 主键位，20% 为其他字母
- ⌨️ **可视化键盘**：实时高亮显示下一个要按的键
- 📊 **实时统计**：正确率、正确数、错误数实时显示
- 🏆 **班级排行榜**：自动更新，显示班级前 10 名
- ⏱️ **计时系统**：记录完成时间，保存个人最佳成绩
- 🎨 **趣味界面**："键盘游乐场" 主题，色彩活泼

### 管理员端
- 📈 **全局统计**：查看所有班级的参与人数和平均成绩
- ⚙️ **字符数设置**：可调整练习字符数量（10-200 个）
- 📥 **数据导出**：导出班级成绩为 CSV 文件
- 🗑️ **数据清除**：清除指定班级的所有数据
- 🔐 **密码保护**：管理员操作需要密码验证

## 系统要求

- **Node.js 运行时**：推荐使用 [Bun](https://bun.sh) 或 Node.js 18+
- **操作系统**：Windows / macOS / Linux
- **浏览器**：现代浏览器（Chrome、Firefox、Safari、Edge 最新版）

## 快速开始

### 1. 安装 Bun（推荐）

```bash
# macOS / Linux
curl -fsSL https://bun.sh/install | bash

# Windows (使用 PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"
```

如果不想使用 Bun，也可以使用 Node.js 18+ 和 npm。

### 2. 安装依赖

```bash
# 使用 Bun
bun install

# 或使用 npm
npm install
```

### 3. 配置管理员密码（可选）

创建 `.env.local` 文件设置管理员密码：

```bash
ADMIN_PASSWORD=your_password_here
```

如果不设置，默认密码为 `9876`。

### 4. 启动开发服务器

```bash
# 使用 Bun
bun run dev

# 或使用 npm
npm run dev
```

服务器将在 http://localhost:3000 启动。

### 5. 生产环境部署

```bash
# 构建生产版本
bun run build

# 启动生产服务器
bun run start
```

## 部署指南

### 方案一：本地网络部署（推荐用于学校内网）

1. 在一台电脑上完成上述安装步骤
2. 启动生产服务器：`bun run start`
3. 查找本机 IP 地址：
   ```bash
   # Windows
   ipconfig

   # macOS / Linux
   ifconfig
   ```
4. 学生通过浏览器访问 `http://[服务器IP]:3000`

**示例**：如果服务器 IP 是 `192.168.1.100`，学生访问 `http://192.168.1.100:3000`

### 方案二：云服务器部署

#### Vercel 部署（免费）

1. 在 [Vercel](https://vercel.com) 注册账号
2. 安装 Vercel CLI：
   ```bash
   npm i -g vercel
   ```
3. 在项目目录运行：
   ```bash
   vercel
   ```
4. 设置环境变量（在 Vercel Dashboard）：
   - `ADMIN_PASSWORD`: 你的管理员密码

#### 其他云平台

支持部署到任何支持 Node.js 的平台：
- Railway
- Render
- DigitalOcean
- AWS / Azure / Google Cloud

**注意**：部署到云平台时，确保 SQLite 数据库文件 `data/scores.db` 在持久化存储中。

### 方案三：Docker 部署

创建 `Dockerfile`：

```dockerfile
FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["bun", "run", "start"]
```

构建和运行：

```bash
# 构建镜像
docker build -t typing-competition .

# 运行容器
docker run -p 3000:3000 -v $(pwd)/data:/app/data typing-competition
```

## 使用说明

### 学生使用流程

1. **登录**
   - 打开系统首页
   - 选择班级（三1班 至 三6班）
   - 输入姓名
   - 点击"开始练习"

2. **练习打字**
   - 查看屏幕上显示的字符
   - 键盘上会高亮提示下一个要按的键
   - 按下对应的键，系统自动判断正确或错误
   - 绿色波浪线表示正确，红色闪烁表示错误

3. **完成比赛**
   - 完成所有字符后自动显示成绩
   - 查看用时、正确率和班级排名
   - 可以点击"再来一次"继续练习

4. **查看排行榜**
   - 练习页面右侧显示班级前 10 名
   - 排行榜每 10 秒自动更新

### 管理员使用流程

1. **登录管理后台**
   - 访问 `http://[服务器地址]/admin`
   - 输入管理员密码（默认：9876）
   - 点击"登录"

2. **查看统计数据**
   - 查看各班级参与人数
   - 查看各班级平均用时和正确率
   - 选择班级查看详细排行榜

3. **调整字符数**
   - 在"字符数设置"输入框修改数量（10-200）
   - 输入管理员密码
   - 点击"更新设置"

4. **导出成绩**
   - 点击班级对应的"导出 CSV"按钮
   - 下载包含学生姓名、用时、正确率的 CSV 文件

5. **清除数据**
   - 选择需要清除的班级
   - 输入管理员密码
   - 点击"清除数据"（**此操作不可恢复！**）

## 配置说明

### 班级设置

在 `lib/constants.js` 中修改班级列表：

```javascript
export const CLASSES = ['三1班', '三2班', '三3班', '三4班', '三5班', '三6班'];
```

可以根据实际情况增加或删除班级。

### 练习键位

在 `lib/constants.js` 中修改：

```javascript
export const PRACTICE_KEYS = 'ASDFGHJKL';  // 主键位
export const OTHER_KEYS = 'QWERTYUIOPZXCVBNM';  // 其他键位
```

### 字符数量

- 默认：50 个字符
- 可通过管理员后台动态调整（10-200）
- 或在 `lib/constants.js` 修改 `DEFAULT_CHAR_COUNT`

### 界面主题

样式文件位于 `public/css/style.css`，可修改：
- 颜色主题（目前为糖果色：珊瑚红、青绿色、黄色）
- 字体（Fredoka One、Nunito）
- 键盘样式（3D 效果、阴影、渐变）

## 数据存储

### 数据库位置

- 文件路径：`data/scores.db`
- 类型：SQLite 数据库
- 首次运行时自动创建

### 备份数据

```bash
# 停止服务器后复制数据库文件
cp data/scores.db data/scores.db.backup

# 或定期备份
cp data/scores.db backups/scores_$(date +%Y%m%d_%H%M%S).db
```

### 恢复数据

```bash
# 停止服务器，恢复备份文件
cp data/scores.db.backup data/scores.db
```

## 常见问题

### Q: 学生无法访问系统？

**A:** 检查以下几点：
- 服务器是否正在运行（`bun run start`）
- 学生设备与服务器在同一网络
- 防火墙是否允许 3000 端口
- IP 地址是否正确

### Q: 忘记管理员密码？

**A:**
1. 停止服务器
2. 修改 `.env.local` 文件或 `lib/constants.js` 中的 `ADMIN_PASSWORD`
3. 重启服务器

### Q: 数据丢失了怎么办？

**A:**
- 如果有备份文件，按照"恢复数据"步骤操作
- 如果没有备份，数据无法恢复，建议定期备份 `data/scores.db`

### Q: 如何修改端口号？

**A:**
Next.js 默认使用 3000 端口，可通过以下方式修改：

```bash
# 开发环境
PORT=8080 bun run dev

# 生产环境
PORT=8080 bun run start
```

### Q: 学生误操作导致排名异常？

**A:**
- 管理员可以通过后台"清除数据"功能清除该学生的记录
- 或直接编辑 `data/scores.db` 数据库文件

### Q: 系统支持多少学生同时使用？

**A:**
- 本地部署：取决于服务器性能，一般支持 100+ 并发
- 云部署：根据服务器配置而定
- SQLite 支持高并发读取，写入有轻微限制但对此应用场景足够

## 技术栈

- **框架**：Next.js 14 (App Router)
- **运行时**：Bun / Node.js
- **数据库**：SQLite (better-sqlite3)
- **前端**：React Server Components + 原生 JavaScript
- **样式**：纯 CSS（无框架依赖）

## 项目结构

```
typing_competition/
├── app/                    # Next.js App Router 页面和 API
│   ├── page.js            # 登录页
│   ├── play/              # 游戏页面
│   ├── rank/              # 排行榜页面
│   ├── admin/             # 管理后台
│   └── api/               # API 路由
├── lib/                   # 后端逻辑
│   ├── db.js             # 数据库操作
│   └── constants.js      # 配置常量
├── public/               # 静态资源
│   ├── css/             # 样式文件
│   └── js/              # 客户端脚本
├── data/                # 数据目录
│   └── scores.db        # SQLite 数据库
└── package.json         # 项目依赖
```

## 安全说明

- ✅ 使用 httpOnly Cookie 防止 XSS 攻击
- ✅ 使用 SameSite Cookie 属性防止 CSRF
- ✅ 管理员操作需要密码验证
- ⚠️ 未实现频率限制（生产环境建议添加）
- ⚠️ 排行榜接口公开（无需认证）

**生产环境建议**：
- 启用 HTTPS
- 配置强密码
- 添加请求频率限制
- 定期备份数据

## 开源协议

MIT License

## 技术支持

如有问题或建议，请联系系统管理员。

---

**祝同学们打字练习愉快！** ⌨️✨
