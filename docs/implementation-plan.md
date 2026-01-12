# 打字比赛系统扩展实施计划

## 概述
扩展现有打字比赛系统，增加三个主要功能：
1. 年级决赛模式
2. 鼠标点击比赛（打地鼠游戏）
3. 综合排行榜

---

## 功能一：年级决赛模式

### 业务流程
```
班级初赛（现有功能）
    ↓
管理员设置晋级人数（每班前 N 名）
    ↓
开启决赛模式
    ↓
10 分钟自由练习（成绩不计入）
    ↓
5 分钟正式比赛（不限次数，取最佳成绩）
    ↓
年级总排名
```

### 设计要点
| 项目 | 设计 |
|------|------|
| 晋级规则 | 每班前 N 名（管理员可配置） |
| 练习阶段 | 10 分钟热身，成绩不计入 |
| 比赛阶段 | 5 分钟正式比赛，取最佳成绩 |
| 尝试次数 | 不限制 |
| 资格验证 | 不验证（现场组织控制） |
| 题目配置 | 决赛专用（可单独设置字符数） |

### 数据结构扩展
```sql
-- 新增 finals 表（决赛成绩）
CREATE TABLE finals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT NOT NULL,
    class_name TEXT NOT NULL,
    best_time REAL,
    best_accuracy INTEGER,
    attempts INTEGER DEFAULT 0,
    created_at DATETIME,
    UNIQUE(class_name, student_name)
);

-- 新增 finals_settings 表（决赛配置）
CREATE TABLE finals_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
-- 配置项：
-- qualify_count: 每班晋级人数
-- practice_duration: 练习时长（秒）
-- compete_duration: 比赛时长（秒）
-- char_count: 决赛字符数
-- status: 状态（idle/practice/compete/ended）
-- start_time: 开始时间
```

### 管理后台新增功能
- 决赛设置面板
  - 晋级人数设置
  - 练习时长设置
  - 比赛时长设置
  - 决赛字符数设置
- 查看晋级名单按钮
- 开始决赛 / 结束决赛按钮
- 决赛排行榜（年级汇总）

### 决赛页面设计
- 大屏倒计时显示（练习 / 比赛）
- 当前阶段标识（练习中 / 比赛中 / 已结束）
- 实时年级排行榜
- 练习阶段：可以打字但成绩不保存
- 比赛阶段：成绩保存，取最佳

---

## 功能二：鼠标点击比赛（打地鼠游戏）

### 游戏设计
| 项目 | 设计 |
|------|------|
| 游戏形式 | 打地鼠风格 |
| 布局 | 九宫格（3×3） |
| 操作类型 | 左键单击、右键单击、左键双击、右键双击 |
| 目标数量 | 固定数量（如 30 个） |
| 计分规则 | 按完成时间排名（越快越好） |
| 排行榜 | 独立排行榜 |
| 决赛模式 | 不需要 |

### 游戏流程
```
进入鼠标比赛页面
    ↓
显示九宫格 + 操作提示
    ↓
随机在某个格子出现目标
    ↓
显示操作要求（如：🖱️ 左键双击）
    ↓
用户执行操作
    ↓
正确 → 消失，出现下一个
错误 → 记录错误，继续
    ↓
完成所有目标
    ↓
显示成绩（时间 + 正确率）
```

### 操作提示设计
| 操作 | 显示 |
|------|------|
| 左键单击 | 🖱️ 左键 |
| 右键单击 | 🖱️ 右键 |
| 左键双击 | 🖱️ 左键×2 |
| 右键双击 | 🖱️ 右键×2 |

### 数据结构
```sql
-- 新增 mouse_scores 表
CREATE TABLE mouse_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_name TEXT NOT NULL,
    student_name TEXT NOT NULL,
    best_time REAL NOT NULL,
    best_accuracy INTEGER DEFAULT 100,
    attempts INTEGER DEFAULT 1,
    created_at DATETIME,
    updated_at DATETIME,
    UNIQUE(class_name, student_name)
);

-- 在 settings 表中新增
-- mouse_target_count: 鼠标比赛目标数量
```

---

## 功能三：综合排行榜

### 计算公式
```
综合得分 = 打字排名分 × 70% + 鼠标排名分 × 30%
```

其中排名分计算：
```
排名分 = (总人数 - 排名 + 1) / 总人数 × 100
```

### 参与条件
- 必须同时有打字成绩和鼠标成绩
- 按综合得分从高到低排名

---

## 用户流程设计

