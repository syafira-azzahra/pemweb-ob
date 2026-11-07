DROP TABLE IF EXISTS feeding_logs;
DROP TABLE IF EXISTS pools;

CREATE TABLE pools (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    commodity VARCHAR(100) NOT NULL, -- Contoh: Udang Vaname, Ikan Bandeng
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feeding_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pool_id BIGINT UNSIGNED NOT NULL,
    record_date DATE NOT NULL,
    feed_given DECIMAL(10,2) NOT NULL,
    feed_left DECIMAL(10,2) NOT NULL,  
    status VARCHAR(50) NOT NULL,       
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_logs_pool FOREIGN KEY (pool_id) REFERENCES pools(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO pools (name, commodity) VALUES 
('Kolam Alpha', 'Udang Vaname'),
('Kolam Beta', 'Ikan Bandeng'),
('Kolam Gamma', 'Udang Vaname');

INSERT INTO feeding_logs (pool_id, record_date, feed_given, feed_left, status) VALUES 
(1, '2026-10-03', 50.00, 5.00, 'Optimal'),
(2, '2026-10-03', 40.00, 12.00, 'Waspada'),
(3, '2026-10-03', 60.00, 2.00, 'Optimal');