package com.example.mall.repository;

import com.example.mall.entity.AfterSale;
import com.example.mall.entity.Store;
import com.example.mall.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AfterSaleRepository extends JpaRepository<AfterSale, Long> {
    List<AfterSale> findByUserOrderByCreatedAtDesc(User user);
    List<AfterSale> findByStoreOrderByCreatedAtDesc(Store store);
}
