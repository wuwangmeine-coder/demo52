-- 正确的数据修复脚本：使用现有商家账号关联商品
-- ⚠️ 绝对不会修改任何用户的角色！

USE flower_shop_db;

-- ============================================
-- 第一步：检查现有数据状态
-- ============================================

SELECT '=== 当前用户角色分布 ===' as info;
SELECT role, COUNT(*) as count FROM users GROUP BY role;

SELECT '=== 现有商家账号 ===' as info;
SELECT id, email, nickname, avatar, created_at 
FROM users 
WHERE role = 'MERCHANT';

SELECT '=== 现有的Stores ===' as info;
SELECT s.id, s.name, s.merchant_id, u.nickname as merchant_name, u.avatar
FROM stores s
LEFT JOIN users u ON s.merchant_id = u.id;

SELECT '=== 商品的store_id情况 ===' as info;
SELECT 
    COUNT(*) as total_products,
    SUM(CASE WHEN store_id IS NOT NULL THEN 1 ELSE 0 END) as has_store,
    SUM(CASE WHEN store_id IS NULL THEN 1 ELSE 0 END) as no_store
FROM products;

-- ============================================
-- 第二步：为每个商家创建Store（如果还没有的话）
-- ============================================

-- 为所有没有Store的MERCHANT用户创建默认Store
INSERT IGNORE INTO stores (merchant_id, name, description, status, created_at)
SELECT 
    id,
    CONCAT(nickname, '\'s Store'),
    CONCAT('Welcome to ', nickname, '\'s store!'),
    'ACTIVE',
    NOW()
FROM users
WHERE role = 'MERCHANT'
AND id NOT IN (SELECT merchant_id FROM stores);

-- ============================================
-- 第三步：将商品关联到商家的Store
-- ============================================

-- 方案A：如果商品完全没有store_id，分配给第一个活跃的商家Store
UPDATE products p
INNER JOIN (
    SELECT MIN(id) as target_store_id 
    FROM stores 
    WHERE status = 'ACTIVE'
) first_store ON 1=1
SET p.store_id = first_store.target_store_id
WHERE p.store_id IS NULL;

-- ============================================
-- 第四步：验证修复结果
-- ============================================

SELECT '=== 修复完成后的验证 ===' as info;

SELECT '✅ 商品-店铺-商家关联关系' as info;
SELECT 
    p.id as product_id,
    LEFT(p.name, 30) as product_name,
    p.store_id,
    s.name as store_name,
    u.nickname as merchant_name,
    u.avatar as merchant_avatar,
    u.email as merchant_email
FROM products p
LEFT JOIN stores s ON p.store_id = s.id
LEFT JOIN users u ON s.merchant_id = u.id
LIMIT 15;

SELECT '📊 最终统计' as info;
SELECT 
    COUNT(*) as total_products,
    SUM(CASE WHEN store_id IS NOT NULL THEN 1 ELSE 0 END) as products_linked_to_store,
    SUM(CASE WHEN store_id IS NULL THEN 1 ELSE 0 END) as orphan_products,
    (SELECT COUNT(*) FROM stores WHERE status = 'ACTIVE') as active_stores,
    (SELECT COUNT(*) FROM users WHERE role = 'MERCHANT') as total_merchants
FROM products;

SELECT '⚠️ 重要提醒' as info;
SELECT '此脚本不会修改任何用户的role字段！只建立Product->Store->Merchant的正确关联关系。' as message;
