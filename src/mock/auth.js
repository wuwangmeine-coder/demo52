const users = {
  'consumer@test.com': {
    id: 1001,
    email: 'consumer@test.com',
    password: '123456',
    nickname: 'TestConsumer',
    role: 'consumer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestConsumer'
  },
  'merchant@test.com': {
    id: 1002,
    email: 'merchant@test.com',
    password: '123456',
    nickname: 'TestMerchant',
    role: 'merchant',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestMerchant'
  }
};

const generateId = () => {
  return Math.floor(Math.random() * 1000000) + 1;
};

const base64Encode = (str) => {
  return btoa(unescape(encodeURIComponent(str)));
};

const base64Decode = (str) => {
  return decodeURIComponent(escape(atob(str)));
};

const generateMockJWT = (userId, email, role) => {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };
  
  const payload = {
    userId,
    email,
    role,
    exp: Date.now() + 24 * 60 * 60 * 1000
  };
  
  const headerB64 = base64Encode(JSON.stringify(header));
  const payloadB64 = base64Encode(JSON.stringify(payload));
  const signature = base64Encode(`${headerB64}.${payloadB64}.mock-signature`);
  
  return `${headerB64}.${payloadB64}.${signature}`;
};

const parseMockJWT = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const payload = JSON.parse(base64Decode(parts[1]));
    if (payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
};

const mockRegister = (email, password, nickname, role) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!email) {
        reject({ success: false, message: 'Email is required' });
        return;
      }
      if (!password || password.length < 6) {
        reject({ success: false, message: 'Password must be at least 6 characters' });
        return;
      }
      if (users[email]) {
        reject({ success: false, message: 'Email already registered' });
        return;
      }
      
      const id = generateId();
      const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${nickname}`;
      const token = generateMockJWT(id, email, role);
      
      users[email] = {
        id,
        email,
        password,
        nickname,
        role,
        avatar
      };
      
      resolve({
        success: true,
        data: {
          token,
          user: {
            id,
            email,
            nickname,
            role,
            avatar
          }
        }
      });
    }, 500);
  });
};

const mockLogin = (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!email) {
        reject({ success: false, message: 'Email is required' });
        return;
      }
      if (!password || password.length < 6) {
        reject({ success: false, message: 'Password must be at least 6 characters' });
        return;
      }
      
      const user = users[email];
      if (!user) {
        reject({ success: false, message: 'User not found' });
        return;
      }
      if (user.password !== password) {
        reject({ success: false, message: 'Incorrect password' });
        return;
      }
      
      const token = generateMockJWT(user.id, user.email, user.role);
      
      resolve({
        success: true,
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            nickname: user.nickname,
            role: user.role,
            avatar: user.avatar
          }
        }
      });
    }, 500);
  });
};

const mockGetUserInfo = (token) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!token) {
        reject({ success: false, message: 'Token is required' });
        return;
      }
      
      const payload = parseMockJWT(token);
      if (!payload) {
        reject({ success: false, message: 'Invalid or expired token' });
        return;
      }
      
      const user = users[payload.email];
      if (!user) {
        reject({ success: false, message: 'User not found' });
        return;
      }
      
      resolve({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          nickname: user.nickname,
          role: user.role,
          avatar: user.avatar
        }
      });
    }, 500);
  });
};

export { mockRegister, mockLogin, mockGetUserInfo, generateMockJWT, parseMockJWT };
