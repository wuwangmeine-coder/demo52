package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.entity.Brand;
import com.example.mall.entity.Category;
import com.example.mall.repository.BrandRepository;
import com.example.mall.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/filters")
@CrossOrigin
public class FilterController {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCategories() {
        List<Category> categories = categoryRepository.findByParentIsNullOrderByNameAsc();

        Map<Long, Long> categoryCountMap = new HashMap<>();
        List<Object[]> counts = categoryRepository.countProductsByCategory();
        counts.forEach(row -> categoryCountMap.put((Long) row[0], (Long) row[1]));

        List<Map<String, Object>> categoryList = categories.stream().map(cat -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", cat.getId());
            map.put("name", cat.getName());
            map.put("count", categoryCountMap.getOrDefault(cat.getId(), 0L));
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(categoryList));
    }

    @GetMapping("/brands")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getBrands() {
        List<Brand> brands = brandRepository.findByActiveTrueOrderByNameAsc();

        List<Map<String, Object>> brandList = brands.stream().map(brand -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", brand.getId());
            map.put("name", brand.getName());
            map.put("logoUrl", brand.getLogoUrl() != null ? brand.getLogoUrl() : "");
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(brandList));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllFilters() {
        List<Category> categories = categoryRepository.findByParentIsNullOrderByNameAsc();
        List<Brand> brands = brandRepository.findByActiveTrueOrderByNameAsc();

        Map<Long, Long> categoryCountMap = new HashMap<>();
        List<Object[]> categoryCounts = categoryRepository.countProductsByCategory();
        categoryCounts.forEach(row -> categoryCountMap.put((Long) row[0], (Long) row[1]));

        Map<Long, Long> brandCountMap = new HashMap<>();
        List<Object[]> brandCounts = brandRepository.countProductsByBrand();
        brandCounts.forEach(row -> brandCountMap.put((Long) row[0], (Long) row[1]));

        List<Map<String, Object>> categoryList = categories.stream().map(cat -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", cat.getId());
            map.put("name", cat.getName());
            map.put("count", categoryCountMap.getOrDefault(cat.getId(), 0L));
            return map;
        }).collect(Collectors.toList());

        List<Map<String, Object>> brandList = brands.stream().map(brand -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", brand.getId());
            map.put("name", brand.getName());
            map.put("logoUrl", brand.getLogoUrl() != null ? brand.getLogoUrl() : "");
            map.put("count", brandCountMap.getOrDefault(brand.getId(), 0L));
            return map;
        }).collect(Collectors.toList());

        Map<String, Object> filters = new HashMap<>();
        filters.put("categories", categoryList);
        filters.put("brands", brandList);

        return ResponseEntity.ok(ApiResponse.success(filters));
    }
}
