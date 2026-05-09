package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.StoreDto;
import com.example.mall.dto.StoreRequest;
import com.example.mall.entity.Store;
import com.example.mall.entity.User;
import com.example.mall.repository.StoreRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MerchantStoreService {
    private static final int MAX_STORES_PER_MERCHANT = 5;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<StoreDto> getMyStore(Long userId, Long storeId) {
        return resolveStore(userId, storeId)
                .map(store -> ApiResponse.success(convertToDto(store)))
                .orElse(ApiResponse.success(null));
    }

    public ApiResponse<List<StoreDto>> getMyStores(Long userId) {
        List<StoreDto> stores = storeRepository.findAllByMerchantIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(stores);
    }

    @Transactional
    public ApiResponse<StoreDto> createStore(Long userId, StoreRequest request) {
        if (storeRepository.countByMerchantId(userId) >= MAX_STORES_PER_MERCHANT) {
            return ApiResponse.error("You can create up to 5 stores only");
        }

        User merchant = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Merchant not found"));

        Store store = Store.builder()
                .merchant(merchant)
                .name(request.getName())
                .description(request.getDescription())
                .logoUrl(request.getLogoUrl())
                .bannerUrl(request.getBannerUrl())
                .subdomain(request.getSubdomain())
                .category(request.getCategory())
                .themeColor(request.getThemeColor())
                .themeLayout(request.getThemeLayout())
                .verificationUrl(request.getVerificationUrl())
                .status("ACTIVE")
                .build();

        store = storeRepository.save(store);
        return ApiResponse.success(convertToDto(store));
    }

    @Transactional
    public ApiResponse<StoreDto> updateStore(Long userId, Long storeId, StoreRequest request) {
        Store store = resolveStore(userId, storeId)
                .orElseThrow(() -> new RuntimeException("Store not found for merchant"));
        
        store.setName(request.getName());
        store.setDescription(request.getDescription());
        store.setLogoUrl(request.getLogoUrl());
        store.setBannerUrl(request.getBannerUrl());
        store.setSubdomain(request.getSubdomain());
        store.setCategory(request.getCategory());
        store.setThemeColor(request.getThemeColor());
        store.setThemeLayout(request.getThemeLayout());
        store.setVerificationUrl(request.getVerificationUrl());
        
        store = storeRepository.save(store);
        return ApiResponse.success(convertToDto(store));
    }

    @Transactional
    public ApiResponse<Void> deleteStore(Long userId, Long storeId) {
        Store store = resolveStore(userId, storeId)
                .orElseThrow(() -> new RuntimeException("Store not found for merchant"));
        
        storeRepository.delete(store);
        return ApiResponse.success(null);
    }

    private java.util.Optional<Store> resolveStore(Long userId, Long storeId) {
        if (storeId != null) {
            return storeRepository.findByIdAndMerchantId(storeId, userId);
        }

        return storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId);
    }

    private StoreDto convertToDto(Store store) {
        return StoreDto.builder()
                .id(store.getId())
                .name(store.getName())
                .description(store.getDescription())
                .logoUrl(store.getLogoUrl())
                .bannerUrl(store.getBannerUrl())
                .subdomain(store.getSubdomain())
                .category(store.getCategory())
                .themeColor(store.getThemeColor())
                .themeLayout(store.getThemeLayout())
                .verificationUrl(store.getVerificationUrl())
                .status(store.getStatus())
                .createdAt(store.getCreatedAt())
                .updatedAt(store.getUpdatedAt())
                .build();
    }
}
