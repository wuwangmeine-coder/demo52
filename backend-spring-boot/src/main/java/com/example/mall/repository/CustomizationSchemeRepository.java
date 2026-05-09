package com.example.mall.repository;

import com.example.mall.entity.CustomizationScheme;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomizationSchemeRepository extends JpaRepository<CustomizationScheme, Long> {
    List<CustomizationScheme> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<CustomizationScheme> findByShareCode(String shareCode);
    List<CustomizationScheme> findByUserIdAndStatus(Long userId, CustomizationScheme.SchemeStatus status);
}
