package com.example.mall.service;

import com.example.mall.dto.MaterialDto;
import com.example.mall.entity.MaterialLibrary;
import com.example.mall.entity.MaterialLibrary.MaterialCategory;
import com.example.mall.repository.MaterialLibraryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MaterialLibraryService {

    @Autowired
    private MaterialLibraryRepository materialRepository;

    public List<MaterialDto> findAll() {
        return materialRepository.findByIsActiveTrueOrderBySortOrder()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<MaterialDto> findByCategory(String category) {
        if (category == null || category.isEmpty()) {
            return findAll();
        }
        MaterialCategory cat = MaterialCategory.valueOf(category);
        return materialRepository.findByCategoryAndIsActiveTrueOrderBySortOrder(cat)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public MaterialDto findById(Long id) {
        MaterialLibrary material = materialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found with id: " + id));
        return toDto(material);
    }

    public MaterialDto uploadMaterial(MaterialLibrary material) {
        MaterialLibrary saved = materialRepository.save(material);
        return toDto(saved);
    }

    public MaterialDto updateMaterial(Long id, MaterialLibrary updates) {
        MaterialLibrary existing = materialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found with id: " + id));
        if (updates.getName() != null) existing.setName(updates.getName());
        if (updates.getCategory() != null) existing.setCategory(updates.getCategory());
        if (updates.getTextureUrl() != null) existing.setTextureUrl(updates.getTextureUrl());
        if (updates.getThumbnailUrl() != null) existing.setThumbnailUrl(updates.getThumbnailUrl());
        if (updates.getColorHex() != null) existing.setColorHex(updates.getColorHex());
        if (updates.getMaterialType() != null) existing.setMaterialType(updates.getMaterialType());
        if (updates.getProperties() != null) existing.setProperties(updates.getProperties());
        if (updates.getIsActive() != null) existing.setIsActive(updates.getIsActive());
        if (updates.getSortOrder() != null) existing.setSortOrder(updates.getSortOrder());
        MaterialLibrary saved = materialRepository.save(existing);
        return toDto(saved);
    }

    public void deleteMaterial(Long id) {
        materialRepository.deleteById(id);
    }

    private MaterialDto toDto(MaterialLibrary entity) {
        return MaterialDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .category(entity.getCategory().name())
                .textureUrl(entity.getTextureUrl())
                .thumbnailUrl(entity.getThumbnailUrl())
                .colorHex(entity.getColorHex())
                .materialType(entity.getMaterialType())
                .properties(entity.getProperties())
                .isActive(entity.getIsActive())
                .sortOrder(entity.getSortOrder())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
