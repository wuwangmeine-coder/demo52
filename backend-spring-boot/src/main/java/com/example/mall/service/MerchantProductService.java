package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MerchantProductRequest;
import com.example.mall.dto.ProductDto;
import com.example.mall.dto.SkuDto;
import com.example.mall.entity.*;
import com.example.mall.repository.BrandRepository;
import com.example.mall.repository.CategoryRepository;
import com.example.mall.repository.ProductRepository;
import com.example.mall.repository.StoreRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class MerchantProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<List<ProductDto>> getMerchantProducts(Long userId) {
        List<Store> stores = storeRepository.findAllByMerchantIdOrderByCreatedAtDesc(userId);
        if (stores.isEmpty()) {
            return ApiResponse.success(java.util.Collections.emptyList());
        }
        
        List<Product> products = new java.util.ArrayList<>();
        for (Store store : stores) {
            products.addAll(productRepository.findByStoreId(store.getId()));
        }
        
        List<ProductDto> dtos = products.stream()
                .filter(p -> p.getStatus() == null || p.getStatus() != ProductStatus.DELETED)
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<ProductDto> getMerchantProductById(Long userId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!product.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to product");
        }
        if (product.getStatus() == ProductStatus.DELETED) {
            throw new RuntimeException("Product not found");
        }
        return ApiResponse.success(convertToDto(product));
    }

    @Transactional
    public ApiResponse<ProductDto> createProduct(Long userId, MerchantProductRequest request) {
        Store store = null;
        if (request.getStoreId() != null) {
            store = storeRepository.findByIdAndMerchantId(request.getStoreId(), userId)
                    .orElseThrow(() -> new RuntimeException("Store not found or access denied"));
        } else {
            store = getStoreByMerchant(userId);
        }
        Category category = resolveCategory(request);
        Brand brand = resolveBrand(request);

        // Auto-generate product name from first SKU if not provided
        String productName = request.getName();
        if (productName == null || productName.trim().isEmpty()) {
            if (request.getSkus() != null && !request.getSkus().isEmpty() && request.getSkus().get(0).getName() != null) {
                productName = request.getSkus().get(0).getName();
            } else {
                productName = "Untitled Product";
            }
        }

        Product product = Product.builder()
                .store(store)
                .category(category)
                .brand(brand)
                .name(productName)
                .description(request.getDescription())
                .basePrice(resolveBasePrice(request))
                .status(resolveStatus(request.getStatus()))
                .tags(request.getTags())
                .thumbnail(request.getThumbnail())
                .images(request.getImages())
                .modelUrl(request.getModelUrl())
                .weight(request.getWeight())
                .dimensions(request.getDimensions())
                .visibility(request.getVisibility())
                .seo(request.getSeo())
                .build();

        replaceSkus(product, request.getSkus());

        product = productRepository.save(product);
        return ApiResponse.success(convertToDto(product));
    }

    @Transactional
    public ApiResponse<ProductDto> updateProduct(Long userId, Long productId, MerchantProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to product");
        }

        if (request.getStoreId() != null && !product.getStore().getId().equals(request.getStoreId())) {
            Store newStore = storeRepository.findByIdAndMerchantId(request.getStoreId(), userId)
                    .orElseThrow(() -> new RuntimeException("Store not found or access denied"));
            product.setStore(newStore);
        }

        if (request.getName() != null) product.setName(request.getName());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getBasePrice() != null || (request.getSkus() != null && !request.getSkus().isEmpty())) {
            product.setBasePrice(resolveBasePrice(request));
        }
        if (request.getStatus() != null) product.setStatus(resolveStatus(request.getStatus()));
        if (request.getTags() != null) product.setTags(request.getTags());
        if (request.getThumbnail() != null) product.setThumbnail(request.getThumbnail());
        if (request.getImages() != null) product.setImages(request.getImages());
        if (request.getModelUrl() != null) product.setModelUrl(request.getModelUrl());
        if (request.getWeight() != null) product.setWeight(request.getWeight());
        if (request.getDimensions() != null) product.setDimensions(request.getDimensions());
        if (request.getVisibility() != null) product.setVisibility(request.getVisibility());
        if (request.getSeo() != null) product.setSeo(request.getSeo());
        if (request.getCategoryId() != null || (request.getCategoryName() != null && !request.getCategoryName().trim().isEmpty())) {
            Category category = resolveCategory(request);
            product.setCategory(category);
        }
        if (request.getBrandId() != null || (request.getBrandName() != null && !request.getBrandName().trim().isEmpty())) {
            Brand brand = resolveBrand(request);
            product.setBrand(brand);
        }
        if (request.getSkus() != null) {
            replaceSkus(product, request.getSkus());
        }

        product = productRepository.save(product);
        return ApiResponse.success(convertToDto(product));
    }

    @Transactional
    public ApiResponse<ProductDto> publishProduct(Long userId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!product.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to product");
        }

        product.setStatus(ProductStatus.PUBLISHED);
        product = productRepository.save(product);
        return ApiResponse.success(convertToDto(product));
    }

    @Transactional
    public ApiResponse<Void> deleteProduct(Long userId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!product.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to product");
        }
        productRepository.delete(product);
        return ApiResponse.success(null);
    }

    private Store getStoreByMerchant(Long userId) {
        return storeRepository.findAllByMerchantIdOrderByCreatedAtDesc(userId)
                .stream().findFirst()
                .orElseThrow(() -> new RuntimeException("Store not found for merchant"));
    }

    private Category resolveCategory(MerchantProductRequest request) {
        if (request.getCategoryId() != null) {
            return categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
        }

        if (request.getCategoryName() != null && !request.getCategoryName().trim().isEmpty()) {
            Category existing = categoryRepository.findByName(request.getCategoryName().trim());
            if (existing != null) {
                return existing;
            }

            return categoryRepository.save(Category.builder()
                    .name(request.getCategoryName().trim())
                    .build());
        }

        return categoryRepository.findAll().stream()
                .findFirst()
                .orElseGet(() -> categoryRepository.save(Category.builder().name("General").build()));
    }

    private Brand resolveBrand(MerchantProductRequest request) {
        if (request.getBrandId() != null) {
            return brandRepository.findById(request.getBrandId())
                    .orElseThrow(() -> new RuntimeException("Brand not found"));
        }

        if (request.getBrandName() != null && !request.getBrandName().trim().isEmpty()) {
            Brand existing = brandRepository.findByName(request.getBrandName().trim());
            if (existing != null) {
                return existing;
            }

            return brandRepository.save(Brand.builder()
                    .name(request.getBrandName().trim())
                    .build());
        }

        return null;
    }

    private ProductStatus resolveStatus(String status) {
        if (status == null || status.trim().isEmpty()) {
            return ProductStatus.DRAFT;
        }

        String normalized = status.trim().toUpperCase();

        if ("ACTIVE".equals(normalized) || "ON_SALE".equals(normalized)) {
            return ProductStatus.PUBLISHED;
        }
        if ("OFF_SALE".equals(normalized) || "SOLD_OUT".equals(normalized)) {
            return ProductStatus.OFFLINE;
        }

        return ProductStatus.valueOf(normalized);
    }

    private BigDecimal resolveBasePrice(MerchantProductRequest request) {
        if (request.getSkus() != null && !request.getSkus().isEmpty()) {
            MerchantProductRequest.SkuRequest firstSku = request.getSkus().get(0);
            if (firstSku != null && firstSku.getPrice() != null) {
                return firstSku.getPrice();
            }
        }

        return request.getBasePrice() != null ? request.getBasePrice() : BigDecimal.ZERO;
    }

    private void replaceSkus(Product product, List<MerchantProductRequest.SkuRequest> skuRequests) {
        if (product.getSkus() == null) {
            product.setSkus(new ArrayList<>());
        }

        Map<String, Sku> existingSkuMap = product.getSkus().stream()
                .filter(sku -> sku.getSkuCode() != null && !sku.getSkuCode().trim().isEmpty())
                .collect(Collectors.toMap(Sku::getSkuCode, sku -> sku, (left, right) -> left));

        List<Sku> nextSkus = new ArrayList<>();
        Set<String> usedSkuCodes = new HashSet<>();

        if (skuRequests != null) {
            nextSkus = skuRequests.stream().map(skuReq -> {
                String skuCode = resolveSkuCode(skuReq, usedSkuCodes);
                Sku sku = existingSkuMap.getOrDefault(skuCode, new Sku());

                sku.setProduct(product);
                sku.setSkuCode(skuCode);
                sku.setName(skuReq.getName() != null && !skuReq.getName().trim().isEmpty() ? skuReq.getName() : "Default");
                sku.setDescription(skuReq.getDescription());
                sku.setPrice(skuReq.getPrice() != null ? skuReq.getPrice() : BigDecimal.ZERO);
                sku.setStockQuantity(skuReq.getStockQuantity() != null ? skuReq.getStockQuantity() : 0);
                sku.setLowStockThreshold(skuReq.getLowStockThreshold() != null ? skuReq.getLowStockThreshold() : 10);
                sku.setImageUrl(skuReq.getImageUrl());
                sku.setModelUrl(skuReq.getModelUrl());
                sku.setActive(skuReq.getActive() != null ? skuReq.getActive() : true);
                return sku;
            }).collect(Collectors.toList());
        }

        product.getSkus().clear();
        product.getSkus().addAll(nextSkus);
    }

    private String resolveSkuCode(MerchantProductRequest.SkuRequest skuReq, Set<String> usedSkuCodes) {
        String candidate = skuReq != null ? skuReq.getSkuCode() : null;

        if (candidate != null) {
            candidate = candidate.trim();
        }

        if (candidate == null || candidate.isEmpty() || usedSkuCodes.contains(candidate)) {
            do {
                candidate = "SKU-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
            } while (usedSkuCodes.contains(candidate));
        }

        usedSkuCodes.add(candidate);
        return candidate;
    }

    private ProductDto convertToDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .storeId(product.getStore() != null ? product.getStore().getId() : null)
                .storeName(product.getStore() != null ? product.getStore().getName() : null)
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
                        .description(sku.getDescription()) // Include variant description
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
