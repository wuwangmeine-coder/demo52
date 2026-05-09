package com.example.mall.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "customization_schemes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomizationScheme {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "JSON", nullable = false)
    private String configuration;

    @Column(name = "preview_image_url")
    private String previewImageUrl;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal calculatedPrice;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SchemeStatus status = SchemeStatus.DRAFT;

    @Column(name = "share_code", unique = true)
    private String shareCode;

    @Column(name = "share_expires_at")
    private LocalDateTime shareExpiresAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum SchemeStatus {
        DRAFT, SAVED, SHARED, ORDERED
    }
}
