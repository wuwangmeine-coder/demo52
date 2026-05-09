package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ColorSchemeDto;
import com.example.mall.service.ColorSchemeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/color-schemes")
@CrossOrigin
public class ColorSchemeController {

    @Autowired
    private ColorSchemeService colorSchemeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ColorSchemeDto>>> getColorSchemes(
            @RequestParam(required = false) String type) {
        List<ColorSchemeDto> schemes = type != null
                ? colorSchemeService.findByType(type)
                : colorSchemeService.findAll();
        return ResponseEntity.ok(ApiResponse.success(schemes));
    }

    @GetMapping("/presets")
    public ResponseEntity<ApiResponse<List<ColorSchemeDto>>> getPresetSchemes() {
        return ResponseEntity.ok(ApiResponse.success(colorSchemeService.findPresets()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ColorSchemeDto>> getColorScheme(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(colorSchemeService.findById(id)));
    }
}
