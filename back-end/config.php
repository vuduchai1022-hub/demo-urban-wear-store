<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/config.php
 * Mô tả: Cấu hình kết nối Cơ sở dữ liệu MySQL/MariaDB (`urban_wear`) và hằng số hệ thống.
 */

if (!defined('DB_HOST')) {
    define('DB_HOST', 'localhost');
}
if (!defined('DB_USERNAME')) {
    define('DB_USERNAME', 'root');
}
if (!defined('DB_PASSWORD')) {
    define('DB_PASSWORD', 'rootpassword');
}
if (!defined('DB_NAME')) {
    define('DB_NAME', 'urban_wear');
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
