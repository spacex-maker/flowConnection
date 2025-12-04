import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

const config = {
  server: {
    port: parseInt(process.env.PORT || '1234', 10),
    name: process.env.SERVER_NAME || 'flow-connection',
  },
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'soramv',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    // SSL 配置（对应 JDBC 的 useSSL=false）
    // false = 不使用 SSL，true 或对象 = 使用 SSL
    ssl: process.env.DB_SSL === 'true' ? {} : (process.env.DB_SSL === 'false' ? false : false),
    // 时区配置（对应 JDBC 的 serverTimezone=UTC）
    // mysql2 使用 '+00:00' 格式或 'Z' 表示 UTC，不能使用 'UTC' 字符串
    timezone: process.env.DB_TIMEZONE === 'UTC' ? 'Z' : (process.env.DB_TIMEZONE || 'Z'),
  },
  
  javaBackend: {
    baseUrl: process.env.JAVA_BACKEND_URL || 'http://localhost:8080',
    validateTokenPath: process.env.JAVA_VALIDATE_TOKEN_PATH || '/api/internal/validate-token',
    timeout: parseInt(process.env.JAVA_BACKEND_TIMEOUT || '5000', 10),
  },
};

export default config;

