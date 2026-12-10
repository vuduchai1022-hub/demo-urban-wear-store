<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/api.php
 * Mô tả: Bộ điều phối REST / AJAX JSON API an toàn (chống IDOR, chống rò rỉ SQL, khóa CORS localhost, đồng bộ giỏ hàng).
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');

// Cho phép phản chiếu CORS Credentials với origin cục bộ (localhost, 127.0.0.1) và IP mạng LAN/NAT nội bộ
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && preg_match('#^https?://(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})(:\d+)?$#i', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/Category.php';
require_once __DIR__ . '/Product.php';
require_once __DIR__ . '/User.php';
require_once __DIR__ . '/Cart.php';
require_once __DIR__ . '/Order.php';
require_once __DIR__ . '/Review.php';

function getRequestInput(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

function jsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$action = trim($_GET['action'] ?? $_POST['action'] ?? 'home');
$currentUser = $_SESSION['user'] ?? null;
$currentUserId = $currentUser['id'] ?? null;
$currentUserRole = $currentUser['role'] ?? 'guest';
$sessionKey = session_id();

try {
    switch ($action) {
        case 'home':
            jsonResponse([
                'success'                 => true,
                'free_shipping_threshold' => FREE_SHIPPING_THRESHOLD,
                'categories'              => Category::layTatCa(true),
                'new_arrivals'            => Product::laySanPhamMoi(4),
                'best_sellers'            => Product::laySanPhamBanChay(4),
                'catalog'                 => Product::layTatCa(true)
            ]);
            break;

        case 'categories':
            jsonResponse([
                'success'    => true,
                'categories' => Category::layTatCa(true)
            ]);
            break;

        case 'products':
        case 'search':
            $result = Product::locVaTimKiem($_GET);
            jsonResponse(array_merge(['success' => true], $result));
            break;

        case 'product_detail':
            $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
            $slug = trim($_GET['slug'] ?? '');
            $product = $id > 0 ? Product::layTheoId($id) : ($slug !== '' ? Product::layTheoSlug($slug) : null);

            if (!$product) {
                jsonResponse(['success' => false, 'message' => 'Product not found.'], 404);
            }

            jsonResponse([
                'success'          => true,
                'product'          => $product,
                'reviews'          => Review::layTheoSanPham($product['id'], true),
                'related_products' => Product::laySanPhamLienQuan($product['id'], $product['category_id'], 4)
            ]);
            break;

        case 'register':
            $input = getRequestInput();
            $res = User::dangKy(
                $input['full_name'] ?? '',
                $input['email'] ?? '',
                $input['password'] ?? '',
                $input['phone'] ?? null,
                $input['address'] ?? null
            );
            if ($res['success']) {
                $_SESSION['user'] = $res['user'];
                Cart::gopGioHangKhiDangNhap($res['user']['id'], $sessionKey);
            }
            jsonResponse($res, $res['success'] ? 201 : 400);
            break;

        case 'login':
            $input = getRequestInput();
            $res = User::dangNhap($input['email'] ?? '', $input['password'] ?? '');
            if ($res['success']) {
                $_SESSION['user'] = $res['user'];
                Cart::gopGioHangKhiDangNhap($res['user']['id'], $sessionKey);
            }
            jsonResponse($res, $res['success'] ? 200 : 401);
            break;

        case 'logout':
            unset($_SESSION['user']);
            jsonResponse(['success' => true, 'message' => 'Signed out successfully.']);
            break;

        case 'me':
            jsonResponse([
                'success'       => true,
                'authenticated' => $currentUserId !== null,
                'user'          => $currentUser
            ]);
            break;

        case 'cart':
            jsonResponse([
                'success' => true,
                'cart'    => Cart::layChiTietGioHang($currentUserId, $sessionKey)
            ]);
            break;

        case 'cart_add':
            $input = getRequestInput();
            $res = Cart::themVaoGio(
                $input['product_id'] ?? $input['id'] ?? 0,
                $input['quantity'] ?? $input['qty'] ?? 1,
                $input['color'] ?? $input['color_name'] ?? null,
                $input['size'] ?? null,
                $input['variant_id'] ?? null,
                $currentUserId,
                $sessionKey
            );
            jsonResponse($res, $res['success'] ? 200 : 400);
            break;

        case 'cart_sync':
            $input = getRequestInput();
            $items = is_array($input['items'] ?? null) ? $input['items'] : [];
            $res = Cart::dongBoTuClient($items, $currentUserId, $sessionKey);
            jsonResponse($res, $res['success'] ? 200 : 400);
            break;

        case 'cart_update':
            $input = getRequestInput();
            $res = Cart::capNhatSoLuong(
                $input['cart_item_id'] ?? 0,
                $input['quantity'] ?? $input['qty'] ?? 1,
                $currentUserId,
                $sessionKey
            );
            jsonResponse($res, $res['success'] ? 200 : 400);
            break;

        case 'cart_remove':
            $input = getRequestInput();
            $res = Cart::xoaKhoiGio($input['cart_item_id'] ?? 0, $currentUserId, $sessionKey);
            jsonResponse($res);
            break;

        case 'cart_clear':
            jsonResponse(Cart::xoaToanBoGio($currentUserId, $sessionKey));
            break;

        case 'promo_validate':
            $input = getRequestInput();
            $code = (string) ($input['promo_code'] ?? $_GET['promo_code'] ?? '');
            $subtotal = (float) ($input['subtotal'] ?? $_GET['subtotal'] ?? 0);
            $eval = Order::tinhGiamGia($code, $subtotal);
            jsonResponse(array_merge(['success' => $eval['valid']], $eval), $eval['valid'] ? 200 : 400);
            break;

        case 'checkout':
            $input = getRequestInput();
            if (!empty($input['items']) && is_array($input['items'])) {
                $res = Order::taoDonHang($input, $input['items'], $currentUserId);
                if (!empty($res['success'])) {
                    Cart::xoaToanBoGio($currentUserId, $sessionKey);
                }
            } else {
                $res = Order::taoDonHangTuGioHang($input, $currentUserId, $sessionKey);
            }
            jsonResponse($res, $res['success'] ? 201 : 400);
            break;

        case 'order_confirm_payment':
            $input = getRequestInput();
            $code = trim((string) ($input['order_code'] ?? ''));
            $res = Order::xacNhanThanhToan($code);
            jsonResponse($res, $res['success'] ? 200 : 400);
            break;

        case 'orders':
            if (!$currentUserId) {
                jsonResponse(['success' => false, 'message' => 'Please sign in to view your order history.'], 401);
            }
            jsonResponse([
                'success' => true,
                'orders'  => Order::layDonHangCuaUser($currentUserId)
            ]);
            break;

        case 'order_detail':
            $code = trim($_GET['code'] ?? '');
            $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

            if ($code !== '') {
                $order = Order::layTheoMaDon($code);
                if (!$order) {
                    jsonResponse(['success' => false, 'message' => 'Order not found. Please check your order code.'], 404);
                }
                $isOwner = ($currentUserId !== null && (int) $order['user_id'] === (int) $currentUserId);
                if (!$isOwner && $currentUserRole !== 'admin') {
                    // Ẩn thông tin PII nhạy cảm khi khách tra cứu bằng mã đơn chưa đăng nhập
                    $order = Order::anThongTinNhayCam($order);
                }
                jsonResponse(['success' => true, 'order' => $order]);
            }

            // Chặn lỗ hổng IDOR: tra cứu bằng numeric ?id= bắt buộc phải đăng nhập đúng chủ đơn hoặc admin
            if ($id > 0) {
                if (!$currentUserId) {
                    jsonResponse(['success' => false, 'message' => 'Authentication required. Please use your Order Code to track guest orders.'], 401);
                }
                $order = Order::layTheoId($id);
                if (!$order) {
                    jsonResponse(['success' => false, 'message' => 'Order not found.'], 404);
                }
                if ((int) $order['user_id'] !== (int) $currentUserId && $currentUserRole !== 'admin') {
                    jsonResponse(['success' => false, 'message' => 'Access denied. You do not own this order.'], 403);
                }
                jsonResponse(['success' => true, 'order' => $order]);
            }

            jsonResponse(['success' => false, 'message' => 'Please provide a valid order code.'], 400);
            break;

        case 'review_add':
            if (!$currentUserId) {
                jsonResponse(['success' => false, 'message' => 'Please sign in to submit a product review.'], 401);
            }
            $input = getRequestInput();
            $pid = (int) ($input['product_id'] ?? 0);
            $rating = (int) ($input['rating'] ?? 5);
            $comment = trim((string) ($input['comment'] ?? ''));

            $res = Review::themHoacCapNhat($pid, $currentUserId, $rating, $comment, true);
            $status = (int) ($res['status'] ?? ($res['success'] ? 200 : 400));
            $payload = [
                'success' => (bool) $res['success'],
                'message' => $res['message']
            ];
            if ($res['success']) {
                $payload['reviews'] = Review::layTheoSanPham($pid, true);
            }
            jsonResponse($payload, $status);
            break;

        default:
            jsonResponse(['success' => false, 'message' => 'Invalid API action.'], 400);
    }
} catch (Throwable $e) {
    // Không bao giờ rò rỉ thông báo lỗi SQL nội bộ ra ngoài Client
    error_log('[URBAN WEAR API ERROR] ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Internal server error. Please try again later.'
    ], 500);
}
?>
