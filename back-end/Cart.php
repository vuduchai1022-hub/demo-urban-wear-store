<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Cart.php
 * Mô tả: Model quản lý bảng `carts` và `cart_items`, hỗ trợ đồng bộ 2 chiều với Frontend và kiểm tra giới hạn tồn kho.
 */

require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Product.php';

class Cart
{
    public static function layHoacTaoGioHang($userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();

        if ($userId) {
            $cart = $db->selectOne(
                "SELECT * FROM `carts` WHERE user_id = ? ORDER BY id DESC LIMIT 1",
                'i',
                [(int) $userId]
            );
            if ($cart) {
                return (int) $cart['id'];
            }
            return $db->insert(
                "INSERT INTO `carts` (`user_id`, `session_key`) VALUES (?, NULL)",
                'i',
                [(int) $userId]
            );
        }

        if (!$sessionKey) {
            if (session_status() === PHP_SESSION_NONE) {
                session_start();
            }
            $sessionKey = session_id();
        }

        $cart = $db->selectOne(
            "SELECT * FROM `carts` WHERE session_key = ? LIMIT 1",
            's',
            [$sessionKey]
        );
        if ($cart) {
            return (int) $cart['id'];
        }

        return $db->insert(
            "INSERT INTO `carts` (`user_id`, `session_key`) VALUES (NULL, ?)",
            's',
            [$sessionKey]
        );
    }

    public static function layChiTietGioHang($userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();
        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);

        $sql = "SELECT ci.id AS cart_item_id,
                       ci.cart_id,
                       ci.variant_id,
                       ci.quantity,
                       pv.product_id,
                       pv.color_name,
                       pv.color_hex,
                       pv.size,
                       pv.stock,
                       p.name AS product_name,
                       p.sku AS product_sku,
                       p.slug AS product_slug,
                       p.price AS regular_price,
                       p.sale_price,
                       p.main_image
                FROM `cart_items` ci
                JOIN `product_variants` pv ON pv.id = ci.variant_id
                JOIN `products` p ON p.id = pv.product_id
                WHERE ci.cart_id = ?
                ORDER BY ci.id DESC";

        $rows = $db->select($sql, 'i', [$cartId]);

        $items = [];
        $subtotal = 0;
        $totalQty = 0;

        foreach ($rows as $row) {
            $regularPrice = (float) $row['regular_price'];
            $salePrice = $row['sale_price'] !== null ? (float) $row['sale_price'] : null;
            $unitPrice = ($salePrice !== null && $salePrice < $regularPrice) ? $salePrice : $regularPrice;
            $qty = (int) $row['quantity'];
            $lineTotal = $unitPrice * $qty;

            $subtotal += $lineTotal;
            $totalQty += $qty;

            $items[] = [
                'cart_item_id'  => (int) $row['cart_item_id'],
                'variant_id'    => (int) $row['variant_id'],
                'product_id'    => (int) $row['product_id'],
                'name'          => $row['product_name'],
                'sku'           => $row['product_sku'],
                'slug'          => $row['product_slug'],
                'color'         => $row['color_name'],
                'color_hex'     => $row['color_hex'],
                'size'          => $row['size'],
                'stock'         => (int) $row['stock'],
                'qty'           => $qty,
                'regular_price' => $regularPrice,
                'unit_price'    => $unitPrice,
                'line_total'    => $lineTotal,
                'image'         => $row['main_image']
            ];
        }

        $shippingFee = ($subtotal === 0.0 || $subtotal >= FREE_SHIPPING_THRESHOLD)
            ? 0
            : DEFAULT_SHIPPING_FEE;

        $freeShippingRemaining = max(0, FREE_SHIPPING_THRESHOLD - $subtotal);

