package com.example.mall.repository;

import com.example.mall.entity.ColorScheme;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ColorSchemeRepository extends JpaRepository<ColorScheme, Long> {
    List<ColorScheme> findByIsPresetTrue();
    List<ColorScheme> findBySchemeType(ColorScheme.SchemeType schemeType);
}
