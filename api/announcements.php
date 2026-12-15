<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Makassar');
header('Content-Type: application/json; charset=utf-8');

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/AuthHelper.php';

function getAnnouncementColumns(PDO $pdo): array
{
    $stmt = $pdo->query("SHOW COLUMNS FROM announcements");
    $cols = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if (!empty($row['Field'])) {
            $cols[(string) $row['Field']] = true;
        }
    }
    return $cols;
}

try {
    $pdo = Database::connect();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $columns = getAnnouncementColumns($pdo);

    if ($method === 'GET') {
        requireLogin();

        $hasEventDate = isset($columns['event_date']);
        $hasCategory = isset($columns['category']);
        $hasCreatedAt = isset($columns['created_at']);

        $eventDateSelect = $hasEventDate
            ? "event_date AS eventDate"
            : ($hasCreatedAt ? "DATE(created_at) AS eventDate" : "NULL AS eventDate");
        $categorySelect = $hasCategory ? "category" : "'Umum' AS category";
        $createdAtSelect = $hasCreatedAt ? "created_at AS createdAt" : "NULL AS createdAt";
        $orderBy = $hasEventDate && $hasCreatedAt
            ? "COALESCE(event_date, DATE(created_at)) ASC, id DESC"
            : ($hasEventDate ? "event_date ASC, id DESC" : "id DESC");

        $stmt = $pdo->query("
            SELECT
                id,
                title,
                {$eventDateSelect},
                {$categorySelect},
                content,
                {$createdAtSelect}
            FROM announcements
            ORDER BY {$orderBy}
        ");
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'items' => $items
        ]);
        exit;
    }

    if ($method === 'POST') {
        requireLogin();
        requireRole(['admin', 'owner']);
        verifyCsrfToken();

        $raw = file_get_contents('php://input');
        $data = json_decode($raw ?: '[]', true);
        if (!is_array($data)) {
            $data = $_POST;
        }

        $title = trim((string) ($data['title'] ?? ''));
        $eventDate = trim((string) ($data['eventDate'] ?? ''));
        $category = trim((string) ($data['category'] ?? 'Umum'));
        $content = trim((string) ($data['content'] ?? ''));

        if ($title === '' || $eventDate === '' || $content === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Judul, tanggal kegiatan, dan catatan wajib diisi.']);
            exit;
        }

        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $eventDate)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Format tanggal tidak valid.']);
            exit;
        }

        $allowedCategories = ['Panen', 'Perawatan & Perbaikan', 'Gajian', 'Kualitas Air', 'Umum'];
        if (!in_array($category, $allowedCategories, true)) {
            $category = 'Umum';
        }

        $user = function_exists('currentUser') ? currentUser() : null;
        $userId = (is_array($user) && isset($user['id']) && is_numeric($user['id'])) ? (int) $user['id'] : null;

        $insertCols = ['title'];
        $placeholders = [':title'];
        $params = [':title' => mb_substr($title, 0, 120)];

        if (isset($columns['event_date'])) {
            $insertCols[] = 'event_date';
            $placeholders[] = ':event_date';
            $params[':event_date'] = $eventDate;
        }

        if (isset($columns['category'])) {
            $insertCols[] = 'category';
            $placeholders[] = ':category';
            $params[':category'] = $category;
        }

        $insertCols[] = 'content';
        $placeholders[] = ':content';
        $params[':content'] = mb_substr($content, 0, 1000);

        if (isset($columns['created_by']) && $userId !== null && $userId > 0) {
            $insertCols[] = 'created_by';
            $placeholders[] = ':created_by';
            $params[':created_by'] = $userId;
        }

        $sql = sprintf(
            "INSERT INTO announcements (%s) VALUES (%s)",
            implode(', ', $insertCols),
            implode(', ', $placeholders)
        );
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        echo json_encode([
            'success' => true,
            'id' => (int) $pdo->lastInsertId(),
            'message' => 'Jadwal dan pengumuman berhasil diterbitkan.'
        ]);
        exit;
    }

    if ($method === 'DELETE') {
        requireLogin();
        requireRole(['admin', 'owner']);
        verifyCsrfToken();

        $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID pengumuman tidak valid.']);
            exit;
        }

        $stmt = $pdo->prepare("DELETE FROM announcements WHERE id = :id");
        $stmt->execute([':id' => $id]);

        echo json_encode([
            'success' => true,
            'message' => 'Jadwal berhasil dihapus.'
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method tidak diizinkan']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Terjadi kesalahan pada server pengumuman.']);
}