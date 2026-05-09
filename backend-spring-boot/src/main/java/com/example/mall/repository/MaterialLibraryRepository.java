package com.example.mall.repository;

import com.example.mall.entity.MaterialLibrary;
import com.example.mall.entity.MaterialLibrary.MaterialCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialLibraryRepository extends JpaRepository<MaterialLibrary, Long> {
    List<MaterialLibrary> findByCategoryAndIsActiveTrueOrderBySortOrder(MaterialCategory category);
    List<MaterialLibrary> findByIsActiveTrueOrderBySortOrder();
    List<MaterialLibrary> findByCategoryOrderBySortOrder(MaterialCategory category);
}
