// 认证服务 - 处理用户登录、注册、密码重置等功能

// 基础API URL
const API_BASE_URL = 'http://localhost:8080/api/auth';

// 模拟API延迟
const simulateDelay = (ms = 500 + Math.random() * 1000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// 模拟用户数据（在实际应用中，这些数据应该来自后端）
const mockUserData = {
  id: '1',
  username: 'demo_user',
  email: 'demo@example.com',
  phone: '',
  bio: 'SQL翻译工具用户',
  preferredTheme: 'light',
  defaultSourceDb: 'mysql',
  defaultTargetDb: 'postgresql',
  twoFactorEnabled: false,
  createdAt: '2023-01-15T08:30:00Z',
  lastLogin: new Date().toISOString()
};

// 登录服务
const login = async (username, password, rememberMe = false) => {
  try {
    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API进行登录验证
    // const response = await fetch(`${API_BASE_URL}/login`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ username, password, rememberMe })
    // });
    // const data = await response.json();
    
    // 模拟登录成功
    if (username === 'admin' && password === 'admin123') {
      // 生成模拟token
      const token = 'mock-jwt-token-' + Date.now();
      
      // 保存token到本地存储
      if (rememberMe) {
        localStorage.setItem('userToken', token);
      } else {
        sessionStorage.setItem('userToken', token);
      }
      
      // 更新最后登录时间
      mockUserData.lastLogin = new Date().toISOString();
      
      return {
        success: true,
        token,
        user: mockUserData
      };
    } else {
      // 模拟登录失败
      throw new Error('用户名或密码错误');
    }
  } catch (error) {
    console.error('登录失败:', error);
    throw error;
  }
};

// 注册服务
const register = async (username, email, password) => {
  try {
    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API进行注册
    // const response = await fetch(`${API_BASE_URL}/register`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ username, email, password })
    // });
    // const data = await response.json();
    
    // 模拟注册验证
    if (!username || !email || !password) {
      throw new Error('请填写所有必填字段');
    }
    
    if (password.length < 6) {
      throw new Error('密码长度至少为6位');
    }
    
    // 模拟用户名已存在
    if (username.toLowerCase() === 'admin') {
      throw new Error('用户名已被占用');
    }
    
    // 模拟邮箱已存在
    if (email.toLowerCase() === 'admin@example.com') {
      throw new Error('邮箱已被注册');
    }
    
    // 模拟注册成功
    return {
      success: true,
      message: '注册成功，请登录'
    };
  } catch (error) {
    console.error('注册失败:', error);
    throw error;
  }
};

// 发送重置密码邮件
const forgotPassword = async (email) => {
  try {
    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API发送重置密码邮件
    // const response = await fetch(`${API_BASE_URL}/forgot-password`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ email })
    // });
    // const data = await response.json();
    
    // 模拟邮件格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('请输入有效的邮箱地址');
    }
    
    // 模拟邮箱不存在
    if (email.toLowerCase() !== 'demo@example.com' && email.toLowerCase() !== 'admin@example.com') {
      throw new Error('该邮箱未注册');
    }
    
    // 模拟发送成功
    return {
      success: true,
      message: '重置密码链接已发送到您的邮箱，请查收'
    };
  } catch (error) {
    console.error('发送重置密码邮件失败:', error);
    throw error;
  }
};

// 获取用户信息
const getUserInfo = async () => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API获取用户信息
    // const response = await fetch(`${API_BASE_URL}/user-info`, {
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //   }
    // });
    // const data = await response.json();
    
    // 模拟用户信息
    return mockUserData;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    // 清除无效的token
    logout();
    throw error;
  }
};

// 更新用户名
const updateUsername = async (username) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API更新用户名
    // const response = await fetch(`${API_BASE_URL}/update-username`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ username })
    // });
    // const data = await response.json();
    
    // 模拟用户名验证
    if (!username || username.trim() === '') {
      throw new Error('用户名不能为空');
    }
    
    // 模拟用户名已存在
    if (username.toLowerCase() === 'admin' && mockUserData.username !== 'admin') {
      throw new Error('用户名已被占用');
    }
    
    // 模拟更新成功
    mockUserData.username = username;
    return { success: true };
  } catch (error) {
    console.error('更新用户名失败:', error);
    throw error;
  }
};

