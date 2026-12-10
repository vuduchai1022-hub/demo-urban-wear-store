<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/config.php
 * Mô tả: Tự động nhận diện môi trường Docker (`db` / `rootpassword`) và XAMPP/Laragon (`localhost` / `''`).
 */

$isDocker = file_exists('/.dockerenv') || getenv('DB_HOST') !== false;

if (!defined('DB_HOST')) {
    define('DB_HOST', getenv('DB_HOST') ?: ($isDocker ? 'db' : 'localhost'));
}
if (!defined('DB_USERNAME')) {
    define('DB_USERNAME', getenv('DB_USERNAME') ?: 'root');
}
if (!defined('DB_PASSWORD')) {
    $envPass = getenv('DB_PASSWORD');
    define('DB_PASSWORD', $envPass !== false ? $envPass : ($isDocker ? 'rootpassword' : ''));
}
if (!defined('DB_NAME')) {
    define('DB_NAME', getenv('DB_NAME') ?: 'urban_wear');
}
if (!defined('DB_CHARSET')) {
    define('DB_CHARSET', 'utf8mb4');
}

// Hằng số nghiệp vụ vận chuyển (Khớp với giao diện Frontend URBAN WEAR)
if (!defined('FREE_SHIPPING_THRESHOLD')) {
    define('FREE_SHIPPING_THRESHOLD', 999000); // Miễn phí giao hàng cho đơn từ 999.000 VNĐ
}
if (!defined('DEFAULT_SHIPPING_FEE')) {
    define('DEFAULT_SHIPPING_FEE', 35000);     // Phí vận chuyển tiêu chuẩn 35.000 VNĐ
}
?>
