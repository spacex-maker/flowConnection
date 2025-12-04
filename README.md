# Flow Connection - AI工作流多人协同服务

基于 Hocuspocus 和 Yjs 的实时协同服务，用于支持 AI 工作流的多人实时编辑功能。

## 功能特性

- ✅ 基于 Hocuspocus 的实时协同编辑
- ✅ MySQL 数据库持久化
- ✅ JWT Token 鉴权（与 Java 后端集成）
- ✅ 自动保存机制（防抖，默认每2秒）
- ✅ 优雅关闭和错误处理

## 技术栈

- **Node.js** >= 18.0.0
- **@hocuspocus/server** - 协同服务器
- **@hocuspocus/extension-database** - 数据库持久化扩展
- **mysql2** - MySQL 数据库驱动
- **axios** - HTTP 客户端（用于调用 Java 后端）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置数据库和 Java 后端地址：

```env
PORT=1234
DB_HOST=170.106.105.131
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=xp43520!@#
DB_NAME=soramv
DB_SSL=false
DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
DB_TIMEZONE=UTC
JAVA_BACKEND_URL=http://localhost:8080
JAVA_VALIDATE_TOKEN_PATH=/api/internal/validate-token
```

### 3. 启动服务

```bash
# 生产环境
npm start

# 开发环境（自动重启）
npm run dev
```

服务将在 `http://localhost:1234` 启动。

## 数据库表结构

服务需要 `ai_workflow` 表，包含以下关键字段：

- `id` - 工作流 ID（作为 documentName）
- `yjs_update_data` - Yjs 二进制协同数据
- `graph_data` - JSON 格式的图数据（供 Java 后端查询）

## 工作流程

1. **连接建立**：客户端通过 WebSocket 连接到服务，携带 JWT Token
2. **鉴权验证**：服务调用 Java 后端验证 Token，获取用户信息
3. **加载数据**：从数据库加载 `yjs_update_data` 到内存
4. **实时协同**：多个用户的操作通过 Yjs 进行实时同步
5. **自动保存**：每2秒自动将内存数据保存回数据库（二进制 + JSON）

## API 集成

### Java 后端需要提供的接口

**验证 Token 接口**：
```
GET /api/internal/validate-token
Headers: Authorization: Bearer {token}
Response: { success: true, data: { id: 1, username: "user1", ... } }
```

## 项目结构

```
flowConnection/
├── server.js              # 主服务入口
├── config/
│   └── config.js          # 配置文件
├── src/
│   ├── db/
│   │   └── pool.js        # 数据库连接池
│   └── auth/
│       └── validator.js   # Token 验证模块
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 开发说明

### 添加新的 Hooks

在 `server.js` 中可以添加更多 Hocuspocus hooks：

- `onConnect` - 连接建立时
- `onDisconnect` - 连接断开时
- `onDestroy` - 文档销毁时
- `onStoreDocument` - 文档保存时
- `onLoadDocument` - 文档加载时

### 扩展功能

- 可以添加权限控制（例如：只有工作流所有者可以编辑）
- 可以添加操作日志记录
- 可以添加文档版本管理

## 故障排查

### 连接失败

1. 检查数据库配置是否正确
2. 检查 Java 后端是否可访问
3. 查看控制台错误日志

### 数据不同步

1. 检查数据库 `yjs_update_data` 字段是否有数据
2. 检查 `graph_data` 是否正常更新
3. 查看服务日志中的保存记录

## License

ISC