### 首页流程
```
首页（选择班级 + 输入姓名）
    ↓
登录成功
    ↓
比赛类型选择页面
  ├── ⌨️ 打字比赛 → /play
  ├── 🖱️ 鼠标比赛 → /mouse
  └── 🏆 排行榜 → /rank-hub
```

### 排行榜中心
```
排行榜中心 (/rank-hub)
  ├── 打字比赛排行榜（按班级）
  ├── 鼠标比赛排行榜（按班级）
  ├── 综合排行榜（需两项成绩）
  └── 决赛排行榜（比赛期间显示）
```

### 管理后台结构
```
管理后台 (/admin)
  ├── 统计概览
  │     ├── 打字比赛参赛人数
  │     ├── 鼠标比赛参赛人数
  │     └── 综合排行参与人数
  │
  ├── 打字比赛管理（现有）
  │     ├── 系统设置（字符数）
  │     ├── 班级排行榜
  │     └── 导出/清空数据
  │
  ├── 鼠标比赛管理（新增）
  │     ├── 设置（目标数量）
  │     ├── 班级排行榜
  │     └── 导出/清空数据
  │
  ├── 决赛管理（新增）
  │     ├── 决赛设置
  │     │     ├── 晋级人数
  │     │     ├── 练习时长
  │     │     ├── 比赛时长
  │     │     └── 决赛字符数
  │     ├── 查看晋级名单
  │     ├── 开始/结束决赛
  │     └── 决赛排行榜
  │
  └── 综合排行榜（新增）
        └── 全年级综合排名
```

---

## 文件修改清单

### 后端 (app.py)
```
新增 API：
├── /api/finals/settings (GET/POST) - 决赛设置
├── /api/finals/start (POST) - 开始决赛
├── /api/finals/end (POST) - 结束决赛
├── /api/finals/status (GET) - 决赛状态
├── /api/finals/qualify (GET) - 晋级名单
├── /api/finals/rank (GET) - 决赛排行榜
├── /api/finals/submit (POST) - 提交决赛成绩
│
├── /api/mouse/question (GET) - 获取鼠标题目
├── /api/mouse/submit (POST) - 提交鼠标成绩
├── /api/mouse/rank/<class_name> (GET) - 鼠标排行榜
│
└── /api/combined-rank (GET) - 综合排行榜

新增页面路由：
├── /select - 比赛选择页面
├── /mouse - 鼠标比赛页面
├── /finals - 决赛页面
└── /rank-hub - 排行榜中心
```

### 前端模板
```
新增：
├── templates/select.html - 比赛选择页面
├── templates/mouse.html - 鼠标比赛页面
├── templates/finals.html - 决赛页面
└── templates/rank-hub.html - 排行榜中心

修改：
├── templates/index.html - 登录后跳转到选择页面
└── templates/admin.html - 增加鼠标比赛和决赛管理面板
```

### JavaScript
```
新增：
├── static/js/mouse.js - 鼠标游戏逻辑
└── static/js/finals.js - 决赛逻辑

修改：
└── static/js/game.js - 支持决赛模式
```

### CSS
```
修改：
└── static/css/style.css
    ├── 鼠标游戏样式（九宫格、目标、动画）
    ├── 决赛页面样式（倒计时、阶段标识）
    └── 比赛选择页面样式
```

---

## 实施优先级

### 阶段一：鼠标比赛（独立功能）
1. 创建 mouse_scores 表
2. 实现 /mouse 页面和游戏逻辑
3. 实现鼠标比赛 API
4. 修改首页为比赛选择模式

### 阶段二：综合排行榜
1. 实现综合排行榜计算逻辑
2. 添加排行榜中心页面
3. 在管理后台显示综合排行

### 阶段三：年级决赛
1. 创建决赛相关数据表
2. 实现决赛管理 API
3. 实现决赛页面（倒计时、阶段控制）
4. 管理后台添加决赛管理面板

---

## 设计决策记录

| 项目 | 决策 | 理由 |
|------|------|------|
| 综合排行榜权重 | 打字 70% + 鼠标 30% | 打字为主，鼠标为辅 |
| 首页入口 | 登录后选择比赛类型 | 统一入口，灵活选择 |
| 鼠标比赛决赛 | 不需要 | 简化流程，只有打字有决赛 |
| 决赛资格验证 | 不验证 | 靠现场组织控制，简化实现 |
| 鼠标目标布局 | 九宫格固定位置 | 对三年级学生友好 |
| 鼠标计分规则 | 时间为主 | 与打字比赛保持一致 |