        return [
            'cart_id'                 => $cartId,
            'items'                   => $items,
            'total_qty'               => $totalQty,
            'subtotal'                => $subtotal,
            'shipping_fee'            => $shippingFee,
            'free_shipping_threshold' => FREE_SHIPPING_THRESHOLD,
            'free_shipping_remaining' => $freeShippingRemaining,
            'total_amount'            => $subtotal + $shippingFee
        ];
    }

    public static function themVaoGio(
        $productId,
        $quantity = 1,
        $colorName = null,
        $size = null,
        $variantId = null,
        $userId = null,
        $sessionKey = null
    ) {
        $db = Database::getInstance();
        $quantity = max(1, (int) $quantity);

        if ($variantId) {
            $variant = Product::layBienTheTheoId((int) $variantId);
        } else {
            $variant = Product::timBienThe((int) $productId, $colorName, $size);
        }

        if (!$variant) {
            return ['success' => false, 'message' => 'Product variant not found.'];
        }

        $stock = (int) $variant['stock'];
        if ($stock <= 0) {
            return ['success' => false, 'message' => 'This variant is currently out of stock.'];
        }

        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);
        $vid = (int) $variant['id'];

        $existing = $db->selectOne(
            "SELECT id, quantity FROM `cart_items` WHERE cart_id = ? AND variant_id = ? LIMIT 1",
            'ii',
            [$cartId, $vid]
        );

        $requestedTotal = $existing ? ((int) $existing['quantity'] + $quantity) : $quantity;
        $clamped = $requestedTotal > $stock;
        $newQty = $clamped ? $stock : $requestedTotal;

        if ($existing) {
            $ok = $db->execute(
                "UPDATE `cart_items` SET `quantity` = ? WHERE `id` = ?",
                'ii',
                [$newQty, (int) $existing['id']]
            );
        } else {
            $ok = $db->insert(
                "INSERT INTO `cart_items` (`cart_id`, `variant_id`, `quantity`) VALUES (?, ?, ?)",
                'iii',
                [$cartId, $vid, $newQty]
            ) > 0;
        }

        $msg = $clamped
            ? sprintf('Only %d left in stock. Adjusted bag quantity to the maximum available.', $stock)
            : 'Added item to your shopping bag.';

        return [
            'success' => $ok,
            'clamped' => $clamped,
            'message' => $ok ? $msg : 'Unable to add item to shopping bag.',
            'cart'    => self::layChiTietGioHang($userId, $sessionKey)
        ];
    }

    /**
     * Đồng bộ toàn bộ danh sách giỏ hàng từ Frontend sang MySQL (giữ carts/cart_items luôn khớp 100%)
     */
    public static function dongBoTuClient(array $clientItems, $userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();
        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);

        $db->beginTransaction();
        try {
            $db->execute("DELETE FROM `cart_items` WHERE cart_id = ?", 'i', [$cartId]);

            foreach ($clientItems as $entry) {
                $qty = max(1, (int) ($entry['qty'] ?? $entry['quantity'] ?? 1));
                $vid = !empty($entry['variant_id']) ? (int) $entry['variant_id'] : 0;

                if ($vid > 0) {
                    $variant = Product::layBienTheTheoId($vid);
                } else {
                    $pid = (int) ($entry['product_id'] ?? $entry['id'] ?? 0);
                    $variant = Product::timBienThe($pid, $entry['color'] ?? null, $entry['size'] ?? null);
                }

                if (!$variant || (int) $variant['stock'] <= 0) {
                    continue;
                }

                $safeQty = min($qty, (int) $variant['stock']);
                $db->execute(
                    "INSERT INTO `cart_items` (`cart_id`, `variant_id`, `quantity`)
                     VALUES (?, ?, ?)
                     ON DUPLICATE KEY UPDATE `quantity` = LEAST(?, `quantity` + VALUES(`quantity`))",
                    'iiii',
                    [$cartId, (int) $variant['id'], $safeQty, (int) $variant['stock']]
                );
            }

            $db->commit();
            return [
                'success' => true,
                'cart'    => self::layChiTietGioHang($userId, $sessionKey)
            ];
        } catch (Throwable $e) {
            $db->rollback();
            return ['success' => false, 'message' => 'Unable to sync shopping bag.'];
        }
    }

    public static function capNhatSoLuong($cartItemId, $quantity, $userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();
        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);
        $quantity = (int) $quantity;

        if ($quantity <= 0) {
            return self::xoaKhoiGio($cartItemId, $userId, $sessionKey);
        }

        $item = $db->selectOne(
            "SELECT ci.id, pv.stock
             FROM `cart_items` ci
             JOIN `product_variants` pv ON pv.id = ci.variant_id
             WHERE ci.id = ? AND ci.cart_id = ?
             LIMIT 1",
            'ii',
            [(int) $cartItemId, $cartId]
        );

        if (!$item) {
            return ['success' => false, 'message' => 'Cart item does not exist.'];
        }

        $stock = max(1, (int) $item['stock']);
        $clamped = $quantity > $stock;
        $safeQty = min($quantity, $stock);

        $ok = $db->execute(
            "UPDATE `cart_items` SET `quantity` = ? WHERE `id` = ? AND `cart_id` = ?",
            'iii',
            [$safeQty, (int) $cartItemId, $cartId]
        );

        return [
            'success' => $ok,
            'clamped' => $clamped,
            'message' => $clamped
                ? sprintf('Only %d left in stock. Adjusted quantity to %d.', $stock, $stock)
                : 'Quantity updated.',
            'cart'    => self::layChiTietGioHang($userId, $sessionKey)
        ];
    }

    public static function xoaKhoiGio($cartItemId, $userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();
        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);
        $ok = $db->execute(
            "DELETE FROM `cart_items` WHERE id = ? AND cart_id = ?",
            'ii',
            [(int) $cartItemId, $cartId]
        );

        return [
            'success' => $ok,
            'message' => 'Item removed from shopping bag.',
            'cart'    => self::layChiTietGioHang($userId, $sessionKey)
        ];
    }

    public static function xoaToanBoGio($userId = null, $sessionKey = null)
    {
        $db = Database::getInstance();
        $cartId = self::layHoacTaoGioHang($userId, $sessionKey);
        $ok = $db->execute("DELETE FROM `cart_items` WHERE cart_id = ?", 'i', [$cartId]);

        return [
            'success' => $ok,
            'message' => 'Shopping bag cleared.',
            'cart'    => self::layChiTietGioHang($userId, $sessionKey)
        ];
    }

    public static function gopGioHangKhiDangNhap($userId, $sessionKey)
    {
        if (!$userId || !$sessionKey) {
            return;
        }

        $db = Database::getInstance();
        $guestCart = $db->selectOne(
            "SELECT id FROM `carts` WHERE session_key = ? AND (user_id IS NULL OR user_id = 0) LIMIT 1",
            's',
            [$sessionKey]
        );

        if (!$guestCart) {
            return;
        }

        $userCartId = self::layHoacTaoGioHang((int) $userId, null);
        $guestCartId = (int) $guestCart['id'];

        if ($userCartId === $guestCartId) {
            return;
        }

        $guestItems = $db->select("SELECT variant_id, quantity FROM `cart_items` WHERE cart_id = ?", 'i', [$guestCartId]);
        foreach ($guestItems as $gi) {
            $db->execute(
                "INSERT INTO `cart_items` (`cart_id`, `variant_id`, `quantity`)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE `quantity` = `quantity` + VALUES(`quantity`)",
                'iii',
                [$userCartId, (int) $gi['variant_id'], (int) $gi['quantity']]
            );
        }

        $db->execute("DELETE FROM `carts` WHERE id = ?", 'i', [$guestCartId]);
    }
}
?>