// 更新邮箱
const updateEmail = async (email) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API更新邮箱
    // const response = await fetch(`${API_BASE_URL}/update-email`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ email })
    // });
    // const data = await response.json();
    
    // 模拟邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('请输入有效的邮箱地址');
    }
    
    // 模拟邮箱已存在
    if (email.toLowerCase() === 'admin@example.com' && mockUserData.email !== 'admin@example.com') {
      throw new Error('邮箱已被注册');
    }
    
    // 模拟更新成功
    mockUserData.email = email;
    return { success: true };
  } catch (error) {
    console.error('更新邮箱失败:', error);
    throw error;
  }
};

// 更新个人简介
const updateBio = async (bio) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API更新个人简介
    // const response = await fetch(`${API_BASE_URL}/update-bio`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ bio })
    // });
    // const data = await response.json();
    
    // 模拟更新成功
    mockUserData.bio = bio || '';
    return { success: true };
  } catch (error) {
    console.error('更新个人简介失败:', error);
    throw error;
  }
};

// 保存用户偏好设置
const savePreferences = async (preferences) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API保存偏好设置
    // const response = await fetch(`${API_BASE_URL}/save-preferences`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(preferences)
    // });
    // const data = await response.json();
    
    // 模拟更新偏好设置
    if (preferences.preferredTheme) {
      mockUserData.preferredTheme = preferences.preferredTheme;
    }
    if (preferences.defaultSourceDb) {
      mockUserData.defaultSourceDb = preferences.defaultSourceDb;
    }
    if (preferences.defaultTargetDb) {
      mockUserData.defaultTargetDb = preferences.defaultTargetDb;
    }
    
    return { success: true };
  } catch (error) {
    console.error('保存偏好设置失败:', error);
    throw error;
  }
};

// 切换二步验证
const toggleTwoFactorAuth = async (enabled) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API切换二步验证
    // const response = await fetch(`${API_BASE_URL}/toggle-2fa`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ enabled })
    // });
    // const data = await response.json();
    
    // 模拟切换成功
    mockUserData.twoFactorEnabled = enabled;
    return { success: true };
  } catch (error) {
    console.error('切换二步验证失败:', error);
    throw error;
  }
};

// 修改密码
const changePassword = async (currentPassword, newPassword) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API修改密码
    // const response = await fetch(`${API_BASE_URL}/change-password`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ currentPassword, newPassword })
    // });
    // const data = await response.json();
    
    // 模拟密码验证
    if (currentPassword !== 'admin123') {
      throw new Error('当前密码不正确');
    }
    
    if (!newPassword || newPassword.length < 6) {
      throw new Error('新密码长度至少为6位');
    }
    
    if (currentPassword === newPassword) {
      throw new Error('新密码不能与当前密码相同');
    }
    
    // 模拟修改成功
    return { success: true };
  } catch (error) {
    console.error('修改密码失败:', error);
    throw error;
  }
};

// 发送手机验证码
const sendVerificationCode = async (phone) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API发送验证码
    // const response = await fetch(`${API_BASE_URL}/send-verification-code`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ phone })
    // });
    // const data = await response.json();
    
    // 模拟手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      throw new Error('请输入有效的手机号码');
    }
    
    // 模拟发送成功
    return { success: true };
  } catch (error) {
    console.error('发送验证码失败:', error);
    throw error;
  }
};

// 绑定手机
const bindPhone = async (phone, code) => {
  try {
    // 检查是否有登录凭证
    const token = localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
    if (!token) {
      throw new Error('未登录');
    }

    // 模拟API调用
    await simulateDelay();

    // 在实际应用中，这里应该调用后端API绑定手机
    // const response = await fetch(`${API_BASE_URL}/bind-phone`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ phone, code })
    // });
    // const data = await response.json();
    
    // 模拟验证码验证（这里简单模拟，实际应该是后端验证）
    if (code !== '123456') {
      throw new Error('验证码错误');
    }
    
    // 模拟绑定成功
    mockUserData.phone = phone;
    return { success: true };
  } catch (error) {
    console.error('绑定手机失败:', error);
    throw error;
  }
};

// 退出登录
const logout = () => {
  // 清除登录凭证
  localStorage.removeItem('userToken');
  sessionStorage.removeItem('userToken');
};

// 检查用户是否已登录
const isLoggedIn = () => {
  return !!localStorage.getItem('userToken') || !!sessionStorage.getItem('userToken');
};

// 获取认证token
const getAuthToken = () => {
  return localStorage.getItem('userToken') || sessionStorage.getItem('userToken');
};

// 导出所有服务方法
export default {
  login,
  register,
  forgotPassword,
  getUserInfo,
  updateUsername,
  updateEmail,
  updateBio,
  savePreferences,
  toggleTwoFactorAuth,
  changePassword,
  sendVerificationCode,
  bindPhone,
  logout,
  isLoggedIn,
  getAuthToken
};