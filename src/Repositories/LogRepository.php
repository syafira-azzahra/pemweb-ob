<?php
declare(strict_types=1);

final class LogRepository {
    public function __construct(private PDO $pdo) {}

    public function all(): array {
        $sql = 'SELECT p.*, k.nama_kolam
                FROM pencatatan p
                JOIN kolam k ON k.id = p.kolam_id
                ORDER BY p.id DESC';
        return $this->pdo->query($sql)->fetchAll();
    }
}