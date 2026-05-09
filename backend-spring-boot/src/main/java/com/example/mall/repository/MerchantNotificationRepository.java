package com.example.mall.repository;

import com.example.mall.entity.MerchantNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MerchantNotificationRepository extends JpaRepository<MerchantNotification, Long> {
    @EntityGraph(attributePaths = {"consumer", "order"})
    List<MerchantNotification> findByMerchantIdOrderByCreatedAtDesc(Long merchantId);

    List<MerchantNotification> findByMerchantIdAndIsReadFalseOrderByCreatedAtDesc(Long merchantId);

    long countByMerchantIdAndIsReadFalse(Long merchantId);
}
