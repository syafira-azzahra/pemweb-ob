<?php
declare(strict_types=1);

function startSecureSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function getCsrfToken(): string {
    startSecureSession();
    return $_SESSION['csrf_token'];
}

// Memblokir seluruh metode tulis (POST, PUT, DELETE) untuk sesi peran Demo (Read-Only)
function blockDemoWrite(): void {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }

    $isDemo = !empty($_SESSION['is_demo']) || (($_SESSION['email'] ?? '') === 'demo@sijagatambak.local');
    $script = basename($_SERVER['SCRIPT_NAME'] ?? '');

    if ($isDemo && $script !== 'logout.php') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error' => 'Mode Demo (Read-Only): Anda hanya dapat melihat data dan tidak dapat menambah, mengubah, atau menghapus data.',
            'message' => 'Mode Demo (Read-Only): Anda hanya dapat melihat data dan tidak dapat menambah, mengubah, atau menghapus data.'
        ]);
        exit;
    }
}

function verifyCsrfToken(): void {
    startSecureSession();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }
    blockDemoWrite();
    $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    if ($sessionToken === '' || !hash_equals($sessionToken, $headerToken)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'CSRF token tidak valid atau hilang (403 Forbidden)']);
        exit;
    }
}

function requireLogin(): void {
    startSecureSession();
    if (empty($_SESSION['user_id'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Silakan login terlebih dahulu (401 Unauthorized)']);
        exit;
    }
    blockDemoWrite();
}

function requireRole(array $allowedRoles): void {
    requireLogin();
    $currentRole = $_SESSION['role'] ?? '';
    if (!in_array($currentRole, $allowedRoles, true)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Akses ditolak: peran Anda tidak memiliki izin (403 Forbidden)']);
        exit;
    }
}