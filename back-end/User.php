<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/User.php
 * Mô tả: Model quản lý bảng `users` (Đăng ký, Đăng nhập, Hồ sơ cá nhân & Phân quyền Admin).
 */

require_once __DIR__ . '/Database.php';

class User
{
    private static function anMatKhau(?array $user)
    {
        if ($user) {
            unset($user['password']);
            $user['id'] = (int) $user['id'];
            $user['status'] = (int) $user['status'];
        }
        return $user;
    }

    public static function xemTatCaNguoiDung()
    {
        $db = Database::getInstance();
        $sql = "SELECT id, full_name, email, phone, address, role, status, created_at
                FROM `users`
                ORDER BY id DESC";
        return $db->select($sql);
    }

    public static function layTheoId($id)
    {
        $db = Database::getInstance();
        $row = $db->selectOne("SELECT * FROM `users` WHERE id = ? LIMIT 1", 'i', [(int) $id]);
        return self::anMatKhau($row);
    }

    public static function layTheoEmail($email)
    {
        $db = Database::getInstance();
        $email = mb_strtolower(trim($email), 'UTF-8');
        return $db->selectOne("SELECT * FROM `users` WHERE email = ? LIMIT 1", 's', [$email]);
    }

    /**
     * Đăng ký tài khoản khách hàng mới (Validate chặt chẽ họ tên, email, mật khẩu không toàn khoảng trắng, SĐT)
     */
    public static function dangKy($fullName, $email, $password, $phone = null, $address = null)
    {
        $fullName = trim((string) $fullName);
        $email = mb_strtolower(trim((string) $email), 'UTF-8');
        $rawPassword = (string) $password;
        $trimmedPassword = trim($rawPassword);
        $phoneClean = $phone !== null ? trim((string) $phone) : '';
        $addressClean = $address !== null ? trim((string) $address) : '';

        if ($fullName === '' || $email === '' || $trimmedPassword === '') {
            return ['success' => false, 'message' => 'Please enter your full name, email address, and password.'];
        }

        if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 150) {
            return ['success' => false, 'message' => 'Full name must be between 2 and 150 characters.'];
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Please enter a valid email address.'];
        }

        if (mb_strlen($trimmedPassword) < 6) {
            return ['success' => false, 'message' => 'Password must contain at least 6 non-space characters.'];
        }

        if ($phoneClean !== '' && !preg_match('/^[0-9+\-\s()]{9,15}$/', $phoneClean)) {
            return ['success' => false, 'message' => 'Please enter a valid phone number (9–15 digits).'];
        }

        if (self::layTheoEmail($email)) {
            return ['success' => false, 'message' => 'This email address is already registered.'];
        }

        $db = Database::getInstance();
        $hashedPassword = password_hash($rawPassword, PASSWORD_DEFAULT);

        $newUserId = $db->insert(
            "INSERT INTO `users` (`full_name`, `email`, `password`, `phone`, `address`, `role`, `status`)
             VALUES (?, ?, ?, ?, ?, 'customer', 1)",
            'sssss',
            [
                $fullName,
                $email,
                $hashedPassword,
                $phoneClean !== '' ? $phoneClean : null,
                $addressClean !== '' ? $addressClean : null
            ]
        );

        if ($newUserId <= 0) {
            return ['success' => false, 'message' => 'Registration failed. Please try again later.'];
        }

        return [
            'success' => true,
            'message' => 'Welcome to URBAN WEAR. Your account has been created.',
            'user'    => self::layTheoId($newUserId)
        ];
    }

    /**
     * Đăng nhập tài khoản
     */
    public static function dangNhap($email, $password)
    {
        $emailClean = mb_strtolower(trim((string) $email), 'UTF-8');
        $passwordStr = (string) $password;

        if ($emailClean === '' || trim($passwordStr) === '') {
            return ['success' => false, 'message' => 'Please enter both your email address and password.'];
        }

        if (!filter_var($emailClean, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Please enter a valid email address.'];
        }

        $user = self::layTheoEmail($emailClean);

        if (!$user || !password_verify($passwordStr, $user['password'])) {
            return ['success' => false, 'message' => 'Incorrect email address or password.'];
        }

        if ((int) $user['status'] !== 1) {
            return ['success' => false, 'message' => 'Your account is currently suspended. Please contact support.'];
        }

        return [
            'success' => true,
            'message' => 'Signed in successfully.',
            'user'    => self::anMatKhau($user)
        ];
    }

    public static function capNhatThongTin($id, $fullName, $phone = null, $address = null)
    {
        $db = Database::getInstance();
        $sql = "UPDATE `users`
                SET `full_name` = ?, `phone` = ?, `address` = ?
                WHERE `id` = ?";
        return $db->execute($sql, 'sssi', [
            trim($fullName),
            $phone !== null && trim($phone) !== '' ? trim($phone) : null,
            $address !== null && trim($address) !== '' ? trim($address) : null,
            (int) $id
        ]);
    }

    public static function doiMatKhau($id, $matKhauCu, $matKhauMoi)
    {
        $db = Database::getInstance();
        $user = $db->selectOne("SELECT * FROM `users` WHERE id = ? LIMIT 1", 'i', [(int) $id]);
        if (!$user || !password_verify($matKhauCu, $user['password'])) {
            return ['success' => false, 'message' => 'Current password is incorrect.'];
        }
        if (mb_strlen(trim((string) $matKhauMoi)) < 6) {
            return ['success' => false, 'message' => 'New password must contain at least 6 non-space characters.'];
        }
        $hash = password_hash($matKhauMoi, PASSWORD_DEFAULT);
        $ok = $db->execute("UPDATE `users` SET `password` = ? WHERE `id` = ?", 'si', [$hash, (int) $id]);
        return [
            'success' => $ok,
            'message' => $ok ? 'Password updated successfully.' : 'Failed to update password.'
        ];
    }

    public static function doiQuyenNguoiDung($id, $role)
    {
        if (!in_array($role, ['customer', 'admin'], true)) {
            return false;
        }
        $db = Database::getInstance();
        return $db->execute("UPDATE `users` SET `role` = ? WHERE `id` = ?", 'si', [$role, (int) $id]);
    }

    public static function doiTrangThai($id, $status)
    {
        $db = Database::getInstance();
        return $db->execute("UPDATE `users` SET `status` = ? WHERE `id` = ?", 'ii', [(int) $status, (int) $id]);
    }

    public static function xoaNguoiDung($id)
    {
        $db = Database::getInstance();
        return $db->execute("DELETE FROM `users` WHERE id = ?", 'i', [(int) $id]);
    }
}
?>
