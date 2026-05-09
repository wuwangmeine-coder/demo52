package com.example.mall.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "consumer_messages", indexes = {
    @Index(name = "idx_consumer_merchant", columnList = "consumer_id, merchant_id"),
    @Index(name = "idx_consumer_id", columnList = "consumer_id"),
    @Index(name = "idx_order_id", columnList = "order_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsumerMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "consumer_id", nullable = false)
    private User consumer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "merchant_id", nullable = false)
    private User merchant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(nullable = false, length = 500)
    private String content;

    @Column(nullable = false, length = 20)
    private String sender; // 'consumer' or 'merchant'

    @Column(nullable = false)
    private Boolean isRead = false;

    @Column(length = 50)
    private String type; // 'text', 'system', 'order_update', 'shipping'

    @CreationTimestamp
    private LocalDateTime createdAt;
}
