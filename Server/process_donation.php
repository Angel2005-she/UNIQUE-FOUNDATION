<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$name    = trim($_POST['name'] ?? '');
$email   = trim($_POST['email'] ?? '');
$phone   = trim($_POST['phone'] ?? '');
$amount  = filter_var($_POST['amount'] ?? 0, FILTER_VALIDATE_FLOAT);
$message = trim($_POST['message'] ?? '');

$errors = [];

if (empty($name)) $errors[] = 'Full name is required.';
if (empty($email)) {
    $errors[] = 'Email is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Invalid email format.';
}
if ($amount === false || $amount <= 0) {
    $errors[] = 'Please enter a valid donation amount.';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO donations (full_name, email, phone, amount, message) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $phone, $amount, $message]);

    // Here you would normally redirect to a payment gateway (PayPal, Stripe…)
    echo json_encode([
        'success' => true,
        'message' => 'Thank you for your generous pledge! We will contact you to complete the donation.'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>