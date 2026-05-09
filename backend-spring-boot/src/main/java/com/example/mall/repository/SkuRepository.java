package com.example.mall.repository;

import com.example.mall.entity.Sku;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SkuRepository extends JpaRepository<Sku, Long> {
    Optional<Sku> findBySkuCode(String skuCode);

    @Query("SELECT s FROM Sku s WHERE s.product.store.id = :storeId")
    List<Sku> findByProductStoreId(@Param("storeId") Long storeId);

    @Query("SELECT s FROM Sku s WHERE s.product.store.id = :storeId AND s.stockQuantity <= s.lowStockThreshold")
    List<Sku> findByProductStoreIdAndStockQuantityLessThanEqual(@Param("storeId") Long storeId);

    @Modifying
    @Query("UPDATE Sku s SET s.stockQuantity = s.stockQuantity - :qty WHERE s.id = :id AND s.stockQuantity >= :qty")
    int decrementStockAtomic(@Param("id") Long id, @Param("qty") Integer qty);
}
