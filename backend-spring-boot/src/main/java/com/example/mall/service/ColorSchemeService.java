package com.example.mall.service;

import com.example.mall.dto.ColorSchemeDto;
import com.example.mall.entity.ColorScheme;
import com.example.mall.repository.ColorSchemeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ColorSchemeService {

    @Autowired
    private ColorSchemeRepository colorSchemeRepository;

    public List<ColorSchemeDto> findAll() {
        return colorSchemeRepository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ColorSchemeDto> findPresets() {
        return colorSchemeRepository.findByIsPresetTrue()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ColorSchemeDto> findByType(String schemeType) {
        ColorScheme.SchemeType type = ColorScheme.SchemeType.valueOf(schemeType);
        return colorSchemeRepository.findBySchemeType(type)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public ColorSchemeDto findById(Long id) {
        ColorScheme scheme = colorSchemeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Color scheme not found with id: " + id));
        return toDto(scheme);
    }

    private ColorSchemeDto toDto(ColorScheme entity) {
        return ColorSchemeDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .description(entity.getDescription())
                .primaryColor(entity.getPrimaryColor())
                .secondaryColor(entity.getSecondaryColor())
                .accentColor(entity.getAccentColor())
                .schemeType(entity.getSchemeType().name())
                .isPreset(entity.getIsPreset())
                .build();
    }
}
