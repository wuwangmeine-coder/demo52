package com.example.mall.repository;

import com.example.mall.entity.OrderItem;
import com.example.mall.entity.Store;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi.sku.id, SUM(oi.quantity) as totalQuantity FROM OrderItem oi " +
           "WHERE oi.order.store = :store " +
           "GROUP BY oi.sku.id " +
           "ORDER BY totalQuantity DESC")
    List<Object[]> findTopSellingSkusByStore(@Param("store") Store store, Pageable pageable);
}
