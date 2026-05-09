package com.example.mall.repository;

import com.example.mall.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StoreRepository extends JpaRepository<Store, Long> {
    Optional<Store> findFirstByMerchantIdOrderByCreatedAtDesc(Long merchantId);
    List<Store> findAllByMerchantIdOrderByCreatedAtDesc(Long merchantId);
    Optional<Store> findByIdAndMerchantId(Long id, Long merchantId);
    long countByMerchantId(Long merchantId);
}
