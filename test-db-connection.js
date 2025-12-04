import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

async function testConnection() {
  console.log('🔍 Testing database connection...');
  console.log('Configuration:');
  console.log('  Host:', process.env.DB_HOST);
  console.log('  Port:', process.env.DB_PORT);
  console.log('  User:', process.env.DB_USER);
  console.log('  Database:', process.env.DB_NAME);
  console.log('  Password length:', process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : 0);
  console.log('  SSL:', process.env.DB_SSL);
  console.log('  Timezone:', process.env.DB_TIMEZONE || 'Z');
  console.log('');

  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'soramv',
    ssl: process.env.DB_SSL === 'true' ? {} : false,
    timezone: process.env.DB_TIMEZONE === 'UTC' ? 'Z' : (process.env.DB_TIMEZONE || 'Z'),
  };

  try {
    console.log('⏳ Attempting to connect...');
    const connection = await mysql.createConnection(connectionConfig);
    console.log('✅ Connection successful!');
    
    // 测试查询
    const [rows] = await connection.execute('SELECT 1 as test, DATABASE() as current_db, USER() as current_user_name');
    console.log('✅ Test query result:', rows[0]);
    
    await connection.end();
    console.log('✅ Connection closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed!');
    console.error('Error code:', error.code);
    console.error('Error number:', error.errno);
    console.error('SQL State:', error.sqlState);
    console.error('Error message:', error.message);
    console.error('');
    console.error('💡 Troubleshooting tips:');
    console.error('  1. Check if MySQL user has permission from your IP:', error.sqlMessage?.match(/@'([^']+)'/)?.[1] || 'unknown');
    console.error('  2. Verify credentials match Navicat settings');
    console.error('  3. Check firewall rules');
    console.error('  4. Try connecting with Navicat using the same host/port/user');
    process.exit(1);
  }
}

testConnection();

