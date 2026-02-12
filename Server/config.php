<?php
// config.php – Database configuration
header('Content-Type: application/json'); // For JSON responses
session_start();

$host     = 'localhost';      // Database host
$dbname   = 'kokomeh_foundation';
$username = 'root';           // Your DB username
$password = '';              // Your DB password

// Create connection using PDO (for prepared statements)
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    die(json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]));
}
?>