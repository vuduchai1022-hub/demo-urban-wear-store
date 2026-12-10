<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Product.php
 * Mô tả: Model quản lý bảng `products`, `product_images` và `product_variants`.
 * Đầu ra dữ liệu được chuẩn hóa khớp 100% với cấu trúc Frontend (`URBAN_CATALOG`).
 */

require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Category.php';

class Product
{
    /**
     * Bổ sung ảnh gallery, ảnh hover thứ 2, bảng màu, size và tồn kho cho danh sách sản phẩm
     */
    public static function boSungChiTietSanPham(array $products)
    {
        if (empty($products)) {
            return [];
        }

        $db = Database::getInstance();
        $ids = array_map(static fn($p) => (int) $p['id'], $products);
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $types = str_repeat('i', count($ids));

        // 1. Lấy danh sách ảnh không trùng lặp từ product_images
        $sqlImages = "SELECT product_id, image_url, MIN(sort_order) AS sort_order
                      FROM `product_images`
                      WHERE product_id IN ($placeholders)
                      GROUP BY product_id, image_url
                      ORDER BY sort_order ASC, MIN(id) ASC";
        $imageRows = $db->select($sqlImages, $types, $ids);

        $imagesByProduct = [];
        foreach ($imageRows as $img) {
            $pid = (int) $img['product_id'];
            $imagesByProduct[$pid][] = $img['image_url'];
        }

        // 2. Lấy toàn bộ biến thể màu sắc & kích cỡ từ product_variants
        $sqlVariants = "SELECT id, product_id, color_name, color_hex, size, stock, sku
                        FROM `product_variants`
                        WHERE product_id IN ($placeholders)
                        ORDER BY id ASC";
        $variantRows = $db->select($sqlVariants, $types, $ids);

        $variantsByProduct = [];
        foreach ($variantRows as $v) {
            $pid = (int) $v['product_id'];
            $v['id'] = (int) $v['id'];
            $v['product_id'] = $pid;
            $v['stock'] = (int) $v['stock'];
            $variantsByProduct[$pid][] = $v;
        }

        // 3. Chuẩn hóa từng sản phẩm cho cả PHP View lẫn JSON Frontend
        foreach ($products as &$p) {
            $pid = (int) $p['id'];
            $p['id'] = $pid;
            $p['category_id'] = (int) $p['category_id'];
            $p['price'] = (float) $p['price'];
            $p['sale_price'] = $p['sale_price'] !== null ? (float) $p['sale_price'] : null;
            $p['is_new'] = (bool) $p['is_new'];
            $p['is_bestseller'] = (bool) $p['is_bestseller'];
            $p['rating'] = (float) $p['rating'];
            $p['review_count'] = (int) $p['review_count'];

            $gallery = $imagesByProduct[$pid] ?? [];
            if (empty($gallery) && !empty($p['main_image'])) {
                $gallery = [$p['main_image']];
            }

            $p['image_primary'] = $p['main_image'] ?: ($gallery[0] ?? '');
            $p['image_secondary'] = $gallery[1] ?? $p['image_primary'];
            $p['gallery'] = $gallery;

            $variants = $variantsByProduct[$pid] ?? [];
            $colorsMap = [];
            $sizesList = [];
            $totalStock = 0;

            foreach ($variants as $v) {
                $totalStock += $v['stock'];
                if (!isset($colorsMap[$v['color_name']])) {
                    $colorsMap[$v['color_name']] = [
                        'name' => $v['color_name'],
                        'hex'  => $v['color_hex'] ?: '#111111'
                    ];
                }
                if (!in_array($v['size'], $sizesList, true)) {
                    $sizesList[] = $v['size'];
                }
            }

            $p['colors'] = array_values($colorsMap);
            $p['sizes'] = $sizesList;
            $p['variants'] = $variants;
            $p['total_stock'] = $totalStock;
        }
        unset($p);

        return $products;
    }

    /**
     * Câu SELECT cơ sở kết nối bảng `products` và `categories`
     */
    private static function baseSelectSql()
    {
        return "SELECT p.*,
                       c.name AS category_name,
                       c.slug AS category
                FROM `products` p
                JOIN `categories` c ON c.id = p.category_id";
    }

    /**
     * Lấy tất cả sản phẩm
     */
    public static function layTatCa($chiLayActive = true)
    {
        $db = Database::getInstance();
        $where = $chiLayActive ? "WHERE p.status = 'active'" : "";
        $sql = self::baseSelectSql() . " $where ORDER BY p.id ASC";
        return self::boSungChiTietSanPham($db->select($sql));
    }

    /**
     * Lấy danh sách sản phẩm mới về (Section 5: NEW ARRIVALS)
     */
    public static function laySanPhamMoi($limit = 4)
    {
        $db = Database::getInstance();
        $sql = self::baseSelectSql() . "
                WHERE p.status = 'active' AND p.is_new = 1
                ORDER BY p.id ASC
                LIMIT ?";
        return self::boSungChiTietSanPham($db->select($sql, 'i', [(int) $limit]));
    }

