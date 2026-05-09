package com.example.mall.repository;

import com.example.mall.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByStoreId(Long storeId);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.store s LEFT JOIN FETCH s.merchant LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand LEFT JOIN FETCH p.skus WHERE (p.status IS NULL OR p.status <> 'DELETED')")
    List<Product> findAllWithAssociations();

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.store s LEFT JOIN FETCH s.merchant LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand LEFT JOIN FETCH p.skus WHERE p.id = :id AND (p.status IS NULL OR p.status <> 'DELETED')")
    Optional<Product> findByIdWithAssociations(@Param("id") Long id);
}
