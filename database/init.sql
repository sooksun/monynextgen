-- Initial database setup for MoneyNextGen
-- Character set configuration for Thai language support

CREATE DATABASE IF NOT EXISTS monynextgen CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE monynextgen;

-- Create user if not exists (for Docker environment)
-- CREATE USER IF NOT EXISTS 'moneyuser'@'%' IDENTIFIED BY 'moneypass123';
-- GRANT ALL PRIVILEGES ON monynextgen.* TO 'moneyuser'@'%';
-- FLUSH PRIVILEGES;

-- Set default character set and collation
ALTER DATABASE monynextgen CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;