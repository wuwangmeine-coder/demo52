CREATE TABLE IF NOT EXISTS material_library (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    category ENUM('FLOWER_TEXTURE', 'PACKAGING', 'DECORATION') NOT NULL,
    texture_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    color_hex VARCHAR(7),
    material_type VARCHAR(50),
    properties JSON,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS color_schemes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    primary_color VARCHAR(7) NOT NULL,
    secondary_color VARCHAR(7),
    accent_color VARCHAR(7),
    scheme_type ENUM('WARM', 'COOL', 'NEUTRAL', 'PASTEL', 'VIBRANT') NOT NULL,
    is_preset BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packaging_styles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    model_url VARCHAR(500),
    texture_url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    base_price DECIMAL(10,2) DEFAULT 0,
    material_type VARCHAR(50),
    available_colors JSON,
    dimensions VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customization_schemes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    name VARCHAR(200),
    description TEXT,
    configuration JSON NOT NULL,
    preview_image_url VARCHAR(500),
    calculated_price DECIMAL(10,2) NOT NULL,
    status ENUM('DRAFT', 'SAVED', 'SHARED', 'ORDERED') DEFAULT 'DRAFT',
    share_code VARCHAR(64) UNIQUE,
    share_expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO material_library (name, category, texture_url, thumbnail_url, color_hex, material_type, properties, sort_order) VALUES
('红玫瑰', 'FLOWER_TEXTURE', '/textures/flowers/rose_red.jpg', '/textures/flowers/rose_red_thumb.jpg', '#E74C3C', 'standard', '{"roughness": 0.6, "metalness": 0.1}', 1),
('白玫瑰', 'FLOWER_TEXTURE', '/textures/flowers/rose_white.jpg', '/textures/flowers/rose_white_thumb.jpg', '#FFFFFF', 'standard', '{"roughness": 0.5, "metalness": 0.05}', 2),
('粉玫瑰', 'FLOWER_TEXTURE', '/textures/flowers/rose_pink.jpg', '/textures/flowers/rose_pink_thumb.jpg', '#FFB6C1', 'standard', '{"roughness": 0.55, "metalness": 0.08}', 3),
('郁金香', 'FLOWER_TEXTURE', '/textures/flowers/tulip.jpg', '/textures/flowers/tulip_thumb.jpg', '#FF6347', 'standard', '{"roughness": 0.5, "metalness": 0.05}', 4),
('向日葵', 'FLOWER_TEXTURE', '/textures/flowers/sunflower.jpg', '/textures/flowers/sunflower_thumb.jpg', '#FFD700', 'standard', '{"roughness": 0.55, "metalness": 0.05}', 5),
('薰衣草', 'FLOWER_TEXTURE', '/textures/flowers/lavender.jpg', '/textures/flowers/lavender_thumb.jpg', '#9B59B6', 'standard', '{"roughness": 0.5, "metalness": 0.05}', 6),
('百合', 'FLOWER_TEXTURE', '/textures/flowers/lily.jpg', '/textures/flowers/lily_thumb.jpg', '#FAFAFA', 'standard', '{"roughness": 0.45, "metalness": 0.05}', 7),
('康乃馨', 'FLOWER_TEXTURE', '/textures/flowers/carnation.jpg', '/textures/flowers/carnation_thumb.jpg', '#FF69B4', 'standard', '{"roughness": 0.55, "metalness": 0.08}', 8),
('绣球花', 'FLOWER_TEXTURE', '/textures/flowers/hydrangea.jpg', '/textures/flowers/hydrangea_thumb.jpg', '#6C5CE7', 'standard', '{"roughness": 0.5, "metalness": 0.05}', 9),
('满天星', 'FLOWER_TEXTURE', '/textures/flowers/gypsophila.jpg', '/textures/flowers/gypsophila_thumb.jpg', '#F0F0F0', 'standard', '{"roughness": 0.45, "metalness": 0.03}', 10),
('丝带-缎面', 'DECORATION', '/textures/decorations/ribbon_satin.jpg', '/textures/decorations/ribbon_satin_thumb.jpg', '#C0392B', 'satin', '{"roughness": 0.3, "metalness": 0.2}', 1),
('丝带-纱质', 'DECORATION', '/textures/decorations/ribbon_tulle.jpg', '/textures/decorations/ribbon_tulle_thumb.jpg', '#FDFEFE', 'tulle', '{"roughness": 0.7, "metalness": 0.0}', 2),
('贺卡', 'DECORATION', '/textures/decorations/greeting_card.jpg', '/textures/decorations/greeting_card_thumb.jpg', '#F5F5DC', 'paper', '{"roughness": 0.8, "metalness": 0.0}', 3),
('牛皮纸', 'PACKAGING', '/textures/packaging/kraft_paper.jpg', '/textures/packaging/kraft_paper_thumb.jpg', '#C4A882', 'paper', '{"roughness": 0.85, "metalness": 0.0}', 1),
('雾面纸', 'PACKAGING', '/textures/packaging/matte_paper.jpg', '/textures/packaging/matte_paper_thumb.jpg', '#FFFFFF', 'paper', '{"roughness": 0.7, "metalness": 0.0}', 2),
('透明玻璃纸', 'PACKAGING', '/textures/packaging/cellophane.jpg', '/textures/packaging/cellophane_thumb.jpg', '#F8F8FF', 'cellophane', '{"roughness": 0.1, "metalness": 0.3}', 3);

INSERT INTO color_schemes (name, description, primary_color, secondary_color, accent_color, scheme_type, is_preset) VALUES
('暖阳', '温暖的红色和橙色搭配', '#E74C3C', '#F39C12', '#FFEAA7', 'WARM', TRUE),
('浪漫粉', '柔和的粉色系搭配', '#FFB6C1', '#FF69B4', '#FFF0F5', 'PASTEL', TRUE),
('清新绿', '自然清新的绿色搭配', '#27AE60', '#A8E6CF', '#DCEDC1', 'COOL', TRUE),
('优雅紫', '高贵典雅的紫色搭配', '#8E44AD', '#9B59B6', '#D7BDE2', 'NEUTRAL', TRUE),
('活力橙', '充满活力的橙色搭配', '#E67E22', '#F1C40F', '#FFEAA7', 'VIBRANT', TRUE);

INSERT INTO packaging_styles (name, description, model_url, texture_url, thumbnail_url, base_price, material_type, available_colors, dimensions, sort_order) VALUES
('经典花束包装', '简约优雅的花束纸包装', '/models/packaging/classic_wrap.glb', '/textures/packaging/kraft_paper.jpg', '/textures/packaging/classic_wrap_thumb.jpg', 15.00, 'paper', '["#FFFFFF", "#F5F5DC", "#C4A882", "#FFB6C1"]', '30x30x40', 1),
('礼盒装', '精致方形礼盒包装', '/models/packaging/gift_box.glb', '/textures/packaging/matte_paper.jpg', '/textures/packaging/gift_box_thumb.jpg', 28.00, 'paper', '["#FFFFFF", "#E74C3C", "#2C3E50", "#F39C12"]', '25x25x30', 2),
('手提花篮', '编织手提花篮包装', '/models/packaging/flower_basket.glb', '/textures/packaging/cellophane.jpg', '/textures/packaging/flower_basket_thumb.jpg', 35.00, 'wicker', '["#C4A882", "#8B4513", "#FFFFFF"]', '35x25x30', 3);
