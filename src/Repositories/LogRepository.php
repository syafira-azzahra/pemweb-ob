<?php
declare(strict_types=1);

final class LogRepository {
    public function __construct(private PDO $pdo) {}

    // 1. READ ALL + FILTER KOLAM (Memenuhi syarat minimal 1 fitur filter)
    public function all(?int $kolamId = null): array {
        $sql = 'SELECT p.*, k.nama_kolam 
                FROM pencatatan p
                JOIN kolam k ON k.id = p.kolam_id';
        $params = [];

        if ($kolamId !== null && $kolamId > 0) {
            $sql .= ' WHERE p.kolam_id = :kolam_id';
            $params['kolam_id'] = $kolamId;
        }

        $sql .= ' ORDER BY p.tanggal DESC, p.id DESC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    // 2. READ BY ID (Untuk cek existence sebelum Update/Delete)
    public function find(int $id): ?array {
        $stmt = $this->pdo->prepare('SELECT * FROM pencatatan WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    // 3. CREATE
    public function create(array $data): int {
        $sql = 'INSERT INTO pencatatan (kolam_id, tanggal, pakan_diberikan, sisa_pakan) 
                VALUES (:kolam_id, :tanggal, :pakan_diberikan, :sisa_pakan)';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            'kolam_id' => $data['kolam_id'],
            'tanggal' => $data['tanggal'],
            'pakan_diberikan' => $data['pakan_diberikan'],
            'sisa_pakan' => $data['sisa_pakan']
        ]);
        return (int)$this->pdo->lastInsertId();
    }

    // 4. UPDATE
    public function update(int $id, array $data): bool {
        $sql = 'UPDATE pencatatan 
                SET kolam_id = :kolam_id, tanggal = :tanggal, 
                    pakan_diberikan = :pakan_diberikan, sisa_pakan = :sisa_pakan 
                WHERE id = :id';
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([
            'id' => $id,
            'kolam_id' => $data['kolam_id'],
            'tanggal' => $data['tanggal'],
            'pakan_diberikan' => $data['pakan_diberikan'],
            'sisa_pakan' => $data['sisa_pakan']
        ]);
    }

    // 5. DELETE
    public function delete(int $id): bool {
        $stmt = $this->pdo->prepare('DELETE FROM pencatatan WHERE id = :id');
        return $stmt->execute(['id' => $id]);
    }
}