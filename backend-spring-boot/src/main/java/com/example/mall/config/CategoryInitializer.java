package com.example.mall.config;

import com.example.mall.entity.Category;
import com.example.mall.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class CategoryInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) {
        List<String> categoriesToAdd = Arrays.asList(
                "Succulent Plants",
                "Cactaceae / Cacti",
                "Low-maintenance Plants"
        );

        for (String categoryName : categoriesToAdd) {
            Category existing = categoryRepository.findByName(categoryName);
            if (existing == null) {
                Category category = Category.builder()
                        .name(categoryName)
                        .build();
                categoryRepository.save(category);
                System.out.println("✓ Added category: " + categoryName);
            } else {
                System.out.println("○ Category already exists: " + categoryName);
            }
        }

        System.out.println("Category initialization completed!");
    }
}
