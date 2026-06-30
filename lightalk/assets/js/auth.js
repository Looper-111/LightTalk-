// auth.js - 处理用户认证
document.addEventListener('DOMContentLoaded', function() {
    // 登录表单处理
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const user = AppStorage.users.authenticate(username, password);
        if (user) {
          AppStorage.session.set(user.id);
          window.location.href = '../feed/feed.html';
        } else {
          alert('用户名或密码错误');
        }
      });
    }
    
    // 注册表单处理
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;
        
        // 验证
        if (password !== confirmPassword) {
          alert('两次输入的密码不一致');
          return;
        }
        
        if (!agreeTerms) {
          alert('请同意服务条款');
          return;
        }
        
        // 检查用户名是否已存在
        if (AppStorage.users.getByUsername(username)) {
          alert('用户名已存在');
          return;
        }
        
        // 创建用户
        const newUser = AppStorage.users.create({
          username,
          password,
          displayName: username
        });
        
        AppStorage.session.set(newUser.id);
        window.location.href = '../feed/feed.html';
      });
    }
    
    // 忘记密码表单处理
    const forgotForm = document.getElementById('forgotPasswordForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        
        // 检查用户是否存在
        const user = AppStorage.users.getByUsername(username);
        if (!user) {
          alert('用户不存在');
          return;
        }
        
        // 模拟发送重置链接
        alert('密码重置链接已发送到您的邮箱，请查收');
        
        // 跳转到登录页
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      });
    }
    
    // 登出功能
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function() {
        AppStorage.session.clear();
        window.location.href = '../auth/login.html';
      });
    }
    
    // 检查登录状态，保护需要登录的页面
    function checkAuth() {
      // 排除不需要登录的页面
      const noAuthPages = [
        '/index.html',
        '/pages/auth/login.html',
        '/pages/auth/register.html',
        '/pages/auth/forgot-password.html'
      ];
      
      const currentPath = window.location.pathname;
      const needsAuth = !noAuthPages.some(page => currentPath.endsWith(page));
      
      if (needsAuth && !AppStorage.session.isLoggedIn()) {
        window.location.href = '/pages/auth/login.html';
      }
    }
    
    // 运行认证检查
    checkAuth();
  });
  