    /**
     * Lấy danh sách sản phẩm bán chạy (Section 7: MOST WANTED / BEST SELLERS)
     */
    public static function laySanPhamBanChay($limit = 4)
    {
        $db = Database::getInstance();
        $sql = self::baseSelectSql() . "
                WHERE p.status = 'active' AND p.is_bestseller = 1
                ORDER BY p.review_count DESC, p.id ASC
                LIMIT ?";
        return self::boSungChiTietSanPham($db->select($sql, 'i', [(int) $limit]));
    }

    /**
     * Lấy chi tiết 1 sản phẩm theo ID
     */
    public static function layTheoId($id)
    {
        $db = Database::getInstance();
        $sql = self::baseSelectSql() . " WHERE p.id = ? LIMIT 1";
        $rows = self::boSungChiTietSanPham($db->select($sql, 'i', [(int) $id]));
        return $rows[0] ?? null;
    }

    /**
     * Lấy chi tiết 1 sản phẩm theo Slug
     */
    public static function layTheoSlug($slug)
    {
        $db = Database::getInstance();
        $sql = self::baseSelectSql() . " WHERE p.slug = ? LIMIT 1";
        $rows = self::boSungChiTietSanPham($db->select($sql, 's', [trim($slug)]));
        return $rows[0] ?? null;
    }

    /**
     * Lấy sản phẩm liên quan cùng danh mục (Trừ sản phẩm hiện tại)
     */
    public static function laySanPhamLienQuan($productId, $categoryId, $limit = 4)
    {
        $db = Database::getInstance();
        $sql = self::baseSelectSql() . "
                WHERE p.status = 'active'
                  AND p.category_id = ?
                  AND p.id <> ?
                ORDER BY p.is_bestseller DESC, p.id DESC
                LIMIT ?";
        return self::boSungChiTietSanPham(
            $db->select($sql, 'iii', [(int) $categoryId, (int) $productId, (int) $limit])
        );
    }

    /**
     * Bộ lọc & Tìm kiếm đa điều kiện cho trang Shop và Live Search
     * Hỗ trợ: category (id hoặc slug), gender, keyword/q, min_price, max_price,
     *         size, color, sale_only, sort (newest, price_asc, price_desc, bestseller), page, limit
     */
    public static function locVaTimKiem(array $filters = [])
    {
        $db = Database::getInstance();
        $conditions = ["p.status = 'active'"];
        $types = '';
        $params = [];

        // Lọc theo danh mục (ID số hoặc slug chữ như 'hoodies', 't-shirts')
        if (!empty($filters['category'])) {
            if (is_numeric($filters['category'])) {
                $conditions[] = "p.category_id = ?";
                $types .= 'i';
                $params[] = (int) $filters['category'];
            } else {
                $conditions[] = "c.slug = ?";
                $types .= 's';
                $params[] = trim($filters['category']);
            }
        }

        // Lọc theo giới tính (men / women bao gồm cả unisex)
        if (!empty($filters['gender']) && in_array($filters['gender'], ['men', 'women', 'unisex'], true)) {
            if ($filters['gender'] === 'unisex') {
                $conditions[] = "p.gender = 'unisex'";
            } else {
                $conditions[] = "(p.gender = ? OR p.gender = 'unisex')";
                $types .= 's';
                $params[] = $filters['gender'];
            }
        }

        // Tìm kiếm theo từ khóa (Tên, SKU, Mô tả ngắn, Tên danh mục)
        $kw = trim($filters['keyword'] ?? $filters['q'] ?? '');
        if ($kw !== '') {
            $like = '%' . $kw . '%';
            $conditions[] = "(p.name LIKE ? OR p.sku LIKE ? OR p.short_desc LIKE ? OR c.name LIKE ?)";
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }

        // Lọc theo bộ sưu tập (VD: ?collection=street-culture)
        if (!empty($filters['collection'])) {
            $colSlug = mb_strtolower(trim($filters['collection']), 'UTF-8');
            if ($colSlug === 'street-culture') {
                // Bộ sưu tập FW26 "THE NEW STREET CULTURE": các thiết kế nổi bật mới & bán chạy
                $conditions[] = "(p.is_new = 1 OR p.is_bestseller = 1)";
            } elseif ($colSlug === 'new-drops') {
                $conditions[] = "p.is_new = 1";
            } elseif ($colSlug === 'most-wanted') {
                $conditions[] = "p.is_bestseller = 1";
            } else {
                // Bộ sưu tập không tồn tại -> trả về 0 sản phẩm thay vì bỏ qua bộ lọc
                $conditions[] = "1 = 0";
            }
        }

        // Lọc sản phẩm đang giảm giá (Hỗ trợ cả ?sale=1 lẫn ?sale_only=1)
        if (!empty($filters['sale_only']) || !empty($filters['sale'])) {
            $conditions[] = "(p.sale_price IS NOT NULL AND p.sale_price < p.price)";
        }

        // Lọc theo khoảng giá thực tế (ưu tiên sale_price nếu có)
        if (isset($filters['min_price']) && $filters['min_price'] !== '' && is_numeric($filters['min_price'])) {
            $conditions[] = "COALESCE(p.sale_price, p.price) >= ?";
            $types .= 'd';
            $params[] = max(0, (float) $filters['min_price']);
        }
        if (isset($filters['max_price']) && $filters['max_price'] !== '' && is_numeric($filters['max_price'])) {
            $conditions[] = "COALESCE(p.sale_price, p.price) <= ?";
            $types .= 'd';
            $params[] = max(0, (float) $filters['max_price']);
        }

        // Lọc theo Size còn tồn kho
        if (!empty($filters['size'])) {
            $conditions[] = "EXISTS (
                SELECT 1 FROM `product_variants` pv
                WHERE pv.product_id = p.id AND pv.size = ? AND pv.stock > 0
            )";
            $types .= 's';
            $params[] = trim($filters['size']);
        }

