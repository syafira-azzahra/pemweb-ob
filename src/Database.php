<?php
// src/Database.php

require_once __DIR__ . '/../vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/../');
$dotenv->load();

function envRequired(string $key): string {
    $value = $_ENV[$key] ?? '';
    if ($value === '') {
        throw new RuntimeException("Variabel lingkungan {$key} belum diisi.");
    }
    return $value;
}

final class Database {
    public static function connect(): PDO {
        $host    = envRequired('DB_HOST');
        $port    = envRequired('DB_PORT');
        $dbName  = envRequired('DB_NAME');
        $user    = envRequired('DB_USER');
        $pass    = $_ENV['DB_PASS'] ?? '';
        $charset = envRequired('DB_CHARSET');

        $dsn = "mysql:host={$host};port={$port};dbname={$dbName};charset={$charset}";

        return new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
}