# URBAN WEAR — Full-Stack Streetwear E-Commerce (`H:\urban-wear-store`)

Hệ thống thương mại điện tử thời trang **URBAN WEAR** (*"DEFINE YOUR OWN STYLE."*) hoàn chỉnh cả **Frontend (Bootstrap 5 + CSS3 + Vanilla JS)** và **Backend (PHP OOP + MySQL `urban_wear`)**.

## Cấu trúc dự án

```text
H:\urban-wear-store\
├── index.php                       # Điểm vào tự động chuyển tới font-end/index.html
├── back-end\                       # Backend PHP OOP + REST/JSON API
│   ├── config.php                  # Cấu hình MySQL (urban_wear) & ngưỡng Free Ship 999.000 VNĐ
│   ├── Database.php                # Singleton MySQLi Prepared Statements & Transaction
│   ├── Category.php                # Quản lý bảng `categories`
│   ├── Product.php                 # Quản lý bảng `products`, `product_images`, `product_variants`
│   ├── User.php                    # Quản lý bảng `users` (Đăng ký, Đăng nhập, Phân quyền)
│   ├── Cart.php                    # Quản lý bảng `carts` & `cart_items`
│   ├── Order.php                   # Quản lý bảng `orders` & `order_items` + Trừ/Hoàn tồn kho
│   ├── Review.php                  # Quản lý bảng `reviews` & đồng bộ điểm rating
│   └── api.php                     # 17 Endpoint JSON kết nối trực tiếp với Frontend
├── font-end\                       # Giao diện Storefront kết nối trực tiếp MySQL qua api.php
│   ├── index.html                  # Trang chủ 13 khu vực (Render động từ MySQL)
│   ├── shop.html                   # Trang Cửa hàng & Bộ lọc đa điều kiện từ MySQL
│   ├── product-detail.html         # Chi tiết sản phẩm, tồn kho biến thể, đánh giá & SP liên quan
│   ├── cart.html                   # Trang Giỏ hàng & Thanh tiến trình Free Ship
│   ├── checkout.html               # Trang Thanh toán — Lưu đơn thật vào MySQL & Xuất mã đơn UW-...
│   ├── login.html                  # Đăng nhập / Đăng ký / Lịch sử đơn hàng / Tra cứu mã đơn
│   ├── register.html               # Chuyển hướng nhanh tới tab Đăng ký
│   ├── style.css                   # 1 file CSS3 Design System duy nhất cho toàn bộ các trang
│   └── script.js                   # 1 file JS duy nhất điều khiển toàn bộ hệ thống & API
└── sql\
    └── urban_wear.sql              # Bản sao lưu CSDL MySQL/MariaDB
```

## Cách khởi chạy xem trực tiếp

### Cách 1: Chạy ngay tại ổ `H:\` bằng PHP Server
```powershell
php -S localhost:8088 -t H:\urban-wear-store
```
Truy cập: `http://localhost:8088/font-end/index.html`

### Cách 2: Chạy qua XAMPP Apache
Sao chép thư mục `urban-wear-store` vào `C:\xampp\htdocs\` và truy cập:
`http://localhost/urban-wear-store/`
