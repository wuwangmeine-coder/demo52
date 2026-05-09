package com.example.mall.repository;

import com.example.mall.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Map;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Category findByName(String name);
    List<Category> findByParentIsNullOrderByNameAsc();

    @Query("SELECT c.id as categoryId, COUNT(p.id) as productCount FROM Category c LEFT JOIN c.products p GROUP BY c.id")
    List<Object[]> countProductsByCategory();
}


