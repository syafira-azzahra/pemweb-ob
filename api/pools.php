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
        requireLogin();
        $stmt = $pdo->query('SELECT id, nama_kolam AS name, commodity, created_at AS createdAt FROM kolam ORDER BY id ASC');
        echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

    } elseif ($method === 'POST') {
        requireRole(['admin']);
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim((string)($raw['name'] ?? ''));
        $commodity = trim((string)($raw['commodity'] ?? 'Udang Vaname'));

        if ($name === '' || $commodity === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Nama kolam dan komoditas wajib diisi']);
            exit;
        }

        $stmt = $pdo->prepare('INSERT INTO kolam (nama_kolam, commodity, created_at) VALUES (:name, :commodity, CURDATE())');
        $stmt->execute(['name' => $name, 'commodity' => $commodity]);
        $newId = (int)$pdo->lastInsertId();

        http_response_code(201);
        echo json_encode(['success' => true, 'data' => ['id' => $newId, 'name' => $name, 'commodity' => $commodity, 'createdAt' => date('Y-m-d')]]);

    } elseif ($method === 'PUT') {
        requireRole(['admin']);
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim((string)($raw['name'] ?? ''));
        $commodity = trim((string)($raw['commodity'] ?? ''));

        if (!$id || $name === '' || $commodity === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Data pembaruan kolam tidak valid']);
            exit;
        }

        $stmt = $pdo->prepare('UPDATE kolam SET nama_kolam = :name, commodity = :commodity WHERE id = :id');
        $stmt->execute(['id' => $id, 'name' => $name, 'commodity' => $commodity]);
        echo json_encode(['success' => true, 'data' => ['id' => $id, 'name' => $name, 'commodity' => $commodity]]);

    } elseif ($method === 'DELETE') {
        requireRole(['admin']);
        if (!$id || $id <= 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID kolam tidak valid']);
            exit;
        }

        $pdo->beginTransaction();

        $check = $pdo->prepare('SELECT id FROM kolam WHERE id = :id');
        $check->execute(['id' => $id]);
        if (!$check->fetch()) {
            $pdo->rollBack();
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Data kolam tidak ditemukan']);
            exit;
        }

        $delLogs = $pdo->prepare('DELETE FROM pencatatan WHERE kolam_id = :id');
        $delLogs->execute(['id' => $id]);

        $stmt = $pdo->prepare('DELETE FROM kolam WHERE id = :id');
        $stmt->execute(['id' => $id]);

        $pdo->commit();
        http_response_code(204);
    }
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Terjadi kesalahan server pada data kolam']);
}