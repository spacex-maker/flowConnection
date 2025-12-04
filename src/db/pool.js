import mysql from 'mysql2/promise';
import config from '../../config/config.js';

let pool = null;

/**
 * 获取数据库连接池（单例模式）
 * @returns {Promise<mysql.Pool>}
 */
export function getDatabasePool() {
  if (!pool) {
    // 构建连接配置
    const connectionConfig = {
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      waitForConnections: config.database.waitForConnections,
      connectionLimit: config.database.connectionLimit,
      queueLimit: config.database.queueLimit,
      enableKeepAlive: config.database.enableKeepAlive,
      keepAliveInitialDelay: config.database.keepAliveInitialDelay,
    };

    // SSL 配置（对应 JDBC 的 useSSL=false）
    if (config.database.ssl === false) {
      connectionConfig.ssl = false;
    } else if (config.database.ssl === true || (typeof config.database.ssl === 'object' && Object.keys(config.database.ssl).length > 0)) {
      connectionConfig.ssl = config.database.ssl;
    }

    // 时区配置（对应 JDBC 的 serverTimezone=UTC）
    // mysql2 支持 'Z' 或 '+00:00' 表示 UTC
    if (config.database.timezone) {
      connectionConfig.timezone = config.database.timezone;
    }

    // 调试信息（不输出密码）
    console.log('🔍 Database connection config:', {
      host: connectionConfig.host,
      port: connectionConfig.port,
      user: connectionConfig.user,
      database: connectionConfig.database,
      ssl: connectionConfig.ssl,
      timezone: connectionConfig.timezone,
      passwordLength: connectionConfig.password ? connectionConfig.password.length : 0
    });

    // mysql2 不支持 allowPublicKeyRetrieval 参数，这个参数主要用于 JDBC
    // 如果需要，可以通过连接字符串或环境变量处理

    pool = mysql.createPool(connectionConfig);

    // 测试连接（不阻塞服务启动）
    pool.getConnection()
      .then(connection => {
        console.log('✅ Database connection pool created successfully');
        connection.release();
      })
      .catch(error => {
        console.error('⚠️  Database connection failed:', error.message);
        console.error('⚠️  Service will continue, but database operations may fail.');
        console.error('⚠️  Please check:');
        console.error('   1. Database user permissions (allow connections from your IP)');
        console.error('   2. Database host and credentials in .env file');
        console.error('   3. Firewall settings');
        // 不抛出错误，让服务继续启动
        // 数据库连接会在实际使用时重试
      });
  }

  return pool;
}

/**
 * 关闭数据库连接池
 */
export async function closeDatabasePool() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database connection pool closed');
  }
}

