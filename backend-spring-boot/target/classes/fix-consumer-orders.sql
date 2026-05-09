-- 诊断并修复消费者订单显示问题
-- 问题：消费者在 My Orders 页面看不到自己的订单，但商家能在 Messages 页面看到

USE flower_shop_db;

-- =====================================================
-- 第一步：诊断问题
-- =====================================================

-- 1. 查看所有订单及其用户关联情况
SELECT '=== 所有订单及其用户关联 ===' AS step;
SELECT 
    o.id AS order_id,
    o.user_id,
    u.email AS user_email,
    u.nickname AS user_nickname,
    u.role AS user_role,
    o.status,
    o.total_amount,
    o.order_date,
    CASE 
        WHEN o.user_id IS NULL THEN '❌ USER_ID_IS_NULL'
        WHEN u.id IS NULL THEN '❌ USER_NOT_FOUND'
        ELSE '✅ OK'
    END AS status_check
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
ORDER BY o.order_date DESC;

-- 2. 通过 merchant_notifications 表查看实际的消费者信息
SELECT '=== 商家通知中的订单-消费者关联 ===' AS step;
SELECT DISTINCT
    mn.order_id,
    mn.consumer_id,
    u.email AS consumer_email,
    u.nickname AS consumer_nickname,
    u.role AS consumer_role,
    mn.merchant_id,
    m.email AS merchant_email
FROM merchant_notifications mn
LEFT JOIN users u ON mn.consumer_id = u.id
LEFT JOIN users m ON mn.merchant_id = m.id
WHERE mn.order_id IS NOT NULL
ORDER BY mn.created_at DESC;

-- 3. 对比：orders表的user_id vs merchant_notifications表的consumer_id
SELECT '=== 订单用户ID对比 ===' AS step;
SELECT 
    o.id AS order_id,
    o.user_id AS orders_table_user_id,
    mn.consumer_id AS notifications_consumer_id,
    CASE 
        WHEN o.user_id = mn.consumer_id THEN '✅ MATCH'
        WHEN o.user_id IS NULL THEN '❌ ORDER_HAS_NO_USER'
        ELSE '⚠️ MISMATCH'
    END AS match_status
FROM orders o
LEFT JOIN merchant_notifications mn ON o.id = mn.order_id
WHERE o.id IN (SELECT DISTINCT order_id FROM merchant_notifications WHERE order_id IS NOT NULL);

-- =====================================================
-- 第二步：修复数据
-- =====================================================

-- 4. 修复：通过 merchant_notifications 表更新 orders 表的 user_id
SELECT '=== 开始修复订单用户关联 ===' AS step;

UPDATE orders o
INNER JOIN (
    SELECT DISTINCT 
        mn.order_id,
        mn.consumer_id
    FROM merchant_notifications mn
    WHERE mn.order_id IS NOT NULL 
    AND mn.consumer_id IS NOT NULL
) mn_data ON o.id = mn_data.order_id
SET o.user_id = mn_data.consumer_id
WHERE o.user_id IS NULL 
   OR o.user_id != mn_data.consumer_id;

-- 5. 验证修复结果
SELECT '=== 修复后的订单用户关联 ===' AS step;
SELECT 
    o.id AS order_id,
    o.user_id,
    u.email AS user_email,
    u.nickname AS user_nickname,
    u.role AS user_role,
    o.status,
    CASE 
        WHEN o.user_id IS NULL THEN '❌ STILL_NULL'
        WHEN u.id IS NULL THEN '❌ USER_DELETED'
        ELSE '✅ FIXED'
    END AS fix_status
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
ORDER BY o.order_date DESC;

-- 6. 统计修复结果
SELECT '=== 修复统计 ===' AS step;
SELECT 
    COUNT(*) AS total_orders,
    SUM(CASE WHEN user_id IS NOT NULL THEN 1 ELSE 0 END) AS orders_with_user,
    SUM(CASE WHEN user_id IS NULL THEN 1 ELSE 0 END) AS orders_without_user
FROM orders;

-- =====================================================
-- 第三步：验证特定消费者的订单
-- =====================================================

-- 7. 查看第一个消费者账号的所有订单（假设 Meihuhau 是第一个消费者）
SELECT '=== 消费者 Meihuhau 的订单 ===' AS step;
SELECT 
    o.id AS order_id,
    o.status,
    o.payment_status,
    o.total_amount,
    o.order_date,
    COUNT(oi.id) AS item_count
FROM orders o
JOIN users u ON o.user_id = u.id
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE u.nickname LIKE '%Meihuhau%' OR u.email LIKE '%meihuhau%'
GROUP BY o.id, o.status, o.payment_status, o.total_amount, o.order_date
ORDER BY o.order_date DESC;

SELECT '=== 诊断和修复完成！===' AS final_step;
SELECT '如果消费者还是看不到订单，请刷新页面或重新登录。' AS note;
