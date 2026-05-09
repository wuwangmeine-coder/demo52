package com.example.mall.service;

import com.example.mall.dto.*;
import com.example.mall.entity.CustomizationScheme;
import com.example.mall.entity.Product;
import com.example.mall.entity.User;
import com.example.mall.repository.CustomizationSchemeRepository;
import com.example.mall.repository.ProductRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CustomizationSchemeService {

    @Autowired
    private CustomizationSchemeRepository schemeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public CustomizationSchemeDto save(Long userId, SaveSchemeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        CustomizationScheme scheme = CustomizationScheme.builder()
                .user(user)
                .product(product)
                .name(request.getName())
                .description(request.getDescription())
                .configuration(request.getConfiguration())
                .previewImageUrl(request.getPreviewImageUrl())
                .calculatedPrice(request.getCalculatedPrice())
                .status(request.getStatus() != null
                        ? CustomizationScheme.SchemeStatus.valueOf(request.getStatus())
                        : CustomizationScheme.SchemeStatus.SAVED)
                .build();

        CustomizationScheme saved = schemeRepository.save(scheme);
        return toDto(saved);
    }

    public List<CustomizationSchemeDto> findByUserId(Long userId) {
        return schemeRepository.findByUserIdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public CustomizationSchemeDto findById(Long id) {
        CustomizationScheme scheme = schemeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scheme not found with id: " + id));
        return toDto(scheme);
    }

    public ShareResponse generateShareLink(Long userId, Long schemeId, ShareRequest request) {
        CustomizationScheme scheme = schemeRepository.findById(schemeId)
                .orElseThrow(() -> new RuntimeException("Scheme not found"));

        if (!scheme.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        int expiresInDays = request.getExpiresInDays() != null ? request.getExpiresInDays() : 7;
        String shareCode = UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        scheme.setShareCode(shareCode);
        scheme.setShareExpiresAt(LocalDateTime.now().plusDays(expiresInDays));
        scheme.setStatus(CustomizationScheme.SchemeStatus.SHARED);

        schemeRepository.save(scheme);

        return ShareResponse.builder()
                .shareCode(shareCode)
                .shareUrl("/customization/shared/" + shareCode)
                .expiresAt(scheme.getShareExpiresAt())
                .build();
    }

    public CustomizationSchemeDto findByShareCode(String shareCode) {
        CustomizationScheme scheme = schemeRepository.findByShareCode(shareCode)
                .orElseThrow(() -> new RuntimeException("Shared scheme not found or expired"));

        if (scheme.getShareExpiresAt() != null && scheme.getShareExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Share link has expired");
        }

        return toDto(scheme);
    }

    public void delete(Long userId, Long schemeId) {
        CustomizationScheme scheme = schemeRepository.findById(schemeId)
                .orElseThrow(() -> new RuntimeException("Scheme not found"));

        if (!scheme.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        schemeRepository.delete(scheme);
    }

    private CustomizationSchemeDto toDto(CustomizationScheme entity) {
        return CustomizationSchemeDto.builder()
                .id(entity.getId())
                .userId(entity.getUser().getId())
                .productId(entity.getProduct().getId())
                .productName(entity.getProduct().getName())
                .name(entity.getName())
                .description(entity.getDescription())
                .configuration(entity.getConfiguration())
                .previewImageUrl(entity.getPreviewImageUrl())
                .calculatedPrice(entity.getCalculatedPrice())
                .status(entity.getStatus().name())
                .shareCode(entity.getShareCode())
                .shareExpiresAt(entity.getShareExpiresAt())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
