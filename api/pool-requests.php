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
        requireRole(['admin']); // <-- Hanya admin yang meninjau daftar pengajuan
        $stmt = $pdo->query('SELECT id, name, commodity, note, requester, requester_role AS requesterRole, status FROM pool_requests ORDER BY id DESC');
        echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

    } elseif ($method === 'POST') {
        requireRole(['admin', 'owner', 'keeper']); // <-- Semua role login boleh mengajukan kolam baru
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $stmt = $pdo->prepare('INSERT INTO pool_requests (name, commodity, note, requester, requester_role) VALUES (:name, :commodity, :note, :requester, :role)');
        $stmt->execute([
            'name' => trim((string)($raw['name'] ?? '')),
            'commodity' => trim((string)($raw['commodity'] ?? '')),
            'note' => trim((string)($raw['note'] ?? '')),
            'requester' => trim((string)($raw['requester'] ?? 'Pengguna')),
            'role' => trim((string)($raw['requesterRole'] ?? 'Pengguna'))
        ]);
        http_response_code(201);
        echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);

    } elseif ($method === 'PUT') {
        requireRole(['admin']); // <-- Hanya admin yang boleh menyetujui/menolak
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $status = $raw['status'] ?? 'Ditolak';

        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT * FROM pool_requests WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $req = $stmt->fetch();

        if ($req) {
            $upd = $pdo->prepare('UPDATE pool_requests SET status = :status WHERE id = :id');
            $upd->execute(['status' => $status, 'id' => $id]);

            if ($status === 'Disetujui') {
                $ins = $pdo->prepare('INSERT INTO kolam (nama_kolam, commodity, created_at) VALUES (:name, :commodity, CURDATE())');
                $ins->execute(['name' => $req['name'], 'commodity' => $req['commodity']]);
            }
        }
        $pdo->commit();
        echo json_encode(['success' => true]);
    }
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal memproses pengajuan kolam']);
}