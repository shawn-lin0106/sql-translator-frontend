# SQL翻译工具账号权限登录需求文档

## 1. 项目概述

SQL翻译工具是一款用于在不同数据库系统之间翻译SQL语句的应用程序，旨在帮助开发者和数据分析师快速将SQL语句从一种数据库方言转换为另一种。为了提供更好的用户体验和数据安全，现需添加账号权限登录功能。

## 2. 功能需求

### 2.1 用户认证
- **注册功能**：支持邮箱或手机号注册
- **登录功能**：支持账号密码登录
- **忘记密码**：支持通过邮箱或手机号重置密码
- **第三方登录**：可选支持GitHub、微信等第三方账号登录

### 2.2 用户权限管理
- **角色划分**：
  - 普通用户：基础SQL翻译功能
  - 高级用户：批量翻译、历史记录保存等高级功能
  - 管理员：用户管理、系统配置等
- **权限控制**：根据用户角色控制功能访问权限

### 2.3 会话管理
- **自动登录**：支持记住登录状态
- **会话超时**：设置合理的会话超时时间
- **安全登出**：清除会话信息

### 2.4 数据安全
- **密码加密存储**：采用加盐哈希存储用户密码
- **HTTPS传输**：保障数据传输安全
- **防SQL注入**：确保API接口安全

## 3. 技术实现方案

### 3.1 前端实现
- **框架**：Vue 3
- **UI组件**：自定义或使用Element Plus等UI库
- **状态管理**：Vue 3 Composition API或Pinia
- **路由**：Vue Router处理页面导航和权限拦截
- **HTTP请求**：Axios处理与后端的通信
- **本地存储**：localStorage存储用户配置和短暂会话信息

### 3.2 后端实现
- **框架**：Spring Boot
- **数据库访问**：mybatis + mybatis-plus
- **认证授权**：Spring Security + JWT
- **数据库**：MySQL存储用户信息和权限数据
- **API文档**：SpringDoc OpenAPI (Swagger)

## 4. 数据库设计

### 4.1 用户表(users)
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(50),
  avatar VARCHAR(255),
  role VARCHAR(20) DEFAULT 'USER',
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 4.2 用户角色表(roles)
```sql
CREATE TABLE roles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255)
);
```

### 4.3 用户-角色关联表(user_roles)
```sql
CREATE TABLE user_roles (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);
```

## 5. API接口设计

### 5.1 认证相关接口
- **POST /api/auth/register**：用户注册
- **POST /api/auth/login**：用户登录
- **POST /api/auth/logout**：用户登出
- **POST /api/auth/forgot-password**：忘记密码
- **POST /api/auth/reset-password**：重置密码
- **GET /api/auth/me**：获取当前登录用户信息

### 5.2 用户管理接口
- **GET /api/users**：获取用户列表（管理员）
- **GET /api/users/{id}**：获取用户详情
- **PUT /api/users/{id}**：更新用户信息
- **DELETE /api/users/{id}**：删除用户（管理员）
- **PUT /api/users/{id}/role**：更新用户角色（管理员）

## 6. 页面设计

### 6.1 登录页面
- 登录表单（账号/邮箱、密码）
- 记住我选项
- 忘记密码链接
- 注册账号链接
- 第三方登录选项

### 6.2 注册页面
- 注册表单（用户名、邮箱、密码、确认密码）
- 用户协议勾选
- 已有账号登录链接

### 6.3 密码重置页面
- 邮箱/手机号输入
- 验证码输入
- 新密码设置

### 6.4 个人中心页面
- 用户信息展示与修改
- 密码修改
- 翻译历史查看
- 个人偏好设置

## 7. 安全考虑

### 7.1 前端安全
- 防XSS攻击：输入验证和输出转义
- CSRF防护：使用CSRF token
- 敏感信息加密：密码等敏感信息在传输前加密
- 错误信息处理：不泄露系统内部错误信息

### 7.2 后端安全
- 输入验证：所有API请求参数验证
- 访问控制：基于角色的访问控制
- 数据加密：敏感数据加密存储
- 日志审计：记录关键操作日志

## 8. 性能优化

### 8.1 前端优化
- 组件懒加载：减少初始加载时间
- 图片优化：压缩和使用适当格式
- 缓存策略：合理使用本地缓存

### 8.2 后端优化
- 数据库索引：合理创建索引
- 缓存机制：使用Redis缓存热点数据
- 连接池：优化数据库连接

## 9. 部署说明

### 9.1 前端部署
- 构建命令：`npm run build`
- 静态资源部署：Nginx或其他Web服务器
- 环境变量配置：API地址、密钥等

### 9.2 后端部署
- 构建命令：`mvn clean package`
- JAR包部署：独立运行或Docker容器化
- 环境配置：数据库连接、JWT密钥等

## 10. 测试计划

### 10.1 单元测试
- 用户认证功能测试
- 权限控制测试
- API接口测试

### 10.2 集成测试
- 前后端集成测试
- 数据库交互测试
- 安全性测试

### 10.3 用户测试
- 用户体验测试
- 功能完整性测试
- 边界条件测试

## 11. 后续迭代计划

1. **版本1.0**：基础登录注册功能
2. **版本1.1**：权限管理与角色划分
3. **版本1.2**：高级用户功能与数据分析
4. **版本2.0**：多租户支持与企业级功能

---

文档版本：1.0
创建日期：2024-08-30