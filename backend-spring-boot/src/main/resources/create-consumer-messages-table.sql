CREATE TABLE IF NOT EXISTS consumer_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    consumer_id BIGINT NOT NULL,
    merchant_id BIGINT NOT NULL,
    order_id VARCHAR(255),
    content VARCHAR(500) NOT NULL,
    sender VARCHAR(20) NOT NULL COMMENT 'consumer or merchant',
    is_read BOOLEAN DEFAULT FALSE,
    type VARCHAR(50) DEFAULT 'text',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_consumer_merchant (consumer_id, merchant_id),
    INDEX idx_consumer_id (consumer_id),
    INDEX idx_order_id (order_id),
    
    FOREIGN KEY (consumer_id) REFERENCES users(id),
    FOREIGN KEY (merchant_id) REFERENCES users(id),
    FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
