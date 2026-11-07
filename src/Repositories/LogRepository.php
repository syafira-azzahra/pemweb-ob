<?php
// src/Repositories/LogRepository.php

final class LogRepository {
    public function __construct(private PDO $pdo) {}

    // Mengambil seluruh data catatan pakan digabung dengan nama kolam (JOIN)
    public function all(): array {
        $sql = "SELECT l.id, p.name AS pool_name, p.commodity, l.record_date, 
                       l.feed_given, l.feed_left, l.status, l.created_at
                FROM feeding_logs l
                JOIN pools p ON p.id = l.pool_id
                ORDER BY l.record_date DESC";
                
        return $this->pdo->query($sql)->fetchAll();
    }
}