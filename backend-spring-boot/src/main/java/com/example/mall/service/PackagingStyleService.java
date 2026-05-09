package com.example.mall.service;

import com.example.mall.dto.PackagingStyleDto;
import com.example.mall.entity.PackagingStyle;
import com.example.mall.repository.PackagingStyleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PackagingStyleService {

    @Autowired
    private PackagingStyleRepository packagingStyleRepository;

    public List<PackagingStyleDto> findAll() {
        return packagingStyleRepository.findByIsActiveTrueOrderBySortOrder()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PackagingStyleDto findById(Long id) {
        PackagingStyle style = packagingStyleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Packaging style not found with id: " + id));
        return toDto(style);
    }

    private PackagingStyleDto toDto(PackagingStyle entity) {
        return PackagingStyleDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .description(entity.getDescription())
                .modelUrl(entity.getModelUrl())
                .textureUrl(entity.getTextureUrl())
                .thumbnailUrl(entity.getThumbnailUrl())
                .basePrice(entity.getBasePrice())
                .materialType(entity.getMaterialType())
                .availableColors(entity.getAvailableColors())
                .dimensions(entity.getDimensions())
                .build();
    }
}
