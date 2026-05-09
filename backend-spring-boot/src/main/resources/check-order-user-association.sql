-- 检查订单表中的用户关联情况
USE flower_shop_db;

-- 1. 查看所有订单及其关联的用户信息
SELECT 
    o.id AS order_id,
    o.user_id,
    u.email AS user_email,
    u.nickname AS user_nickname,
    u.role AS user_role,
    o.status,
    o.payment_status,
    o.order_date
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
ORDER BY o.order_date DESC
LIMIT 20;

-- 2. 统计每个用户的订单数量
SELECT 
    o.user_id,
    u.email AS user_email,
    u.nickname AS user_nickname,
    u.role AS user_role,
    COUNT(*) AS order_count
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
GROUP BY o.user_id, u.email, u.nickname, u.role;

-- 3. 检查是否有订单没有关联到用户（user_id为NULL或不存在）
SELECT 
    o.id AS order_id,
    o.user_id,
    CASE 
        WHEN o.user_id IS NULL THEN 'USER_ID_IS_NULL'
        WHEN NOT EXISTS (SELECT 1 FROM users WHERE id = o.user_id) THEN 'USER_NOT_FOUND'
        ELSE 'OK'
    END AS status_check
FROM orders o
WHERE o.user_id IS NULL OR NOT EXISTS (SELECT 1 FROM users WHERE id = o.user_id);

-- 4. 查看当前登录的消费者账号信息（假设第一个账号是消费者）
SELECT 
    id,
    email,
    nickname,
    role,
    created_at
FROM users 
WHERE role = 'CONSUMER'
ORDER BY created_at ASC
LIMIT 5;
