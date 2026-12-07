<?php
declare(strict_types=1);
require_once __DIR__ . '/src/Database.php';

$pdo = Database::connect();
$users = [
    ['Admin Tambak', 'admin@sijagatambak.local', 'admin123', 'admin'],
    ['Pemilik Tambak', 'owner@sijagatambak.local', 'owner123', 'owner'],
    ['Penjaga Tambak', 'keeper@sijagatambak.local', 'keeper123', 'keeper'],
];

$stmt = $pdo->prepare('INSERT IGNORE INTO users (nama, email, password_hash, role) VALUES (?, ?, ?, ?)');
foreach ($users as [$nama, $email, $pass, $role]) {
    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $stmt->execute([$nama, $email, $hash, $role]);
}
echo "Seed 3 user SiJaga Tambak berhasil! Cek tabel users di HeidiSQL.";