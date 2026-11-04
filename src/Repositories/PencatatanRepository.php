<?php
final class PencatatanRepository {
    public function __construct(private PDO $pdo) {}

    public function all(): array {
        $sql = 'SELECT p.id, p.tanggal, p.pakan_diberikan, p.sisa_pakan, k.nama_kolam 
                FROM pencatatan p 
                JOIN kolam k ON k.id = p.kolam_id 
                ORDER BY p.tanggal DESC';
        return $this->pdo->query($sql)->fetchAll();
    }
}