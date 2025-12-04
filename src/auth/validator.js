import axios from 'axios';
import config from '../../config/config.js';

/**
 * 验证 Token 并获取用户信息
 * @param {string} token - JWT Token (可能包含或不包含 "Bearer " 前缀)
 * @returns {Promise<Object>} 用户信息对象
 * @throws {Error} 如果验证失败
 */
export async function validateToken(token) {
  // 确保 token 格式正确（移除可能的 "Bearer " 前缀，因为 Hocuspocus 可能已经处理过）
  let authToken = token;
  if (token.startsWith('Bearer ')) {
    authToken = token.substring(7);
  }

  try {
    const response = await axios.get(
      `${config.javaBackend.baseUrl}${config.javaBackend.validateTokenPath}`,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
        timeout: config.javaBackend.timeout,
      }
    );

    if (response.data && response.data.success !== false) {
      return response.data.data || response.data;
    } else {
      throw new Error('Token validation failed: Invalid response');
    }
  } catch (error) {
    if (error.response) {
      // 服务器返回了错误状态码
      throw new Error(`Token validation failed: ${error.response.status} ${error.response.statusText}`);
    } else if (error.request) {
      // 请求已发出但没有收到响应
      throw new Error('Token validation failed: No response from backend');
    } else {
      // 其他错误
      throw new Error(`Token validation failed: ${error.message}`);
    }
  }
}

