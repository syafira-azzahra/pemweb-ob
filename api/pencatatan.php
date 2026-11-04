<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/Repositories/PencatatanRepository.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $pdo = Database::connect();
    $repo = new PencatatanRepository($pdo);
    $data = $repo->all();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $data
    ]);
} catch (Exception $e) {
    http_response_code(500); // Penanganan error 500
    echo json_encode(['error' => 'Terjadi kesalahan pada server database.']);
}