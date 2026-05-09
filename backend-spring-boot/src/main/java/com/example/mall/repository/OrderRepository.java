package com.example.mall.repository;

import com.example.mall.entity.Order;
import com.example.mall.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findByUserId(Long userId);
    List<Order> findByStoreId(Long storeId);
    List<Order> findByStoreIdAndStatus(Long storeId, com.example.mall.entity.OrderStatus status);
    List<Order> findByStoreAndOrderDateBetween(Store store, LocalDateTime start, LocalDateTime end);

    @Query("SELECT o.orderDate, SUM(o.totalAmount) FROM Order o " +
           "WHERE o.store = :store AND o.orderDate >= :start " +
           "GROUP BY o.orderDate")
    List<Object[]> findDailySalesByStore(@Param("store") Store store, @Param("start") LocalDateTime start);
}
