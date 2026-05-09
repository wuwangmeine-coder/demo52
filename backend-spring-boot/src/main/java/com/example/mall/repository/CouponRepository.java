package com.example.mall.repository;

import com.example.mall.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CouponRepository extends JpaRepository<Coupon, Long> {
    List<Coupon> findByStoreIdOrderByCreatedAtDesc(Long storeId);

    Optional<Coupon> findByIdAndStoreId(Long id, Long storeId);

    Optional<Coupon> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    List<Coupon> findByProductIdAndStatus(Long productId, String status);
}
