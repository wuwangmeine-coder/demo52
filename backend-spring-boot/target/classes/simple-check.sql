-- 简化的诊断脚本 - 检查订单数据完整性
USE flower_shop_db;

-- 查看所有订单及其完整关联
SELECT 
    o.id AS order_id,
    o.user_id,
    u.email,
    u.nickname,
    u.role,
    o.status,
    o.payment_status,
    o.total_amount,
    o.order_date,
    COUNT(oi.id) AS item_count
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.user_id, u.email, u.nickname, u.role, o.status, o.payment_status, o.total_amount, o.order_date
ORDER BY o.order_date DESC;
