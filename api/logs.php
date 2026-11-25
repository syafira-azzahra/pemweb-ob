<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/Repositories/LogRepository.php';

header('Content-Type: application/json; charset=utf-8');

function sendError(int $status, string $code, string $message, array $fields = []): void {
    http_response_code($status);
    echo json_encode([
        'success' => false,
        'error' => [
            'code' => $code,
            'message' => $message,
            'fields' => $fields
        ]
    ]);
    exit;
}

function validateInput(array $input): array {
    $errors = [];
    $kolamId = filter_var($input['kolam_id'] ?? null, FILTER_VALIDATE_INT);
    $tanggal = trim((string)($input['tanggal'] ?? ''));
    $pakan = filter_var($input['pakan_diberikan'] ?? null, FILTER_VALIDATE_FLOAT);
    $sisa = filter_var($input['sisa_pakan'] ?? null, FILTER_VALIDATE_FLOAT);

    if ($kolamId === false || $kolamId <= 0) $errors['kolam_id'] = 'Kolam wajib dipilih';
    if ($tanggal === '') $errors['tanggal'] = 'Tanggal wajib diisi';
    if ($pakan === false || $pakan < 0) $errors['pakan_diberikan'] = 'Jumlah pakan tidak valid (minimal 0)';
    if ($sisa === false || $sisa < 0) $errors['sisa_pakan'] = 'Sisa pakan tidak valid (minimal 0)';

    if (!empty($errors)) {
        sendError(422, 'VALIDATION_ERROR', 'Input data tidak valid', $errors);
    }

    return [
        'kolam_id' => $kolamId,
        'tanggal' => $tanggal,
        'pakan_diberikan' => $pakan,
        'sisa_pakan' => $sisa
    ];
}

try {
    $pdo = Database::connect();
    $repo = new LogRepository($pdo);
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;

    if ($method === 'GET') {
        if ($id) {
            $item = $repo->find($id);
            if (!$item) sendError(404, 'NOT_FOUND', 'Data pencatatan tidak ditemukan');
            echo json_encode(['success' => true, 'data' => $item]);
        } else {
            $filterKolam = isset($_GET['kolam_id']) ? (int)$_GET['kolam_id'] : null;
            echo json_encode(['success' => true, 'data' => $repo->all($filterKolam)]);
        }
    } elseif ($method === 'POST') {
        $raw = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $valid = validateInput($raw);
        $newId = $repo->create($valid);
        http_response_code(201);
        echo json_encode(['success' => true, 'data' => $repo->find($newId)]);
    } elseif ($method === 'PUT' || $method === 'PATCH') {
        if (!$id || !$repo->find($id)) sendError(404, 'NOT_FOUND', 'Data yang akan diubah tidak ditemukan');
        $raw = json_decode(file_get_contents('php://input'), true) ?? [];
        $valid = validateInput($raw);
        $repo->update($id, $valid);
        echo json_encode(['success' => true, 'data' => $repo->find($id)]);
    } elseif ($method === 'DELETE') {
        if (!$id || !$repo->find($id)) sendError(404, 'NOT_FOUND', 'Data yang akan dihapus tidak ditemukan');
        $repo->delete($id);
        http_response_code(204);
    } else {
        sendError(405, 'METHOD_NOT_ALLOWED', 'Metode HTTP tidak didukung');
    }
} catch (Throwable $e) {
    // Error internal disembunyikan dari client sesuai prinsip keamanan modul
    sendError(500, 'INTERNAL_ERROR', 'Terjadi kesalahan internal pada server');
}