<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/AuthHelper.php';

header('Content-Type: application/json; charset=utf-8');
startSecureSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode harus POST']);
    exit;
}

$raw = json_decode(file_get_contents('php://input'), true) ?? $_POST;

// Mode Demo (Read-Only): tanpa kredensial admin/owner/keeper asli
if (!empty($raw['demo'])) {
    session_regenerate_id(true);
    $_SESSION['user_id'] = 9999;
    $_SESSION['nama'] = 'Pengunjung Demo';
    $_SESSION['email'] = 'demo@sijagatambak.local';
    $_SESSION['role'] = 'demo';
    $_SESSION['is_demo'] = true;

    echo json_encode([
        'success' => true,
        'message' => 'Masuk sebagai Demo (Mode Lihat Saja)',
        'user' => [
            'id' => 9999,
            'nama' => 'Pengunjung Demo',
            'email' => 'demo@sijagatambak.local',
            'role' => 'demo'
        ]
    ]);
    exit;
}

$email = trim((string)($raw['email'] ?? ''));
$password = (string)($raw['password'] ?? '');

if ($email === '' || $password === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Email dan kata sandi wajib diisi']);
    exit;
}

try {
    $pdo = Database::connect();
    $stmt = $pdo->prepare('SELECT id, nama, email, password_hash, role FROM users WHERE email = :email LIMIT 1');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Email atau kata sandi salah']);
        exit;
    }

    session_regenerate_id(true);
    unset($_SESSION['is_demo']);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['nama'] = $user['nama'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];

    echo json_encode([
        'success' => true,
        'message' => 'Login berhasil',
        'user' => [
            'id' => (int)$user['id'],
            'nama' => $user['nama'],
            'email' => $user['email'],
            'role' => $user['role']
        ]
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Terjadi kesalahan pada server autentikasi']);
}