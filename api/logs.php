<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/AuthHelper.php';
header('Content-Type: application/json; charset=utf-8');

try {
    $pdo = Database::connect();
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    verifyCsrfToken();

    if ($method === 'GET') {
        requireLogin(); // <-- Semua role login boleh lihat
        $sql = 'SELECT p.id, p.kolam_id AS poolId, k.nama_kolam AS poolName, p.tanggal AS date, 
                       p.pakan_diberikan AS feedGiven, p.sisa_pakan AS feedLeft
                FROM pencatatan p
                JOIN kolam k ON k.id = p.kolam_id
                ORDER BY p.tanggal DESC, p.id DESC';
        echo json_encode(['success' => true, 'data' => $pdo->query($sql)->fetchAll()]);

    } elseif ($method === 'POST') {
        requireRole(['admin', 'keeper']); // <-- Hanya admin & keeper boleh tambah
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $poolId = (int)($raw['poolId'] ?? 0);
        $date = trim((string)($raw['date'] ?? ''));
        $feedGiven = (float)($raw['feedGiven'] ?? 0);
        $feedLeft = (float)($raw['feedLeft'] ?? 0);

        if ($poolId <= 0 || $date === '' || $feedGiven <= 0 || $feedLeft < 0 || $feedLeft > $feedGiven) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Data pencatatan pakan tidak valid']);
            exit;
        }

        $stmt = $pdo->prepare('INSERT INTO pencatatan (kolam_id, tanggal, pakan_diberikan, sisa_pakan) VALUES (:poolId, :date, :feedGiven, :feedLeft)');
        $stmt->execute(compact('poolId', 'date', 'feedGiven', 'feedLeft'));
        http_response_code(201);
        echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);

    } elseif ($method === 'PUT') {
        requireRole(['admin', 'keeper']); // <-- Hanya admin & keeper boleh edit
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $stmt = $pdo->prepare('UPDATE pencatatan SET kolam_id = :poolId, tanggal = :date, pakan_diberikan = :feedGiven, sisa_pakan = :feedLeft WHERE id = :id');
        $stmt->execute([
            'id' => $id,
            'poolId' => (int)$raw['poolId'],
            'date' => $raw['date'],
            'feedGiven' => (float)$raw['feedGiven'],
            'feedLeft' => (float)$raw['feedLeft']
        ]);
        echo json_encode(['success' => true]);

    } elseif ($method === 'DELETE') {
        requireRole(['admin']); // <-- Hanya admin boleh hapus
        $stmt = $pdo->prepare('DELETE FROM pencatatan WHERE id = :id');
        $stmt->execute(['id' => $id]);
        http_response_code(204);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Terjadi kesalahan pada server pencatatan']);
}