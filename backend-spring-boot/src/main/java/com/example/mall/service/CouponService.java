package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ConsumerCouponDto;
import com.example.mall.dto.CouponDto;
import com.example.mall.dto.CouponValidationDto;
import com.example.mall.dto.CouponValidationRequest;
import com.example.mall.dto.MerchantCouponRequest;
import com.example.mall.entity.CartItem;
import com.example.mall.entity.Coupon;
import com.example.mall.entity.Order;
import com.example.mall.entity.Product;
import com.example.mall.entity.Store;
import com.example.mall.entity.User;
import com.example.mall.entity.UserCoupon;
import com.example.mall.repository.CartRepository;
import com.example.mall.repository.CouponRepository;
import com.example.mall.repository.ProductRepository;
import com.example.mall.repository.StoreRepository;
import com.example.mall.repository.UserCouponRepository;
import com.example.mall.repository.UserRepository;
import lombok.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CouponService {
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserCouponRepository userCouponRepository;

    public ApiResponse<List<CouponDto>> getMerchantCoupons(Long userId) {
        List<Store> stores = storeRepository.findAllByMerchantIdOrderByCreatedAtDesc(userId);
        if (stores.isEmpty()) {
            return ApiResponse.success(Collections.emptyList());
        }

        List<CouponDto> coupons = stores.stream()
                .flatMap(store -> couponRepository.findByStoreIdOrderByCreatedAtDesc(store.getId()).stream())
                .sorted(Comparator.comparing(Coupon::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::toDto)
                .collect(Collectors.toList());
        return ApiResponse.success(coupons);
    }

    public ApiResponse<CouponDto> getMerchantCouponById(Long userId, Long couponId) {
        Coupon coupon = getMerchantCoupon(userId, couponId);
        return ApiResponse.success(toDto(coupon));
    }

    @Transactional
    public ApiResponse<List<CouponDto>> createCoupons(Long userId, MerchantCouponRequest request) {
        Product product = getMerchantProduct(userId, request.getProductId());
        validateCouponRequest(request);

        int quantity = request.getQuantity() != null && request.getQuantity() > 0 ? request.getQuantity() : 1;
        List<Coupon> createdCoupons = new ArrayList<>();

        for (int i = 0; i < quantity; i++) {
            String code = resolveCouponCode(request, product, quantity, i);
            Coupon coupon = Coupon.builder()
                    .store(product.getStore())
                    .product(product)
                    .code(code)
                    .discountType(normalizeDiscountType(request.getDiscountType()))
                    .value(scaleMoney(request.getValue()))
                    .minPurchase(scaleMoney(defaultMoney(request.getMinPurchase())))
                    .maxDiscount(request.getMaxDiscount() != null ? scaleMoney(request.getMaxDiscount()) : null)
                    .description(request.getDescription())
                    .status(normalizeStatus(request.getStatus()))
                    .validFrom(request.getValidFrom())
                    .validUntil(request.getValidUntil())
                    .build();
            createdCoupons.add(couponRepository.save(coupon));
        }

        return ApiResponse.success(createdCoupons.stream().map(this::toDto).collect(Collectors.toList()));
    }

    @Transactional
    public ApiResponse<CouponDto> updateCoupon(Long userId, Long couponId, MerchantCouponRequest request) {
        Coupon coupon = getMerchantCoupon(userId, couponId);
        validateCouponRequest(request);

        if (coupon.getUsedAt() != null) {
            throw new RuntimeException("Used coupons cannot be edited");
        }

        Product product = getMerchantProduct(userId, request.getProductId());
        coupon.setProduct(product);
        coupon.setStore(product.getStore());
        coupon.setDiscountType(normalizeDiscountType(request.getDiscountType()));
        coupon.setValue(scaleMoney(request.getValue()));
        coupon.setMinPurchase(scaleMoney(defaultMoney(request.getMinPurchase())));
        coupon.setMaxDiscount(request.getMaxDiscount() != null ? scaleMoney(request.getMaxDiscount()) : null);
        coupon.setDescription(request.getDescription());
        coupon.setStatus(normalizeStatus(request.getStatus()));
        coupon.setValidFrom(request.getValidFrom());
        coupon.setValidUntil(request.getValidUntil());

        if (request.getCode() != null && !request.getCode().trim().isEmpty()) {
            String normalizedCode = normalizeCode(request.getCode());
            if (!coupon.getCode().equalsIgnoreCase(normalizedCode) && couponRepository.existsByCodeIgnoreCase(normalizedCode)) {
                throw new RuntimeException("Coupon code already exists");
            }
            coupon.setCode(normalizedCode);
        }

        return ApiResponse.success(toDto(couponRepository.save(coupon)));
    }

    @Transactional
    public ApiResponse<Void> deleteCoupon(Long userId, Long couponId) {
        Coupon coupon = getMerchantCoupon(userId, couponId);
        if (coupon.getUsedAt() != null) {
            throw new RuntimeException("Used coupons cannot be deleted");
        }
        couponRepository.delete(coupon);
        return ApiResponse.success(null);
    }

    public ApiResponse<CouponValidationDto> validateCoupon(Long userId, CouponValidationRequest request) {
        List<CartItem> cartItems = cartRepository.findByUserId(userId);
        Set<Long> selectedIds = request.getCartItemIds() == null
                ? Collections.emptySet()
                : request.getCartItemIds().stream().filter(Objects::nonNull).collect(Collectors.toSet());

        List<CouponLineItem> lineItems = cartItems.stream()
                .filter(item -> selectedIds.isEmpty() || selectedIds.contains(item.getId()))
                .map(item -> CouponLineItem.builder()
                        .storeId(item.getSku().getProduct().getStore().getId())
                        .productId(item.getSku().getProduct().getId())
                        .subtotal(item.getSku().getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                        .build())
                .collect(Collectors.toList());

        CouponCheckoutApplication application = prepareCouponForCheckout(request.getCode(), lineItems);

        return ApiResponse.success(CouponValidationDto.builder()
                .id(application.getCoupon().getId())
                .code(application.getCoupon().getCode())
                .productId(application.getCoupon().getProduct().getId())
                .productName(application.getCoupon().getProduct().getName())
                .discountType(application.getCoupon().getDiscountType())
                .value(application.getCoupon().getValue())
                .applicableSubtotal(application.getApplicableSubtotal())
                .discountAmount(application.getDiscountAmount())
                .message("Coupon applied successfully")
                .build());
    }

    public CouponCheckoutApplication prepareCouponForCheckout(String rawCode, List<CouponLineItem> lineItems) {
        if (rawCode == null || rawCode.trim().isEmpty()) {
            return null;
        }

        Coupon coupon = couponRepository.findByCodeIgnoreCase(normalizeCode(rawCode))
                .orElseThrow(() -> new RuntimeException("Coupon code not found"));

        ensureCouponAvailable(coupon);

        BigDecimal applicableSubtotal = lineItems.stream()
                .filter(item -> Objects.equals(item.getProductId(), coupon.getProduct().getId()))
                .map(CouponLineItem::getSubtotal)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (applicableSubtotal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("This coupon does not match the selected products");
        }

        BigDecimal minPurchase = defaultMoney(coupon.getMinPurchase());
        if (applicableSubtotal.compareTo(minPurchase) < 0) {
            throw new RuntimeException("Order amount does not meet this coupon's minimum purchase");
        }

        BigDecimal discountAmount = calculateDiscount(coupon, applicableSubtotal);

        return CouponCheckoutApplication.builder()
                .coupon(coupon)
                .storeId(coupon.getStore().getId())
                .productId(coupon.getProduct().getId())
                .applicableSubtotal(scaleMoney(applicableSubtotal))
                .discountAmount(discountAmount)
                .build();
    }

    @Transactional
    public void consumeCoupon(Coupon coupon, User user, Order order) {
        if (coupon == null) {
            return;
        }

        ensureCouponAvailable(coupon);
        coupon.setUsedAt(LocalDateTime.now());
        coupon.setUsedBy(user);
        coupon.setUsedOrder(order);
        couponRepository.save(coupon);

        markUserCouponAsUsed(user.getId(), coupon.getId());
    }

    private Coupon getMerchantCoupon(Long userId, Long couponId) {
        List<Long> merchantStoreIds = storeRepository.findAllByMerchantIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(Store::getId)
                .collect(Collectors.toList());

        if (merchantStoreIds.isEmpty()) {
            throw new RuntimeException("Store not found for merchant");
        }

        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new RuntimeException("Coupon not found"));

        if (!merchantStoreIds.contains(coupon.getStore().getId())) {
            throw new RuntimeException("Access denied to coupon");
        }
        return coupon;
    }

    private Product getMerchantProduct(Long userId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!product.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to product");
        }
        return product;
    }

    private void validateCouponRequest(MerchantCouponRequest request) {
        String discountType = normalizeDiscountType(request.getDiscountType());
        if ("percentage".equals(discountType) && request.getValue().compareTo(ONE_HUNDRED) > 0) {
            throw new RuntimeException("Percentage coupon cannot exceed 100");
        }
        if (request.getValidUntil() == null) {
            throw new RuntimeException("Coupon expiration is required");
        }
        if (request.getValidFrom() != null && request.getValidUntil().isBefore(request.getValidFrom())) {
            throw new RuntimeException("Coupon expiration must be after the start time");
        }
        if (request.getValidUntil().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Coupon expiration cannot be earlier than now");
        }
    }

    private void ensureCouponAvailable(Coupon coupon) {
        if (coupon == null) {
            throw new RuntimeException("Coupon not found");
        }
        if (!"active".equals(normalizeStatus(coupon.getStatus()))) {
            throw new RuntimeException("Coupon is inactive");
        }
        if (coupon.getUsedAt() != null) {
            throw new RuntimeException("Coupon has already been used");
        }
        LocalDateTime now = LocalDateTime.now();
        if (coupon.getValidFrom() != null && now.isBefore(coupon.getValidFrom())) {
            throw new RuntimeException("Coupon is not active yet");
        }
        if (coupon.getValidUntil() != null && now.isAfter(coupon.getValidUntil())) {
            throw new RuntimeException("Coupon has expired");
        }
    }

    private BigDecimal calculateDiscount(Coupon coupon, BigDecimal applicableSubtotal) {
        BigDecimal discountAmount;
        if ("percentage".equals(normalizeDiscountType(coupon.getDiscountType()))) {
            discountAmount = applicableSubtotal.multiply(coupon.getValue()).divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscount() != null && discountAmount.compareTo(coupon.getMaxDiscount()) > 0) {
                discountAmount = coupon.getMaxDiscount();
            }
        } else {
            discountAmount = coupon.getValue();
        }

        if (discountAmount.compareTo(applicableSubtotal) > 0) {
            discountAmount = applicableSubtotal;
        }

        return scaleMoney(discountAmount);
    }

    private CouponDto toDto(Coupon coupon) {
        return CouponDto.builder()
                .id(coupon.getId())
                .productId(coupon.getProduct() != null ? coupon.getProduct().getId() : null)
                .productName(coupon.getProduct() != null ? coupon.getProduct().getName() : null)
                .code(coupon.getCode())
                .discountType(coupon.getDiscountType())
                .value(coupon.getValue())
                .minPurchase(defaultMoney(coupon.getMinPurchase()))
                .maxDiscount(coupon.getMaxDiscount())
                .usageLimit(1)
                .usedCount(coupon.getUsedAt() != null ? 1 : 0)
                .status(normalizeStatus(coupon.getStatus()))
                .description(coupon.getDescription())
                .validFrom(coupon.getValidFrom())
                .expiryDate(coupon.getValidUntil())
                .usedAt(coupon.getUsedAt())
                .createdAt(coupon.getCreatedAt())
                .build();
    }

    private String resolveCouponCode(MerchantCouponRequest request, Product product, int quantity, int index) {
        if (quantity == 1 && request.getCode() != null && !request.getCode().trim().isEmpty()) {
            String code = normalizeCode(request.getCode());
            if (couponRepository.existsByCodeIgnoreCase(code)) {
                throw new RuntimeException("Coupon code already exists");
            }
            return code;
        }

        String prefixSource = request.getCodePrefix();
        if (prefixSource == null || prefixSource.trim().isEmpty()) {
            prefixSource = product.getName();
        }
        String prefix = sanitizePrefix(prefixSource);

        String candidate;
        do {
            candidate = prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        } while (couponRepository.existsByCodeIgnoreCase(candidate));
        return candidate;
    }

    private String sanitizePrefix(String input) {
        String normalized = input == null ? "" : input.toUpperCase().replaceAll("[^A-Z0-9]", "");
        if (normalized.isEmpty()) {
            normalized = "COUPON";
        }
        return normalized.length() > 12 ? normalized.substring(0, 12) : normalized;
    }

    private String normalizeDiscountType(String value) {
        String normalized = value == null ? "" : value.trim().toLowerCase();
        if ("percent".equals(normalized)) {
            return "percentage";
        }
        if ("amount".equals(normalized) || "flat".equals(normalized)) {
            return "fixed";
        }
        if (!"percentage".equals(normalized) && !"fixed".equals(normalized)) {
            throw new RuntimeException("Unsupported coupon discount type");
        }
        return normalized;
    }

    private String normalizeStatus(String value) {
        String normalized = value == null ? "active" : value.trim().toLowerCase();
        if (!"active".equals(normalized) && !"inactive".equals(normalized)) {
            return "active";
        }
        return normalized;
    }

    private String normalizeCode(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }

    private BigDecimal defaultMoney(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private BigDecimal scaleMoney(BigDecimal value) {
        return defaultMoney(value).setScale(2, RoundingMode.HALF_UP);
    }

    public ApiResponse<List<ConsumerCouponDto>> getAvailableCouponsForProduct(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Coupon> coupons = couponRepository.findByProductIdAndStatus(productId, "active");
        LocalDateTime now = LocalDateTime.now();

        List<ConsumerCouponDto> available = coupons.stream()
                .filter(c -> {
                    if (c.getUsedAt() != null) return false;
                    if (c.getValidFrom() != null && now.isBefore(c.getValidFrom())) return false;
                    if (c.getValidUntil() != null && now.isAfter(c.getValidUntil())) return false;
                    return !userCouponRepository.existsByUserIdAndCouponId(userId, c.getId());
                })
                .map(c -> toConsumerCouponDto(null, c))
                .collect(Collectors.toList());

        return ApiResponse.success(available);
    }

    @Transactional
    public ApiResponse<ConsumerCouponDto> claimCoupon(Long userId, Long couponId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new RuntimeException("Coupon not found"));

        ensureCouponAvailable(coupon);

        if (userCouponRepository.existsByUserIdAndCouponId(userId, couponId)) {
            throw new RuntimeException("You have already claimed this coupon");
        }

        UserCoupon userCoupon = UserCoupon.builder()
                .user(user)
                .coupon(coupon)
                .status("AVAILABLE")
                .build();

        userCouponRepository.save(userCoupon);
        return ApiResponse.success(toConsumerCouponDto(userCoupon, coupon));
    }

    public ApiResponse<List<ConsumerCouponDto>> getMyCoupons(Long userId) {
        List<UserCoupon> userCoupons = userCouponRepository.findByUserIdOrderByClaimedAtDesc(userId);
        LocalDateTime now = LocalDateTime.now();

        List<ConsumerCouponDto> result = userCoupons.stream()
                .map(uc -> {
                    Coupon c = uc.getCoupon();
                    String status = uc.getStatus();
                    if ("AVAILABLE".equals(status)) {
                        if (c.getValidUntil() != null && now.isAfter(c.getValidUntil())) {
                            status = "EXPIRED";
                        }
                    }
                    ConsumerCouponDto dto = toConsumerCouponDto(uc, c);
                    dto.setStatus(status);
                    return dto;
                })
                .collect(Collectors.toList());

        return ApiResponse.success(result);
    }

    @Transactional
    public void markUserCouponAsUsed(Long userId, Long couponId) {
        UserCoupon uc = userCouponRepository.findByUserIdAndCouponId(userId, couponId)
                .orElse(null);
        if (uc != null) {
            uc.setStatus("USED");
            uc.setUsedAt(LocalDateTime.now());
            userCouponRepository.save(uc);
        }
    }

    private ConsumerCouponDto toConsumerCouponDto(UserCoupon userCoupon, Coupon coupon) {
        String discountDisplay;
        if ("percentage".equals(coupon.getDiscountType())) {
            discountDisplay = coupon.getValue().intValue() + "%";
        } else {
            discountDisplay = "$" + coupon.getValue().setScale(2, RoundingMode.HALF_UP).toString();
        }

        String condition;
        BigDecimal minP = coupon.getMinPurchase();
        if (minP == null || minP.compareTo(BigDecimal.ZERO) <= 0) {
            condition = "No minimum";
        } else {
            condition = "Min. spend $" + minP.setScale(2, RoundingMode.HALF_UP).toString();
        }

        return ConsumerCouponDto.builder()
                .userCouponId(userCoupon != null ? userCoupon.getId() : null)
                .couponId(coupon.getId())
                .code(coupon.getCode())
                .productId(coupon.getProduct() != null ? coupon.getProduct().getId() : null)
                .productName(coupon.getProduct() != null ? coupon.getProduct().getName() : null)
                .discountType(coupon.getDiscountType())
                .value(coupon.getValue())
                .minPurchase(coupon.getMinPurchase())
                .status(userCoupon != null ? userCoupon.getStatus() : "AVAILABLE")
                .description(coupon.getDescription())
                .expiryDate(coupon.getValidUntil())
                .claimedAt(userCoupon != null ? userCoupon.getClaimedAt() : null)
                .usedAt(userCoupon != null ? userCoupon.getUsedAt() : null)
                .build();
    }

    @Autowired
    private UserRepository userRepository;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CouponLineItem {
        private Long storeId;
        private Long productId;
        private BigDecimal subtotal;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CouponCheckoutApplication {
        private Coupon coupon;
        private Long storeId;
        private Long productId;
        private BigDecimal applicableSubtotal;
        private BigDecimal discountAmount;
    }
}
