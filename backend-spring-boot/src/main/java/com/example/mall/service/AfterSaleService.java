package com.example.mall.service;

import com.example.mall.dto.AfterSaleDto;
import com.example.mall.dto.ApiResponse;
import com.example.mall.entity.*;
import com.example.mall.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AfterSaleService {

    @Autowired
    private AfterSaleRepository afterSaleRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Transactional
    public ApiResponse<AfterSaleDto> applyAfterSale(Long userId, AfterSaleDto request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied to order");
        }

        AfterSale afterSale = AfterSale.builder()
                .user(user)
                .order(order)
                .store(order.getStore())
                .type(AfterSaleType.valueOf(request.getType()))
                .status(AfterSaleStatus.PENDING)
                .reason(request.getReason())
                .amount(request.getAmount())
                .build();

        afterSale = afterSaleRepository.save(afterSale);
        return ApiResponse.success(convertToDto(afterSale));
    }

    public ApiResponse<List<AfterSaleDto>> getConsumerAfterSales(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<AfterSale> afterSales = afterSaleRepository.findByUserOrderByCreatedAtDesc(user);
        return ApiResponse.success(afterSales.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    public ApiResponse<List<AfterSaleDto>> getMerchantAfterSales(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        // Assuming merchant has only one store for simplicity, or we filter by all their stores
        List<Store> stores = user.getStores();
        if (stores.isEmpty()) {
            throw new RuntimeException("No store found for merchant");
        }

        List<AfterSale> afterSales = stores.stream()
                .flatMap(store -> afterSaleRepository.findByStoreOrderByCreatedAtDesc(store).stream())
                .collect(Collectors.toList());
        
        return ApiResponse.success(afterSales.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @Transactional
    public ApiResponse<AfterSaleDto> processAfterSale(Long userId, Long afterSaleId, String status) {
        AfterSale afterSale = afterSaleRepository.findById(afterSaleId)
                .orElseThrow(() -> new RuntimeException("AfterSale not found"));

        if (!afterSale.getStore().getMerchant().getId().equals(userId)) {
            throw new RuntimeException("Access denied to after-sale");
        }

        afterSale.setStatus(AfterSaleStatus.valueOf(status));
        afterSale = afterSaleRepository.save(afterSale);
        return ApiResponse.success(convertToDto(afterSale));
    }

    private AfterSaleDto convertToDto(AfterSale afterSale) {
        return AfterSaleDto.builder()
                .id(afterSale.getId())
                .orderId(afterSale.getOrder().getId())
                .userId(afterSale.getUser().getId())
                .storeId(afterSale.getStore().getId())
                .type(afterSale.getType().name())
                .status(afterSale.getStatus().name())
                .reason(afterSale.getReason())
                .amount(afterSale.getAmount())
                .createdAt(afterSale.getCreatedAt())
                .updatedAt(afterSale.getUpdatedAt())
                .build();
    }
}
