-- 修复：删除可能存在的损坏表并重新创建
DROP TABLE IF EXISTS consumer_messages;

CREATE TABLE consumer_messages (
    id BIGINT NOT NULL AUTO_INCREMENT,
    consumer_id BIGINT NOT NULL,
    merchant_id BIGINT NOT NULL,
    order_id VARCHAR(255),
    content VARCHAR(500) NOT NULL,
    sender VARCHAR(20) NOT NULL COMMENT 'consumer or merchant',
    is_read TINYINT(1) DEFAULT 0,
    type VARCHAR(50) DEFAULT 'text',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (id),
    INDEX idx_consumer_merchant (consumer_id, merchant_id),
    INDEX idx_consumer_id (consumer_id),
    INDEX idx_order_id (order_id),
    
    CONSTRAINT fk_consumer_message_consumer FOREIGN KEY (consumer_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_consumer_message_merchant FOREIGN KEY (merchant_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_consumer_message_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 验证表是否创建成功
SHOW CREATE TABLE consumer_messages;
