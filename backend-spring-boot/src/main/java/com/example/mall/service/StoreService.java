package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ProductDto;
import com.example.mall.dto.StoreDto;
import com.example.mall.entity.Product;
import com.example.mall.entity.ProductStatus;
import com.example.mall.entity.Sku;
import com.example.mall.entity.Store;
import com.example.mall.repository.ProductRepository;
import com.example.mall.repository.StoreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StoreService {

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private ProductRepository productRepository;

    public ApiResponse<List<StoreDto>> getAllStores() {
        List<Store> stores = storeRepository.findAll();
        List<StoreDto> dtos = stores.stream().map(this::convertToDto).collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<StoreDto> getStoreById(Long id) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Store not found"));
        return ApiResponse.success(convertToDto(store));
    }

    public ApiResponse<List<ProductDto>> getStoreProducts(Long storeId) {
        List<Product> products = productRepository.findByStoreId(storeId);
        List<ProductDto> dtos = products.stream()
                .filter(p -> p.getStatus() == ProductStatus.PUBLISHED)
                .map(this::convertToProductDto)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    private StoreDto convertToDto(Store store) {
        return StoreDto.builder()
                .id(store.getId())
                .name(store.getName())
                .description(store.getDescription())
                .logoUrl(store.getLogoUrl())
                .bannerUrl(store.getBannerUrl())
                .status(store.getStatus())
                .build();
    }

    private ProductDto convertToProductDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .basePrice(product.getBasePrice())
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .status(product.getStatus().name())
                .tags(product.getTags())
                .images(product.getImages())
                .skus(product.getSkus() != null ? product.getSkus().stream().map(sku -> com.example.mall.dto.SkuDto.builder()
                        .id(sku.getId())
                        .skuCode(sku.getSkuCode())
                        .price(sku.getPrice())
                        .stockQuantity(sku.getStockQuantity())
                        .lowStockThreshold(sku.getLowStockThreshold())
                        .build()).collect(Collectors.toList()) : null)
                .build();
    }
}
