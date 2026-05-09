package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.entity.*;
import com.example.mall.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private SkuRepository skuRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<Map<String, Object>> getMerchantSummary(Long userId) {
        Optional<Store> storeOpt = storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId);
        if (storeOpt.isEmpty()) {
            Map<String, Object> summary = new HashMap<>();
            summary.put("revenue", BigDecimal.ZERO);
            summary.put("orders", 0);
            summary.put("averageOrderValue", BigDecimal.ZERO);
            summary.put("conversionRate", 0.0);
            summary.put("revenueChange", 0.0);
            summary.put("ordersChange", 0.0);
            summary.put("aovChange", 0.0);
            summary.put("conversionChange", 0.0);
            return ApiResponse.success(summary);
        }
        Store store = storeOpt.get();

        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime now = LocalDateTime.now();

        List<Order> monthlyOrders = orderRepository.findByStoreAndOrderDateBetween(store, startOfMonth, now);

        BigDecimal totalSales = monthlyOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalOrderCount = monthlyOrders.size();
        BigDecimal avgOrderAmount = totalOrderCount > 0 
                ? totalSales.divide(new BigDecimal(totalOrderCount), 2, RoundingMode.HALF_UP) 
                : BigDecimal.ZERO;

        Map<String, Object> summary = new HashMap<>();
        summary.put("revenue", totalSales);
        summary.put("orders", totalOrderCount);
        summary.put("averageOrderValue", avgOrderAmount);
        summary.put("conversionRate", 3.5); // Mocked for now
        summary.put("revenueChange", 12.5); // Mocked for now
        summary.put("ordersChange", 8.2);   // Mocked for now
        summary.put("aovChange", -2.1);     // Mocked for now
        summary.put("conversionChange", 0.4); // Mocked for now

        return ApiResponse.success(summary);
    }

    public ApiResponse<List<Map<String, Object>>> getTopProducts(Long userId, Integer limit) {
        Optional<Store> storeOpt = storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId);
        if (storeOpt.isEmpty()) {
            return ApiResponse.success(new ArrayList<>());
        }
        Store store = storeOpt.get();
        List<Object[]> results = orderItemRepository.findTopSellingSkusByStore(store, PageRequest.of(0, limit != null ? limit : 5));

        List<Map<String, Object>> topSkus = results.stream().map(result -> {
            Long skuId = (Long) result[0];
            Long totalQuantity = (Long) result[1];
            Sku sku = skuRepository.findById(skuId)
                    .orElseThrow(() -> new RuntimeException("SKU not found: " + skuId));

            Map<String, Object> map = new HashMap<>();
            map.put("id", sku.getProduct().getId());
            map.put("name", sku.getProduct().getName());
            map.put("sales", totalQuantity);
            map.put("revenue", sku.getPrice().multiply(new BigDecimal(totalQuantity)));
            map.put("image", sku.getProduct().getImages());
            return map;
        }).collect(Collectors.toList());

        return ApiResponse.success(topSkus);
    }

    public ApiResponse<List<Map<String, Object>>> getCategoryPerformance(Long userId) {
        // Mocked response for now
        List<Map<String, Object>> performance = new ArrayList<>();
        String[] categories = {"Electronics", "Clothing", "Home", "Books", "Others"};
        Double[] shares = {35.0, 25.0, 20.0, 15.0, 5.0};
        
        for (int i = 0; i < categories.length; i++) {
            Map<String, Object> map = new HashMap<>();
            map.put("category", categories[i]);
            map.put("value", shares[i]);
            performance.add(map);
        }
        return ApiResponse.success(performance);
    }

    public ApiResponse<Map<String, Object>> getCustomerInsights(Long userId) {
        // Mocked response for now
        Map<String, Object> insights = new HashMap<>();
        insights.put("newCustomers", 125);
        insights.put("returningCustomers", 450);
        insights.put("customerSatisfaction", 4.8);
        
        List<Map<String, Object>> segments = new ArrayList<>();
        String[] types = {"New", "Active", "Loyal", "At Risk"};
        Integer[] counts = {120, 300, 150, 50};
        for (int i = 0; i < types.length; i++) {
            Map<String, Object> map = new HashMap<>();
            map.put("type", types[i]);
            map.put("count", counts[i]);
            segments.add(map);
        }
        insights.put("segments", segments);
        
        return ApiResponse.success(insights);
    }

    public ApiResponse<List<Map<String, Object>>> getDailySalesTrend(Long userId) {
        Optional<Store> storeOpt = storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId);
        if (storeOpt.isEmpty()) {
            List<Map<String, Object>> trend = new ArrayList<>();
            for (int i = 0; i < 7; i++) {
                LocalDate date = LocalDate.now().minusDays(6 - i);
                Map<String, Object> map = new HashMap<>();
                map.put("date", date.toString());
                map.put("sales", BigDecimal.ZERO);
                trend.add(map);
            }
            return ApiResponse.success(trend);
        }
        Store store = storeOpt.get();
        LocalDateTime sevenDaysAgo = LocalDate.now().minusDays(6).atStartOfDay();

        List<Object[]> results = orderRepository.findDailySalesByStore(store, sevenDaysAgo);

        // Map results to dates for easier lookup
        Map<LocalDate, BigDecimal> salesByDate = new HashMap<>();
        for (Object[] result : results) {
            LocalDateTime dateTime = (LocalDateTime) result[0];
            BigDecimal amount = (BigDecimal) result[1];
            salesByDate.merge(dateTime.toLocalDate(), amount, BigDecimal::add);
        }

        // Generate list for last 7 days
        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate date = LocalDate.now().minusDays(6 - i);
            Map<String, Object> map = new HashMap<>();
            map.put("date", date.toString());
            map.put("sales", salesByDate.getOrDefault(date, BigDecimal.ZERO));
            trend.add(map);
        }

        return ApiResponse.success(trend);
    }

}
