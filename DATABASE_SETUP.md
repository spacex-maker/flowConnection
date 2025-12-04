# 数据库权限配置指南

## 问题说明

如果遇到以下错误：
```
Access denied for user 'admin'@'14.154.6.118' (using password: YES)
```

这表示 MySQL 用户 `admin` 没有从你的 IP 地址连接的权限。

## 解决方案

### 方案 1：允许所有 IP 连接（推荐用于开发环境）

在 MySQL 服务器上执行：

```sql
-- 授予 admin 用户从任何 IP 连接的权限
GRANT ALL PRIVILEGES ON soramv.* TO 'admin'@'%' IDENTIFIED BY 'xp43520!@#';

-- 刷新权限
FLUSH PRIVILEGES;
```

### 方案 2：只允许特定 IP 连接（推荐用于生产环境）

在 MySQL 服务器上执行（将 `14.154.6.118` 替换为你的实际 IP）：

```sql
-- 授予 admin 用户从特定 IP 连接的权限
GRANT ALL PRIVILEGES ON soramv.* TO 'admin'@'14.154.6.118' IDENTIFIED BY 'xp43520!@#';

-- 刷新权限
FLUSH PRIVILEGES;
```

### 方案 3：检查现有用户权限

查看当前用户权限：

```sql
-- 查看 admin 用户的权限
SELECT user, host FROM mysql.user WHERE user = 'admin';

-- 查看具体权限
SHOW GRANTS FOR 'admin'@'%';
SHOW GRANTS FOR 'admin'@'localhost';
```

### 方案 4：创建新用户（如果需要）

如果 `admin` 用户不存在或无法修改，可以创建新用户：

```sql
-- 创建新用户
CREATE USER 'flow_user'@'%' IDENTIFIED BY 'your_secure_password';

-- 授予权限
GRANT ALL PRIVILEGES ON soramv.* TO 'flow_user'@'%';

-- 刷新权限
FLUSH PRIVILEGES;
```

然后更新 `.env` 文件中的 `DB_USER` 和 `DB_PASSWORD`。

## 验证连接

配置完成后，重启 Node 服务，应该能看到：

```
✅ Database connection pool created successfully
```

## 注意事项

1. **安全性**：生产环境建议使用方案 2，只允许特定 IP 连接
2. **防火墙**：确保 MySQL 服务器的防火墙允许 3306 端口连接
3. **密码安全**：确保使用强密码，不要在生产环境使用简单密码

## 临时解决方案

如果暂时无法修改数据库权限，服务仍然可以启动（会显示警告），但数据库操作会失败。协同编辑功能在内存中仍然可以工作，但数据不会持久化到数据库。

