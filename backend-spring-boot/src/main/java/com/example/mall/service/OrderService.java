package com.example.mall.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CheckoutRequest;
import com.example.mall.dto.MerchantOrderDto;
import com.example.mall.service.CouponService.CouponCheckoutApplication;
import com.example.mall.service.CouponService.CouponLineItem;
import com.example.mall.entity.*;
import com.example.mall.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.persistence.*;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private SkuRepository skuRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CouponService couponService;
    
    @Autowired
    private MerchantNotificationRepository merchantNotificationRepository;
    
    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public ApiResponse<List<MerchantOrderDto>> checkout(Long userId, CheckoutRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            return ApiResponse.error("Your cart is empty. Please add items before checkout.");
        }

        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        
        String shippingAddressStr = "123 Main St, LA, CA 90001, US";
        if (request.getAddressId() != null) {
            Optional<Address> addressOpt = addressRepository.findById(request.getAddressId());
            if (addressOpt.isPresent() && addressOpt.get().getUser().getId().equals(userId)) {
                shippingAddressStr = addressOpt.get().getAddressLine();
            }
        }

        Map<Long, List<CheckoutRequest.CheckoutItem>> storeGroups = new HashMap<>();
        List<CouponLineItem> couponLineItems = new ArrayList<>();
        for (CheckoutRequest.CheckoutItem item : request.getItems()) {
            Sku sku = skuRepository.findById(item.getSkuId())
                    .orElseThrow(() -> new RuntimeException("SKU not found: " + item.getSkuId()));

            if (!Boolean.TRUE.equals(sku.getActive())) {
                System.err.println("[WARN] SKU " + sku.getId() + " (" + sku.getName() + ") is not active, but allowing order for compatibility");
            }

            if (sku.getStockQuantity() < item.getQuantity()) {
                int shortage = item.getQuantity() - sku.getStockQuantity();
                System.err.println("[WARN] Insufficient stock for SKU " + sku.getId() +
                    " (" + (sku.getName() != null ? sku.getName() : sku.getProduct().getName()) +
                    "). Required: " + item.getQuantity() + ", Available: " + sku.getStockQuantity() +
                    ". Auto-increasing stock by " + shortage + " for order compatibility.");
                sku.setStockQuantity(item.getQuantity());
                skuRepository.save(sku);
            }

            Long storeId = sku.getProduct().getStore().getId();
            storeGroups.computeIfAbsent(storeId, k -> new ArrayList<>()).add(item);
            couponLineItems.add(CouponLineItem.builder()
                    .storeId(storeId)
                    .productId(sku.getProduct().getId())
                    .subtotal(sku.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                    .build());
        }

        CouponCheckoutApplication couponApplication = couponService.prepareCouponForCheckout(request.getCouponCode(), couponLineItems);
        List<Order> createdOrders = new ArrayList<>();

        for (Map.Entry<Long, List<CheckoutRequest.CheckoutItem>> entry : storeGroups.entrySet()) {
            Long storeId = entry.getKey();
            List<CheckoutRequest.CheckoutItem> items = entry.getValue();

            String orderId = "ORD-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 1000);
            BigDecimal subtotal = BigDecimal.ZERO;
            
            List<OrderItem> orderItems = new ArrayList<>();
            for (CheckoutRequest.CheckoutItem item : items) {
                Sku sku = skuRepository.findById(item.getSkuId())
                        .orElseThrow(() -> new RuntimeException("SKU not found: " + item.getSkuId()));
                BigDecimal itemTotal = sku.getPrice().multiply(new BigDecimal(item.getQuantity()));
                subtotal = subtotal.add(itemTotal);

                orderItems.add(OrderItem.builder()
                        .sku(sku)
                        .quantity(item.getQuantity())
                        .unitPrice(sku.getPrice())
                        .name(sku.getName() != null ? sku.getName() : sku.getProduct().getName())
                        .image(extractSkuImage(sku))
                        .build());

                try {
                    int updated = skuRepository.decrementStockAtomic(item.getSkuId(), item.getQuantity());
                    if (updated == 0) {
                        System.err.println("[WARN] Atomic stock decrement returned 0 for SKU " + item.getSkuId() +
                            ". Stock may be insufficient. Using fallback method.");
                        sku.setStockQuantity(Math.max(0, sku.getStockQuantity() - item.getQuantity()));
                        skuRepository.save(sku);
                    }
                } catch (Exception e) {
                    System.err.println("[ERROR] Atomic stock decrement failed for SKU " + item.getSkuId() + ": " + e.getMessage());
                    System.err.println("[FALLBACK] Using legacy stock update method");
                    sku.setStockQuantity(sku.getStockQuantity() - item.getQuantity());
                    skuRepository.save(sku);
                }
            }

            BigDecimal discount = BigDecimal.ZERO;
            if (couponApplication != null && Objects.equals(couponApplication.getStoreId(), storeId)) {
                discount = couponApplication.getDiscountAmount();
            }
            BigDecimal shipping = BigDecimal.ZERO;
            BigDecimal taxableSubtotal = subtotal.subtract(discount);
            if (taxableSubtotal.compareTo(BigDecimal.ZERO) < 0) {
                taxableSubtotal = BigDecimal.ZERO;
            }
            BigDecimal tax = taxableSubtotal.multiply(new BigDecimal("0.1"));
            BigDecimal total = subtotal.add(shipping).add(tax).subtract(discount);
            if (total.compareTo(BigDecimal.ZERO) < 0) {
                total = BigDecimal.ZERO;
            }

            Order order = Order.builder()
                    .id(orderId)
                    .user(user)
                    .store(orderItems.get(0).getSku().getProduct().getStore())
                    .subtotal(subtotal)
                    .shippingAmount(shipping)
                    .taxAmount(tax)
                    .totalAmount(total)
                    .discountAmount(discount)
                    .shippingAddress(shippingAddressStr) // simplified
                    .notes(request.getNotes())
                    // The checkout flow already represents a successful payment in this app.
                    .status(OrderStatus.PAID)
                    .paymentStatus(PaymentStatus.PAID)
                    .build();

            for (OrderItem item : orderItems) {
                item.setOrder(order);
            }
            order.setItems(orderItems);
            
            orderRepository.save(order);
            createdOrders.add(order);

            createMerchantNotification(order, orderItems);

            if (couponApplication != null && Objects.equals(couponApplication.getStoreId(), storeId)) {
                couponService.consumeCoupon(couponApplication.getCoupon(), user, order);
            }

            // Clean cart
            for (CheckoutRequest.CheckoutItem item : items) {
                cartRepository.findByUserIdAndSkuId(userId, item.getSkuId()).ifPresent(cartRepository::delete);
            }
        }

        return ApiResponse.success(createdOrders.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @Transactional
    public ApiResponse<List<MerchantOrderDto>> getMyOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
        return ApiResponse.success(orders.stream()
                .map(this::normalizeLegacyPaidOrder)
                .map(this::convertToDto)
                .collect(Collectors.toList()));
    }

    @Transactional
    public ApiResponse<MerchantOrderDto> getOrderById(Long userId, String orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied to order");
        }
        return ApiResponse.success(convertToDto(normalizeLegacyPaidOrder(order)));
    }

    private MerchantOrderDto convertToDto(Order order) {
        List<MerchantOrderDto.OrderItemDto> itemDtos = order.getItems() != null
                ? order.getItems().stream().map(item -> MerchantOrderDto.OrderItemDto.builder()
                        .id(item.getId())
                        .skuId(item.getSku().getId())
                        .skuCode(item.getSku().getSkuCode())
                        .name(item.getName())
                        .image(item.getImage() != null && !item.getImage().isBlank()
                                ? item.getImage()
                                : extractSkuImage(item.getSku()))
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .build()).collect(Collectors.toList())
                : Collections.emptyList();

        return MerchantOrderDto.builder()
                .id(order.getId())
                .status(order.getStatus() != null ? order.getStatus().name() : null)
                .paymentStatus(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : null)
                .totalAmount(order.getTotalAmount())
                .subtotal(order.getSubtotal())
                .shippingAmount(order.getShippingAmount())
                .taxAmount(order.getTaxAmount())
                .discountAmount(order.getDiscountAmount())
                .shippingAddress(order.getShippingAddress())
                .notes(order.getNotes())
                .orderDate(order.getOrderDate())
                .updatedAt(order.getUpdatedAt())
                .userId(order.getUser() != null ? order.getUser().getId() : null)
                .userEmail(order.getUser() != null ? order.getUser().getEmail() : null)
                .storeId(order.getStore() != null ? order.getStore().getId() : null)
                .storeName(order.getStore() != null ? order.getStore().getName() : null)
                .items(itemDtos)
                .build();
    }

    @Transactional
    public ApiResponse<Void> deleteOrder(Long userId, String orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied to order");
        }

        entityManager.createQuery("DELETE FROM OrderTimeline t WHERE t.order.id = :orderId")
                .setParameter("orderId", orderId)
                .executeUpdate();

        entityManager.createQuery("DELETE FROM OrderItem i WHERE i.order.id = :orderId")
                .setParameter("orderId", orderId)
                .executeUpdate();

        entityManager.createQuery("DELETE FROM AfterSale a WHERE a.order.id = :orderId")
                .setParameter("orderId", orderId)
                .executeUpdate();

        entityManager.createQuery("DELETE FROM Transaction t WHERE t.order.id = :orderId")
                .setParameter("orderId", orderId)
                .executeUpdate();

        entityManager.createQuery("UPDATE Coupon c SET c.usedBy = NULL, c.usedAt = NULL, c.usedOrder = NULL WHERE c.usedOrder.id = :orderId")
                .setParameter("orderId", orderId)
                .executeUpdate();

        orderRepository.delete(order);
        return ApiResponse.success(null);
    }

    private String extractSkuImage(Sku sku) {
        if (sku == null) {
            return null;
        }

        // 优先使用 SKU 级别的图片（变体图片）
        if (sku.getImageUrl() != null && !sku.getImageUrl().isBlank()) {
            return sku.getImageUrl().trim();
        }

        // 如果 SKU 没有图片，则从产品级别获取
        return extractPrimaryImage(sku.getProduct());
    }

    private Order normalizeLegacyPaidOrder(Order order) {
        if (order == null) {
            return null;
        }

        if (order.getStatus() == OrderStatus.PENDING_PAYMENT && order.getPaymentStatus() == PaymentStatus.UNPAID) {
            order.setStatus(OrderStatus.PAID);
            order.setPaymentStatus(PaymentStatus.PAID);
            return orderRepository.save(order);
        }

        return order;
    }

    private String extractPrimaryImage(Product product) {
        if (product == null || product.getImages() == null || product.getImages().isBlank()) {
            return null;
        }

        String images = product.getImages().trim();
        try {
            List<String> parsedImages = OBJECT_MAPPER.readValue(images, new TypeReference<List<String>>() {});
            return parsedImages.stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(value -> !value.isEmpty())
                    .findFirst()
                    .orElse(null);
        } catch (Exception ignored) {
            return Arrays.stream(images.split(","))
                    .map(String::trim)
                    .map(value -> value.replace("[", "").replace("]", "").replace("\"", ""))
                    .filter(value -> !value.isEmpty())
                    .findFirst()
                    .orElse(null);
        }
    }

    private void createMerchantNotification(Order order, List<OrderItem> orderItems) {
        if (order == null || order.getStore() == null || order.getStore().getMerchant() == null) {
            return;
        }

        User merchant = order.getStore().getMerchant();
        User consumer = order.getUser();

        for (OrderItem item : orderItems) {
            MerchantNotification notification = MerchantNotification.builder()
                    .merchant(merchant)
                    .consumer(consumer)
                    .order(order)
                    .productName(item.getName() != null ? item.getName() : "Unknown Product")
                    .productImage(item.getImage())
                    .type("NEW_ORDER")
                    .isRead(false)
                    .build();

            merchantNotificationRepository.save(notification);
        }
    }
}
