<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Order.php
 * Mô tả: Model quản lý bảng `orders` và `order_items` với Validate chặt chẽ,
 * khóa dòng tồn kho `FOR UPDATE`, kiểm tra `affected_rows` chống bán quá tồn kho (oversell).
 */

require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Product.php';
require_once __DIR__ . '/Cart.php';

class Order
{
    private const ALLOWED_PAYMENTS = ['cod', 'vnpay', 'momo', 'visa', 'mastercard', 'bank_transfer'];

    public static function taoMaDonHang()
    {
        $rand = strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
        return 'UW-' . date('Ymd') . '-' . $rand;
    }

    public static function taoDonHang(array $customerInfo, array $rawItems, $userId = null)
    {
        $customerName = trim((string) ($customerInfo['customer_name'] ?? ''));
        $customerPhone = trim((string) ($customerInfo['customer_phone'] ?? ''));
        $customerEmail = trim((string) ($customerInfo['customer_email'] ?? ''));
        $shippingAddress = trim((string) ($customerInfo['shipping_address'] ?? ''));
        $paymentMethod = mb_strtolower(trim((string) ($customerInfo['payment_method'] ?? 'cod')), 'UTF-8');
        $note = trim((string) ($customerInfo['note'] ?? ''));

        if ($customerName === '' || $customerPhone === '' || $shippingAddress === '') {
            return [
                'success' => false,
                'message' => 'Please complete your full name, phone number, and shipping address.'
            ];
        }

        if (!preg_match('/^[0-9+\-\s()]{9,15}$/', $customerPhone)) {
            return [
                'success' => false,
                'message' => 'Please enter a valid phone number (9–15 digits).'
            ];
        }

        if ($customerEmail !== '' && !filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            return [
                'success' => false,
                'message' => 'Please enter a valid email address.'
            ];
        }

        if (!in_array($paymentMethod, self::ALLOWED_PAYMENTS, true)) {
            return [
                'success' => false,
                'message' => 'Unsupported payment method selected.'
            ];
        }

        if (empty($rawItems)) {
            return [
                'success' => false,
                'message' => 'Your shopping bag is empty.'
            ];
        }

        $db = Database::getInstance();
        $db->beginTransaction();

        try {
            $preparedItems = [];
            $subtotal = 0;

            foreach ($rawItems as $entry) {
                $qty = max(1, (int) ($entry['quantity'] ?? $entry['qty'] ?? 1));
                $variantId = !empty($entry['variant_id']) ? (int) $entry['variant_id'] : 0;

                if ($variantId <= 0) {
                    $pid = (int) ($entry['product_id'] ?? $entry['id'] ?? 0);
                    $color = $entry['color_name'] ?? $entry['color'] ?? null;
                    $size = $entry['size'] ?? null;
                    $found = Product::timBienThe($pid, $color, $size);
                    $variantId = $found ? (int) $found['id'] : 0;
                }

                if ($variantId <= 0) {
                    throw new RuntimeException('One of the items in your bag is no longer available.');
                }

                // Khóa hàng tồn kho bằng FOR UPDATE trong Transaction để tránh race condition
                $variant = $db->selectOne(
                    "SELECT pv.*, p.name AS product_name, p.sku AS product_sku, p.price, p.sale_price
                     FROM `product_variants` pv
                     JOIN `products` p ON p.id = pv.product_id
                     WHERE pv.id = ?
                     FOR UPDATE",
                    'i',
                    [$variantId]
                );

                if (!$variant) {
                    throw new RuntimeException('One of the items in your bag is no longer available.');
                }

                if ((int) $variant['stock'] < $qty) {
                    throw new RuntimeException(sprintf(
                        'Insufficient stock for "%s" (%s / %s): only %d left.',
                        $variant['product_name'],
                        $variant['color_name'],
                        $variant['size'],
                        (int) $variant['stock']
                    ));
                }

                $regularPrice = (float) $variant['price'];
                $salePrice = $variant['sale_price'] !== null ? (float) $variant['sale_price'] : null;
                $unitPrice = ($salePrice !== null && $salePrice < $regularPrice) ? $salePrice : $regularPrice;
                $lineTotal = $unitPrice * $qty;
                $subtotal += $lineTotal;

                $preparedItems[] = [
                    'product_id'   => (int) $variant['product_id'],
                    'variant_id'   => (int) $variant['id'],
                    'product_name' => $variant['product_name'],
                    'product_sku'  => $variant['sku'] ?: $variant['product_sku'],
                    'color_name'   => $variant['color_name'],
                    'size'         => $variant['size'],
                    'unit_price'   => $unitPrice,
                    'quantity'     => $qty,
                    'line_total'   => $lineTotal
                ];
            }

            $shippingFee = ($subtotal >= FREE_SHIPPING_THRESHOLD) ? 0 : DEFAULT_SHIPPING_FEE;
            $totalAmount = $subtotal + $shippingFee;
            $orderCode = self::taoMaDonHang();
            $uid = $userId ? (int) $userId : null;

            $sqlOrder = "INSERT INTO `orders`
                         (`order_code`, `user_id`, `customer_name`, `customer_phone`, `customer_email`,
                          `shipping_address`, `subtotal`, `shipping_fee`, `total_amount`,
                          `payment_method`, `payment_status`, `order_status`, `note`)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', 'pending', ?)";

            $orderId = $db->insert($sqlOrder, 'sissssdddss', [
                $orderCode,
                $uid,
                $customerName,
                $customerPhone,
                $customerEmail !== '' ? $customerEmail : null,
                $shippingAddress,
                $subtotal,
                $shippingFee,
                $totalAmount,
                $paymentMethod,
                $note !== '' ? $note : null
            ]);

            if ($orderId <= 0) {
                throw new RuntimeException('Unable to create order record.');
            }

            $sqlItem = "INSERT INTO `order_items`
                        (`order_id`, `product_id`, `variant_id`, `product_name`, `product_sku`,
                         `color_name`, `size`, `unit_price`, `quantity`, `line_total`)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            foreach ($preparedItems as $pi) {
                $itemId = $db->insert($sqlItem, 'iiissssdid', [
                    $orderId,
                    $pi['product_id'],
                    $pi['variant_id'],
                    $pi['product_name'],
                    $pi['product_sku'],
                    $pi['color_name'],
                    $pi['size'],
                    $pi['unit_price'],
                    $pi['quantity'],
                    $pi['line_total']
                ]);

                if ($itemId <= 0) {
                    throw new RuntimeException('Unable to save order line items.');
                }

                // Kiểm tra affected_rows > 0 để đảm bảo tồn kho thực sự đã được trừ
                $affected = $db->executeAffected(
                    "UPDATE `product_variants`
                     SET `stock` = `stock` - ?
                     WHERE `id` = ? AND `stock` >= ?",
                    'iii',
                    [$pi['quantity'], $pi['variant_id'], $pi['quantity']]
                );

                if ($affected <= 0) {
                    throw new RuntimeException('Stock changed during checkout for ' . $pi['product_name'] . '. Please review your bag.');
                }
            }

            $db->commit();

            return [
                'success' => true,
                'message' => 'Order placed successfully.',
                'order'   => self::layTheoId($orderId)
            ];
        } catch (Throwable $e) {
            $db->rollback();
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public static function taoDonHangTuGioHang(array $customerInfo, $userId = null, $sessionKey = null)
    {
        $cartData = Cart::layChiTietGioHang($userId, $sessionKey);
        if (empty($cartData['items'])) {
            return ['success' => false, 'message' => 'Your shopping bag is currently empty.'];
        }

        $result = self::taoDonHang($customerInfo, $cartData['items'], $userId);
        if (!empty($result['success'])) {
            Cart::xoaToanBoGio($userId, $sessionKey);
        }
        return $result;
    }

    public static function layTheoId($orderId)
    {
        $db = Database::getInstance();
        $order = $db->selectOne("SELECT * FROM `orders` WHERE id = ? LIMIT 1", 'i', [(int) $orderId]);
        if (!$order) {
            return null;
        }
        $order['items'] = $db->select(
            "SELECT * FROM `order_items` WHERE order_id = ? ORDER BY id ASC",
            'i',
            [(int) $orderId]
        );
        return $order;
    }

    public static function layTheoMaDon($orderCode)
    {
        $db = Database::getInstance();
        $order = $db->selectOne("SELECT * FROM `orders` WHERE order_code = ? LIMIT 1", 's', [trim($orderCode)]);
        if (!$order) {
            return null;
        }
        $order['items'] = $db->select(
            "SELECT * FROM `order_items` WHERE order_id = ? ORDER BY id ASC",
            'i',
            [(int) $order['id']]
        );
        return $order;
    }

    /**
     * Ẩn một phần thông tin cá nhân nhạy cảm (SĐT/Email/Địa chỉ) khi tra cứu không đăng nhập
     */
    public static function anThongTinNhayCam(array $order): array
    {
        if (!empty($order['customer_phone']) && strlen($order['customer_phone']) >= 6) {
            $phone = $order['customer_phone'];
            $order['customer_phone'] = substr($phone, 0, 3) . '****' . substr($phone, -3);
        }
        if (!empty($order['customer_email'])) {
            $parts = explode('@', $order['customer_email']);
            $order['customer_email'] = substr($parts[0], 0, 2) . '***@' . ($parts[1] ?? '');
        }
        if (!empty($order['shipping_address'])) {
            $order['shipping_address'] = 'Verified shipping address on file';
        }
        return $order;
    }

    public static function layDonHangCuaUser($userId)
    {
        $db = Database::getInstance();
        return $db->select(
            "SELECT * FROM `orders` WHERE user_id = ? ORDER BY created_at DESC",
            'i',
            [(int) $userId]
        );
    }

    public static function layTatCaDonHang($orderStatus = null)
    {
        $db = Database::getInstance();
        if ($orderStatus && in_array($orderStatus, ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'], true)) {
            return $db->select(
                "SELECT * FROM `orders` WHERE order_status = ? ORDER BY created_at DESC",
                's',
                [$orderStatus]
            );
        }
        return $db->select("SELECT * FROM `orders` ORDER BY created_at DESC");
    }

    public static function capNhatTrangThaiDon($orderId, $newStatus)
    {
        $valid = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
        if (!in_array($newStatus, $valid, true)) {
            return false;
        }

        $db = Database::getInstance();
        $order = self::layTheoId($orderId);
        if (!$order) {
            return false;
        }

        // Không cho phép mở lại đơn đã hủy (tránh sai lệch tồn kho)
        if ($order['order_status'] === 'cancelled' && $newStatus !== 'cancelled') {
            return false;
        }

        $db->beginTransaction();
        try {
            if ($newStatus === 'cancelled' && $order['order_status'] !== 'cancelled') {
                foreach ($order['items'] as $item) {
                    if (!empty($item['variant_id'])) {
                        $db->execute(
                            "UPDATE `product_variants` SET `stock` = `stock` + ? WHERE `id` = ?",
                            'ii',
                            [(int) $item['quantity'], (int) $item['variant_id']]
                        );
                    }
                }
            }

            $ok = $db->execute(
                "UPDATE `orders` SET `order_status` = ? WHERE `id` = ?",
                'si',
                [$newStatus, (int) $orderId]
            );

            $db->commit();
            return $ok;
        } catch (Throwable $e) {
            $db->rollback();
            return false;
        }
    }

    public static function capNhatTrangThaiThanhToan($orderId, $paymentStatus)
    {
        if (!in_array($paymentStatus, ['unpaid', 'paid', 'refunded'], true)) {
            return false;
        }
        $db = Database::getInstance();
        return $db->execute(
            "UPDATE `orders` SET `payment_status` = ? WHERE `id` = ?",
            'si',
            [$paymentStatus, (int) $orderId]
        );
    }
}
?>
