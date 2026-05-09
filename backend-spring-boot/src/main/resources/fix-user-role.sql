-- 紧急修复：将Meshuahau账号还原为消费者
-- 执行此脚本即可修复

USE flower_shop_db;

-- 将 id=1 的 Meshuahau 账号改回消费者角色
UPDATE users 
SET role = 'CONSUMER' 
WHERE id = 1 AND email = 'consumer@test.com';

-- 验证修改结果
SELECT id, email, nickname, role, avatar 
FROM users 
WHERE id = 1;

-- 确认当前所有用户的角色分布
SELECT role, COUNT(*) as count FROM users GROUP BY role;
