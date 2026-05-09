# 消费者头像上传功能实现计划

## 项目背景

当前项目使用 Vue 3 + Spring Boot 技术栈，消费者 Profile 页面已展示用户头像，但头像来源是 DiceBear 外部 SVG 生成器。需要添加本地图片上传功能，上传后持久化存储。

---

## 技术栈确认

- **前端**: Vue 3 + Vuex + Vite
- **后端**: Spring Boot 2.7.x (不是 NestJS)
- **数据库**: MySQL + JPA/Hibernate
- **构建工具**: Maven

---

## 涉及文件

### Backend (Spring Boot)

| 文件路径 | 改动说明 |
|---------|---------|
| `backend-spring-boot/src/main/java/com/example/mall/controller/AuthController.java` | 新增 POST `/api/auth/avatar` 端点 |
| `backend-spring-boot/src/main/java/com/example/mall/service/AuthService.java` 或 `UserService.java` | 新增 `updateAvatar` 方法 |
| `backend-spring-boot/src/main/java/com/example/mall/config/WebMvcConfig.java` | 新增静态资源映射（上传目录） |
| `backend-spring-boot/src/main/java/com/example/mall/entity/User.java` | 确认/添加 `avatar` 字段 |
| `backend-spring-boot/src/main/resources/application.properties` | 配置文件上传大小限制 |

### Frontend (Vue 3)

| 文件路径 | 改动说明 |
|---------|---------|
| `src/views/consumer/Profile.vue` | 头像区域添加可点击上传、hover 遮罩、loading 状态 |
| `src/store/modules/auth.js` | 新增 `UPDATE_USER` mutation 和 `updateAvatar` action |
| `src/api/index.js` | 新增 `postForm` 方法支持 multipart/form-data 上传 |

---

## 实现方案

### 1. Backend - 文件上传配置

**application.properties:**
```properties
# 文件上传配置
spring.servlet.multipart.enabled=true
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=10MB

# 上传文件存储路径
app.upload.dir=uploads/avatars/
```

### 2. Backend - 静态资源映射

**WebMvcConfig.java:**
```java
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + System.getProperty("user.dir") + "/uploads/");
    }
}
```

### 3. Backend - AuthController 新增端点

```java
@PostMapping("/auth/avatar")
@PreAuthorize("isAuthenticated()")
public ResponseEntity<ApiResponse<UserDto>> uploadAvatar(
        @RequestParam("avatar") MultipartFile file) {
    // 1. 文件类型校验（仅允许 image/png, image/jpeg, image/webp, image/gif）
    // 2. 文件大小校验（5MB）
    // 3. 生成文件名：{userId}-{timestamp}.{ext}
    // 4. 保存文件到 uploads/avatars/ 目录
    // 5. 调用 service 更新数据库 avatar 字段
    // 6. 返回更新后的用户信息
}
```

### 4. Backend - Service 层

```java
public UserDto updateAvatar(Long userId, String avatarUrl) {
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));
    user.setAvatar(avatarUrl);
    userRepository.save(user);
    return convertToDto(user);
}
```

### 5. Frontend - API 层

**src/api/index.js:**
```javascript
postForm: (url, formData) => request(url, {
  method: 'POST',
  body: formData,
  headers: {} // 不设置 Content-Type，让浏览器自动设置 multipart boundary
})
```

### 6. Frontend - Vuex Store

**src/store/modules/auth.js:**
```javascript
// Mutation
UPDATE_USER(state, user) {
  state.user = { ...state.user, ...user }
}

// Action
async updateAvatar({ commit }, file) {
  const formData = new FormData()
  formData.append('avatar', file)
  
  const response = await api.postForm('/auth/avatar', formData)
  if (response.success) {
    commit('UPDATE_USER', response.data)
    return { success: true }
  }
  return { success: false, message: response.message }
}
```

### 7. Frontend - Profile.vue 头像上传

**模板部分:**
```vue
<div class="avatar-container" @click="triggerUpload">
  <img :src="userAvatar" class="avatar-img" />
  <div class="avatar-overlay" v-if="!uploading">
    <svg class="camera-icon">...</svg>
    <span>Change Avatar</span>
  </div>
  <div class="avatar-loading" v-if="uploading">
    <div class="spinner"></div>
  </div>
  <input 
    type="file" 
    ref="fileInput" 
    accept="image/*" 
    class="hidden-input"
    @change="handleFileChange"
  />
</div>
```

**方法:**
```javascript
const triggerUpload = () => {
  if (uploading.value) return
  fileInput.value.click()
}

const handleFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 文件校验
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    message.error('Only JPG, PNG, WebP, GIF files are allowed')
    return
  }
  
  if (file.size > 5 * 1024 * 1024) {
    message.error('File size must be less than 5MB')
    return
  }
  
  uploading.value = true
  const result = await store.dispatch('auth/updateAvatar', file)
  uploading.value = false
  
  if (result.success) {
    message.success('Avatar updated successfully')
  } else {
    message.error(result.message || 'Upload failed')
  }
  
  // 清空 input
  event.target.value = ''
}
```

**样式:**
```css
.avatar-container {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.avatar-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hidden-input {
  display: none;
}
```

---

## 数据流

```
用户点击头像 → 选择本地图片文件
  → Profile.vue 校验文件类型和大小
  → 构建 FormData
  → dispatch('auth/updateAvatar', file)
  → api.postForm('/auth/avatar', formData) — multipart/form-data
  → Spring Boot AuthController.uploadAvatar()
    → 校验文件类型/大小
    → 保存文件到 uploads/avatars/
    → AuthService.updateAvatar() 更新数据库
  → 返回 { avatar: '/uploads/avatars/xxx.png' }
  → Vuex UPDATE_USER 更新 state.user.avatar
  → 头像立即更新显示
```

---

## 验证步骤

1. 启动 Spring Boot 后端: `cd backend-spring-boot && mvn spring-boot:run`
2. 启动前端: `npm run dev`
3. 登录消费者账号，访问 Profile 页面
4. 点击头像区域，选择一个本地图片文件
5. 确认：头像更新为上传的图片，显示 loading 状态
6. 刷新页面：确认头像依然显示（从数据库重新获取）
7. 检查 `backend-spring-boot/uploads/avatars/` 目录是否有文件
8. 测试错误场景：上传超过 5MB 的文件、上传非图片文件

---

## 注意事项

1. **文件存储**: 生产环境建议使用云存储（OSS/S3）而非本地文件系统
2. **图片压缩**: 可考虑在上传前对图片进行压缩处理
3. **缓存问题**: 头像 URL 可添加时间戳参数避免浏览器缓存
4. **安全性**: 后端需要严格校验文件类型，防止上传恶意文件
5. **备份**: 上传目录需要加入备份策略

---

## 后续优化

- [ ] 图片裁剪功能（上传前让用户选择裁剪区域）
- [ ] 图片压缩（减少存储空间和加载时间）
- [ ] 多尺寸缩略图（显示小图，点击看大图）
- [ ] 迁移到云存储（阿里云 OSS、AWS S3 等）
