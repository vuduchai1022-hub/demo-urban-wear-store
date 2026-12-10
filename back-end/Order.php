<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Order.php
 * Mô tả: Model quản lý bảng `orders` và `order_items`:
 *   - Validate đầu vào chặt chẽ, khóa tồn kho `FOR UPDATE`, kiểm tra `affected_rows`
 *   - Hỗ trợ mã giảm giá (`URBAN10`, `STREET50`, `FREESHIP`)
 *   - Hỗ trợ xác nhận thanh toán chuyển khoản QR / MoMo / Thẻ cập nhật `payment_status = 'paid'`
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

    /**
     * Kiểm tra và tính toán ưu đãi từ mã giảm giá (Promo Code)
     */
    public static function tinhGiamGia(?string $promoCode, float $subtotal): array
    {
        $code = strtoupper(trim((string) $promoCode));
        if ($code === '') {
            return [
                'valid'     => false,
                'code'      => '',
                'discount'  => 0,
                'free_ship' => false,
                'label'     => '',
                'message'   => 'Please enter a promo code.'
            ];
        }

        switch ($code) {
            case 'URBAN10':
                $discount = (float) round($subtotal * 0.10);
                return [
                    'valid'     => true,
                    'code'      => 'URBAN10',
                    'discount'  => $discount,
                    'free_ship' => false,
                    'label'     => '10% OFF MEMBER DROP',
                    'message'   => 'Applied URBAN10 — 10% off your order.'
                ];

            case 'STREET50':
                if ($subtotal < 500000) {
                    return [
                        'valid'     => false,
                        'code'      => 'STREET50',
                        'discount'  => 0,
                        'free_ship' => false,
                        'label'     => '',
                        'message'   => 'STREET50 requires a minimum subtotal of 500.000 VNĐ.'
                    ];
                }
                return [
                    'valid'     => true,
                    'code'      => 'STREET50',
                    'discount'  => 50000,
                    'free_ship' => false,
                    'label'     => '-50.000 VNĐ VOUCHER',
                    'message'   => 'Applied STREET50 — 50.000 VNĐ discount.'
                ];

            case 'FREESHIP':
                return [
                    'valid'     => true,
                    'code'      => 'FREESHIP',
                    'discount'  => 0,
                    'free_ship' => true,
                    'label'     => 'COMPLIMENTARY EXPRESS SHIPPING',
                    'message'   => 'Applied FREESHIP — Free shipping unlocked.'
                ];

            default:
                return [
                    'valid'     => false,
                    'code'      => $code,
                    'discount'  => 0,
                    'free_ship' => false,
                    'label'     => '',
                    'message'   => 'Invalid promo code. Try URBAN10, STREET50, or FREESHIP.'
                ];
        }
    }

    public static function taoDonHang(array $customerInfo, array $rawItems, $userId = null)
    {
        $customerName = trim((string) ($customerInfo['customer_name'] ?? ''));
        $customerPhone = trim((string) ($customerInfo['customer_phone'] ?? ''));
        $customerEmail = trim((string) ($customerInfo['customer_email'] ?? ''));
        $shippingAddress = trim((string) ($customerInfo['shipping_address'] ?? ''));
        $paymentMethod = mb_strtolower(trim((string) ($customerInfo['payment_method'] ?? 'cod')), 'UTF-8');
        $promoCode = strtoupper(trim((string) ($customerInfo['promo_code'] ?? '')));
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

            // Áp dụng mã giảm giá hợp lệ nếu có
            $discountAmount = 0;
            $freeShipByPromo = false;
            $appliedPromo = '';
            if ($promoCode !== '') {
                $promoEval = self::tinhGiamGia($promoCode, $subtotal);
                if ($promoEval['valid']) {
                    $discountAmount = (float) $promoEval['discount'];
                    $freeShipByPromo = (bool) $promoEval['free_ship'];
                    $appliedPromo = $promoEval['code'];
                    $promoNote = sprintf('[PROMO: %s | -%s VNĐ]', $appliedPromo, number_format($discountAmount, 0, ',', '.'));
                    $note = $note !== '' ? ($note . ' ' . $promoNote) : $promoNote;
                }
            }

            $shippingFee = ($subtotal >= FREE_SHIPPING_THRESHOLD || $freeShipByPromo) ? 0 : DEFAULT_SHIPPING_FEE;
            $totalAmount = max(0, $subtotal - $discountAmount) + $shippingFee;
            $orderCode = self::taoMaDonHang();
            $uid = $userId ? (int) $userId : null;

            // Thanh toán thẻ (Visa/Mastercard) xác nhận thanh toán ngay lập tức
            $isInstantCard = in_array($paymentMethod, ['visa', 'mastercard'], true);
            $paymentStatus = $isInstantCard ? 'paid' : 'unpaid';
            $orderStatus = $isInstantCard ? 'confirmed' : 'pending';

            $sqlOrder = "INSERT INTO `orders`
                         (`order_code`, `user_id`, `customer_name`, `customer_phone`, `customer_email`,
                          `shipping_address`, `subtotal`, `shipping_fee`, `total_amount`,
                          `payment_method`, `payment_status`, `order_status`, `note`)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $orderId = $db->insert($sqlOrder, 'sissssdddssss', [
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
                $paymentStatus,
                $orderStatus,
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

            $createdOrder = self::layTheoId($orderId);
            $createdOrder['discount_amount'] = $discountAmount;
            $createdOrder['promo_code'] = $appliedPromo;

            return [
                'success' => true,
                'message' => 'Order placed successfully.',
                'order'   => $createdOrder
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

    /**
     * Xác nhận đã hoàn tất thanh toán chuyển khoản VietQR / VNPAY / MoMo
     */
    public static function xacNhanThanhToan(string $orderCode): array
    {
        $code = trim($orderCode);
        if ($code === '') {
            return ['success' => false, 'message' => 'Order code is required.'];
        }

        $order = self::layTheoMaDon($code);
        if (!$order) {
            return ['success' => false, 'message' => 'Order not found.'];
        }

        if ($order['order_status'] === 'cancelled') {
            return ['success' => false, 'message' => 'Cannot confirm payment for a cancelled order.'];
        }

        $db = Database::getInstance();
        $nextStatus = $order['order_status'] === 'pending' ? 'confirmed' : $order['order_status'];
        $ok = $db->execute(
            "UPDATE `orders` SET `payment_status` = 'paid', `order_status` = ? WHERE `id` = ?",
            'si',
            [$nextStatus, (int) $order['id']]
        );

        return [
            'success' => $ok,
            'message' => $ok ? 'Payment confirmed! Your official receipt has been updated to PAID.' : 'Unable to confirm payment.',
            'order'   => self::layTheoId((int) $order['id'])
        ];
    }

    private static function boSungDiscountTuOrder(array $order): array
    {
        $sub = (float) ($order['subtotal'] ?? 0);
        $ship = (float) ($order['shipping_fee'] ?? 0);
        $total = (float) ($order['total_amount'] ?? 0);
        $order['discount_amount'] = max(0, ($sub + $ship) - $total);
        return $order;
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
        return self::boSungDiscountTuOrder($order);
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
        return self::boSungDiscountTuOrder($order);
    }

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
        $orders = $db->select(
            "SELECT * FROM `orders` WHERE user_id = ? ORDER BY created_at DESC",
            'i',
            [(int) $userId]
        );
        foreach ($orders as &$ord) {
            $ord['items'] = $db->select(
                "SELECT * FROM `order_items` WHERE order_id = ? ORDER BY id ASC",
                'i',
                [(int) $ord['id']]
            );
            $ord = self::boSungDiscountTuOrder($ord);
        }
        unset($ord);
        return $orders;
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
