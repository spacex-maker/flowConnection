import { Server } from '@hocuspocus/server';
import { Database } from '@hocuspocus/extension-database';
import config from './config/config.js';
import { getDatabasePool } from './src/db/pool.js';
import { validateToken } from './src/auth/validator.js';

// 获取数据库连接池（延迟初始化，不阻塞服务启动）
let pool = null;
try {
  pool = getDatabasePool();
} catch (error) {
  console.warn('⚠️  Database pool initialization failed, will retry on first use');
}

// 配置 Hocuspocus 服务器
const server = Server.configure({
  port: config.server.port,
  name: config.server.name,
  
  // 鉴权：连接前先验证 Token
  async onAuthenticate(data) {
    const { token } = data;
    
    if (!token) {
      throw new Error('Unauthorized: Token is required');
    }

    try {
      // 调用 Java 后端接口校验 Token
      const user = await validateToken(token);
      
      // 校验通过，允许连接，并把用户信息挂载到连接上
      return { 
        user: {
          id: user.id || user.userId,
          username: user.username || user.name,
          ...user
        }
      };
    } catch (error) {
      console.error('Authentication failed:', error.message);
      throw new Error('Unauthorized: Invalid token');
    }
  },

  // 持久化扩展：负责把内存数据存回 MySQL
  extensions: [
    new Database({
      // 从数据库加载数据 (用户刚打开页面时)
      fetch: async ({ documentName }) => {
        try {
          // 确保连接池已初始化
          if (!pool) {
            pool = getDatabasePool();
          }
          
          const [rows] = await pool.query(
            'SELECT yjs_update_data FROM ai_workflow WHERE id = ?',
            [documentName]
          );
          
          if (rows.length === 0) {
            console.warn(`Document ${documentName} not found in database`);
            return null;
          }
          
          return rows[0].yjs_update_data || null;
        } catch (error) {
          console.error('Error fetching document from database:', error.message);
          // 返回 null 而不是抛出错误，允许从空文档开始
          return null;
        }
      },

      // 保存数据到数据库 (自动防抖，默认每2秒存一次)
      store: async ({ documentName, state, document }) => {
        try {
          // 确保连接池已初始化
          if (!pool) {
            pool = getDatabasePool();
          }
          
          // A. 存二进制 (核心协同数据)
          await pool.query(
            'UPDATE ai_workflow SET yjs_update_data = ?, update_time = NOW() WHERE id = ?',
            [state, documentName]
          );

          // B. 存 JSON (给 Java 业务查询用)
          // Hocuspocus 可以把 Yjs 文档转回 JSON，方便 Java 读
          const graphMap = document.getMap('graph');
          const jsonContent = graphMap.toJSON();
          
          await pool.query(
            'UPDATE ai_workflow SET graph_data = ?, update_time = NOW() WHERE id = ?',
            [JSON.stringify(jsonContent), documentName]
          );

          console.log(`Document ${documentName} saved successfully`);
        } catch (error) {
          console.error(`Error storing document ${documentName}:`, error.message);
          // 不抛出错误，允许继续协同编辑（数据在内存中）
          // 但会记录错误，方便排查
        }
      },
    }),
  ],

  // 连接建立时的钩子
  async onConnect(data) {
    console.log(`User ${data.context?.user?.username || 'unknown'} connected to document ${data.documentName}`);
  },

  // 连接断开时的钩子
  async onDisconnect(data) {
    console.log(`User ${data.context?.user?.username || 'unknown'} disconnected from document ${data.documentName}`);
  },

  // 文档销毁时的钩子
  async onDestroy(data) {
    console.log(`Document ${data.documentName} destroyed`);
  },
});

// 启动服务器
server.listen(() => {
  console.log(`✅ 协同服务已启动 on port ${config.server.port}`);
  console.log(`📝 Server name: ${config.server.name}`);
  console.log(`🔗 Database: ${config.database.host}:${config.database.port}/${config.database.database}`);
});

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  if (pool) {
    try {
      await pool.end();
    } catch (error) {
      console.error('Error closing database pool:', error.message);
    }
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  if (pool) {
    try {
      await pool.end();
    } catch (error) {
      console.error('Error closing database pool:', error.message);
    }
  }
  process.exit(0);
});

