<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Review.php
 * Mô tả: Model quản lý bảng `reviews` (Validate product_id tồn tại, comment không rỗng & đồng bộ rating an toàn).
 */

require_once __DIR__ . '/Database.php';

class Review
{
    public static function layTheoSanPham($productId, $chiLayDaDuyet = true)
    {
        $db = Database::getInstance();
        $statusClause = $chiLayDaDuyet ? "AND r.status = 'approved'" : "";
        $sql = "SELECT r.*, u.full_name
                FROM `reviews` r
                JOIN `users` u ON u.id = r.user_id
                WHERE r.product_id = ? $statusClause
                ORDER BY r.created_at DESC";
        return $db->select($sql, 'i', [(int) $productId]);
    }

    /**
     * Thêm mới hoặc cập nhật đánh giá (Trả về mảng ['success', 'message'] rõ ràng, chống lỗi FK 500)
     */
    public static function themHoacCapNhat($productId, $userId, $rating, $comment = '', $autoApprove = true)
    {
        $db = Database::getInstance();
        $pid = (int) $productId;
        $uid = (int) $userId;
        $rating = max(1, min(5, (int) $rating));
        $commentClean = trim((string) $comment);
        $status = $autoApprove ? 'approved' : 'pending';

        if ($pid <= 0) {
            return ['success' => false, 'status' => 400, 'message' => 'Invalid product ID.'];
        }

        if (mb_strlen($commentClean) < 3) {
            return ['success' => false, 'status' => 400, 'message' => 'Please write at least 3 characters for your review.'];
        }

        // Kiểm tra sản phẩm có tồn tại trước khi INSERT để tránh lỗi Foreign Key 500
        $productExists = $db->selectOne("SELECT id FROM `products` WHERE id = ? LIMIT 1", 'i', [$pid]);
        if (!$productExists) {
            return ['success' => false, 'status' => 404, 'message' => 'Product not found.'];
        }

        $existing = $db->selectOne(
            "SELECT id FROM `reviews` WHERE product_id = ? AND user_id = ? LIMIT 1",
            'ii',
            [$pid, $uid]
        );

        if ($existing) {
            $ok = $db->execute(
                "UPDATE `reviews` SET `rating` = ?, `comment` = ?, `status` = ? WHERE `id` = ?",
                'issi',
                [$rating, $commentClean, $status, (int) $existing['id']]
            );
        } else {
            $ok = $db->insert(
                "INSERT INTO `reviews` (`product_id`, `user_id`, `rating`, `comment`, `status`)
                 VALUES (?, ?, ?, ?, ?)",
                'iiiss',
                [$pid, $uid, $rating, $commentClean, $status]
            ) > 0;
        }

        if ($ok) {
            self::dongBoDiemSanPham($pid);
        }

        return [
            'success' => $ok,
            'status'  => $ok ? 200 : 500,
            'message' => $ok ? 'Thank you! Your review has been published.' : 'Unable to submit your review.'
        ];
    }

    public static function capNhatTrangThai($reviewId, $status)
    {
        if (!in_array($status, ['pending', 'approved', 'rejected'], true)) {
            return false;
        }
        $db = Database::getInstance();
        $review = $db->selectOne("SELECT product_id FROM `reviews` WHERE id = ?", 'i', [(int) $reviewId]);
        if (!$review) {
            return false;
        }
        $ok = $db->execute("UPDATE `reviews` SET `status` = ? WHERE `id` = ?", 'si', [$status, (int) $reviewId]);
        if ($ok) {
            self::dongBoDiemSanPham($review['product_id']);
        }
        return $ok;
    }

    public static function xoa($reviewId)
    {
        $db = Database::getInstance();
        $review = $db->selectOne("SELECT product_id FROM `reviews` WHERE id = ?", 'i', [(int) $reviewId]);
        if (!$review) {
            return false;
        }
        $ok = $db->execute("DELETE FROM `reviews` WHERE id = ?", 'i', [(int) $reviewId]);
        if ($ok) {
            self::dongBoDiemSanPham($review['product_id']);
        }
        return $ok;
    }

    public static function dongBoDiemSanPham($productId)
    {
        $db = Database::getInstance();
        $stats = $db->selectOne(
            "SELECT COUNT(*) AS total_reviews, COALESCE(ROUND(AVG(rating), 1), 0) AS avg_rating
             FROM `reviews`
             WHERE product_id = ? AND status = 'approved'",
            'i',
            [(int) $productId]
        );

        if ($stats && (int) $stats['total_reviews'] > 0) {
            $db->execute(
                "UPDATE `products` SET `rating` = ?, `review_count` = ? WHERE `id` = ?",
                'dii',
                [(float) $stats['avg_rating'], (int) $stats['total_reviews'], (int) $productId]
            );
        }
    }
}
?>
