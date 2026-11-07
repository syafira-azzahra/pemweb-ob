<?php
class LogRepository {
    private $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    public function getAll() {
        $sql = "SELECT p.id, k.nama_kolam, p.tanggal, p.pakan_diberikan, p.sisa_pakan 
                FROM pencatatan p JOIN kolam k ON p.kolam_id = k.id";
        return $this->pdo->query($sql)->fetchAll();
    }

    public function getByKolamId($kolam_id) {
        $sql = "SELECT p.id, k.nama_kolam, p.tanggal, p.pakan_diberikan, p.sisa_pakan 
                FROM pencatatan p JOIN kolam k ON p.kolam_id = k.id 
                WHERE p.kolam_id = :kolam_id";
        
        $stmt = $this->pdo->prepare($sql); 
        $stmt->execute(['kolam_id' => $kolam_id]); 
        
        return $stmt->fetchAll(); 
    }
}