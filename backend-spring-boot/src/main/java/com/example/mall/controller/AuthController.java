package com.example.mall.controller;

import com.example.mall.dto.*;
import com.example.mall.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.validation.Valid;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    @Autowired
    private AuthService authService;

    @Value("${app.upload.avatar-dir:uploads/avatars/}")
    private String avatarUploadDir;

    private static final Set<String> ALLOWED_IMAGE_TYPES = new HashSet<>(Arrays.asList(
            "image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"
    ));

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        ApiResponse<AuthResponse> response = authService.register(request);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest request) {
        ApiResponse<AuthResponse> response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> getCurrentUser() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(@RequestBody java.util.Map<String, String> body) {
        String nickname = body.get("nickname");
        if (nickname == null || nickname.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Nickname is required"));
        }
        String email = body.get("email");
        String storeName = body.get("storeName");
        String contactPhone = body.get("contactPhone");
        return ResponseEntity.ok(authService.updateProfile(nickname.trim(), email, storeName, contactPhone));
    }

    @PostMapping("/avatar")
    public ResponseEntity<ApiResponse<UserDto>> uploadAvatar(
            @RequestParam("avatar") MultipartFile file) {
        // 1. Get current user from security context
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        ApiResponse<UserDto> userResult = authService.getCurrentUser();
        if (!userResult.isSuccess() || userResult.getData() == null) {
            return ResponseEntity.status(404).body(ApiResponse.error("User not found"));
        }
        Long userId = userResult.getData().getId();

        // 2. Validate file is not empty
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }

        // 3. Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Invalid file type. Only PNG, JPEG, WebP, GIF, and SVG are allowed."));
        }

        // 4. Validate file size (5MB)
        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("File size exceeds 5MB limit"));
        }

        try {
            // 5. Create upload directory if it doesn't exist
            Path uploadDir = Paths.get(avatarUploadDir).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);

            // 6. Generate filename: {userId}-{timestamp}.{ext}
            String originalFilename = file.getOriginalFilename();
            String ext = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                ext = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String filename = userId + "-" + System.currentTimeMillis() + ext;
            Path filePath = uploadDir.resolve(filename);

            // 7. Save file
            file.transferTo(filePath);

            // 8. Update user avatar in database
            String avatarUrl = "/" + avatarUploadDir.replaceAll("[/]+$", "") + "/" + filename;
            ApiResponse<UserDto> response = authService.updateAvatar(userId, avatarUrl);

            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error("Failed to save file: " + e.getMessage()));
        }
    }

    @GetMapping("/debug/users")
    public ResponseEntity<java.util.List<java.util.Map<String, Object>>> debugUsers() {
        java.util.List<java.util.Map<String, Object>> users = new java.util.ArrayList<>();
        authService.debugAllUsers().forEach(user -> {
            java.util.Map<String, Object> userInfo = new java.util.HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("email", user.getEmail());
            userInfo.put("nickname", user.getNickname());
            userInfo.put("role", user.getRole());
            users.add(userInfo);
        });
        return ResponseEntity.ok(users);
    }
}
