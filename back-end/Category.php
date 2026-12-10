<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Category.php
 * Mô tả: Model quản lý bảng `categories` (Danh mục sản phẩm).
 */

require_once __DIR__ . '/Database.php';

class Category
{
    /**
     * Lấy tất cả danh mục (kèm số lượng sản phẩm active trong mỗi danh mục)
     */
    public static function layTatCa($chiLayHoatDong = true)
    {
        $db = Database::getInstance();
        $where = $chiLayHoatDong ? "WHERE c.status = 1" : "";
        $sql = "SELECT c.*,
                       COUNT(p.id) AS item_count
                FROM `categories` c
                LEFT JOIN `products` p
                       ON p.category_id = c.id AND p.status = 'active'
                $where
                GROUP BY c.id
                ORDER BY c.id ASC";
        return $db->select($sql);
    }

    /**
     * Lấy thông tin 1 danh mục theo ID
     */
    public static function layTheoId($id)
    {
        $db = Database::getInstance();
        $sql = "SELECT * FROM `categories` WHERE id = ?";
        return $db->selectOne($sql, 'i', [(int) $id]);
    }

    /**
     * Lấy thông tin 1 danh mục theo đường dẫn tĩnh (slug)
     */
    public static function layTheoSlug($slug)
    {
        $db = Database::getInstance();
        $sql = "SELECT * FROM `categories` WHERE slug = ? LIMIT 1";
        return $db->selectOne($sql, 's', [trim($slug)]);
    }

    /**
     * Tạo slug tự động từ tên danh mục nếu chưa truyền vào
     */
    public static function taoSlug($str)
    {
        $str = mb_strtolower(trim($str), 'UTF-8');
        $unicode = [
            'a' => 'á|à|ả|ã|ạ|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ',
            'd' => 'đ',
            'e' => 'é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ',
            'i' => 'í|ì|ỉ|ĩ|ị',
            'o' => 'ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ',
            'u' => 'ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự',
            'y' => 'ý|ỳ|ỷ|ỹ|ỵ',
        ];
        foreach ($unicode as $nonAccent => $accentRegex) {
            $str = preg_replace("/($accentRegex)/u", $nonAccent, $str);
        }
        $str = preg_replace('/[^a-z0-9\s-]/', '', $str);
        $str = preg_replace('/[\s-]+/', '-', $str);
        return trim($str, '-');
    }

    /**
     * Thêm danh mục mới (Admin)
     */
    public static function them($name, $slug = '', $tagline = null, $image = null, $status = 1)
    {
        $db = Database::getInstance();
        $slug = trim($slug) !== '' ? trim($slug) : self::taoSlug($name);
        $sql = "INSERT INTO `categories` (`name`, `slug`, `tagline`, `image`, `status`)
                VALUES (?, ?, ?, ?, ?)";
        return $db->insert($sql, 'ssssi', [
            trim($name),
            $slug,
            $tagline,
            $image,
            (int) $status
        ]);
    }

    /**
     * Cập nhật danh mục theo ID (Admin)
     */
    public static function capNhat($id, $name, $slug = '', $tagline = null, $image = null, $status = 1)
    {
        $db = Database::getInstance();
        $slug = trim($slug) !== '' ? trim($slug) : self::taoSlug($name);
        $sql = "UPDATE `categories`
                SET `name` = ?, `slug` = ?, `tagline` = ?, `image` = ?, `status` = ?
                WHERE `id` = ?";
        return $db->execute($sql, 'ssssii', [
            trim($name),
            $slug,
            $tagline,
            $image,
            (int) $status,
            (int) $id
        ]);
    }

    /**
     * Xóa danh mục (Kiểm tra ràng buộc khóa ngoại với bảng products trước khi xóa)
     */
    public static function xoa($id)
    {
        $db = Database::getInstance();
        $check = $db->selectOne("SELECT COUNT(*) AS total FROM `products` WHERE category_id = ?", 'i', [(int) $id]);
        if ($check && (int) $check['total'] > 0) {
            return [
                'success' => false,
                'message' => 'Không thể xóa danh mục đang chứa sản phẩm. Hãy chuyển hoặc ẩn danh mục.'
            ];
        }
        $deleted = $db->execute("DELETE FROM `categories` WHERE id = ?", 'i', [(int) $id]);
        return [
            'success' => $deleted,
            'message' => $deleted ? 'Đã xóa danh mục thành công.' : 'Xóa danh mục thất bại.'
        ];
    }
}
?>
