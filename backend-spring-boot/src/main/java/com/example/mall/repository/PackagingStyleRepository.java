package com.example.mall.repository;

import com.example.mall.entity.PackagingStyle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackagingStyleRepository extends JpaRepository<PackagingStyle, Long> {
    List<PackagingStyle> findByIsActiveTrueOrderBySortOrder();
}
