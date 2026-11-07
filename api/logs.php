<?php
// api/logs.php

require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/Repositories/LogRepository.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $pdo = Database::connect();
    $repo = new LogRepository($pdo);
    $logs = $repo->all();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'count'   => count($logs),
        'data'    => $logs
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server database.'
    ]);
}