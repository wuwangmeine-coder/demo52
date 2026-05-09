package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin
public class FileUploadController {

    // Define the upload directory
    private static final String UPLOAD_DIR = "uploads/";

    public FileUploadController() {
        // Create the directory if it doesn't exist
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<String>> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Please select a file to upload."));
        }

        try {
            // Generate a unique file name
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".") ? 
                    originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
            String newFilename = UUID.randomUUID().toString() + extension;
            
            byte[] bytes = file.getBytes();
            Path path = Paths.get(UPLOAD_DIR + newFilename);
            Files.write(path, bytes);

            // Return the URL to access the file (assuming we configure Spring Boot to serve from /uploads/)
            String fileUrl = "/uploads/" + newFilename;
            return ResponseEntity.ok(ApiResponse.success(fileUrl));

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(ApiResponse.error("Failed to upload file."));
        }
    }
}
