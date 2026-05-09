package com.example.mall.repository;

import com.example.mall.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Brand findByName(String name);
    List<Brand> findByActiveTrueOrderByNameAsc();

    @Query("SELECT b.id as brandId, COUNT(p.id) as productCount FROM Brand b LEFT JOIN b.products p GROUP BY b.id")
    List<Object[]> countProductsByBrand();
}

