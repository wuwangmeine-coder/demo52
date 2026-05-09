package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ProductDto;
import com.example.mall.dto.SkuDto;
import com.example.mall.entity.Product;
import com.example.mall.repository.ProductRepository;
import com.example.mall.entity.ProductStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public ApiResponse<List<ProductDto>> getAllProducts() {
        List<Product> products = productRepository.findAllWithAssociations();
        List<ProductDto> productDtos = products.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(productDtos);
    }

    public ApiResponse<ProductDto> getProductById(Long id) {
        return productRepository.findByIdWithAssociations(id)
                .map(product -> ApiResponse.success(convertToDto(product)))
                .orElse(ApiResponse.error("Product not found"));
    }

    private ProductDto convertToDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .storeId(product.getStore() != null ? product.getStore().getId() : null)
                .storeName(product.getStore() != null ? product.getStore().getName() : null)
                .merchantAvatar(product.getStore() != null && product.getStore().getMerchant() != null ? product.getStore().getMerchant().getAvatar() : null)
                .merchantName(product.getStore() != null && product.getStore().getMerchant() != null ? product.getStore().getMerchant().getNickname() : null)
                .name(product.getName())
                .description(product.getDescription())
                .basePrice(product.getBasePrice())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .brandId(product.getBrand() != null ? product.getBrand().getId() : null)
                .brandName(product.getBrand() != null ? product.getBrand().getName() : null)
                .status(product.getStatus().name())
                .tags(product.getTags())
                .thumbnail(product.getThumbnail())
                .images(product.getImages())
                .modelUrl(product.getModelUrl())
                .weight(product.getWeight())
                .dimensions(product.getDimensions())
                .visibility(product.getVisibility())
                .seo(product.getSeo())
                .skus(product.getSkus() != null ? product.getSkus().stream().map(sku -> SkuDto.builder()
                        .id(sku.getId())
                        .skuCode(sku.getSkuCode())
                        .name(sku.getName())
                        .description(sku.getDescription())
                        .price(sku.getPrice())
                        .stockQuantity(sku.getStockQuantity())
                        .lowStockThreshold(sku.getLowStockThreshold())
                        .imageUrl(sku.getImageUrl())
                        .modelUrl(sku.getModelUrl())
                        .active(sku.getActive())
                        .build()).collect(Collectors.toList()) : null)
                .build();
    }
}
