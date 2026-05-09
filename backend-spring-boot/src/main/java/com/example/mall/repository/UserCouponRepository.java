package com.example.mall.repository;

import com.example.mall.entity.UserCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserCouponRepository extends JpaRepository<UserCoupon, Long> {
    List<UserCoupon> findByUserIdAndStatusOrderByClaimedAtDesc(Long userId, String status);

    List<UserCoupon> findByUserIdOrderByClaimedAtDesc(Long userId);

    Optional<UserCoupon> findByUserIdAndCouponId(Long userId, Long couponId);

    boolean existsByUserIdAndCouponId(Long userId, Long couponId);

    List<UserCoupon> findByCouponId(Long couponId);
}
