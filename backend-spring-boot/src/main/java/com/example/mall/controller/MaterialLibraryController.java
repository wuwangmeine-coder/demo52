package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MaterialDto;
import com.example.mall.service.MaterialLibraryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
@CrossOrigin
public class MaterialLibraryController {

    @Autowired
    private MaterialLibraryService materialService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MaterialDto>>> getMaterials(
            @RequestParam(required = false) String category) {
        List<MaterialDto> materials = materialService.findByCategory(category);
        return ResponseEntity.ok(ApiResponse.success(materials));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialDto>> getMaterial(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(materialService.findById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaterialDto>> createMaterial(@RequestBody MaterialDto materialDto) {
        com.example.mall.entity.MaterialLibrary entity = com.example.mall.entity.MaterialLibrary.builder()
                .name(materialDto.getName())
                .category(com.example.mall.entity.MaterialLibrary.MaterialCategory.valueOf(materialDto.getCategory()))
                .textureUrl(materialDto.getTextureUrl())
                .thumbnailUrl(materialDto.getThumbnailUrl())
                .colorHex(materialDto.getColorHex())
                .materialType(materialDto.getMaterialType())
                .properties(materialDto.getProperties())
                .build();
        return ResponseEntity.ok(ApiResponse.success(materialService.uploadMaterial(entity)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialDto>> updateMaterial(
            @PathVariable Long id, @RequestBody MaterialDto materialDto) {
        com.example.mall.entity.MaterialLibrary updates = com.example.mall.entity.MaterialLibrary.builder()
                .name(materialDto.getName())
                .category(materialDto.getCategory() != null
                        ? com.example.mall.entity.MaterialLibrary.MaterialCategory.valueOf(materialDto.getCategory())
                        : null)
                .textureUrl(materialDto.getTextureUrl())
                .thumbnailUrl(materialDto.getThumbnailUrl())
                .colorHex(materialDto.getColorHex())
                .materialType(materialDto.getMaterialType())
                .properties(materialDto.getProperties())
                .isActive(materialDto.getIsActive())
                .sortOrder(materialDto.getSortOrder())
                .build();
        return ResponseEntity.ok(ApiResponse.success(materialService.updateMaterial(id, updates)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMaterial(@PathVariable Long id) {
        materialService.deleteMaterial(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
