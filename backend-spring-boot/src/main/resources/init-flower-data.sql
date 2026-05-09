-- 花卉商店数据库初始化脚本
-- 清理旧数据并插入花卉相关的分类和品牌

USE flower_shop_db;

-- 1. 清空现有的错误分类数据
DELETE FROM categories;
ALTER TABLE categories AUTO_INCREMENT = 1;

-- 2. 插入花卉分类（主分类）
INSERT INTO categories (name, parent_id) VALUES
('Fresh Flowers', NULL),
('Potted Plants', NULL),
('Dried Flowers', NULL),
('Artificial Flowers', NULL),
('Flower Accessories', NULL),
('Seeds & Bulbs', NULL),
('Gift Sets', NULL);

-- 3. 插入子分类（可选，如果需要更详细的分类）
-- Fresh Flowers 子分类
INSERT INTO categories (name, parent_id) VALUES
('Roses', 1),
('Lilies', 1),
('Tulips', 1),
('Orchids', 1),
('Sunflowers', 1),
('Carnations', 1),
('Mixed Bouquets', 1),
('Seasonal Flowers', 1);

-- Potted Plants 子分类
INSERT INTO categories (name, parent_id) VALUES
('Succulents', 2),
('Foliage Plants', 2),
('Flowering Plants', 2),
('Bonsai', 2),
('Indoor Plants', 2),
('Outdoor Plants', 2),
('Hanging Plants', 2);

-- Dried Flowers 子分类
INSERT INTO categories (name, parent_id) VALUES
('Dried Bouquets', 3),
('Dried Wreaths', 3),
('Potpourri', 3),
('Pressed Flowers', 3);

-- Artificial Flowers 子分类
INSERT INTO categories (name, parent_id) VALUES
('Silk Flowers', 4),
('Plastic Flowers', 4),
('Artificial Plants', 4),
('Flower Arrangements', 4);

-- Flower Accessories 子分类
INSERT INTO categories (name, parent_id) VALUES
('Vases & Pots', 5),
('Flower Tools', 5),
('Ribbons & Wrapping', 5),
('Floral Foam', 5),
('Water Beads', 5);

-- Seeds & Bulbs 子分类
INSERT INTO categories (name, parent_id) VALUES
('Flower Seeds', 6),
('Bulbs & Tubers', 6),
('Herb Seeds', 6),
('Vegetable Seeds', 6);

-- Gift Sets 子分类
INSERT INTO categories (name, parent_id) VALUES
('Birthday Sets', 7),
('Anniversary Sets', 7),
('Sympathy Sets', 7),
('Thank You Sets', 7),
('Holiday Sets', 7);

-- 4. 创建品牌表（如果不存在）
CREATE TABLE IF NOT EXISTS brands (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. 插入花卉品牌数据
INSERT INTO brands (name, description, active) VALUES
('Blooming Garden', 'Premium fresh flowers from local gardens', TRUE),
('Green Thumb Nursery', 'Expertly grown potted plants and succulents', TRUE),
('Petals & Stems', 'Artistic dried flower arrangements', TRUE),
('Eternal Blooms', 'High-quality artificial flowers', TRUE),
('FloraCraft', 'Professional flower accessories and tools', TRUE),
('Seed Haven', 'Heirloom seeds and rare bulbs', TRUE),
('Bloom Box Co.', 'Curated gift sets for every occasion', TRUE),
('Garden of Eden', 'Exotic and rare flower varieties', TRUE),
('Wildflower Farms', 'Sustainable wild-harvested flowers', TRUE),
('Botanical Beauty', 'Luxury floral arrangements and gifts', TRUE);

-- 6. 验证数据
SELECT 'Categories' as type, COUNT(*) as count FROM categories;
SELECT 'Brands' as type, COUNT(*) as count FROM brands;

SELECT * FROM categories WHERE parent_id IS NULL;
SELECT * FROM brands;
