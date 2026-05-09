package com.example.mall.repository;

import com.example.mall.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    Optional<CartItem> findByUserIdAndSkuId(Long userId, Long skuId);
    void deleteByUserId(Long userId);
}
