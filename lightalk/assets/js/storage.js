// storage.js - 所有本地存储操作集中在这里
const AppStorage = {
  // 用户相关
  users: {
    // 创建用户
    create: function (userData) {
      const users = this.getAll();
      const newUser = {
        id: Date.now().toString(),
        username: userData.username,
        password: userData.password, // 实际应用中应加密
        displayName: userData.displayName || userData.username,
        avatar: userData.avatar || "../assets/img/默认头像.png",
        bio: userData.bio || "",
        following: [],
        followers: [],
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));
      return newUser;
    },

    // 获取所有用户
    getAll: function () {
      return JSON.parse(localStorage.getItem("users") || "[]");
    },

    // 通过ID获取用户
    getById: function (id) {
      const users = this.getAll();
      return users.find((user) => user.id === id);
    },

    // 通过用户名获取用户
    getByUsername: function (username) {
      const users = this.getAll();
      return users.find((user) => user.username === username);
    },

    // 更新用户信息
    update: function (id, updates) {
      const users = this.getAll();
      const index = users.findIndex((user) => user.id === id);

      if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        localStorage.setItem("users", JSON.stringify(users));
        return users[index];
      }
      return null;
    },

    // 验证登录
    authenticate: function (username, password) {
      const user = this.getByUsername(username);
      if (user && user.password === password) {
        return user;
      }
      return null;
    },
  },

  // 会话管理
  session: {
    // 设置当前登录用户
    set: function (userId) {
      localStorage.setItem("currentUser", userId);
    },

    // 获取当前登录用户
    get: function () {
      return localStorage.getItem("currentUser");
    },

    // 检查是否已登录
    isLoggedIn: function () {
      return !!this.get();
    },

    // 登出
    clear: function () {
      localStorage.removeItem("currentUser");
    },
  },

  // 动态帖子
  posts: {
    // 创建新帖子
    create: function (postData) {
      const posts = this.getAll();
      const newPost = {
        id: Date.now().toString(),
        userId: postData.userId,
        content: postData.content,
        images: postData.images || [],
        location: postData.location || null,
        likes: [],
        comments: [],
        createdAt: new Date().toISOString(),
        status: postData.status || 'draft' // 可指定状态，默认草稿
      };

      posts.push(newPost);
      localStorage.setItem("posts", JSON.stringify(posts));
      return newPost;
    },

    // 获取所有帖子
    getAll: function () {
      return JSON.parse(localStorage.getItem("posts") || "[]");
    },

    // 获取单个帖子
    getById: function (id) {
      const posts = this.getAll();
      return posts.find((post) => post.id === id);
    },

    // 获取用户的帖子
    getByUserId: function (userId) {
      const posts = this.getAll();
      return posts.filter((post) => post.userId === userId);
    },

    // 更新帖子
    update: function (id, updates) {
      const posts = this.getAll();
      const index = posts.findIndex((post) => post.id === id);

      if (index !== -1) {
        posts[index] = { ...posts[index], ...updates };
        localStorage.setItem("posts", JSON.stringify(posts));
        return posts[index];
      }
      return null;
    },

    // 删除帖子
    delete: function (id) {
      const posts = this.getAll();
      const filteredPosts = posts.filter((post) => post.id !== id);
      localStorage.setItem("posts", JSON.stringify(filteredPosts));
    },

    // 点赞
    like: function (postId, userId) {
      const post = this.getById(postId);
      if (!post) return null;

      if (!post.likes.includes(userId)) {
        post.likes.push(userId);
        this.update(postId, { likes: post.likes });
      }
      return post;
    },

    // 取消点赞
    unlike: function (postId, userId) {
      const post = this.getById(postId);
      if (!post) return null;

      post.likes = post.likes.filter((id) => id !== userId);
      this.update(postId, { likes: post.likes });
      return post;
    },

    // 添加评论
    comment: function (postId, commentData) {
      const post = this.getById(postId);
      if (!post) return null;

      const newComment = {
        id: Date.now().toString(),
        userId: commentData.userId,
        content: commentData.content,
        createdAt: new Date().toISOString(),
      };

      post.comments.push(newComment);
      this.update(postId, { comments: post.comments });
      return newComment;
    },
  },

  // 聊天消息
  messages: {
    // 创建新消息
    create: function (messageData) {
      const messages = this.getAll();
      const newMessage = {
        id: Date.now().toString(),
        senderId: messageData.senderId,
        receiverId: messageData.receiverId,
        content: messageData.content,
        type: messageData.type || "text", // text, image
        status: "sent",
        createdAt: new Date().toISOString(),
      };

      messages.push(newMessage);
      localStorage.setItem("messages", JSON.stringify(messages));
      return newMessage;
    },

    // 获取所有消息
    getAll: function () {
      return JSON.parse(localStorage.getItem("messages") || "[]");
    },

    // 获取两用户间的对话
    getConversation: function (user1Id, user2Id) {
      const messages = this.getAll();
      return messages
        .filter(
          (msg) =>
            (msg.senderId === user1Id && msg.receiverId === user2Id) ||
            (msg.senderId === user2Id && msg.receiverId === user1Id)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    },

    // 获取用户的所有对话
    getConversations: function (userId) {
      const messages = this.getAll();
      const relevantMsgs = messages.filter(
        (msg) => msg.senderId === userId || msg.receiverId === userId
      );

      // 获取唯一对话伙伴ID列表
      const conversationPartners = new Set();
      relevantMsgs.forEach((msg) => {
        if (msg.senderId === userId) {
          conversationPartners.add(msg.receiverId);
        } else {
          conversationPartners.add(msg.senderId);
        }
      });

      // 为每个对话获取最后一条消息
      const conversations = [];
      conversationPartners.forEach((partnerId) => {
        const convo = this.getConversation(userId, partnerId);
        if (convo.length > 0) {
          conversations.push({
            partnerId,
            lastMessage: convo[convo.length - 1],
            unreadCount: convo.filter(
              (msg) => msg.receiverId === userId && msg.status !== "read"
            ).length,
          });
        }
      });

      return conversations.sort(
        (a, b) =>
          new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
      );
    },

    // 标记消息为已读
    markAsRead: function (messageId) {
      const messages = this.getAll();
      const index = messages.findIndex((msg) => msg.id === messageId);

      if (index !== -1) {
        messages[index].status = "read";
        localStorage.setItem("messages", JSON.stringify(messages));
        return messages[index];
      }
      return null;
    },
  },

  // 应用设置
  settings: {
    // 获取设置
    get: function () {
      return JSON.parse(
        localStorage.getItem("settings") ||
          JSON.stringify({
            theme: "light",
            notifications: true,
            fontSize: "medium",
            privacy: {
              profileVisibility: "public",
              messagePermission: "everyone",
            },
          })
      );
    },

    // 更新设置
    update: function (newSettings) {
      const settings = this.get();
      const updatedSettings = { ...settings, ...newSettings };
      localStorage.setItem("settings", JSON.stringify(updatedSettings));
      return updatedSettings;
    },

    // 清除所有数据
    clearAll: function () {
      localStorage.clear();
      return true;
    },
  },
};


// 评论相关方法
AppStorage.comments = {
  // 获取指定动态的所有评论
  getByPostId: function(postId) {
    const comments = JSON.parse(localStorage.getItem('comments')) || [];
    return comments.filter(comment => comment.postId === postId);
  },
  // 创建新评论
  create: function(comment) {
    const comments = JSON.parse(localStorage.getItem('comments')) || [];
    comments.push(comment);
    localStorage.setItem('comments', JSON.stringify(comments));
  }
};