        // Lọc theo Màu sắc
        if (!empty($filters['color'])) {
            $conditions[] = "EXISTS (
                SELECT 1 FROM `product_variants` pv
                WHERE pv.product_id = p.id AND pv.color_name = ? AND pv.stock > 0
            )";
            $types .= 's';
            $params[] = trim($filters['color']);
        }

        $whereSql = 'WHERE ' . implode(' AND ', $conditions);

        // Sắp xếp
        $sort = $filters['sort'] ?? 'default';
        switch ($sort) {
            case 'price_asc':
                $orderSql = "ORDER BY COALESCE(p.sale_price, p.price) ASC";
                break;
            case 'price_desc':
                $orderSql = "ORDER BY COALESCE(p.sale_price, p.price) DESC";
                break;
            case 'newest':
                $orderSql = "ORDER BY p.is_new DESC, p.created_at DESC, p.id DESC";
                break;
            case 'bestseller':
                $orderSql = "ORDER BY p.is_bestseller DESC, p.review_count DESC";
                break;
            default:
                $orderSql = "ORDER BY p.id ASC";
                break;
        }

        // Đếm tổng số kết quả phục vụ phân trang
        $countSql = "SELECT COUNT(*) AS total
                     FROM `products` p
                     JOIN `categories` c ON c.id = p.category_id
                     $whereSql";
        $countRow = $db->selectOne($countSql, $types, $params);
        $total = (int) ($countRow['total'] ?? 0);

        // Phân trang
        $limit = isset($filters['limit']) && (int) $filters['limit'] > 0 ? (int) $filters['limit'] : 12;
        $page = isset($filters['page']) && (int) $filters['page'] > 0 ? (int) $filters['page'] : 1;
        $offset = ($page - 1) * $limit;

        $dataSql = self::baseSelectSql() . " $whereSql $orderSql LIMIT ? OFFSET ?";
        $dataTypes = $types . 'ii';
        $dataParams = array_merge($params, [$limit, $offset]);

        $items = self::boSungChiTietSanPham($db->select($dataSql, $dataTypes, $dataParams));

        return [
            'items'       => $items,
            'total'       => $total,
            'page'        => $page,
            'limit'       => $limit,
            'total_pages' => (int) ceil($total / max(1, $limit))
        ];
    }

    /**
     * Tìm biến thể cụ thể theo product_id + color_name + size (hoặc lấy biến thể đầu tiên còn hàng)
     */
    public static function timBienThe($productId, $colorName = null, $size = null)
    {
        $db = Database::getInstance();

        if ($colorName && $size) {
            $variant = $db->selectOne(
                "SELECT * FROM `product_variants`
                 WHERE product_id = ? AND color_name = ? AND size = ?
                 LIMIT 1",
                'iss',
                [(int) $productId, trim($colorName), trim($size)]
            );
            if ($variant) {
                return $variant;
            }
        }

        // Nếu không truyền đủ màu/size (ví dụ bấm nhanh ADD TO CART ngoài thẻ sản phẩm) -> lấy biến thể đầu tiên còn hàng
        return $db->selectOne(
            "SELECT * FROM `product_variants`
             WHERE product_id = ? AND stock > 0
             ORDER BY id ASC
             LIMIT 1",
            'i',
            [(int) $productId]
        );
    }

    /**
     * Lấy thông tin biến thể kèm thông tin sản phẩm gốc theo variant_id
     */
    public static function layBienTheTheoId($variantId)
    {
        $db = Database::getInstance();
        $sql = "SELECT pv.*,
                       p.name AS product_name,
                       p.sku AS product_sku,
                       p.slug AS product_slug,
                       p.price,
                       p.sale_price,
                       p.main_image,
                       p.status AS product_status
                FROM `product_variants` pv
                JOIN `products` p ON p.id = pv.product_id
                WHERE pv.id = ?
                LIMIT 1";
        return $db->selectOne($sql, 'i', [(int) $variantId]);
    }

    /**
     * Thêm sản phẩm mới kèm danh sách ảnh & biến thể (Admin)
     */
    public static function them(array $data, array $images = [], array $variants = [])
    {
        $db = Database::getInstance();
        $db->beginTransaction();

        try {
            $slug = !empty($data['slug']) ? trim($data['slug']) : Category::taoSlug($data['name']);
            $salePrice = ($data['sale_price'] !== '' && $data['sale_price'] !== null) ? (float) $data['sale_price'] : null;

            $sql = "INSERT INTO `products`
                    (`category_id`, `sku`, `name`, `slug`, `gender`, `price`, `sale_price`,
                     `short_desc`, `description`, `material`, `fit`, `is_new`, `is_bestseller`, `main_image`, `status`)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $productId = $db->insert($sql, 'issssddssssiiss', [
                (int) $data['category_id'],
                trim($data['sku']),
                trim($data['name']),
                $slug,
                $data['gender'] ?? 'unisex',
                (float) $data['price'],
                $salePrice,
                $data['short_desc'] ?? null,
                $data['description'] ?? null,
                $data['material'] ?? null,
                $data['fit'] ?? null,
                !empty($data['is_new']) ? 1 : 0,
                !empty($data['is_bestseller']) ? 1 : 0,
                $data['main_image'] ?? null,
                $data['status'] ?? 'active'
            ]);

            if ($productId <= 0) {
                throw new Exception('Không thể thêm sản phẩm vào bảng products.');
            }

            // Chèn ảnh phụ
            foreach (array_values($images) as $idx => $imgUrl) {
                if (trim($imgUrl) !== '') {
                    $db->insert(
                        "INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES (?, ?, ?)",
                        'isi',
                        [$productId, trim($imgUrl), $idx + 1]
                    );
                }
            }

            // Chèn biến thể màu / size / tồn kho
            foreach ($variants as $v) {
                $db->insert(
                    "INSERT INTO `product_variants` (`product_id`, `color_name`, `color_hex`, `size`, `stock`, `sku`)
                     VALUES (?, ?, ?, ?, ?, ?)",
                    'isssis',
                    [
                        $productId,
                        trim($v['color_name'] ?? 'Default'),
                        $v['color_hex'] ?? '#111111',
                        trim($v['size'] ?? 'M'),
                        (int) ($v['stock'] ?? 10),
                        !empty($v['sku']) ? trim($v['sku']) : null
                    ]
                );
            }

            $db->commit();
            return $productId;
        } catch (Throwable $e) {
            $db->rollback();
            error_log('[Product::them] ' . $e->getMessage());
            return 0;
        }
    }

    /**
     * Cập nhật thông tin sản phẩm theo ID (Admin)
     */
    public static function capNhat($id, array $data)
    {
        $db = Database::getInstance();
        $slug = !empty($data['slug']) ? trim($data['slug']) : Category::taoSlug($data['name']);
        $salePrice = ($data['sale_price'] !== '' && $data['sale_price'] !== null) ? (float) $data['sale_price'] : null;

        $sql = "UPDATE `products`
                SET `category_id` = ?, `sku` = ?, `name` = ?, `slug` = ?, `gender` = ?,
                    `price` = ?, `sale_price` = ?, `short_desc` = ?, `description` = ?,
                    `material` = ?, `fit` = ?, `is_new` = ?, `is_bestseller` = ?,
                    `main_image` = ?, `status` = ?
                WHERE `id` = ?";

        return $db->execute($sql, 'issssddssssiissi', [
            (int) $data['category_id'],
            trim($data['sku']),
            trim($data['name']),
            $slug,
            $data['gender'] ?? 'unisex',
            (float) $data['price'],
            $salePrice,
            $data['short_desc'] ?? null,
            $data['description'] ?? null,
            $data['material'] ?? null,
            $data['fit'] ?? null,
            !empty($data['is_new']) ? 1 : 0,
            !empty($data['is_bestseller']) ? 1 : 0,
            $data['main_image'] ?? null,
            $data['status'] ?? 'active',
            (int) $id
        ]);
    }

    /**
     * Xóa sản phẩm theo ID (product_images & product_variants tự động xóa theo ON DELETE CASCADE)
     */
    public static function xoa($id)
    {
        $db = Database::getInstance();
        return $db->execute("DELETE FROM `products` WHERE id = ?", 'i', [(int) $id]);
    }
}
?>
