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
        requireLogin(); // <-- Semua role login boleh baca pengumuman
        $stmt = $pdo->query('SELECT id, title, content, created_at AS createdAt FROM announcements ORDER BY id DESC');
        echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

    } elseif ($method === 'POST') {
        requireRole(['admin']); // <-- Hanya admin boleh terbitkan pengumuman
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $title = trim((string)($raw['title'] ?? ''));
        $content = trim((string)($raw['content'] ?? ''));

        if ($title === '' || $content === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Judul dan isi pengumuman wajib diisi']);
            exit;
        }

        $stmt = $pdo->prepare('INSERT INTO announcements (title, content) VALUES (:title, :content)');
        $stmt->execute(['title' => $title, 'content' => $content]);
        http_response_code(201);
        echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);

    } elseif ($method === 'DELETE') {
        requireRole(['admin']); // <-- Hanya admin boleh hapus pengumuman
        $stmt = $pdo->prepare('DELETE FROM announcements WHERE id = :id');
        $stmt->execute(['id' => $id]);
        http_response_code(204);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal memproses pengumuman']);
}