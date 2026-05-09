## 📋 图片上传问题诊断指南

### 🔍 **当前状态分析**

从控制台日志看到的关键错误：
```
❌ Failed to load resource: the server responded with a status of 404 (Not Found)
   - URL: /api/merchant/product/add?kind=thumbnail
   - URL: /api/merchant/product/upload?kind=image  
   - URL: /api/merchant/product/upload?kind=model
```

**根本原因：上传接口路径不匹配！**

---

### 🎯 **正确的接口路径**

| 接口 | 正确路径 | 状态 |
|------|----------|------|
| **NestJS 上传（主接口）** | `/api/merchant/products/media/upload` | ❌ 不存在 |
| **Spring Boot 上传（回退）** | `/api/upload` | ✅ 存在 |
| **静态文件访问** | `/uploads/filename.jpg` | ✅ 已配置 |

---

### 🧪 **测试步骤**

#### **步骤 1：直接测试 Spring Boot 上传接口**

打开浏览器，访问：`http://localhost:8080/api/upload`

使用 Postman 或 curl 测试：

```bash
# 测试图片上传
curl -X POST http://localhost:8080/api/upload \
  -F "file=@test-image.jpg"

# 预期响应
{
  "success": true,
  "data": "/uploads/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.jpg"
}
```

#### **步骤 2：验证静态文件访问**

如果上传成功，访问返回的URL：
```
http://localhost:8080/uploads/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.jpg
```

应该能看到上传的图片。

#### **步骤 3：查看前端控制台日志**

我已经在代码中添加了详细日志，创建商品时你会看到：

```
[Upload] Starting upload for kind: thumbnail, files: [File]
[Upload] Trying NestJS endpoint: /merchant/products/media/upload?kind=thumbnail
[Upload] NestJS endpoint failed: Failed to fetch (或 404)
[Upload] Falling back to Spring Boot endpoint: /upload
[Upload] Spring Boot response for test-image.jpg: { success: true, data: "/uploads/xxx.jpg" }
[Upload] Success from Spring Boot, returning: [{ name: "test-image.jpg", url: "/uploads/xxx.jpg" }]
```

#### **步骤 4：检查提交数据**

保存商品时会看到：
```
[Submit] Form data before submission:
{
  name: "Premium Succulent Collection",
  thumbnail: "/uploads/xxx.jpg",
  skus: [
    {
      name: "Red Echeveria",
      imageUrl: "/uploads/sku1.jpg",
      modelUrl: "/uploads/model1.glb"
    }
  ]
}
[Submit] API response: { success: true, product: {...} }
```

---

### 🛠️ **解决方案**

#### **方案 A：确保后端服务正常运行**

```bash
# 1. 检查后端是否启动
curl http://localhost:8080/api/products

# 2. 测试上传接口
curl -X POST http://localhost:8080/api/upload -F "file=@test.jpg"

# 3. 如果都正常，说明前端调用有问题
```

#### **方案 B：清除浏览器缓存并重新测试**

1. 打开 Chrome DevTools (F12)
2. 右键点击刷新按钮 → 选择 "清空缓存并硬性重新加载"
3. 或者使用隐私模式打开页面

#### **方案 C：手动测试上传流程**

1. 访问 `http://localhost:5173/merchant/products/new`
2. 打开 Console 面板
3. 尝试上传一张图片到 Product Thumbnail
4. 观察控制台输出

**期望看到的日志序列：**
```
✅ [Upload] Starting upload for kind: thumbnail, files: [File]
✅ [Upload] Trying NestJS endpoint... 
⚠️  [Upload] NestJS endpoint failed: ... (这是正常的)
✅ [Upload] Falling back to Spring Boot endpoint...
✅ [Upload] Spring Boot response: { success: true, data: "/uploads/xxx.jpg" }
✅ 图片应该显示在缩略图预览区域
```

**如果看到的是：**
```
❌ [Upload] All upload endpoints failed, returning empty array
❌ 图片显示为本地预览（blob:URL）
⚠️  保存时提示："当前图片或 3D 模型还只是本地预览"
```
→ 说明后端上传接口有问题

---

### 📊 **常见问题排查表**

| 问题 | 可能原因 | 解决方法 |
|------|----------|----------|
| **所有接口 404** | 后端未启动或端口不对 | 启动后端，确认端口是 8080 |
| **只有 NestJS 接口 404** | 正常现象 | 会自动回退到 Spring Boot |
| **Spring Boot 接口也失败** | 后端配置问题 | 检查 uploads 目录权限 |
| **上传成功但图片不显示** | URL 格式错误 | 确认返回的 URL 以 `/uploads/` 开头 |
| **blob:URL 无法显示** | 本地预览未上传 | 必须等待上传成功后再保存 |

---

### 🔧 **快速修复命令**

```bash
# 1. 确保 uploads 目录存在并有写权限
mkdir -p uploads
chmod 755 uploads

# 2. 重启后端服务
cd d:\demo5\backend-spring-boot
mvn clean spring-boot:run

# 3. 清除浏览器缓存并重新测试
```

---

### 📝 **下一步操作**

请按照以下顺序执行：

1. ✅ **重启后端服务**
2. ✅ **打开浏览器控制台**
3. ✅ **创建新商品并上传图片**
4. ✅ **将控制台日志发给我**

我会根据日志帮你定位具体问题！

---

**关键点：**
- 前端代码已经优化，会自动尝试两个上传接口
- Spring Boot 的 `/api/upload` 接口应该是可用的
- 如果还是失败，请提供完整的控制台日志
