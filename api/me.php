<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/AuthHelper.php';

header('Content-Type: application/json; charset=utf-8');
requireLogin();

try {
    $pdo = Database::connect();
    // Hanya mengambil kolom aman (tanpa kolom password_hash)
    $stmt = $pdo->prepare('SELECT id, nama, email, role, created_at FROM users WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $_SESSION['user_id']]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Profil pengguna tidak ditemukan']);
        exit;
    }

    echo json_encode([
        'success' => true,
        'user' => $user
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal memuat profil pengguna']);
}