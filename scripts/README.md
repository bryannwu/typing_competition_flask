# 启动脚本说明

## 前置准备

### 1. 安装 Python 依赖
```bash
pip install -r server/requirements.txt
# 或者在 macOS/Linux 上
pip3 install -r server/requirements.txt
```

### 2. 安装前端依赖
```bash
cd web
npm install
cd ..
```

## 开发环境

### 启动开发服务器
```bash
./scripts/dev.sh
# 或
bash scripts/dev.sh
```

**说明：**
- 自动检测并使用正确的 Python 命令（python 或 python3）
- 启动 Flask 开发服务器（带热重载，端口 5000）
- 启动 Vite 开发服务器（带热重载和 HMR）
- 按 Ctrl+C 停止所有服务

**访问地址：**
- 前端开发服务器: http://localhost:5173
- API 服务器: http://localhost:5000

## 生产环境

### 启动生产服务器
```bash
./scripts/prod.sh
# 或
bash scripts/prod.sh
```

**说明：**
- 自动检测并使用正确的 Python 命令
- 自动构建前端（打包优化后的静态文件）
- 使用 waitress WSGI 服务器（跨平台，支持 macOS 和 Windows）
- 按 Ctrl+C 停止服务器

**访问地址：**
- 应用: http://localhost:5000

### 自定义端口
```bash
PORT=8080 ./scripts/prod.sh
```

## 注意事项

1. **开发环境** 使用 Flask 内置开发服务器，不适合生产使用
2. **生产环境** 使用 waitress，适合小到中型应用的生产部署
3. 两个脚本都会自动检测操作系统并使用正确的 Python 命令
4. 生产脚本会自动安装前端依赖并构建（如果需要）
5. 首次运行生产脚本前，请确保已安装 waitress：
   ```bash
   pip install waitress
   # 或
   pip3 install waitress
   ```

## 并发性能优化

本系统已针对并发场景进行优化，支持最多 50 个并发用户同时提交成绩。

### 优化内容

1. **SQLite 优化**
   - WAL 模式：允许并发读取
   - 增加 busy_timeout 至 30 秒
   - 优化缓存大小至 10MB
   - 同步模式设为 NORMAL（更好的性能）

2. **重试机制**
   - 最多重试 10 次
   - 指数退避策略（50ms → 100ms → 200ms → ...）
   - 随机抖动避免雷鸣群效应

3. **Waitress 服务器配置**
   - 工作线程数：50（默认 4）
   - 连接限制：200（默认 100）
   - 通道超时：300 秒

### 自定义并发配置

```bash
# 自定义工作线程数
THREADS=100 ./scripts/prod.sh

# 同时自定义端口和线程数
PORT=8080 THREADS=100 ./scripts/prod.sh
```

## 并发测试

### 运行并发测试
```bash
# 默认测试（50 个并发用户）
python3 scripts/test_concurrency.py

# 自定义并发数
python3 scripts/test_concurrency.py --users 100

# 测试远程服务器
python3 scripts/test_concurrency.py --users 50 --url http://your-server:5000
```

### 测试结果说明
- **成功率**: 应该达到 95% 以上
- **响应时间**: 平均应在 1 秒以内
- **失败原因**: 如果出现大量失败，考虑：
  - 增加工作线程数
  - 检查服务器资源（CPU、内存）
  - 考虑升级到 PostgreSQL/MySQL

## 故障排查

### Flask 未启动
- 检查是否安装了 Flask: `python3 -c "import flask"`
- 查看错误信息，可能是端口被占用

### 前端构建失败
- 删除 `web/node_modules` 和 `web/dist`
- 重新运行 `cd web && npm install && npm run build`

### 端口被占用
- 开发环境：修改 `web/vite.config.js` 中的端口
- 生产环境：使用 `PORT=8080 ./scripts/prod.sh` 指定其他端口

### 并发性能问题
- 运行测试脚本检查实际并发能力
- 如果成功率低于 90%，考虑：
  - 增加 THREADS 环境变量
  - 检查数据库文件权限
  - 查看系统资源使用情况
  - 评估是否需要升级到 PostgreSQL
