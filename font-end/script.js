/**
 * URBAN WEAR — Contemporary Streetwear E-Commerce (QA-Hardened Full-Stack Edition)
 * File: font-end/script.js
 * Đã khắc phục toàn bộ lỗi QA:
 *   - Đồng bộ giỏ hàng 2 chiều (`cart_sync`) + giới hạn theo tồn kho thực tế (`stock`)
 *   - Xử lý chính xác sản phẩm không tồn tại (`?id=999` -> 404 Not Found, không fallback nhầm ID 1)
 *   - Hỗ trợ lọc `?collection=street-culture` và cập nhật trạng thái active cho `MEN` / `WOMEN` / `COLLECTION`
 *   - Scroll Reveal an toàn kể cả khi bấm phím `End` nhảy thẳng xuống cuối trang
 *   - Tích hợp Modal Chính sách & Bảng Size cho 6 liên kết Footer (không còn dead links)
 *   - Validate phía Client đầy đủ & đồng nhất ngôn ngữ tiếng Anh chuẩn quốc tế
 */

/* ==========================================================================
   PHẦN 1: DỮ LIỆU DỰ PHÒNG (OFFLINE FALLBACK) — SẼ ĐƯỢC GHI ĐÈ BỞI MYSQL LIVE
   ========================================================================== */
window.FREE_SHIPPING_THRESHOLD = 999000;
window.DEFAULT_SHIPPING_FEE = 35000;
window.URBAN_PUBLIC_URL = 'http://172.16.30.108:8080';

window.URBAN_CATEGORIES = [
    { id: 1, slug: 't-shirts', name: 'T-SHIRTS', tagline: '280GSM HEAVYWEIGHT JERSEY', item_count: 3, image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85' },
    { id: 2, slug: 'hoodies', name: 'HOODIES', tagline: '480GSM BOXY FRENCH TERRY', item_count: 3, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85' },
    { id: 3, slug: 'pants', name: 'PANTS', tagline: 'WIDE-LEG & TACTICAL CARGO', item_count: 2, image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=85' },
    { id: 4, slug: 'jackets', name: 'JACKETS', tagline: 'VARSITY, LEATHER & SHELL', item_count: 2, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85' },
    { id: 5, slug: 'accessories', name: 'ACCESSORIES', tagline: 'HEADWEAR & UTILITY BAGS', item_count: 2, image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85' }
];

window.URBAN_CATALOG = [
    { id: 1, sku: 'UW-FW26-001', name: 'MONOLITH ACID WASH OVERSIZED TEE', category: 't-shirts', category_name: 'T-SHIRTS', gender: 'unisex', price: 650000, sale_price: 550000, is_new: true, is_bestseller: false, rating: 4.9, review_count: 64, material: '100% Heavyweight Organic Cotton (280 GSM)', fit: 'Boxy / Drop-Shoulder Fit', colors: [{ name: 'Washed Obsidian', hex: '#111111' }, { name: 'Sand Beige', hex: '#D8CBB8' }, { name: 'Concrete Grey', hex: '#777777' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=85'], short_desc: '280GSM heavyweight combed cotton tee treated with a bespoke vintage mineral wash. Cut in an architectural drop-shoulder boxy silhouette.' },
    { id: 2, sku: 'UW-FW26-002', name: 'CONCRETE 480GSM BOXY HOODIE', category: 'hoodies', category_name: 'HOODIES', gender: 'unisex', price: 1190000, sale_price: 990000, is_new: true, is_bestseller: true, rating: 5.0, review_count: 112, material: '100% Loopback French Terry (480 GSM)', fit: 'Cropped Boxy Street Fit', colors: [{ name: 'Jet Black', hex: '#111111' }, { name: 'Stone Beige', hex: '#D8CBB8' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Ultra-dense 480GSM French terry hoodie engineered with a double-layered structured hood, drop shoulders, and clean kangaroo pocket.' },
    { id: 3, sku: 'UW-FW26-003', name: 'UTILITY WIDE-LEG CARGO TROUSERS', category: 'pants', category_name: 'PANTS', gender: 'men', price: 1080000, sale_price: null, is_new: true, is_bestseller: false, rating: 4.8, review_count: 49, material: '100% Brushed Cotton Ripstop Twill', fit: 'Relaxed Wide-Leg Fit', colors: [{ name: 'Charcoal', hex: '#222222' }, { name: 'Sand Khaki', hex: '#D8CBB8' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Heavy twill wide-leg cargo pants featuring 3D gusseted bellow pockets, articulated knee pleats, and adjustable ankle drawcords.' },
    { id: 4, sku: 'UW-FW26-004', name: 'NOCTURNAL LEATHER VARSITY JACKET', category: 'jackets', category_name: 'JACKETS', gender: 'unisex', price: 2250000, sale_price: 1890000, is_new: true, is_bestseller: true, rating: 5.0, review_count: 78, material: '70% Melton Wool, 30% Vegan Pebble Leather', fit: 'Oversized Outerwear Fit', colors: [{ name: 'Obsidian / Bone', hex: '#111111' }, { name: 'Sand / Black', hex: '#D8CBB8' }], sizes: ['M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Statement wool-blend varsity jacket crafted with matte pebble-grain sleeves, tonal chenille insignia, and quilted satin lining.' },
    { id: 5, sku: 'UW-FW26-005', name: 'STUDIO ESSENTIAL HEAVY TEE — WHITE', category: 't-shirts', category_name: 'T-SHIRTS', gender: 'unisex', price: 540000, sale_price: 460000, is_new: false, is_bestseller: true, rating: 4.9, review_count: 168, material: '100% Combed Ring-Spun Cotton (270 GSM)', fit: 'Relaxed Boxy Fit', colors: [{ name: 'Optic White', hex: '#FFFFFF' }, { name: 'Jet Black', hex: '#111111' }, { name: 'Warm Beige', hex: '#D8CBB8' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Our signature high-neck ribbed tee with subtle high-density chest branding. Designed to hold structure wear after wear.' },
    { id: 6, sku: 'UW-FW26-006', name: 'VOID TWO-WAY METAL ZIP HOODIE', category: 'hoodies', category_name: 'HOODIES', gender: 'unisex', price: 1250000, sale_price: null, is_new: false, is_bestseller: true, rating: 5.0, review_count: 134, material: '100% Heavyweight Fleece Cotton (460 GSM)', fit: 'Boxy Silhouette', colors: [{ name: 'Charcoal Black', hex: '#222222' }, { name: 'Ash Grey', hex: '#777777' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Minimalist full-zip hoodie built with brushed silver YKK two-way hardware for effortless editorial proportion styling.' },
    { id: 7, sku: 'UW-FW26-007', name: 'ARCHITECTURAL PLEATED WIDE DENIM', category: 'pants', category_name: 'PANTS', gender: 'women', price: 1050000, sale_price: 890000, is_new: false, is_bestseller: true, rating: 4.9, review_count: 95, material: '100% 14oz Non-Stretch Cotton Denim', fit: 'High-Rise Wide Drape', colors: [{ name: 'Washed Slate', hex: '#222222' }, { name: 'Jet Black', hex: '#111111' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85'], short_desc: '14oz raw-washed selvedge denim tailored with deep front pleats and an elongated puddle-drape leg opening.' },
    { id: 8, sku: 'UW-FW26-008', name: 'DISTRESSED EMBLEM 6-PANEL CAP', category: 'accessories', category_name: 'ACCESSORIES', gender: 'unisex', price: 450000, sale_price: 390000, is_new: false, is_bestseller: true, rating: 4.8, review_count: 87, material: '100% Heavy Washed Cotton Twill', fit: 'Adjustable Metal Strapback', colors: [{ name: 'Obsidian Black', hex: '#111111' }, { name: 'Sand Beige', hex: '#D8CBB8' }], sizes: ['ONE SIZE'], image_primary: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Sun-faded cotton twill cap finished with subtle hand-distressed brim edges and raised 3D URBAN WEAR embroidery.' },
    { id: 9, sku: 'UW-FW26-009', name: 'STEALTH TECHNICAL SHELL JACKET', category: 'jackets', category_name: 'JACKETS', gender: 'men', price: 1650000, sale_price: 1390000, is_new: false, is_bestseller: false, rating: 4.9, review_count: 41, material: '100% Recycled Technical Nylon Membrane', fit: 'Relaxed Technical Fit', colors: [{ name: 'Matte Black', hex: '#111111' }, { name: 'Stone Beige', hex: '#D8CBB8' }], sizes: ['M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Water-resistant 3-layer urban shell parka featuring concealed storm placket, matte waterproof zips, and cord-lock hem.' },
    { id: 10, sku: 'UW-FW26-010', name: 'CORDURA MODULAR CROSSBODY BAG', category: 'accessories', category_name: 'ACCESSORIES', gender: 'unisex', price: 720000, sale_price: 620000, is_new: true, is_bestseller: false, rating: 4.9, review_count: 53, material: '1000D Ballistic Nylon & Matte Alloy', fit: 'One Size Adjustable', colors: [{ name: 'Obsidian', hex: '#111111' }], sizes: ['ONE SIZE'], image_primary: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Ballistic Cordura messenger bag with magnetic fidlock-inspired strap hardware and multi-compartment street organization.' },
    { id: 11, sku: 'UW-FW26-011', name: 'RAW-SEAM HEAVY KNIT SWEATER', category: 'hoodies', category_name: 'HOODIES', gender: 'women', price: 980000, sale_price: 840000, is_new: false, is_bestseller: false, rating: 4.8, review_count: 37, material: '100% Heavy Gauge Combed Cotton Knit', fit: 'Oversized Editorial Drape', colors: [{ name: 'Sand Beige', hex: '#D8CBB8' }, { name: 'Jet Black', hex: '#111111' }], sizes: ['S', 'M', 'L'], image_primary: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Chunky fisherman-ribbed cotton jumper detailed with exposed reverse seams and relaxed elongated sleeves.' },
    { id: 12, sku: 'UW-FW26-012', name: 'IDENTITY BACKPRINT GRAPHIC TEE', category: 't-shirts', category_name: 'T-SHIRTS', gender: 'unisex', price: 590000, sale_price: null, is_new: false, is_bestseller: false, rating: 4.9, review_count: 79, material: '100% Organic Heavy Jersey (280 GSM)', fit: 'Boxy Streetwear Cut', colors: [{ name: 'Jet Black', hex: '#111111' }, { name: 'Optic White', hex: '#FFFFFF' }], sizes: ['S', 'M', 'L', 'XL'], image_primary: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=900&q=85', image_secondary: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85', gallery: ['https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1200&q=85'], short_desc: 'Architectural typography screen-printed on heavyweight black jersey using matte plastisol ink.' }
];

/* ==========================================================================
   PHẦN 2: HỆ THỐNG FRONTEND + KẾT NỐI BACKEND API MYSQL
   ========================================================================== */
(function () {
    'use strict';

    const API_BASE = '../back-end/api.php';
    const CART_STORAGE_KEY = 'urban_wear_bag_v1';
    const ANNOUNCEMENT_KEY = 'urban_wear_promo_dismissed';
    let FREE_SHIPPING_LIMIT = Number(window.FREE_SHIPPING_THRESHOLD || 999000);
    const SHIPPING_FEE_DEFAULT = Number(window.DEFAULT_SHIPPING_FEE || 35000);
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE_REGEX = /^[0-9+\-\s()]{9,15}$/;
    const LANG_STORAGE_KEY = 'urban_wear_lang_v1';

    let currentLang = 'vi';
    try {
        const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === 'en' || savedLang === 'vi') currentLang = savedLang;
    } catch (_) {}

    function isVI() {
        return currentLang === 'vi';
    }

    function L(viText, enText) {
        return currentLang === 'vi' ? viText : enText;
    }

    function getLang() {
        return currentLang;
    }

    const STATIC_TEXT_VI = {
        'FREE SHIPPING FOR ORDERS OVER 999.000 VND': 'MIỄN PHÍ GIAO HÀNG CHO ĐƠN HÀNG TỪ 999.000 VNĐ',
        'HOME': 'TRANG CHỦ',
        'SHOP': 'CỬA HÀNG',
        'MEN': 'NAM',
        'WOMEN': 'NỮ',
        'COLLECTION': 'BỘ SƯU TẬP',
        'ABOUT': 'VỀ CHÚNG TÔI',
        'BY CATEGORY': 'THEO DANH MỤC',
        'All Streetwear Archive': 'Tất cả sản phẩm Streetwear',
        'T-Shirts — Heavyweight': 'Áo Thun — Vải Dày 280GSM',
        'Hoodies & Knitwear': 'Hoodie & Áo Len Dệt Kim',
        'Cargo & Wide Pants': 'Quần Cargo & Ống Rộng',
        'Varsity & Tech Jackets': 'Áo Khoác Varsity & Technical',
        'Caps & Utility Bags': 'Mũ Lưỡi Trai & Túi Đeo',
        'CURATED DROPS': 'BỘ SƯU TẬP CHỌN LỌC',
        'New Arrivals — FW26': 'Hàng Mới Về — FW26',
        'Most Wanted / Best Sellers': 'Bán Chạy Nhất',
        'The New Street Culture': 'Văn Hóa Đường Phố Mới',
        'The Urban Lookbook': 'Lookbook Thời Trang',
        'Seasonal Archive Offers': 'Ưu Đãi Theo Mùa',
        'DROP 01 // ESSENTIAL FLEECE': 'BỘ SƯU TẬP 01 // NỈ CAO CẤP',
        'SHOP HOODIES →': 'XEM ÁO HOODIE →',
        'LIMITED EDITION': 'PHIÊN BẢN GIỚI HẠN',
        'STATEMENT JACKETS →': 'XEM ÁO KHOÁC →',
        'View All Products': 'Xem Tất Cả Sản Phẩm',
        'T-Shirts': 'Áo Thun',
        'Hoodies': 'Áo Hoodie',
        'Pants': 'Quần',
        'Jackets': 'Áo Khoác',
        'Accessories': 'Phụ Kiện',
        'SHOPPING BAG': 'GIỎ HÀNG',
        'SIGN IN / ACCOUNT': 'ĐĂNG NHẬP / TÀI KHOẢN',
        'REGISTER MEMBER': 'ĐĂNG KÝ THÀNH VIÊN',
        'EXPLORE ARCHIVE': 'KHÁM PHÁ BỘ SƯU TẬP',
        'SUPPORT: 09:00 – 22:00 DAILY': 'HỖ TRỢ: 09:00 – 22:00 HẰNG NGÀY',
        'INSTANT ARCHIVE SEARCH': 'TÌM KIẾM SẢN PHẨM NHANH',
        'ESC / CLOSE ✕': 'ESC / ĐÓNG ✕',
        'SEARCH': 'TÌM KIẾM',
        'TRENDING:': 'XU HƯỚNG:',
        'SHOPPING BAG (': 'GIỎ HÀNG (',
        'SUBTOTAL': 'TẠM TÍNH',
        'Taxes included. Shipping & member codes calculated at checkout.': 'Đã bao gồm VAT. Phí vận chuyển & mã ưu đãi được tính khi thanh toán.',
        'Taxes included. Shipping calculated at checkout.': 'Đã bao gồm VAT. Phí vận chuyển được tính tại bước thanh toán.',
        'PROCEED TO CHECKOUT': 'TIẾN HÀNH THANH TOÁN',
        'VIEW SHOPPING BAG': 'XEM CHI TIẾT GIỎ HÀNG',
        'DEFINE YOUR OWN STYLE.': 'KHẲNG ĐỊNH PHONG CÁCH RIÊNG.',
        '“Fashion is not about following trends. It\'s about creating your own identity.”': '“Thời trang không phải là chạy theo xu hướng — mà là kiến tạo bản sắc riêng của chính bạn.”',
        'SHOP NOW': 'MUA NGAY',
        'EXPLORE COLLECTION': 'KHÁM PHÁ BỘ SƯU TẬP',
        'AUTUMN / WINTER 2026': 'THU / ĐÔNG 2026',
        'EDITORIAL DROP 01 // ARCHIVE': 'BỘ SƯU TẬP 01 // ARCHIVE',
        'CURATED DEPARTMENTS': 'DANH MỤC NỔI BẬT',
        'SHOP BY CATEGORY': 'MUA SẮM THEO DANH MỤC',
        'EXPLORE FULL ARCHIVE': 'XEM TOÀN BỘ SẢN PHẨM',
        'EXPLORE': 'KHÁM PHÁ',
        'LATEST DROP // FW26': 'BỘ SƯU TẬP MỚI // FW26',
        'NEW ARRIVALS': 'SẢN PHẨM MỚI VỀ',
        'Discover the latest additions to our collection.': 'Khám phá những thiết kế streetwear mới nhất vừa ra mắt.',
        'VIEW NEW DROP': 'XEM HÀNG MỚI',
        'CAPSULE COLLECTION 2026': 'BỘ SƯU TẬP ĐẶC BIỆT 2026',
        'THE NEW STREET CULTURE': 'VĂN HÓA ĐƯỜNG PHỐ MỚI',
        '“Made for those who refuse to blend in.”': '“Dành cho những cá tính không chịu hòa lẫn.”',
        'Constructed from heavyweight 480GSM French terry, custom mineral-washed jersey, and structured technical outerwear. Every silhouette balances raw street energy with contemporary minimalist tailoring.': 'Chế tác từ nỉ French Terry 480GSM dày dặn, cotton wash khoáng đặc biệt và áo khoác technical chuẩn phom. Mỗi thiết kế cân bằng giữa năng lượng đường phố và sự tối giản cao cấp.',
        'DISCOVER NOW': 'KHÁM PHÁ NGAY',
        'ESSENTIAL ICONS': 'BIỂU TƯỢNG BÁN CHẠY',
        'MOST WANTED': 'SẢN PHẨM BÁN CHẠY NHẤT',
        'Signature silhouettes defined and worn by our street community.': 'Những thiết kế bán chạy nhất được cộng đồng Streetwear yêu thích.',
        'VIEW ALL PRODUCTS': 'XEM TẤT CẢ SẢN PHẨM',
        'BRAND MANIFESTO': 'TUYÊN NGÔN THƯƠNG HIỆU',
        'MORE THAN JUST FASHION.': 'HƠN CẢ THỜI TRANG.',
        '“URBAN WEAR represents a generation that creates its own identity. We believe fashion is not about fitting in. It is about standing out.”': '“URBAN WEAR đại diện cho thế hệ tự tạo nên bản sắc riêng. Chúng tôi tin rằng thời trang không phải để hòa nhập — mà là để nổi bật.”',
        'Rooted in urban architecture, underground soundscapes, and elevated minimalism, our studio crafts enduring garments stripped of unnecessary noise—focusing relentlessly on proportion, fabric weight, and authentic self-expression.': 'Lấy cảm hứng từ kiến trúc đô thị và chủ nghĩa tối giản đương đại, studio của chúng tôi tạo nên những trang phục bền vững — tập trung tuyệt đối vào phom dáng, định lượng vải và cá tính nguyên bản.',
        'SIGNATURE FLEECE': 'VẢI NỈ ĐẶC TRƯNG',
        'COMBED COTTON': 'COTTON CHẢI KỸ',
        'LIMITED': 'GIỚI HẠN',
        'SMALL-BATCH DROPS': 'SẢN XUẤT SỐ LƯỢNG ÍT',
        'OUR STORY': 'CÂU CHUYỆN THƯƠNG HIỆU',
        'DESIGNED FOR INDIVIDUALS': 'THIẾT KẾ CHO CÁ TÍNH RIÊNG',
        'EDITORIAL ARCHIVE // ISSUE 01': 'TẠP CHÍ ẢNH // SỐ 01',
        'THE URBAN LOOKBOOK.': 'LOOKBOOK URBAN WEAR.',
        'Visual narratives captured across concrete streets and minimalist studios.': 'Những khung hình thời trang đường phố mang đậm hơi thở đô thị tối giản.',
        'SHOP ALL OUTFITS': 'MUA TẤT CẢ OUTFIT',
        'SHOP LOOK': 'XEM SẢN PHẨM',
        'FREE SHIPPING': 'MIỄN PHÍ VẬN CHUYỂN',
        'Complimentary express nationwide shipping on orders over 999.000 VND.': 'Miễn phí giao hàng nhanh toàn quốc cho đơn hàng từ 999.000 VNĐ.',
        'EASY RETURNS': 'ĐỔI TRẢ DỄ DÀNG',
        '14-day effortless size exchange and return policy on all unworn pieces.': 'Hỗ trợ đổi size và đổi trả miễn phí trong 14 ngày với sản phẩm còn tem mác.',
        'SECURE PAYMENT': 'THANH TOÁN AN TOÀN',
        '256-bit SSL encrypted checkout via Visa, Mastercard, VNPAY, MoMo & COD.': 'Hỗ trợ VietQR Vietcombank, MoMo, Visa, Mastercard và thanh toán khi nhận hàng (COD).',
        'CUSTOMER SUPPORT': 'HỖ TRỢ KHÁCH HÀNG',
        'Dedicated sizing & styling concierge ready to assist from 09:00 – 22:00.': 'Đội ngũ tư vấn chọn size & phối đồ sẵn sàng hỗ trợ mỗi ngày từ 09:00 – 22:00.',
        'PRIVATE DROP LIST': 'DANH SÁCH ƯU ĐÃI RIÊNG',
        'JOIN THE URBAN COMMUNITY.': 'THAM GIA CỘNG ĐỒNG URBAN WEAR.',
        'Get exclusive access to new drops, special offers and more.': 'Nhận thông báo sớm về các bộ sưu tập giới hạn và mã giảm giá độc quyền.',
        'SUBSCRIBE': 'ĐĂNG KÝ',
        'FOLLOW OUR JOURNEY.': 'THEO DÕI HÀNH TRÌNH CỦA CHÚNG TÔI.',
        'FOLLOW ON INSTAGRAM': 'THEO DÕI INSTAGRAM',
        'Contemporary streetwear house engineered for individuals who create their own identity. Heavyweight fabrics, minimalist editorial silhouettes, and uncompromising urban attitude.': 'Thương hiệu thời trang Streetwear đương đại dành cho những cá nhân kiến tạo bản sắc riêng. Chất liệu vải dày cao cấp, phom dáng tối giản và đậm chất đường phố.',
        'New Arrivals': 'Hàng Mới Về',
        'Best Sellers': 'Bán Chạy Nhất',
        'Men': 'Nam',
        'Women': 'Nữ',
        'CUSTOMER SERVICE': 'CHĂM SÓC KHÁCH HÀNG',
        'Contact': 'Liên Hệ',
        'Shipping Policy': 'Chính Sách Vận Chuyển',
        'Return Policy': 'Chính Sách Đổi Trả',
        'FAQ': 'Câu Hỏi Thường Gặp',
        'Size Guide': 'Bảng Hướng Dẫn Size',
        'FOLLOW US': 'THEO DÕI',
        'FLAGSHIP: D1, SAIGON': 'CỬA HÀNG: QUẬN 1, TP.HCM',
        'Privacy Policy': 'Chính Sách Bảo Mật',
        'Terms & Conditions': 'Điều Khoản & Điều Kiện',
        'SHOP ARCHIVE': 'CỬA HÀNG',
        'CATEGORY': 'DANH MỤC',
        'GENDER': 'GIỚI TÍNH',
        "MEN'S & UNISEX": 'NAM & UNISEX',
        "WOMEN'S & UNISEX": 'NỮ & UNISEX',
        'PURE UNISEX': 'CHUẨN UNISEX',
        'SIZE': 'KÍCH CỠ',
        'PRICE CEILING': 'MỨC GIÁ',
        'Under 600.000 VNĐ': 'Dưới 600.000 VNĐ',
        'Under 1.000.000 VNĐ': 'Dưới 1.000.000 VNĐ',
        'Under 1.500.000 VNĐ': 'Dưới 1.500.000 VNĐ',
        'ON SALE / ARCHIVE OFFERS': 'ĐANG GIẢM GIÁ',
        'RESET ALL FILTERS': 'XÓA TẤT CẢ BỘ LỌC',
        'SORT:': 'SẮP XẾP:',
        'FEATURED ARCHIVE': 'NỔI BẬT',
        'NEWEST DROPS': 'MỚI NHẤT',
        'PRICE: LOW TO HIGH': 'GIÁ: THẤP ĐẾN CAO',
        'PRICE: HIGH TO LOW': 'GIÁ: CAO ĐẾN THẤP',
        'YOUR SHOPPING BAG': 'GIỎ HÀNG CỦA BẠN',
        'BAG': 'GIỎ HÀNG',
        'SECURE CHECKOUT': 'THANH TOÁN AN TOÀN',
        'URBAN WEAR INNER CIRCLE': 'THÀNH VIÊN URBAN WEAR',
        'MEMBER ACCOUNT & ORDERS': 'TÀI KHOẢN & ĐƠN HÀNG',
        'PRODUCT DETAIL': 'CHI TIẾT SẢN PHẨM',
        'VERIFIED FEEDBACK': 'ĐÁNH GIÁ ĐÃ XÁC THỰC',
        'COMMUNITY REVIEWS': 'ĐÁNH GIÁ TỪ KHÁCH HÀNG',
        'WRITE A REVIEW': 'VIẾT ĐÁNH GIÁ SẢN PHẨM',
        'RATING': 'ĐÁNH GIÁ SAO',
        'YOUR REVIEW': 'NHẬN XÉT CỦA BẠN',
        'SUBMIT REVIEW': 'GỬI ĐÁNH GIÁ',
        'YOU MAY ALSO LIKE': 'CÓ THỂ BẠN SẼ THÍCH',
        'RELATED ARCHIVE': 'SẢN PHẨM TƯƠNG TỰ',
        '★★★★★ — 5 / 5 (Exceptional)': '★★★★★ — 5 / 5 (Xuất sắc)',
        '★★★★☆ — 4 / 5 (Great Quality)': '★★★★☆ — 4 / 5 (Chất lượng tốt)',
        '★★★☆☆ — 3 / 5 (Average)': '★★★☆☆ — 3 / 5 (Bình thường)',
        '★★☆☆☆ — 2 / 5 (Below Expectation)': '★★☆☆☆ — 2 / 5 (Chưa như kỳ vọng)',
        '★☆☆☆☆ — 1 / 5 (Poor)': '★☆☆☆☆ — 1 / 5 (Kém)'
    };

    const STATIC_PLACEHOLDER_VI = {
        'Search streetwear (e.g., Acid Wash, Hoodie, Cargo, Varsity...)': 'Tìm sản phẩm (VD: Hoodie, Áo thun, Cargo, Varsity...)',
        'Search streetwear...': 'Tìm kiếm sản phẩm streetwear...',
        'Filter by keyword...': 'Lọc theo từ khóa...',
        'Enter your email address': 'Nhập địa chỉ email của bạn',
        'Share your thoughts on fabric quality, sizing, and fit...': 'Chia sẻ cảm nhận về chất liệu vải, phom dáng và chọn size...'
    };

    const CATEGORY_NAME_VI = {
        't-shirts': 'ÁO THUN',
        'hoodies': 'ÁO HOODIE',
        'pants': 'QUẦN',
        'jackets': 'ÁO KHOÁC',
        'accessories': 'PHỤ KIỆN'
    };

    function getCategoryDisplayName(cat) {
        if (!cat) return '';
        const slug = String(cat.slug || cat.category || '').toLowerCase();
        if (isVI() && CATEGORY_NAME_VI[slug]) return CATEGORY_NAME_VI[slug];
        return cat.name || cat.category_name || slug.toUpperCase();
    }

    function applyStaticPageTranslations() {
        document.documentElement.lang = currentLang;

        // 1. Duyệt các text node trên trang (chỉ dịch các nút văn bản có trong từ điển, giữ nguyên icon & cấu trúc DOM)
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node = walker.nextNode();
        while (node) {
            const parent = node.parentElement;
            if (parent && !['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE'].includes(parent.tagName)) {
                textNodes.push(node);
            }
            node = walker.nextNode();
        }

        textNodes.forEach((tn) => {
            if (tn._i18nEn === undefined) {
                const raw = tn.nodeValue || '';
                const trimmed = raw.trim();
                if (trimmed && STATIC_TEXT_VI[trimmed]) {
                    tn._i18nEn = raw;
                    tn._i18nKey = trimmed;
                }
            }
            if (tn._i18nKey) {
                if (currentLang === 'vi') {
                    const leading = (tn._i18nEn.match(/^\s*/) || [''])[0];
                    const trailing = (tn._i18nEn.match(/\s*$/) || [''])[0];
                    tn.nodeValue = `${leading}${STATIC_TEXT_VI[tn._i18nKey]}${trailing}`;
                } else {
                    tn.nodeValue = tn._i18nEn;
                }
            }
        });

        // 2. Placeholder trên input / textarea
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
            if (!el.dataset.i18nPhEn) {
                const ph = el.getAttribute('placeholder') || '';
                if (STATIC_PLACEHOLDER_VI[ph]) {
                    el.dataset.i18nPhEn = ph;
                }
            }
            if (el.dataset.i18nPhEn) {
                el.setAttribute(
                    'placeholder',
                    currentLang === 'vi' ? STATIC_PLACEHOLDER_VI[el.dataset.i18nPhEn] : el.dataset.i18nPhEn
                );
            }
        });

        // 3. Nhãn Mobile language row nếu có
        document.querySelectorAll('.js-mobile-lang-label').forEach((el) => {
            el.textContent = L('NGÔN NGỮ / LANGUAGE', 'LANGUAGE');
        });
    }

    function syncLangButtonsUI() {
        document.querySelectorAll('.lang-btn[data-set-lang]').forEach((btn) => {
            const active = btn.getAttribute('data-set-lang') === currentLang;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    function buildLangSwitcherHTML() {
        return `
            <div class="lang-switcher no-print" role="group" aria-label="Language switcher">
                <button type="button" class="lang-btn ${currentLang === 'vi' ? 'is-active' : ''}" data-set-lang="vi" title="Tiếng Việt">VI</button>
                <button type="button" class="lang-btn ${currentLang === 'en' ? 'is-active' : ''}" data-set-lang="en" title="English">EN</button>
            </div>
        `;
    }

    function mountLanguageSwitchers() {
        const headerActions = document.querySelector('.header-actions');
        if (headerActions && !headerActions.querySelector('.lang-switcher')) {
            const temp = document.createElement('div');
            temp.innerHTML = buildLangSwitcherHTML().trim();
            const switcher = temp.firstElementChild;
            const searchBtn = headerActions.querySelector('#searchOpenBtn');
            if (searchBtn) {
                headerActions.insertBefore(switcher, searchBtn);
            } else {
                headerActions.prepend(switcher);
            }
        }

        const mobileCta = document.querySelector('.mobile-drawer-cta');
        if (mobileCta && !mobileCta.querySelector('.mobile-lang-row')) {
            const row = document.createElement('div');
            row.className = 'mobile-lang-row';
            row.innerHTML = `<span class="js-mobile-lang-label">${L('NGÔN NGỮ / LANGUAGE', 'LANGUAGE')}</span>${buildLangSwitcherHTML()}`;
            mobileCta.prepend(row);
        }

        syncLangButtonsUI();
    }

    let lastHomeData = null;

    function setLang(nextLang) {
        const normalized = nextLang === 'en' ? 'en' : 'vi';
        if (normalized === currentLang) return;
        currentLang = normalized;
        try {
            localStorage.setItem(LANG_STORAGE_KEY, currentLang);
        } catch (_) {}

        syncLangButtonsUI();
        applyStaticPageTranslations();
        updateDbIndicators(isBackendOnline);
        renderCartUI();
        if (lastHomeData) {
            renderHomeDynamicGrids(lastHomeData);
        }
        window.dispatchEvent(new CustomEvent('urban:lang-changed', { detail: { lang: currentLang } }));
    }

    document.addEventListener('click', (e) => {
        const langBtn = e.target.closest('.lang-btn[data-set-lang]');
        if (langBtn) {
            e.preventDefault();
            setLang(langBtn.getAttribute('data-set-lang'));
        }
    });

    let catalog = Array.isArray(window.URBAN_CATALOG) ? window.URBAN_CATALOG : [];
    let categoriesList = Array.isArray(window.URBAN_CATEGORIES) ? window.URBAN_CATEGORIES : [];
    let currentUser = null;
    let isBackendOnline = false;

    /* ----------------------------------------------------------------------
       TIỆN ÍCH CHUNG & GỌI API BACKEND
       ---------------------------------------------------------------------- */
    function formatVND(amount) {
        const numeric = Math.max(0, Math.round(Number(amount) || 0));
        return numeric.toLocaleString('vi-VN') + ' VNĐ';
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str == null ? '' : String(str);
        return div.innerHTML;
    }

    function calcDiscount(price, salePrice) {
        if (!salePrice || Number(salePrice) <= 0 || Number(salePrice) >= Number(price)) return 0;
        return Math.round(((Number(price) - Number(salePrice)) / Number(price)) * 100);
    }

    function findProduct(productId) {
        return catalog.find((item) => Number(item.id) === Number(productId)) || null;
    }

    function getVariantStock(product, colorName, size) {
        if (!product || !Array.isArray(product.variants)) return 10;
        const found = product.variants.find((v) => v.color_name === colorName && v.size === size);
        return found ? Number(found.stock) : 0;
    }

    function lockBodyScroll(shouldLock) {
        document.body.classList.toggle('is-locked', Boolean(shouldLock));
    }

    async function apiGet(action, params = {}) {
        if (window.location.protocol === 'file:') {
            throw new Error('Offline preview mode');
        }
        const qs = new URLSearchParams({ action, ...params });
        const response = await fetch(`${API_BASE}?${qs.toString()}`, {
            method: 'GET',
            credentials: 'include'
        });
        return response.json();
    }

    async function apiPost(action, payload = {}) {
        if (window.location.protocol === 'file:') {
            throw new Error('Please run via the PHP server (localhost) to save data to MySQL.');
        }
        const response = await fetch(`${API_BASE}?action=${encodeURIComponent(action)}`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return response.json();
    }

    /* ----------------------------------------------------------------------
       COMPONENT DÙNG CHUNG: THẺ SẢN PHẨM (PRODUCT CARD HTML)
       ---------------------------------------------------------------------- */
    function buildProductCardHTML(p, badgeMode = 'auto', colClass = 'col-6 col-lg-3') {
        const hasSale = p.sale_price !== null && Number(p.sale_price) > 0 && Number(p.sale_price) < Number(p.price);
        const finalPrice = hasSale ? Number(p.sale_price) : Number(p.price);
        const discount = hasSale ? calcDiscount(p.price, p.sale_price) : 0;

        let mainBadge = '';
        if (badgeMode === 'new' || (badgeMode === 'auto' && p.is_new)) {
            mainBadge = `<span class="badge badge-new">${L('MỚI', 'NEW')}</span>`;
        } else if (badgeMode === 'bestseller' || (badgeMode === 'auto' && p.is_bestseller)) {
            mainBadge = `<span class="badge badge-bestseller">${L('BÁN CHẠY', 'BEST SELLER')}</span>`;
        }

        const saleBadge = hasSale ? `<span class="badge badge-sale">-${discount}%</span>` : '';
        const swatches = (p.colors || []).map((c) =>
            `<span class="swatch-dot" style="background-color: ${escapeHTML(c.hex)};" title="${escapeHTML(c.name)}"></span>`
        ).join('');

        return `
            <div class="${colClass}">
                <article class="product-card h-100 reveal is-revealed">
                    <div class="product-card-media">
                        <div class="product-badges">
                            ${mainBadge}
                            ${saleBadge}
                        </div>
                        <a href="product-detail.html?id=${Number(p.id)}" class="product-thumb-link" aria-label="${escapeHTML(p.name)}">
                            <img src="${escapeHTML(p.image_primary)}" alt="${escapeHTML(p.name)}" class="product-img product-img-primary" loading="lazy">
                            <img src="${escapeHTML(p.image_secondary || p.image_primary)}" alt="${escapeHTML(p.name)} — Alternate" class="product-img product-img-secondary" loading="lazy">
                        </a>
                        <div class="product-quick-actions">
                            <button type="button" class="action-chip action-quickview js-quick-view" data-product-id="${Number(p.id)}">${L('XEM NHANH', 'QUICK VIEW')}</button>
                            <button type="button" class="action-chip action-addcart js-add-to-cart" data-product-id="${Number(p.id)}">${L('THÊM GIỎ', 'ADD TO CART')}</button>
                        </div>
                    </div>
                    <div class="product-card-info">
                        <div class="product-meta-top">
                            <span class="product-cat">${escapeHTML(getCategoryDisplayName(p))}</span>
                            <div class="product-swatches">${swatches}</div>
                        </div>
                        <h3 class="product-title">
                            <a href="product-detail.html?id=${Number(p.id)}">${escapeHTML(p.name)}</a>
                        </h3>
                        <div class="product-price-row">
                            <span class="price-current">${formatVND(finalPrice)}</span>
                            ${hasSale ? `<span class="price-old">${formatVND(p.price)}</span>` : ''}
                        </div>
                    </div>
                </article>
            </div>
        `;
    }

    /* ----------------------------------------------------------------------
       ĐỒNG BỘ TRẠNG THÁI ACTIVE TRÊN THANH NAVIGATION (MEN / WOMEN / SHOP / COLLECTION)
       ---------------------------------------------------------------------- */
    function syncActiveNavLinks() {
        const path = (window.location.pathname || '').toLowerCase();
        const params = new URLSearchParams(window.location.search);
        const gender = (params.get('gender') || '').toLowerCase();
        const collection = (params.get('collection') || '').toLowerCase();

        const navLinks = document.querySelectorAll('.main-nav .nav-link');
        if (navLinks.length === 0) return;

        if (path.endsWith('shop.html')) {
            navLinks.forEach((link) => link.classList.remove('is-active'));
            navLinks.forEach((link) => {
                const href = (link.getAttribute('href') || '').toLowerCase();
                if (gender === 'men' && href.includes('gender=men')) link.classList.add('is-active');
                else if (gender === 'women' && href.includes('gender=women')) link.classList.add('is-active');
                else if (collection && href.includes('collection=')) link.classList.add('is-active');
                else if (!gender && !collection && href === 'shop.html') link.classList.add('is-active');
            });
        }
    }
    syncActiveNavLinks();

    /* ----------------------------------------------------------------------
       1. ANNOUNCEMENT BAR, STICKY HEADER & BACK TO TOP
       ---------------------------------------------------------------------- */
    const announcementBar = document.getElementById('announcementBar');
    const announcementCloseBtn = document.getElementById('announcementCloseBtn');
    const siteHeader = document.getElementById('siteHeader');
    const backToTopBtn = document.getElementById('backToTopBtn');

    try {
        if (announcementBar && sessionStorage.getItem(ANNOUNCEMENT_KEY) === '1') {
            announcementBar.classList.add('is-hidden');
        }
    } catch (_) {}

    if (announcementCloseBtn && announcementBar) {
        announcementCloseBtn.addEventListener('click', () => {
            announcementBar.classList.add('is-hidden');
            try { sessionStorage.setItem(ANNOUNCEMENT_KEY, '1'); } catch (_) {}
        });
    }

    function revealVisibleAndPassed() {
        const threshold = window.innerHeight + 80;
        document.querySelectorAll('.reveal:not(.is-revealed)').forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top <= threshold) {
                el.classList.add('is-revealed');
            }
        });
    }

    function handleWindowScroll() {
        const y = window.scrollY || window.pageYOffset;
        if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 24);
        if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 520);
        revealVisibleAndPassed();
    }

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    window.addEventListener('resize', revealVisibleAndPassed, { passive: true });
    handleWindowScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    /* ----------------------------------------------------------------------
       3. MOBILE NAVIGATION DRAWER
       ---------------------------------------------------------------------- */
    const mobileOpenBtn = document.getElementById('mobileMenuOpenBtn');
    const mobileCloseBtn = document.getElementById('mobileMenuCloseBtn');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    const mobileBackdrop = document.getElementById('mobileNavBackdrop');
    const mobileAccordionBtn = document.getElementById('mobileShopAccordion');
    const mobileSubList = document.getElementById('mobileShopList');
    const mobileShopSymbol = document.getElementById('mobileShopSymbol');

    function setMobileMenuOpen(open) {
        if (!mobileDrawer || !mobileBackdrop) return;
        mobileDrawer.classList.toggle('is-open', open);
        mobileBackdrop.classList.toggle('is-open', open);
        mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        if (mobileOpenBtn) mobileOpenBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        lockBodyScroll(open);
    }

    if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', () => setMobileMenuOpen(true));
    if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => setMobileMenuOpen(false));
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setMobileMenuOpen(false));

    if (mobileAccordionBtn && mobileSubList) {
        mobileAccordionBtn.addEventListener('click', () => {
            const expanded = mobileSubList.classList.toggle('is-open');
            mobileAccordionBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            if (mobileShopSymbol) mobileShopSymbol.textContent = expanded ? '−' : '+';
        });
    }

    if (mobileDrawer) {
        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMobileMenuOpen(false));
        });
    }

    /* ----------------------------------------------------------------------
       4. LIVE SEARCH OVERLAY
       ---------------------------------------------------------------------- */
    const searchOpenBtn = document.getElementById('searchOpenBtn');
    const searchCloseBtn = document.getElementById('searchCloseBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchBackdrop = document.getElementById('searchBackdrop');
    const searchInput = document.getElementById('searchInput');
    const searchResultsGrid = document.getElementById('searchResultsGrid');

    function renderSearchResults(rawQuery) {
        if (!searchResultsGrid) return;
        const query = (rawQuery || '').trim().toLowerCase();

        const matches = query
            ? catalog.filter((p) =>
                  p.name.toLowerCase().includes(query) ||
                  (p.category_name && p.category_name.toLowerCase().includes(query)) ||
                  (p.short_desc && p.short_desc.toLowerCase().includes(query))
              )
            : catalog.slice(0, 4);

        if (matches.length === 0) {
            searchResultsGrid.innerHTML = `
                <div class="col-12">
                    <p style="color: #777777; font-size: 0.9rem;">
                        No streetwear items matched "<strong>${escapeHTML(rawQuery)}</strong>". Try "Hoodie", "Tee", or "Jacket".
                    </p>
                </div>
            `;
            return;
        }

        searchResultsGrid.innerHTML = matches.slice(0, 8).map((item) => {
            const finalPrice = item.sale_price && item.sale_price < item.price ? item.sale_price : item.price;
            return `
                <div class="col-12 col-md-6 col-lg-3">
                    <a href="product-detail.html?id=${Number(item.id)}" class="search-hit-card">
                        <img src="${escapeHTML(item.image_primary)}" alt="${escapeHTML(item.name)}" loading="lazy">
                        <div class="search-hit-meta">
                            <h4>${escapeHTML(item.name)}</h4>
                            <span>${formatVND(finalPrice)}</span>
                        </div>
                    </a>
                </div>
            `;
        }).join('');
    }

    function setSearchOpen(open) {
        if (!searchOverlay) return;
        searchOverlay.classList.toggle('is-open', open);
        searchOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
        lockBodyScroll(open);
        if (open) {
            renderSearchResults(searchInput ? searchInput.value : '');
            setTimeout(() => searchInput && searchInput.focus(), 80);
        }
    }

    if (searchOpenBtn) searchOpenBtn.addEventListener('click', () => setSearchOpen(true));
    if (searchCloseBtn) searchCloseBtn.addEventListener('click', () => setSearchOpen(false));
    if (searchBackdrop) searchBackdrop.addEventListener('click', () => setSearchOpen(false));
    if (searchInput) searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));

    document.querySelectorAll('.search-tag').forEach((tagBtn) => {
        tagBtn.addEventListener('click', () => {
            const q = tagBtn.getAttribute('data-query') || '';
            if (searchInput) {
                searchInput.value = q;
                renderSearchResults(q);
                searchInput.focus();
            }
        });
    });

    /* ----------------------------------------------------------------------
       5 & 8. SHOPPING CART (LOCALSTORAGE + MYSQL SYNC) & TOAST
       ---------------------------------------------------------------------- */
    const cartOpenBtn = document.getElementById('cartOpenBtn');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartBackdrop = document.getElementById('cartBackdrop');
    const cartDrawerItems = document.getElementById('cartDrawerItems');
    const cartDrawerCount = document.getElementById('cartDrawerCount');
    const headerCartCount = document.getElementById('headerCartCount');
    const cartSubtotalAmount = document.getElementById('cartSubtotalAmount');
    const shippingMeterText = document.getElementById('shippingMeterText');
    const shippingMeterFill = document.getElementById('shippingMeterFill');
    const cartDrawerFooter = document.getElementById('cartDrawerFooter');
    const toastRegion = document.getElementById('toastRegion');

    let memoryCartFallback = [];
    let cartSyncTimer = null;

    function loadCart() {
        try {
            const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return memoryCartFallback;
        }
    }

    function scheduleBackendCartSync(items) {
        if (!isBackendOnline) return;
        clearTimeout(cartSyncTimer);
        cartSyncTimer = setTimeout(() => {
            apiPost('cart_sync', {
                items: items.map((i) => ({
                    product_id: i.id,
                    variant_id: i.variant_id || null,
                    color: i.color,
                    size: i.size,
                    qty: i.qty
                }))
            }).catch(() => {});
        }, 180);
    }

    function saveCart(items, syncToDb = true) {
        memoryCartFallback = items;
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch (_) {}
        renderCartUI(items);
        if (syncToDb) scheduleBackendCartSync(items);
        window.dispatchEvent(new CustomEvent('urban:cart-updated', { detail: { items } }));
    }

    function setCartDrawerOpen(open) {
        if (!cartDrawer || !cartBackdrop) return;
        cartDrawer.classList.toggle('is-open', open);
        cartBackdrop.classList.toggle('is-open', open);
        cartDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        lockBodyScroll(open);
    }

    if (cartOpenBtn) cartOpenBtn.addEventListener('click', () => setCartDrawerOpen(true));
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => setCartDrawerOpen(false));
    if (cartBackdrop) cartBackdrop.addEventListener('click', () => setCartDrawerOpen(false));

    function showToast(title, message, image = '', showBagAction = true) {
        if (!toastRegion) return;
        const toast = document.createElement('div');
        toast.className = 'toast-card';
        toast.innerHTML = `
            ${image ? `<img src="${escapeHTML(image)}" alt="">` : ''}
            <div class="toast-body">
                <strong>${escapeHTML(title)}</strong>
                <p>${escapeHTML(message)}</p>
            </div>
            ${showBagAction ? '<button type="button" class="toast-bag-btn">VIEW BAG</button>' : ''}
        `;

        const bagBtn = toast.querySelector('.toast-bag-btn');
        if (bagBtn) {
            bagBtn.addEventListener('click', () => {
                toast.remove();
                setCartDrawerOpen(true);
            });
        }

        toastRegion.appendChild(toast);
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-8px)';
                toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
                setTimeout(() => toast.remove(), 260);
            }
        }, 3200);
    }

    function addItemToCart({ id, size, color, variantId = null, qty = 1, silent = false }) {
        const product = findProduct(id);
        if (!product) return;

        const chosenSize = size || (product.sizes && product.sizes[0]) || 'M';
        const chosenColor = color || (product.colors && product.colors[0] && product.colors[0].name) || 'Standard';
        const unitPrice = product.sale_price && product.sale_price < product.price ? Number(product.sale_price) : Number(product.price);
        const variantKey = `${product.id}__${chosenSize}__${chosenColor}`;
        const maxStock = getVariantStock(product, chosenColor, chosenSize);

        if (maxStock <= 0) {
            showToast('OUT OF STOCK', `${product.name} (${chosenSize} • ${chosenColor}) is sold out.`, product.image_primary, false);
            return;
        }

        let resolvedVariantId = variantId;
        if (!resolvedVariantId && Array.isArray(product.variants)) {
            const matchedV = product.variants.find((v) => v.color_name === chosenColor && v.size === chosenSize);
            if (matchedV) resolvedVariantId = matchedV.id;
        }

        const items = loadCart();
        const existing = items.find((entry) => entry.key === variantKey);
        const addCount = Math.max(1, Number(qty) || 1);
        let clamped = false;

        if (existing) {
            const nextQty = existing.qty + addCount;
            if (nextQty > maxStock) {
                existing.qty = maxStock;
                clamped = true;
            } else {
                existing.qty = nextQty;
            }
            if (resolvedVariantId) existing.variant_id = resolvedVariantId;
        } else {
            const safeQty = Math.min(addCount, maxStock);
            clamped = addCount > maxStock;
            items.push({
                key: variantKey,
                id: Number(product.id),
                product_id: Number(product.id),
                variant_id: resolvedVariantId,
                name: product.name,
                sku: product.sku,
                price: unitPrice,
                regularPrice: Number(product.price),
                image: product.image_primary,
                size: chosenSize,
                color: chosenColor,
                qty: safeQty
            });
        }

        saveCart(items, true);

        if (!silent) {
            const msg = clamped
                ? `Max stock (${maxStock}) reached for ${product.name} (${chosenSize}).`
                : `${product.name} (${chosenSize} • ${chosenColor})`;
            showToast(clamped ? 'STOCK LIMIT REACHED' : 'ADDED TO BAG', msg, product.image_primary, true);
        }
    }

    function updateCartItemQty(key, delta) {
        const items = loadCart();
        const idx = items.findIndex((entry) => entry.key === key);
        if (idx === -1) return;

        const entry = items[idx];
        const product = findProduct(entry.id);
        const maxStock = product ? Math.max(1, getVariantStock(product, entry.color, entry.size)) : 20;
        const nextQty = entry.qty + delta;

        if (nextQty <= 0) {
            items.splice(idx, 1);
        } else if (nextQty > maxStock) {
            entry.qty = maxStock;
            showToast('STOCK LIMIT', `Only ${maxStock} units available in stock.`, entry.image, false);
        } else {
            entry.qty = nextQty;
        }
        saveCart(items, true);
    }

    function removeCartItem(key) {
        const items = loadCart().filter((entry) => entry.key !== key);
        saveCart(items, true);
    }

    function clearAllCart() {
        saveCart([], true);
    }

    function getCartTotals(itemsInput) {
        const items = itemsInput || loadCart();
        const totalCount = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
        const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
        const shippingFee = (subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT) ? 0 : SHIPPING_FEE_DEFAULT;
        const remainingFreeShip = Math.max(0, FREE_SHIPPING_LIMIT - subtotal);
        return {
            items,
            totalCount,
            subtotal,
            shippingFee,
            remainingFreeShip,
            totalAmount: subtotal + shippingFee
        };
    }

    function renderCartUI(itemsInput) {
        const { items, totalCount, subtotal, remainingFreeShip } = getCartTotals(itemsInput);

        if (headerCartCount) headerCartCount.textContent = String(totalCount);
        if (cartDrawerCount) cartDrawerCount.textContent = String(totalCount);
        if (cartSubtotalAmount) cartSubtotalAmount.textContent = formatVND(subtotal);

        if (shippingMeterFill && shippingMeterText) {
            const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_LIMIT) * 100));
            shippingMeterFill.style.width = `${pct}%`;

            if (subtotal >= FREE_SHIPPING_LIMIT) {
                shippingMeterText.innerHTML = L(
                    'Chúc mừng! Đơn hàng của bạn được <strong>MIỄN PHÍ GIAO HÀNG NHANH</strong>.',
                    'You have unlocked <strong>FREE EXPRESS SHIPPING</strong>.'
                );
            } else {
                shippingMeterText.innerHTML = L(
                    `Mua thêm <strong>${formatVND(remainingFreeShip)}</strong> để được <strong>MIỄN PHÍ VẬN CHUYỂN</strong>.`,
                    `Add <strong>${formatVND(remainingFreeShip)}</strong> more to unlock <strong>FREE SHIPPING</strong>.`
                );
            }
        }

        if (!cartDrawerItems) return;

        if (items.length === 0) {
            if (cartDrawerFooter) cartDrawerFooter.style.display = 'none';
            cartDrawerItems.innerHTML = `
                <div class="cart-empty-state">
                    <p>${L('GIỎ HÀNG CỦA BẠN ĐANG TRỐNG.', 'YOUR SHOPPING BAG IS CURRENTLY EMPTY.')}</p>
                    <a href="shop.html" class="btn btn-dark">${L('KHÁM PHÁ BỘ SƯU TẬP', 'EXPLORE COLLECTION')}</a>
                </div>
            `;
            return;
        }

        if (cartDrawerFooter) cartDrawerFooter.style.display = 'block';

        cartDrawerItems.innerHTML = items.map((item) => `
            <div class="cart-item" data-key="${escapeHTML(item.key)}">
                <a href="product-detail.html?id=${Number(item.id)}">
                    <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" class="cart-item-thumb">
                </a>
                <div class="cart-item-info">
                    <div class="cart-item-head">
                        <a href="product-detail.html?id=${Number(item.id)}" class="cart-item-title">${escapeHTML(item.name)}</a>
                        <button type="button" class="cart-item-remove" data-remove-key="${escapeHTML(item.key)}" aria-label="Remove item">✕</button>
                    </div>
                    <p class="cart-item-variant">Size: ${escapeHTML(item.size)} &bull; ${escapeHTML(item.color)}</p>
                    <div class="cart-item-bottom">
                        <div class="qty-control">
                            <button type="button" class="qty-btn" data-qty-key="${escapeHTML(item.key)}" data-delta="-1" aria-label="Decrease quantity">−</button>
                            <span class="qty-val">${Number(item.qty)}</span>
                            <button type="button" class="qty-btn" data-qty-key="${escapeHTML(item.key)}" data-delta="1" aria-label="Increase quantity">+</button>
                        </div>
                        <span class="cart-item-price">${formatVND(item.price * item.qty)}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    if (cartDrawerItems) {
        cartDrawerItems.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('[data-remove-key]');
            if (removeBtn) {
                removeCartItem(removeBtn.getAttribute('data-remove-key'));
                return;
            }
            const qtyBtn = e.target.closest('[data-qty-key]');
            if (qtyBtn) {
                updateCartItemQty(qtyBtn.getAttribute('data-qty-key'), Number(qtyBtn.getAttribute('data-delta') || 0));
            }
        });
    }

    renderCartUI();

    /* ----------------------------------------------------------------------
       6. PRODUCT QUICK VIEW MODAL
       ---------------------------------------------------------------------- */
    const quickViewModal = document.getElementById('quickViewModal');
    const quickViewBackdrop = document.getElementById('quickViewBackdrop');
    const quickViewCloseBtn = document.getElementById('quickViewCloseBtn');
    const quickViewContent = document.getElementById('quickViewContent');

    function closeQuickView() {
        if (!quickViewModal) return;
        quickViewModal.classList.remove('is-open');
        quickViewModal.setAttribute('aria-hidden', 'true');
        lockBodyScroll(false);
    }

    function openQuickView(productId) {
        const product = findProduct(productId);
        if (!product || !quickViewModal || !quickViewContent) return;

        const hasSale = product.sale_price && product.sale_price < product.price;
        const activePrice = hasSale ? product.sale_price : product.price;
        let selectedSize = (product.sizes && product.sizes[0]) || 'M';
        let selectedColor = (product.colors && product.colors[0] && product.colors[0].name) || 'Black';
        let qty = 1;

        quickViewContent.innerHTML = `
            <div class="row g-0">
                <div class="col-md-6">
                    <div class="qv-media">
                        <img src="${escapeHTML(product.image_primary)}" alt="${escapeHTML(product.name)}" id="qvMainImg">
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="qv-details">
                        <span class="qv-sku">${escapeHTML(product.sku)} // ${escapeHTML(product.category_name)}</span>
                        <h2 class="qv-title">${escapeHTML(product.name)}</h2>
                        <div class="qv-price-row">
                            <span class="qv-price-now">${formatVND(activePrice)}</span>
                            ${hasSale ? `<span class="qv-price-was">${formatVND(product.price)}</span>` : ''}
                        </div>
                        <p class="qv-desc">${escapeHTML(product.short_desc)}</p>

                        <div class="qv-option-group">
                            <span class="qv-option-label">${L('MÀU SẮC:', 'COLOR:')} <strong id="qvColorName">${escapeHTML(selectedColor)}</strong></span>
                            <div class="qv-color-list">
                                ${(product.colors || []).map((c, idx) => `
                                    <button type="button" class="qv-color-btn ${idx === 0 ? 'is-selected' : ''}" data-color="${escapeHTML(c.name)}">
                                        <span class="swatch-dot" style="background-color: ${escapeHTML(c.hex)};"></span>
                                        <span>${escapeHTML(c.name)}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="qv-option-group">
                            <span class="qv-option-label">${L('KÍCH CỠ:', 'SIZE:')} <strong id="qvSizeName">${escapeHTML(selectedSize)}</strong></span>
                            <div class="qv-size-list">
                                ${(product.sizes || []).map((s, idx) => `
                                    <button type="button" class="qv-size-btn ${idx === 0 ? 'is-selected' : ''}" data-size="${escapeHTML(s)}">
                                        ${escapeHTML(s)}
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="qv-actions-row">
                            <div class="qv-qty-box">
                                <button type="button" id="qvQtyMinus">−</button>
                                <span id="qvQtyVal">1</span>
                                <button type="button" id="qvQtyPlus">+</button>
                            </div>
                            <button type="button" class="btn btn-dark flex-grow-1" id="qvAddCartBtn">
                                ${L('THÊM VÀO GIỎ HÀNG', 'ADD TO CART')}
                            </button>
                        </div>

                        <a href="product-detail.html?id=${Number(product.id)}" class="qv-full-link">
                            ${L('XEM CHI TIẾT SẢN PHẨM →', 'VIEW FULL PRODUCT DETAILS →')}
                        </a>
                    </div>
                </div>
            </div>
        `;

        quickViewContent.querySelectorAll('.qv-color-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                quickViewContent.querySelectorAll('.qv-color-btn').forEach((b) => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                selectedColor = btn.getAttribute('data-color');
                const label = document.getElementById('qvColorName');
                if (label) label.textContent = selectedColor;
            });
        });

        quickViewContent.querySelectorAll('.qv-size-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                quickViewContent.querySelectorAll('.qv-size-btn').forEach((b) => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                selectedSize = btn.getAttribute('data-size');
                const label = document.getElementById('qvSizeName');
                if (label) label.textContent = selectedSize;
            });
        });

        const qtyValEl = document.getElementById('qvQtyVal');
        document.getElementById('qvQtyMinus')?.addEventListener('click', () => {
            qty = Math.max(1, qty - 1);
            if (qtyValEl) qtyValEl.textContent = String(qty);
        });
        document.getElementById('qvQtyPlus')?.addEventListener('click', () => {
            const maxStock = Math.max(1, getVariantStock(product, selectedColor, selectedSize));
            qty = Math.min(maxStock, qty + 1);
            if (qtyValEl) qtyValEl.textContent = String(qty);
        });

        document.getElementById('qvAddCartBtn')?.addEventListener('click', () => {
            addItemToCart({ id: product.id, size: selectedSize, color: selectedColor, qty });
            closeQuickView();
        });

        quickViewModal.classList.add('is-open');
        quickViewModal.setAttribute('aria-hidden', 'false');
        lockBodyScroll(true);
    }

    if (quickViewCloseBtn) quickViewCloseBtn.addEventListener('click', closeQuickView);
    if (quickViewBackdrop) quickViewBackdrop.addEventListener('click', closeQuickView);

    /* ----------------------------------------------------------------------
       POLICY & SIZE GUIDE MODAL (SONG NGỮ VI / EN)
       ---------------------------------------------------------------------- */
    function getPolicyContent(hashKey) {
        const docs = {
            '#shipping-policy': {
                kicker: L('CHĂM SÓC KHÁCH HÀNG // VẬN CHUYỂN', 'CUSTOMER SERVICE // DELIVERY'),
                title: L('CHÍNH SÁCH VẬN CHUYỂN', 'SHIPPING POLICY'),
                html: L(`
                    <p class="mb-3">Mọi đơn hàng URBAN WEAR được đóng gói và bàn giao vận chuyển từ Flagship Atelier TP.HCM trong vòng 24 giờ sau khi xác nhận.</p>
                    <ul class="mb-3" style="list-style: disc; padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">
                        <li><strong>Miễn phí giao hàng nhanh:</strong> Tự động áp dụng cho đơn từ <strong>999.000 VNĐ</strong> toàn quốc.</li>
                        <li><strong>Phí đồng giá tiêu chuẩn:</strong> 35.000 VNĐ cho đơn hàng dưới 999.000 VNĐ.</li>
                        <li><strong>Thời gian dự kiến:</strong> 1–2 ngày làm việc (TP.HCM &amp; Hà Nội), 2–4 ngày làm việc (tỉnh thành khác).</li>
                    </ul>
                `, `
                    <p class="mb-3">All URBAN WEAR orders are dispatched from our Saigon Flagship Atelier within 24 hours of confirmation.</p>
                    <ul class="mb-3" style="list-style: disc; padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">
                        <li><strong>Complimentary Express Shipping:</strong> Automatically applied to orders over <strong>999.000 VNĐ</strong> nationwide.</li>
                        <li><strong>Standard Flat Rate:</strong> 35.000 VNĐ for orders under 999.000 VNĐ.</li>
                        <li><strong>Estimated Transit:</strong> 1–2 business days (HCMC &amp; Hanoi), 2–4 business days (other provinces).</li>
                    </ul>
                `)
            },
            '#return-policy': {
                kicker: L('CHĂM SÓC KHÁCH HÀNG // ĐỔI TRẢ', 'CUSTOMER SERVICE // EXCHANGES'),
                title: L('CHÍNH SÁCH ĐỔI TRẢ & ĐỔI SIZE', 'RETURN & EXCHANGE POLICY'),
                html: L(`
                    <p class="mb-3">Chúng tôi cam kết chất lượng từng đường may. Nếu chưa vừa size, URBAN WEAR hỗ trợ đổi trả &amp; đổi size trong vòng 14 ngày.</p>
                    <ul class="mb-3" style="list-style: disc; padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">
                        <li>Sản phẩm chưa qua sử dụng, chưa giặt và còn nguyên tem mác, bao bì.</li>
                        <li>Miễn phí đổi size lần đầu toàn quốc.</li>
                        <li>Liên hệ <strong>concierge@urbanwear.vn</strong> hoặc Hotline <strong>1900 9988</strong> kèm mã đơn (UW-...).</li>
                    </ul>
                `, `
                    <p class="mb-3">We stand behind every heavyweight stitch. If the fit is not exact, we offer a seamless 14-day return and size exchange window.</p>
                    <ul class="mb-3" style="list-style: disc; padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">
                        <li>Garments must remain unworn, unwashed, and include all original hangtags and packaging.</li>
                        <li>First size exchange is complimentary nationwide.</li>
                        <li>Contact <strong>concierge@urbanwear.vn</strong> or hotline <strong>1900 9988</strong> with your Order Code (UW-...).</li>
                    </ul>
                `)
            },
            '#faq': {
                kicker: L('CHĂM SÓC KHÁCH HÀNG // HỖ TRỢ', 'CUSTOMER SERVICE // HELP'),
                title: L('CÂU HỎI THƯỜNG GẶP', 'FREQUENTLY ASKED QUESTIONS'),
                html: L(`
                    <div class="mb-3">
                        <strong class="d-block mb-1">Phom dáng URBAN WEAR mặc như thế nào?</strong>
                        <p class="text-muted">Áo thun và hoodie cắt theo phom boxy vai rủ đặc trưng streetwear. Chọn đúng size để mặc rộng thoải mái, hoặc giảm 1 size nếu thích gọn người.</p>
                    </div>
                    <div class="mb-3">
                        <strong class="d-block mb-1">Làm sao để tra cứu đơn hàng và in lại bill?</strong>
                        <p class="text-muted">Truy cập trang <a href="login.html" class="text-decoration-underline fw-bold">Tài khoản &amp; Đơn hàng</a> và nhập mã đơn <code>UW-...</code> hoặc quét mã QR trên hóa đơn.</p>
                    </div>
                    <div>
                        <strong class="d-block mb-1">URBAN WEAR hỗ trợ những hình thức thanh toán nào?</strong>
                        <p class="text-muted">Chuyển khoản VietQR Vietcombank, Ví MoMo, Thanh toán khi nhận hàng (COD), Visa và Mastercard.</p>
                    </div>
                `, `
                    <div class="mb-3">
                        <strong class="d-block mb-1">How do URBAN WEAR silhouettes fit?</strong>
                        <p class="text-muted">All tees and hoodies are cut in our signature boxy, drop-shoulder streetwear proportion. Stay true to size for an architectural relaxed fit, or size down once for a closer silhouette.</p>
                    </div>
                    <div class="mb-3">
                        <strong class="d-block mb-1">How can I track my order?</strong>
                        <p class="text-muted">Visit the <a href="login.html" class="text-decoration-underline fw-bold">Account &amp; Orders</a> page and enter your official <code>UW-...</code> order code in the Guest Order Lookup bar.</p>
                    </div>
                    <div>
                        <strong class="d-block mb-1">Which payment methods are accepted?</strong>
                        <p class="text-muted">We accept VietQR Vietcombank Transfer, MoMo E-Wallet, Cash on Delivery (COD), Visa, and Mastercard.</p>
                    </div>
                `)
            },
            '#size-guide': {
                kicker: L('THÔNG SỐ KỸ THUẬT', 'ATELIER SPECIFICATIONS'),
                title: L('BẢNG HƯỚNG DẪN CHỌN SIZE (CM)', 'STREETWEAR SIZE GUIDE (CM)'),
                html: `
                    <p class="text-muted mb-2">${L('Thông số áp dụng cho Áo Thun Boxy (280GSM) và Áo Hoodie Nỉ Dày (480GSM) của URBAN WEAR.', 'Measurements apply to URBAN WEAR signature Boxy Tees (280GSM) and Heavyweight Hoodies (480GSM).')}</p>
                    <table class="size-guide-table">
                        <thead>
                            <tr><th>SIZE</th><th>${L('RỘNG NGỰC', 'CHEST WIDTH')}</th><th>${L('DÀI ÁO', 'BODY LENGTH')}</th><th>${L('CHIỀU CAO (CM)', 'HEIGHT (CM)')}</th><th>${L('CÂN NẶNG (KG)', 'WEIGHT (KG)')}</th></tr>
                        </thead>
                        <tbody>
                            <tr><td><strong>S</strong></td><td>56</td><td>68</td><td>160 – 168</td><td>50 – 62</td></tr>
                            <tr><td><strong>M</strong></td><td>59</td><td>71</td><td>168 – 175</td><td>62 – 72</td></tr>
                            <tr><td><strong>L</strong></td><td>62</td><td>74</td><td>175 – 182</td><td>72 – 84</td></tr>
                            <tr><td><strong>XL</strong></td><td>65</td><td>77</td><td>182 – 190</td><td>84 – 96</td></tr>
                        </tbody>
                    </table>
                `
            },
            '#privacy-policy': {
                kicker: L('PHÁP LÝ // BẢO MẬT DỮ LIỆU', 'LEGAL // DATA PROTECTION'),
                title: L('CHÍNH SÁCH BẢO MẬT', 'PRIVACY POLICY'),
                html: L(`
                    <p class="mb-3">URBAN WEAR tôn trọng quyền riêng tư của khách hàng. Thông tin thu thập khi đặt hàng hoặc đăng ký chỉ dùng để giao hàng, xác nhận đơn và gửi ưu đãi theo yêu cầu.</p>
                    <p class="text-muted">Mọi mật khẩu được mã hóa một chiều bằng chuẩn <code>bcrypt</code> và không bao giờ chia sẻ với bên thứ ba.</p>
                `, `
                    <p class="mb-3">URBAN WEAR respects your privacy. Personal details collected during checkout or account registration are used exclusively to fulfill orders, verify shipping addresses, and provide requested drop notifications.</p>
                    <p class="text-muted">All passwords are encrypted using one-way <code>bcrypt</code> hashing and are never stored in plain text or shared with third parties.</p>
                `)
            },
            '#terms-conditions': {
                kicker: L('PHÁP LÝ // ĐIỀU KHOẢN', 'LEGAL // STORE TERMS'),
                title: L('ĐIỀU KHOẢN & ĐIỀU KIỆN', 'TERMS & CONDITIONS'),
                html: L(`
                    <p class="mb-3">Khi đặt hàng tại URBAN WEAR, quý khách đồng ý mọi giá niêm yết bằng Việt Nam Đồng (VNĐ) đã bao gồm VAT. Sản phẩm giới hạn được giữ kho theo thứ tự xác nhận đơn.</p>
                    <p class="text-muted">Mọi yêu cầu hợp tác hoặc pháp lý vui lòng liên hệ <strong>concierge@urbanwear.vn</strong>.</p>
                `, `
                    <p class="mb-3">By placing an order on URBAN WEAR, you agree that all pricing is displayed in Vietnamese Dong (VNĐ) inclusive of VAT. Limited-edition archive drops are allocated on a first-confirmed basis and verified against live inventory at checkout.</p>
                    <p class="text-muted">For any legal or wholesale inquiries, reach us at <strong>concierge@urbanwear.vn</strong>.</p>
                `)
            }
        };
        return docs[hashKey] || null;
    }

    let policyModalEl = null;
    let activePolicyKey = null;
    function ensurePolicyModal() {
        if (policyModalEl) return policyModalEl;
        policyModalEl = document.createElement('div');
        policyModalEl.className = 'policy-modal';
        policyModalEl.id = 'policyInfoModal';
        policyModalEl.setAttribute('aria-hidden', 'true');
        policyModalEl.setAttribute('role', 'dialog');
        policyModalEl.setAttribute('aria-modal', 'true');
        policyModalEl.innerHTML = `
            <div class="quickview-backdrop" id="policyBackdrop"></div>
            <div class="policy-dialog">
                <button type="button" class="quickview-close" id="policyCloseBtn" aria-label="Close dialog">
                    <i class="bi bi-x-lg"></i>
                </button>
                <span class="section-kicker" id="policyModalKicker"></span>
                <h2 class="section-title mb-3" style="font-size: 1.9rem;" id="policyModalTitle"></h2>
                <div id="policyModalBody" style="font-size: 0.92rem; line-height: 1.7;"></div>
            </div>
        `;
        document.body.appendChild(policyModalEl);
        policyModalEl.querySelector('#policyCloseBtn').addEventListener('click', closePolicyModal);
        policyModalEl.querySelector('#policyBackdrop').addEventListener('click', closePolicyModal);
        return policyModalEl;
    }

    function openPolicyModal(hashKey) {
        const doc = getPolicyContent(hashKey);
        if (!doc) return;
        activePolicyKey = hashKey;
        const modal = ensurePolicyModal();
        modal.querySelector('#policyModalKicker').textContent = doc.kicker;
        modal.querySelector('#policyModalTitle').textContent = doc.title;
        modal.querySelector('#policyModalBody').innerHTML = doc.html;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        lockBodyScroll(true);
    }

    function closePolicyModal() {
        if (!policyModalEl) return;
        activePolicyKey = null;
        policyModalEl.classList.remove('is-open');
        policyModalEl.setAttribute('aria-hidden', 'true');
        lockBodyScroll(false);
    }

    window.addEventListener('urban:lang-changed', () => {
        if (activePolicyKey && policyModalEl && policyModalEl.classList.contains('is-open')) {
            openPolicyModal(activePolicyKey);
        }
    });

    document.addEventListener('click', (e) => {
        const qvBtn = e.target.closest('.js-quick-view');
        if (qvBtn) {
            e.preventDefault();
            openQuickView(qvBtn.getAttribute('data-product-id'));
            return;
        }
        const addBtn = e.target.closest('.js-add-to-cart');
        if (addBtn) {
            e.preventDefault();
            addItemToCart({ id: addBtn.getAttribute('data-product-id'), qty: 1 });
            return;
        }
        const anchor = e.target.closest('a[href^="#"]');
        if (anchor) {
            const hash = anchor.getAttribute('href');
            if (getPolicyContent(hash)) {
                e.preventDefault();
                openPolicyModal(hash);
                return;
            }
            if (hash && hash !== '#') {
                const target = document.querySelector(hash);
                if (target) {
                    e.preventDefault();
                    const headerOffset = siteHeader ? siteHeader.offsetHeight + 12 : 84;
                    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            }
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setMobileMenuOpen(false);
            setSearchOpen(false);
            setCartDrawerOpen(false);
            closeQuickView();
            closePolicyModal();
            closeBillModal();
        }
    });

    /* ----------------------------------------------------------------------
       10 & 11. SCROLL REVEAL OBSERVER & NEWSLETTER FORM
       ---------------------------------------------------------------------- */
    function observeReveals() {
        revealVisibleAndPassed();
        const revealItems = document.querySelectorAll('.reveal:not(.is-revealed)');
        if ('IntersectionObserver' in window && revealItems.length > 0) {
            const revealObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
            revealItems.forEach((el) => revealObserver.observe(el));
        } else {
            revealItems.forEach((el) => el.classList.add('is-revealed'));
        }
    }
    observeReveals();

    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterEmail = document.getElementById('newsletterEmail');
    const newsletterMessage = document.getElementById('newsletterMessage');

    if (newsletterForm && newsletterEmail && newsletterMessage) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const value = newsletterEmail.value.trim();
            newsletterMessage.classList.remove('is-error', 'is-success');

            if (!value) {
                newsletterMessage.textContent = L('Vui lòng nhập địa chỉ email để tham gia cộng đồng.', 'Please enter your email address to join the community.');
                newsletterMessage.classList.add('is-error');
                return;
            }
            if (!EMAIL_REGEX.test(value)) {
                newsletterMessage.textContent = L('Vui lòng nhập đúng định dạng email (VD: ten@domain.com).', 'Please enter a valid email format (e.g., name@domain.com).');
                newsletterMessage.classList.add('is-error');
                return;
            }
            newsletterMessage.textContent = L('CHÀO MỪNG ĐẾN VỚI URBAN WEAR! Kiểm tra hộp thư để nhận mã giảm 10% (URBAN10).', 'WELCOME TO URBAN WEAR. Check your inbox for 10% off your first drop (URBAN10).');
            newsletterMessage.classList.add('is-success');
            newsletterForm.reset();
        });
    }

    /* ======================================================================
       PHẦN 3: KẾT NỐI ĐỘNG VỚI BACKEND MYSQL CHO TỪNG TRANG
       ====================================================================== */
    function updateDbIndicators(online) {
        document.querySelectorAll('.js-db-status').forEach((el) => {
            el.innerHTML = online
                ? `<span class="db-dot"></span><span>${L('MYSQL ĐÃ KẾT NỐI', 'MYSQL CONNECTED')}</span>`
                : `<span class="db-dot is-offline"></span><span>${L('XEM TRƯỚC TĨNH', 'STATIC PREVIEW')}</span>`;
        });
    }

    function updateHeaderUserBadge(user) {
        document.querySelectorAll('a[href="login.html"]').forEach((link) => {
            if (user && user.full_name) {
                link.setAttribute('title', L(`Đã đăng nhập: ${user.full_name}`, `Signed in as ${user.full_name}`));
                if (link.classList.contains('header-icon-btn')) {
                    link.innerHTML = '<i class="bi bi-person-check-fill"></i>';
                }
            }
        });
    }

    function renderHomeDynamicGrids(homeData) {
        if (!homeData) return;
        const catGrid = document.getElementById('homeCategoriesGrid');
        if (catGrid && categoriesList.length > 0) {
            catGrid.innerHTML = categoriesList.map((cat) => `
                <a href="shop.html?category=${encodeURIComponent(cat.slug || cat.id)}" class="category-card reveal is-revealed">
                    <div class="category-card-media">
                        <img src="${escapeHTML(cat.image)}" alt="${escapeHTML(getCategoryDisplayName(cat))}" loading="lazy">
                        <div class="category-card-scrim"></div>
                    </div>
                    <div class="category-card-body">
                        <div>
                            <span class="category-meta-tag">${escapeHTML(cat.tagline || '')} (${Number(cat.item_count || 0)} ${L('SẢN PHẨM', 'ITEMS')})</span>
                            <h3 class="category-name">${escapeHTML(getCategoryDisplayName(cat))}</h3>
                        </div>
                        <span class="category-explore-btn">${L('KHÁM PHÁ', 'EXPLORE')}</span>
                    </div>
                </a>
            `).join('');
        }

        const newGrid = document.getElementById('homeNewArrivalsGrid');
        if (newGrid && Array.isArray(homeData.new_arrivals)) {
            newGrid.innerHTML = homeData.new_arrivals.map((p) => buildProductCardHTML(p, 'new')).join('');
        }

        const bestGrid = document.getElementById('homeBestSellersGrid');
        if (bestGrid && Array.isArray(homeData.best_sellers)) {
            bestGrid.innerHTML = homeData.best_sellers.map((p) => buildProductCardHTML(p, 'bestseller')).join('');
        }
    }

    /* A. ĐỒNG BỘ TRANG CHỦ & KHO DỮ LIỆU CHUNG TỪ MYSQL */
    async function syncGlobalBackend() {
        try {
            const [homeData, authData] = await Promise.all([
                apiGet('home'),
                apiGet('me').catch(() => ({ authenticated: false, user: null }))
            ]);

            if (homeData && homeData.success) {
                isBackendOnline = true;
                lastHomeData = homeData;
                FREE_SHIPPING_LIMIT = Number(homeData.free_shipping_threshold || 999000);
                if (Array.isArray(homeData.catalog) && homeData.catalog.length > 0) {
                    catalog = homeData.catalog;
                    window.URBAN_CATALOG = catalog;
                }
                if (Array.isArray(homeData.categories) && homeData.categories.length > 0) {
                    categoriesList = homeData.categories;
                    window.URBAN_CATEGORIES = categoriesList;
                }
                renderHomeDynamicGrids(homeData);
            }

            if (authData && authData.authenticated) {
                currentUser = authData.user;
                updateHeaderUserBadge(currentUser);
            }
        } catch (_) {
            isBackendOnline = false;
        }

        updateDbIndicators(isBackendOnline);
        renderCartUI();
        revealVisibleAndPassed();
    }

    /* B. CONTROLLER TRANG SHOP (`shop.html`) */
    async function initShopPage() {
        const shopGrid = document.getElementById('shopProductsGrid');
        if (!shopGrid) return;

        const urlParams = new URLSearchParams(window.location.search);
        const state = {
            category: urlParams.get('category') || '',
            gender: urlParams.get('gender') || '',
            collection: urlParams.get('collection') || '',
            q: urlParams.get('q') || '',
            size: urlParams.get('size') || '',
            max_price: urlParams.get('max_price') || '',
            sale_only: (urlParams.get('sale') === '1' || urlParams.get('sale_only') === '1') ? '1' : '',
            sort: urlParams.get('sort') || 'default'
        };

        const countEl = document.getElementById('shopResultCount');
        const sortSelect = document.getElementById('shopSortSelect');
        const searchBoxInput = document.getElementById('shopKeywordInput');
        const searchBoxForm = document.getElementById('shopKeywordForm');
        const catListEl = document.getElementById('shopCategoryFilters');
        const clearBtn = document.getElementById('shopClearFiltersBtn');
        const heroTitleEl = document.getElementById('shopHeroTitle');
        const heroSubEl = document.getElementById('shopHeroSub');

        if (sortSelect) sortSelect.value = state.sort;
        if (searchBoxInput) searchBoxInput.value = state.q;

        function updateShopHeroHeading() {
            if (!heroTitleEl) return;
            if (state.collection === 'street-culture') {
                heroTitleEl.textContent = L('VĂN HÓA ĐƯỜNG PHỐ MỚI', 'THE NEW STREET CULTURE');
                if (heroSubEl) heroSubEl.textContent = L('Bộ sưu tập FW26 — Những thiết kế mới ra mắt và biểu tượng bán chạy nhất.', 'FW26 Capsule Collection — Signature new drops and most wanted icons.');
            } else if (state.gender === 'men') {
                heroTitleEl.textContent = L('THỜI TRANG STREETWEAR NAM', "MEN'S STREETWEAR ARCHIVE");
                if (heroSubEl) heroSubEl.textContent = L('Trang phục vải dày cao cấp và phom dáng technical dành cho nam & unisex.', 'Heavyweight essentials and technical utility silhouettes tailored for men & unisex styling.');
            } else if (state.gender === 'women') {
                heroTitleEl.textContent = L('THỜI TRANG EDITORIAL NỮ', "WOMEN'S EDITORIAL ARCHIVE");
                if (heroSubEl) heroSubEl.textContent = L('Quần denim phom rộng, áo len dệt kim và thiết kế unisex đương đại.', 'Architectural denim, relaxed knitwear, and contemporary unisex pieces.');
            } else if (state.sale_only === '1') {
                heroTitleEl.textContent = L('ƯU ĐÃI ĐẶC BIỆT THEO MÙA', 'SEASONAL ARCHIVE OFFERS');
                if (heroSubEl) heroSubEl.textContent = L('Tổng hợp các sản phẩm URBAN WEAR đang áp dụng ưu đãi giảm giá.', 'Curated markdowns on signature URBAN WEAR streetwear pieces.');
            } else {
                heroTitleEl.textContent = L('BỘ SƯU TẬP STREETWEAR', 'THE STREETWEAR ARCHIVE');
                if (heroSubEl) heroSubEl.textContent = L('Áo thun vải dày, phom boxy tối giản và áo khoác technical đồng bộ trực tiếp từ MySQL.', 'Heavyweight essentials, boxy silhouettes, and technical outerwear powered live by MySQL.');
            }
        }

        function renderCategorySidebar() {
            if (!catListEl) return;
            const totalItems = catalog.length;
            let html = `
                <li>
                    <button type="button" class="filter-btn ${state.category === '' ? 'is-active' : ''}" data-filter-cat="">
                        <span>${L('TẤT CẢ SẢN PHẨM', 'ALL ARCHIVE')}</span>
                        <span>(${totalItems})</span>
                    </button>
                </li>
            `;
            html += categoriesList.map((c) => {
                const slug = c.slug || c.id;
                const count = c.item_count != null ? c.item_count : catalog.filter((p) => p.category === slug).length;
                return `
                    <li>
                        <button type="button" class="filter-btn ${state.category === slug ? 'is-active' : ''}" data-filter-cat="${escapeHTML(slug)}">
                            <span>${escapeHTML(getCategoryDisplayName(c))}</span>
                            <span>(${count})</span>
                        </button>
                    </li>
                `;
            }).join('');
            catListEl.innerHTML = html;
        }

        function syncActiveFilterButtons() {
            renderCategorySidebar();
            updateShopHeroHeading();
            document.querySelectorAll('[data-filter-gender]').forEach((btn) => {
                btn.classList.toggle('is-active', btn.getAttribute('data-filter-gender') === state.gender);
            });
            document.querySelectorAll('[data-filter-size]').forEach((btn) => {
                btn.classList.toggle('is-active', btn.getAttribute('data-filter-size') === state.size);
            });
            document.querySelectorAll('[data-filter-price]').forEach((btn) => {
                btn.classList.toggle('is-active', btn.getAttribute('data-filter-price') === state.max_price);
            });
            const saleCheck = document.getElementById('shopSaleOnlyToggle');
            if (saleCheck) saleCheck.checked = state.sale_only === '1';
        }

        async function loadFilteredProducts() {
            syncActiveFilterButtons();

            const cleanParams = new URLSearchParams();
            Object.entries(state).forEach(([k, v]) => {
                if (v && v !== 'default') cleanParams.set(k === 'sale_only' ? 'sale' : k, v);
            });
            const newUrl = window.location.pathname + (cleanParams.toString() ? `?${cleanParams.toString()}` : '');
            window.history.replaceState({}, '', newUrl);
            syncActiveNavLinks();

            let items = [];
            try {
                const res = await apiGet('products', { ...state, limit: 24 });
                if (res && res.success) {
                    items = res.items || [];
                } else {
                    throw new Error((res && res.message) || 'Backend unavailable');
                }
            } catch (_) {
                items = catalog.filter((p) => {
                    if (state.category && p.category !== state.category) return false;
                    if (state.gender && p.gender !== state.gender && p.gender !== 'unisex') return false;
                    if (state.collection) {
                        if (state.collection === 'street-culture' && !(p.is_new || p.is_bestseller)) return false;
                        if (state.collection !== 'street-culture') return false;
                    }
                    if (state.sale_only === '1' && !(p.sale_price && p.sale_price < p.price)) return false;
                    if (state.size && !(p.sizes || []).includes(state.size)) return false;
                    const effPrice = p.sale_price && p.sale_price < p.price ? p.sale_price : p.price;
                    if (state.max_price && effPrice > Number(state.max_price)) return false;
                    if (state.q) {
                        const kw = state.q.toLowerCase();
                        if (!p.name.toLowerCase().includes(kw) && !(p.category_name || '').toLowerCase().includes(kw)) return false;
                    }
                    return true;
                });

                if (state.sort === 'price_asc') items.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
                if (state.sort === 'price_desc') items.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
                if (state.sort === 'newest') items.sort((a, b) => Number(b.is_new) - Number(a.is_new));
                if (state.sort === 'bestseller') items.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller));
            }

            if (countEl) countEl.textContent = L(`HIỂN THỊ ${items.length} SẢN PHẨM STREETWEAR`, `SHOWING ${items.length} STREETWEAR PIECES`);

            if (items.length === 0) {
                shopGrid.innerHTML = `
                    <div class="col-12 py-5 text-center">
                        <p class="section-kicker">${L('KHÔNG CÓ SẢN PHẨM PHÙ HỢP', 'NO MATCHING ARCHIVE ITEMS')}</p>
                        <h3 class="section-title mb-3" style="font-size: 1.8rem;">${L('KHÔNG TÌM THẤY SẢN PHẨM', 'NO PRODUCTS FOUND')}</h3>
                        <p class="text-muted mb-4">${L('Thử xóa bớt bộ lọc đang chọn hoặc nhập từ khóa khác.', 'Try clearing active filters or searching a different keyword.')}</p>
                        <button type="button" class="btn btn-dark" id="emptyResetBtn">${L('XÓA TẤT CẢ BỘ LỌC', 'RESET ALL FILTERS')}</button>
                    </div>
                `;
                document.getElementById('emptyResetBtn')?.addEventListener('click', () => clearBtn?.click());
                return;
            }

            shopGrid.innerHTML = items.map((p) => buildProductCardHTML(p, 'auto', 'col-6 col-md-4')).join('');
        }

        document.addEventListener('click', (e) => {
            const catBtn = e.target.closest('[data-filter-cat]');
            if (catBtn) {
                state.category = catBtn.getAttribute('data-filter-cat') || '';
                loadFilteredProducts();
                return;
            }
            const genBtn = e.target.closest('[data-filter-gender]');
            if (genBtn) {
                const g = genBtn.getAttribute('data-filter-gender') || '';
                state.gender = state.gender === g ? '' : g;
                loadFilteredProducts();
                return;
            }
            const sizeBtn = e.target.closest('[data-filter-size]');
            if (sizeBtn) {
                const s = sizeBtn.getAttribute('data-filter-size') || '';
                state.size = state.size === s ? '' : s;
                loadFilteredProducts();
                return;
            }
            const priceBtn = e.target.closest('[data-filter-price]');
            if (priceBtn) {
                const pr = priceBtn.getAttribute('data-filter-price') || '';
                state.max_price = state.max_price === pr ? '' : pr;
                loadFilteredProducts();
            }
        });

        document.getElementById('shopSaleOnlyToggle')?.addEventListener('change', (e) => {
            state.sale_only = e.target.checked ? '1' : '';
            loadFilteredProducts();
        });

        sortSelect?.addEventListener('change', (e) => {
            state.sort = e.target.value;
            loadFilteredProducts();
        });

        searchBoxForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            state.q = searchBoxInput ? searchBoxInput.value.trim() : '';
            loadFilteredProducts();
        });

        clearBtn?.addEventListener('click', () => {
            state.category = '';
            state.gender = '';
            state.collection = '';
            state.q = '';
            state.size = '';
            state.max_price = '';
            state.sale_only = '';
            state.sort = 'default';
            if (searchBoxInput) searchBoxInput.value = '';
            if (sortSelect) sortSelect.value = 'default';
            loadFilteredProducts();
        });

        await loadFilteredProducts();
        window.addEventListener('urban:lang-changed', () => loadFilteredProducts());
    }

    /* C. CONTROLLER TRANG CHI TIẾT SẢN PHẨM (`product-detail.html`) */
    async function initProductDetailPage() {
        const pdpContainer = document.getElementById('pdpContainer');
        if (!pdpContainer) return;

        const params = new URLSearchParams(window.location.search);
        const hasIdParam = params.has('id');
        const productId = hasIdParam ? Number(params.get('id')) : 1;

        let product = null;
        let reviews = [];
        let related = [];

        if (isBackendOnline) {
            try {
                const res = await apiGet('product_detail', { id: productId });
                if (res && res.success && res.product) {
                    product = res.product;
                    reviews = res.reviews || [];
                    related = res.related_products || [];
                }
            } catch (_) {}
        } else {
            product = findProduct(productId);
            related = catalog.filter((item) => item.id !== productId).slice(0, 4);
        }

        if (!product) {
            document.title = 'PRODUCT NOT FOUND — URBAN WEAR';
            const bcName = document.getElementById('pdpBreadcrumbName');
            if (bcName) bcName.textContent = 'NOT FOUND';
            const reviewSection = document.getElementById('pdpReviewsSection');
            if (reviewSection) reviewSection.style.display = 'none';
            const relatedSection = document.getElementById('pdpRelatedSection');
            if (relatedSection) relatedSection.style.display = 'none';

            pdpContainer.innerHTML = `
                <div class="text-center py-5">
                    <span class="section-kicker">ERROR 404 // ARCHIVE</span>
                    <h1 class="section-title mb-3">PRODUCT NOT FOUND</h1>
                    <p class="text-muted mb-4">The item you requested (ID #${escapeHTML(params.get('id') || '')}) does not exist or has been removed from our collection.</p>
                    <div class="d-flex justify-content-center flex-wrap gap-2">
                        <a href="shop.html" class="btn btn-dark">BROWSE ALL PRODUCTS</a>
                        <a href="index.html" class="btn btn-outline-dark">RETURN HOME</a>
                    </div>
                </div>
            `;
            return;
        }

        document.title = `${product.name} — URBAN WEAR`;
        const bcName = document.getElementById('pdpBreadcrumbName');
        if (bcName) bcName.textContent = product.name;

        const gallery = Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : [product.image_primary];
        const hasSale = product.sale_price && product.sale_price < product.price;
        const activePrice = hasSale ? product.sale_price : product.price;

        let selectedColor = (product.colors && product.colors[0] && product.colors[0].name) || 'Standard';
        let selectedSize = (product.sizes && product.sizes[0]) || 'M';
        let qty = 1;

        function getCurrentVariant() {
            if (!Array.isArray(product.variants)) return { id: null, stock: 10 };
            return product.variants.find((v) => v.color_name === selectedColor && v.size === selectedSize) || { id: null, stock: 0 };
        }

        pdpContainer.innerHTML = `
            <div class="row g-4 g-lg-5">
                <div class="col-lg-6">
                    <div class="pdp-gallery-main">
                        <img src="${escapeHTML(gallery[0])}" alt="${escapeHTML(product.name)}" id="pdpMainImage" fetchpriority="high">
                    </div>
                    <div class="pdp-thumbs">
                        ${gallery.map((imgUrl, idx) => `
                            <button type="button" class="pdp-thumb-btn ${idx === 0 ? 'is-active' : ''}" data-thumb-src="${escapeHTML(imgUrl)}">
                                <img src="${escapeHTML(imgUrl)}" alt="Angle ${idx + 1}">
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="pdp-info-sticky">
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <span class="section-kicker mb-0">${escapeHTML(product.sku)} // ${escapeHTML(product.category_name)}</span>
                            <span class="pdp-stock-tag" id="pdpStockBadge">CHECKING STOCK...</span>
                        </div>

                        <h1 class="pdp-title">${escapeHTML(product.name)}</h1>

                        <div class="pdp-price-wrap">
                            <span class="pdp-price-current">${formatVND(activePrice)}</span>
                            ${hasSale ? `<span class="pdp-price-old">${formatVND(product.price)}</span>` : ''}
                            ${hasSale ? `<span class="badge badge-sale">-${calcDiscount(product.price, product.sale_price)}%</span>` : ''}
                        </div>

                        <p class="qv-desc mb-4">${escapeHTML(product.short_desc || '')}</p>

                        <div class="qv-option-group">
                            <span class="qv-option-label">${L('MÀU SẮC:', 'COLOR:')} <strong id="pdpSelectedColor">${escapeHTML(selectedColor)}</strong></span>
                            <div class="qv-color-list">
                                ${(product.colors || []).map((c, idx) => `
                                    <button type="button" class="qv-color-btn pdp-color-btn ${idx === 0 ? 'is-selected' : ''}" data-color="${escapeHTML(c.name)}">
                                        <span class="swatch-dot" style="background-color: ${escapeHTML(c.hex)};"></span>
                                        <span>${escapeHTML(c.name)}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="qv-option-group">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="qv-option-label mb-0">${L('KÍCH CỠ:', 'SIZE:')} <strong id="pdpSelectedSize">${escapeHTML(selectedSize)}</strong></span>
                                <a href="#size-guide" id="pdpSizeGuideLink" style="font-family: var(--font-heading); font-size: 0.66rem; font-weight: 700; letter-spacing: 0.14em; text-decoration: underline;">${L('BẢNG SIZE', 'SIZE GUIDE')}</a>
                            </div>
                            <div class="qv-size-list">
                                ${(product.sizes || []).map((s, idx) => `
                                    <button type="button" class="qv-size-btn pdp-size-btn ${idx === 0 ? 'is-selected' : ''}" data-size="${escapeHTML(s)}">
                                        ${escapeHTML(s)}
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="d-flex flex-wrap gap-2 mt-4">
                            <div class="qv-qty-box">
                                <button type="button" id="pdpQtyMinus">−</button>
                                <span id="pdpQtyVal">1</span>
                                <button type="button" id="pdpQtyPlus">+</button>
                            </div>
                            <button type="button" class="btn btn-dark flex-grow-1" id="pdpAddCartBtn">
                                ${L('THÊM VÀO GIỎ HÀNG', 'ADD TO SHOPPING BAG')}
                            </button>
                        </div>

                        <button type="button" class="btn btn-outline-dark w-100 mt-2" id="pdpBuyNowBtn">
                            ${L('MUA NGAY — THANH TOÁN NHANH', 'BUY IT NOW — EXPRESS CHECKOUT')}
                        </button>

                        <div class="pdp-meta-list">
                            <div class="pdp-meta-row">
                                <span class="js-pdp-lbl-mat">${L('CHẤT LIỆU', 'MATERIAL')}</span>
                                <strong>${escapeHTML(product.material || '100% Heavyweight Cotton')}</strong>
                            </div>
                            <div class="pdp-meta-row">
                                <span class="js-pdp-lbl-fit">${L('PHOM DÁNG', 'SILHOUETTE / FIT')}</span>
                                <strong>${escapeHTML(product.fit || 'Oversized Streetwear Fit')}</strong>
                            </div>
                            <div class="pdp-meta-row">
                                <span class="js-pdp-lbl-ship">${L('VẬN CHUYỂN', 'SHIPPING')}</span>
                                <strong class="js-pdp-val-ship">${L('Miễn phí toàn quốc từ 999.000 VNĐ', 'Free Nationwide over 999.000 VNĐ')}</strong>
                            </div>
                            <div class="pdp-meta-row">
                                <span class="js-pdp-lbl-rate">${L('ĐÁNH GIÁ', 'RATING')}</span>
                                <strong>★ ${Number(product.rating || 4.9).toFixed(1)} (${Number(product.review_count || 0)} ${L('Đánh giá', 'Reviews')})</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        function refreshStockUI() {
            const v = getCurrentVariant();
            const badge = document.getElementById('pdpStockBadge');
            const addBtn = document.getElementById('pdpAddCartBtn');
            const buyBtn = document.getElementById('pdpBuyNowBtn');
            if (!badge) return;

            if (v.stock > 0) {
                badge.textContent = L(`CÒN HÀNG (${v.stock} SẢN PHẨM)`, `IN STOCK (${v.stock} AVAILABLE)`);
                badge.style.color = '#111111';
                if (addBtn) {
                    addBtn.disabled = false;
                    addBtn.textContent = L('THÊM VÀO GIỎ HÀNG', 'ADD TO SHOPPING BAG');
                }
                if (buyBtn) {
                    buyBtn.disabled = false;
                    buyBtn.textContent = L('MUA NGAY — THANH TOÁN NHANH', 'BUY IT NOW — EXPRESS CHECKOUT');
                }
            } else {
                badge.textContent = L('HẾT HÀNG', 'OUT OF STOCK');
                badge.style.color = '#C62828';
                if (addBtn) addBtn.disabled = true;
                if (buyBtn) buyBtn.disabled = true;
            }
        }
        refreshStockUI();

        pdpContainer.querySelectorAll('.pdp-thumb-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                pdpContainer.querySelectorAll('.pdp-thumb-btn').forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                const mainImg = document.getElementById('pdpMainImage');
                if (mainImg) mainImg.src = btn.getAttribute('data-thumb-src');
            });
        });

        pdpContainer.querySelectorAll('.pdp-color-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                pdpContainer.querySelectorAll('.pdp-color-btn').forEach((b) => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                selectedColor = btn.getAttribute('data-color');
                document.getElementById('pdpSelectedColor').textContent = selectedColor;
                refreshStockUI();
            });
        });

        pdpContainer.querySelectorAll('.pdp-size-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                pdpContainer.querySelectorAll('.pdp-size-btn').forEach((b) => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                selectedSize = btn.getAttribute('data-size');
                document.getElementById('pdpSelectedSize').textContent = selectedSize;
                refreshStockUI();
            });
        });

        const qtyEl = document.getElementById('pdpQtyVal');
        document.getElementById('pdpQtyMinus')?.addEventListener('click', () => {
            qty = Math.max(1, qty - 1);
            qtyEl.textContent = String(qty);
        });
        document.getElementById('pdpQtyPlus')?.addEventListener('click', () => {
            const maxStock = Math.max(1, getCurrentVariant().stock || 10);
            qty = Math.min(maxStock, qty + 1);
            qtyEl.textContent = String(qty);
        });

        document.getElementById('pdpAddCartBtn')?.addEventListener('click', () => {
            const v = getCurrentVariant();
            addItemToCart({ id: product.id, size: selectedSize, color: selectedColor, variantId: v.id, qty });
        });

        document.getElementById('pdpBuyNowBtn')?.addEventListener('click', () => {
            const v = getCurrentVariant();
            addItemToCart({ id: product.id, size: selectedSize, color: selectedColor, variantId: v.id, qty, silent: true });
            window.location.href = 'checkout.html';
        });

        const reviewsListEl = document.getElementById('pdpReviewsList');
        function renderReviewsList(list) {
            if (!reviewsListEl) return;
            if (!list || list.length === 0) {
                reviewsListEl.innerHTML = `<p class="text-muted">No written reviews yet for this drop. Be the first member to share your fit notes.</p>`;
                return;
            }
            reviewsListEl.innerHTML = list.map((r) => `
                <div class="review-card">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <strong style="font-family: var(--font-heading); font-size: 0.8rem; text-transform: uppercase;">${escapeHTML(r.full_name || 'URBAN MEMBER')}</strong>
                        <span class="review-stars">${'★'.repeat(Number(r.rating || 5))}${'☆'.repeat(5 - Number(r.rating || 5))}</span>
                    </div>
                    <p style="font-size: 0.9rem; color: #333;">${escapeHTML(r.comment || '')}</p>
                </div>
            `).join('');
        }
        renderReviewsList(reviews);

        const reviewForm = document.getElementById('pdpReviewForm');
        const reviewMsg = document.getElementById('pdpReviewMsg');
        if (reviewForm) {
            reviewForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (reviewMsg) reviewMsg.innerHTML = '';
                const rating = document.getElementById('reviewRatingSelect')?.value || 5;
                const comment = document.getElementById('reviewCommentInput')?.value.trim() || '';

                if (comment.length < 3) {
                    if (reviewMsg) reviewMsg.innerHTML = `<div class="form-alert is-error mt-3">Please write at least 3 characters for your review.</div>`;
                    return;
                }

                try {
                    const res = await apiPost('review_add', { product_id: product.id, rating, comment });
                    if (res.success) {
                        reviewForm.reset();
                        renderReviewsList(res.reviews || []);
                        if (reviewMsg) reviewMsg.innerHTML = `<div class="form-alert is-success mt-3">${escapeHTML(res.message)}</div>`;
                    } else {
                        if (reviewMsg) reviewMsg.innerHTML = `<div class="form-alert is-error mt-3">${escapeHTML(res.message)} <a href="login.html" class="fw-bold text-decoration-underline ms-1">Sign In</a></div>`;
                    }
                } catch (err) {
                    if (reviewMsg) reviewMsg.innerHTML = `<div class="form-alert is-error mt-3">${escapeHTML(err.message)}</div>`;
                }
            });
        }

        const relatedGrid = document.getElementById('pdpRelatedGrid');
        function renderRelatedCards() {
            if (relatedGrid && related.length > 0) {
                relatedGrid.innerHTML = related.slice(0, 4).map((p) => buildProductCardHTML(p, 'auto')).join('');
            }
        }
        renderRelatedCards();

        window.addEventListener('urban:lang-changed', () => {
            refreshStockUI();
            renderRelatedCards();
            renderReviewsList(reviews);
            const sg = document.getElementById('pdpSizeGuideLink');
            if (sg) sg.textContent = L('BẢNG SIZE', 'SIZE GUIDE');
            const m1 = pdpContainer.querySelector('.js-pdp-lbl-mat');
            if (m1) m1.textContent = L('CHẤT LIỆU', 'MATERIAL');
            const m2 = pdpContainer.querySelector('.js-pdp-lbl-fit');
            if (m2) m2.textContent = L('PHOM DÁNG', 'SILHOUETTE / FIT');
            const m3 = pdpContainer.querySelector('.js-pdp-lbl-ship');
            if (m3) m3.textContent = L('VẬN CHUYỂN', 'SHIPPING');
            const m4 = pdpContainer.querySelector('.js-pdp-val-ship');
            if (m4) m4.textContent = L('Miễn phí toàn quốc từ 999.000 VNĐ', 'Free Nationwide over 999.000 VNĐ');
            const m5 = pdpContainer.querySelector('.js-pdp-lbl-rate');
            if (m5) m5.textContent = L('ĐÁNH GIÁ', 'RATING');
        });
    }

    /* D. CONTROLLER TRANG GIỎ HÀNG ĐẦY ĐỦ (`cart.html`) */
    function initCartPage() {
        const container = document.getElementById('cartPageContainer');
        if (!container) return;

        function renderFullCart() {
            const { items, subtotal, shippingFee, remainingFreeShip, totalAmount } = getCartTotals();

            if (items.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-5">
                        <span class="section-kicker">${L('GIỎ HÀNG (0)', 'SHOPPING BAG (0)')}</span>
                        <h2 class="section-title mb-3">${L('GIỎ HÀNG CỦA BẠN ĐANG TRỐNG', 'YOUR BAG IS CURRENTLY EMPTY')}</h2>
                        <p class="text-muted mb-4">${L('Khám phá các thiết kế Streetwear FW26 mới nhất và khẳng định phong cách của bạn.', 'Explore our latest FW26 streetwear drops and define your own style.')}</p>
                        <a href="shop.html" class="btn btn-dark">${L('KHÁM PHÁ BỘ SƯU TẬP', 'EXPLORE STREETWEAR ARCHIVE')}</a>
                    </div>
                `;
                return;
            }

            const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_LIMIT) * 100));

            container.innerHTML = `
                <div class="row g-5">
                    <div class="col-lg-8">
                        <div class="shipping-meter mb-4 border">
                            <p class="shipping-meter-text">
                                ${subtotal >= FREE_SHIPPING_LIMIT
                                    ? L('Chúc mừng! Đơn hàng của bạn được <strong>MIỄN PHÍ GIAO HÀNG NHANH</strong>.', 'Congratulations! Your order qualifies for <strong>FREE EXPRESS SHIPPING</strong>.')
                                    : L(`Mua thêm <strong>${formatVND(remainingFreeShip)}</strong> để được <strong>MIỄN PHÍ VẬN CHUYỂN</strong>.`, `Add <strong>${formatVND(remainingFreeShip)}</strong> more to unlock <strong>FREE SHIPPING</strong>.`)}
                            </p>
                            <div class="shipping-meter-bar">
                                <span class="shipping-meter-fill" style="width: ${pct}%;"></span>
                            </div>
                        </div>

                        <table class="cart-table">
                            <thead>
                                <tr>
                                    <th>${L('SẢN PHẨM', 'PRODUCT')}</th>
                                    <th>${L('ĐƠN GIÁ', 'PRICE')}</th>
                                    <th>${L('SỐ LƯỢNG', 'QUANTITY')}</th>
                                    <th class="text-end">${L('THÀNH TIỀN', 'TOTAL')}</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                ${items.map((item) => `
                                    <tr>
                                        <td class="cart-td-product">
                                            <div class="d-flex align-items-center gap-3">
                                                <a href="product-detail.html?id=${Number(item.id)}" class="flex-shrink-0">
                                                    <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" style="width: 72px; height: 94px; object-fit: cover;">
                                                </a>
                                                <div style="min-width: 0;">
                                                    <a href="product-detail.html?id=${Number(item.id)}" class="cart-item-title d-block mb-1">${escapeHTML(item.name)}</a>
                                                    <span class="cart-item-variant d-block">Size: ${escapeHTML(item.size)} &bull; ${escapeHTML(item.color)}</span>
                                                    <span class="d-md-none d-block mt-1 fw-semibold" style="font-size: 0.82rem;">${formatVND(item.price)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="cart-td-price">${formatVND(item.price)}</td>
                                        <td class="cart-td-qty">
                                            <div class="qty-control">
                                                <button type="button" class="qty-btn js-page-qty" data-key="${escapeHTML(item.key)}" data-delta="-1" aria-label="Decrease quantity">−</button>
                                                <span class="qty-val">${Number(item.qty)}</span>
                                                <button type="button" class="qty-btn js-page-qty" data-key="${escapeHTML(item.key)}" data-delta="1" aria-label="Increase quantity">+</button>
                                            </div>
                                        </td>
                                        <td class="cart-td-total text-end fw-bold">${formatVND(item.price * item.qty)}</td>
                                        <td class="cart-td-remove text-end">
                                            <button type="button" class="cart-item-remove js-page-remove ps-2" data-key="${escapeHTML(item.key)}" aria-label="Remove item">✕</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>

                        <div class="d-flex flex-wrap justify-content-between gap-3 mt-4">
                            <a href="shop.html" class="btn btn-outline-dark">${L('← TIẾP TỤC MUA SẮM', '← CONTINUE SHOPPING')}</a>
                            <button type="button" class="btn btn-outline-dark" id="clearCartPageBtn">${L('XÓA TOÀN BỘ GIỎ HÀNG', 'CLEAR SHOPPING BAG')}</button>
                        </div>
                    </div>

                    <div class="col-lg-4">
                        <div class="summary-box">
                            <h3 class="summary-heading">${L('TÓM TẮT ĐƠN HÀNG', 'ORDER SUMMARY')}</h3>
                            <div class="summary-row">
                                <span>${L('Tạm tính', 'Subtotal')}</span>
                                <strong>${formatVND(subtotal)}</strong>
                            </div>
                            <div class="summary-row">
                                <span>${L('Giao hàng nhanh', 'Express Shipping')}</span>
                                <strong>${shippingFee === 0 ? L('MIỄN PHÍ', 'FREE') : formatVND(shippingFee)}</strong>
                            </div>
                            <div class="summary-total">
                                <span>${L('TỔNG DỰ TÍNH', 'ESTIMATED TOTAL')}</span>
                                <span>${formatVND(totalAmount)}</span>
                            </div>
                            <p class="cart-tax-hint mt-2">${L('Đã bao gồm VAT. Thanh toán bảo mật tại URBAN WEAR.', 'VAT included. Secure checkout powered by URBAN WEAR.')}</p>
                            <a href="checkout.html" class="btn btn-dark w-100 mt-3">${L('TIẾN HÀNH THANH TOÁN →', 'PROCEED TO CHECKOUT →')}</a>
                        </div>
                    </div>
                </div>
            `;

            container.querySelectorAll('.js-page-qty').forEach((btn) => {
                btn.addEventListener('click', () => {
                    updateCartItemQty(btn.getAttribute('data-key'), Number(btn.getAttribute('data-delta')));
                });
            });
            container.querySelectorAll('.js-page-remove').forEach((btn) => {
                btn.addEventListener('click', () => removeCartItem(btn.getAttribute('data-key')));
            });
            document.getElementById('clearCartPageBtn')?.addEventListener('click', () => clearAllCart());
        }

        renderFullCart();
        window.addEventListener('urban:cart-updated', renderFullCart);
        window.addEventListener('urban:lang-changed', renderFullCart);
    }

    /* ======================================================================
       E0. HỆ THỐNG MÃ VIETQR VIETCOMBANK & IN HÓA ĐƠN ĐẦY ĐỦ (OFFICIAL INVOICE)
       ====================================================================== */
    const PAYMENT_METHOD_LABELS = {
        cod: 'THANH TOÁN KHI NHẬN HÀNG (COD)',
        bank_transfer: 'VIETQR — VIETCOMBANK (NAPAS 24/7)',
        vnpay: 'VIETQR — VIETCOMBANK (NAPAS 24/7)',
        momo: 'VÍ MOMO / VIETQR NAPAS 24/7',
        visa: 'THẺ QUỐC TẾ VISA / MASTERCARD',
        mastercard: 'THẺ QUỐC TẾ MASTERCARD'
    };

    const STORE_BANK_INFO = {
        bankCode: 'VCB',
        bankBin: '970436',
        bankName: 'VIETCOMBANK (VCB)',
        accountNo: '9981392491',
        accountDisplay: '9981392491',
        accountHolder: 'VU DUC HAI',
        momoPhone: '9981392491',
        storeTaxId: '0318998866'
    };

    function getPaymentMethodLabel(method) {
        const key = String(method || 'cod').toLowerCase();
        const map = {
            cod: L('THANH TOÁN KHI NHẬN HÀNG (COD)', 'CASH ON DELIVERY (COD)'),
            bank_transfer: L('VIETQR — VIETCOMBANK (NAPAS 24/7)', 'VIETQR — VIETCOMBANK (NAPAS 24/7)'),
            vnpay: L('VIETQR — VIETCOMBANK (NAPAS 24/7)', 'VIETQR — VIETCOMBANK (NAPAS 24/7)'),
            momo: L('VÍ MOMO / VIETQR NAPAS 24/7', 'MOMO E-WALLET / VIETQR NAPAS 24/7'),
            visa: L('THẺ QUỐC TẾ VISA / MASTERCARD', 'VISA / MASTERCARD (INSTANT PAID)'),
            mastercard: L('THẺ QUỐC TẾ MASTERCARD', 'MASTERCARD (INSTANT PAID)')
        };
        return map[key] || key.toUpperCase();
    }

    function getOrderTrackUrl(orderCode) {
        const publicBase = String(window.URBAN_PUBLIC_URL || 'http://172.16.30.108:8080').replace(/\/+$/, '');
        try {
            const host = (window.location.hostname || '').toLowerCase();
            if (host === 'localhost' || host === '127.0.0.1' || host === '172.16.30.231' || !host) {
                return `${publicBase}/font-end/login.html?track=${encodeURIComponent(orderCode)}`;
            }
            return new URL(`login.html?track=${encodeURIComponent(orderCode)}`, window.location.href).href;
        } catch (_) {
            return `${publicBase}/font-end/login.html?track=${encodeURIComponent(orderCode)}`;
        }
    }

    function emvTag(id, value) {
        const str = String(value == null ? '' : value);
        return `${id}${String(str.length).padStart(2, '0')}${str}`;
    }

    function crc16CcittFalse(str) {
        let crc = 0xFFFF;
        for (let i = 0; i < str.length; i++) {
            crc ^= (str.charCodeAt(i) & 0xFF) << 8;
            for (let bit = 0; bit < 8; bit++) {
                crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xFFFF) : ((crc << 1) & 0xFFFF);
            }
        }
        return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function sanitizeVietQrMemo(raw) {
        return String(raw || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^A-Za-z0-9 \-_.]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 50);
    }

    /**
     * Tạo chuỗi chuẩn EMVCo QRCPS-MPM NAPAS 247 (VietQR) cho Vietcombank (BIN 970436)
     * Điện thoại dùng mọi App Ngân hàng & MoMo quét nhận tự động STK + Số tiền + Nội dung CK
     */
    function buildVietQrEmvPayload({ bankBin = STORE_BANK_INFO.bankBin, accountNo = STORE_BANK_INFO.accountNo, amount = 0, memo = '' } = {}) {
        const amtInt = Math.max(0, Math.round(Number(amount) || 0));
        const cleanMemo = sanitizeVietQrMemo(memo);
        const beneficiary = emvTag('00', bankBin) + emvTag('01', accountNo);
        const merchantAccountInfo = emvTag('00', 'A000000727') + emvTag('01', beneficiary) + emvTag('02', 'QRIBFTTA');

        let payload = '';
        payload += emvTag('00', '01');
        payload += emvTag('01', amtInt > 0 ? '12' : '11');
        payload += emvTag('38', merchantAccountInfo);
        payload += emvTag('53', '704');
        if (amtInt > 0) {
            payload += emvTag('54', String(amtInt));
        }
        payload += emvTag('58', 'VN');
        if (cleanMemo) {
            payload += emvTag('62', emvTag('08', cleanMemo));
        }
        payload += '6304';
        return payload + crc16CcittFalse(payload);
    }

    function vndToVietnameseWords(amount) {
        const num = Math.max(0, Math.round(Number(amount) || 0));
        if (num === 0) return 'Không đồng.';

        const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
        const scales = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ'];

        function readTriple(n, fullZero) {
            const hundreds = Math.floor(n / 100);
            const tens = Math.floor((n % 100) / 10);
            const ones = n % 10;
            const parts = [];

            if (hundreds > 0 || fullZero) {
                parts.push(`${digits[hundreds]} trăm`);
            }
            if (tens > 1) {
                parts.push(`${digits[tens]} mươi`);
                if (ones === 1) parts.push('mốt');
                else if (ones === 5) parts.push('lăm');
                else if (ones > 0) parts.push(digits[ones]);
            } else if (tens === 1) {
                parts.push('mười');
                if (ones === 5) parts.push('lăm');
                else if (ones > 0) parts.push(digits[ones]);
            } else if (ones > 0) {
                if (hundreds > 0 || fullZero) parts.push('lẻ');
                parts.push(digits[ones]);
            }
            return parts.join(' ');
        }

        const groups = [];
        let temp = num;
        while (temp > 0) {
            groups.push(temp % 1000);
            temp = Math.floor(temp / 1000);
        }

        const words = [];
        for (let i = groups.length - 1; i >= 0; i--) {
            if (groups[i] > 0) {
                const isHighest = i === groups.length - 1;
                const chunk = readTriple(groups[i], !isHighest);
                words.push(scales[i] ? `${chunk} ${scales[i]}` : chunk);
            }
        }

        const sentence = words.join(' ').trim();
        return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ' đồng chẵn.';
    }

    function vndToEnglishWords(amount) {
        const num = Math.max(0, Math.round(Number(amount) || 0));
        if (num === 0) return 'Zero Vietnam Dong.';

        const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
            'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
        const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
        const scales = ['', 'thousand', 'million', 'billion'];

        function readBelow1000(n) {
            const parts = [];
            const h = Math.floor(n / 100);
            const rem = n % 100;
            if (h > 0) parts.push(`${ones[h]} hundred`);
            if (rem >= 20) {
                const t = Math.floor(rem / 10);
                const o = rem % 10;
                parts.push(o > 0 ? `${tens[t]}-${ones[o]}` : tens[t]);
            } else if (rem > 0) {
                parts.push(ones[rem]);
            }
            return parts.join(' ');
        }

        const groups = [];
        let temp = num;
        while (temp > 0) {
            groups.push(temp % 1000);
            temp = Math.floor(temp / 1000);
        }

        const out = [];
        for (let i = groups.length - 1; i >= 0; i--) {
            if (groups[i] > 0) {
                const chunk = readBelow1000(groups[i]);
                out.push(scales[i] ? `${chunk} ${scales[i]}` : chunk);
            }
        }
        const sentence = out.join(' ').trim();
        return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ' Vietnam Dong.';
    }

    function vndToWords(amount) {
        return isVI() ? vndToVietnameseWords(amount) : vndToEnglishWords(amount);
    }

    async function copyTextWithFeedback(text, btnEl, defaultLabel) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(String(text));
            } else {
                const ta = document.createElement('textarea');
                ta.value = String(text);
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
            }
            if (btnEl) {
                btnEl.textContent = L('ĐÃ COPY ✓', 'COPIED ✓');
                setTimeout(() => { btnEl.textContent = defaultLabel; }, 1800);
            }
        } catch (_) {}
    }

    function renderQRCodeInto(containerEl, text, size = 128, level = 'M') {
        if (!containerEl) return;
        containerEl.innerHTML = '';
        if (typeof window.QRCode === 'function') {
            try {
                const lvMap = window.QRCode.CorrectLevel || {};
                const correctLevel = lvMap[level] != null ? lvMap[level] : (lvMap.M || 0);
                new window.QRCode(containerEl, {
                    text: String(text || ''),
                    width: size,
                    height: size,
                    colorDark: '#000000',
                    colorLight: '#FFFFFF',
                    correctLevel
                });
                return;
            } catch (_) {
                // Fallback bên dưới nếu trình duyệt bị chặn canvas
            }
        }
        containerEl.innerHTML = `
            <div style="width:${size}px;height:${size}px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px dashed #111;padding:8px;text-align:center;font-family:var(--font-heading);font-size:0.65rem;letter-spacing:0.1em;">
                <strong>QR VERIFY</strong>
                <span style="margin-top:4px;word-break:break-all;">${escapeHTML(String(text || '').slice(-18))}</span>
            </div>
        `;
    }

    function renderVietQrImageInto(containerEl, { amount = 0, memo = 'URBAN WEAR', size = 210 } = {}) {
        if (!containerEl) return;
        const amtInt = Math.max(0, Math.round(Number(amount) || 0));
        const cleanMemo = sanitizeVietQrMemo(memo || 'URBAN WEAR');
        const emvPayload = buildVietQrEmvPayload({ amount: amtInt, memo: cleanMemo });
        const qrOnlyUrl = `https://img.vietqr.io/image/${STORE_BANK_INFO.bankCode}-${STORE_BANK_INFO.accountNo}-qr_only.png?amount=${amtInt}&addInfo=${encodeURIComponent(cleanMemo)}&accountName=${encodeURIComponent(STORE_BANK_INFO.accountHolder)}`;

        const img = document.createElement('img');
        img.alt = `VietQR Vietcombank ${STORE_BANK_INFO.accountNo} - ${STORE_BANK_INFO.accountHolder}`;
        img.width = size;
        img.height = size;
        img.src = qrOnlyUrl;
        img.addEventListener('error', () => {
            renderQRCodeInto(containerEl, emvPayload, size, 'L');
        });
        containerEl.innerHTML = '';
        containerEl.appendChild(img);
    }

    function downloadQRFromContainer(containerEl, filename) {
        if (!containerEl) return;
        const canvas = containerEl.querySelector('canvas');
        const img = containerEl.querySelector('img');
        let dataUrl = '';

        if (canvas && typeof canvas.toDataURL === 'function') {
            try {
                dataUrl = canvas.toDataURL('image/png');
            } catch (_) {}
        }
        if (!dataUrl && img && img.src && img.src.startsWith('data:')) {
            dataUrl = img.src;
        }

        if (!dataUrl) {
            showToast('QR EXPORT', 'QR image is still loading. Please try again in a second.', null, false);
            return;
        }

        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename || 'URBAN-WEAR-BILL-QR.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('QR SAVED', `Downloaded ${filename || 'QR code'} for printing.`, null, false);
    }

    function parseOrderPromoFromNote(rawNote) {
        const text = String(rawNote || '');
        const match = text.match(/\[PROMO:\s*([A-Z0-9_-]+)\s*\|\s*([^\]]+)\]/i);
        if (!match) {
            return { promoCode: '', cleanNote: text.trim() };
        }
        return {
            promoCode: match[1].toUpperCase(),
            cleanNote: text.replace(match[0], '').trim()
        };
    }

    function buildBillSheetHTML(order) {
        const items = Array.isArray(order.items) ? order.items : [];
        const subtotal = Number(order.subtotal || 0);
        const shippingFee = Number(order.shipping_fee || 0);
        const totalAmount = Number(order.total_amount || 0);
        const computedDiscount = Math.max(0, (subtotal + shippingFee) - totalAmount);
        const discountAmount = order.discount_amount != null ? Math.max(0, Number(order.discount_amount)) : computedDiscount;
        const totalQty = items.reduce((sum, it) => sum + Number(it.quantity || 1), 0);
        const methodKey = String(order.payment_method || 'cod').toLowerCase();
        const isPaid = String(order.payment_status || '').toLowerCase() === 'paid';
        const paidAmount = isPaid ? totalAmount : 0;
        const balanceDue = isPaid ? 0 : totalAmount;
        const stampText = isPaid
            ? L('ĐÃ THANH TOÁN // PAID', 'PAID // CONFIRMED')
            : (methodKey === 'cod' ? L('COD // THU HỘ KHI GIAO', 'COD // PAY ON DELIVERY') : L('CHỜ THANH TOÁN // UNPAID', 'UNPAID // PENDING'));
        const { promoCode: notePromo, cleanNote } = parseOrderPromoFromNote(order.note);
        const promoCode = order.promo_code || notePromo;
        const trackUrl = getOrderTrackUrl(order.order_code);
        const issuedAt = order.created_at || new Date().toLocaleString(isVI() ? 'vi-VN' : 'en-US');
        const amountWords = vndToWords(totalAmount);

        return `
            <article class="bill-sheet" id="printableBill" data-order-code="${escapeHTML(order.order_code)}">
                <header class="bill-header">
                    <div>
                        <div class="bill-brand">URBAN WEAR<sup>&reg;</sup></div>
                        <div class="bill-submeta">
                            <strong>URBAN WEAR STREETWEAR ATELIER</strong> &bull; DEFINE YOUR OWN STYLE.<br>
                            ${L('Flagship: 42 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh', 'Flagship: 42 Nguyen Hue, District 1, Ho Chi Minh City')}<br>
                            ${L('MST', 'Tax ID')}: ${STORE_BANK_INFO.storeTaxId} &bull; Hotline: 1900 9988 &bull; urbanwear.vn
                        </div>
                    </div>
                    <div class="text-sm-end">
                        <span class="bill-status-stamp ${isPaid ? 'is-paid' : 'is-unpaid'}">${stampText}</span>
                        <div class="bill-submeta mt-2">
                            ${L('TRẠNG THÁI ĐƠN:', 'ORDER STATUS:')} <strong style="color: var(--color-black); text-transform: uppercase;">${escapeHTML(order.order_status || 'pending')}</strong>
                        </div>
                    </div>
                </header>

                <div class="bill-title-banner">
                    <h2>${L('HÓA ĐƠN BÁN HÀNG // OFFICIAL INVOICE', 'OFFICIAL SALES INVOICE')}</h2>
                    <span>${L('SỐ HÓA ĐƠN:', 'INVOICE NO.:')} #${escapeHTML(order.order_code)}</span>
                </div>

                <div class="bill-meta-grid">
                    <div>
                        <span>${L('MÃ ĐƠN HÀNG', 'OFFICIAL ORDER CODE')}</span>
                        <strong style="font-family: var(--font-display); font-size: 1.15rem; letter-spacing: 0.06em;">#${escapeHTML(order.order_code)}</strong>
                    </div>
                    <div>
                        <span>${L('NGÀY XUẤT HÓA ĐƠN', 'DATE ISSUED')}</span>
                        <strong>${escapeHTML(issuedAt)}</strong>
                    </div>
                    <div>
                        <span>${L('KHÁCH HÀNG & SỐ ĐIỆN THOẠI', 'CUSTOMER & PHONE')}</span>
                        <strong>${escapeHTML(order.customer_name || '')}${order.customer_phone ? ' &bull; ' + escapeHTML(order.customer_phone) : ''}</strong>
                    </div>
                    <div>
                        <span>${L('PHƯƠNG THỨC THANH TOÁN', 'PAYMENT METHOD')}</span>
                        <strong>${escapeHTML(getPaymentMethodLabel(methodKey))}</strong>
                    </div>
                    <div>
                        <span>${L('ĐỊA CHỈ GIAO HÀNG', 'SHIPPING ADDRESS')}</span>
                        <strong>${escapeHTML(order.shipping_address || '')}</strong>
                    </div>
                    <div>
                        <span>${L('EMAIL & KÊNH BÁN HÀNG', 'EMAIL & CHANNEL')}</span>
                        <strong>${escapeHTML(order.customer_email || L('Khách vãng lai (Guest)', 'Guest Checkout'))}</strong>
                        <div class="text-muted" style="font-size: 0.76rem;">${L('Kênh: Online Flagship Store', 'Channel: Online Flagship Store')}</div>
                    </div>
                    <div>
                        <span>${L('TÀI KHOẢN THỤ HƯỞNG (VIETQR)', 'BENEFICIARY BANK (VIETQR)')}</span>
                        <strong>${STORE_BANK_INFO.bankName} &bull; ${STORE_BANK_INFO.accountDisplay} (${STORE_BANK_INFO.accountHolder})</strong>
                    </div>
                    <div>
                        <span>${L('GHI CHÚ GIAO HÀNG', 'DELIVERY NOTE')}</span>
                        <strong>${escapeHTML(cleanNote || L('Không có ghi chú thêm', 'No additional notes'))}</strong>
                    </div>
                </div>

                <table class="bill-items-table">
                    <thead>
                        <tr>
                            <th style="width: 40px; text-align: center;">${L('STT', 'NO.')}</th>
                            <th>${L('SẢN PHẨM & MÃ SKU', 'ITEM & SKU')}</th>
                            <th>${L('PHÂN LOẠI', 'VARIANT')}</th>
                            <th style="text-align: center;">${L('SL', 'QTY')}</th>
                            <th style="text-align: right;">${L('ĐƠN GIÁ', 'UNIT PRICE')}</th>
                            <th style="text-align: right;">${L('THÀNH TIỀN', 'LINE TOTAL')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.length > 0 ? items.map((it, idx) => `
                            <tr>
                                <td style="text-align: center; font-weight: 600;">${String(idx + 1).padStart(2, '0')}</td>
                                <td>
                                    <strong class="d-block" style="font-family: var(--font-heading); font-size: 0.76rem; text-transform: uppercase;">${escapeHTML(it.product_name || 'URBAN WEAR Piece')}</strong>
                                    ${it.product_sku ? `<small class="text-muted">SKU: ${escapeHTML(it.product_sku)}</small>` : ''}
                                </td>
                                <td>Size ${escapeHTML(it.size || 'M')} &bull; ${escapeHTML(it.color_name || 'Standard')}</td>
                                <td style="text-align: center; font-weight: 600;">${Number(it.quantity || 1)}</td>
                                <td style="text-align: right; white-space: nowrap;">${formatVND(it.unit_price || 0)}</td>
                                <td style="text-align: right; white-space: nowrap;"><strong>${formatVND(it.line_total || 0)}</strong></td>
                            </tr>
                        `).join('') : `
                            <tr>
                                <td colspan="6" class="text-muted text-center py-3">${L(`Chi tiết sản phẩm đã lưu cho mã đơn #${escapeHTML(order.order_code)}`, `Order items archived under #${escapeHTML(order.order_code)}`)}</td>
                            </tr>
                        `}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3"><strong>${L('TỔNG SỐ LƯỢNG SẢN PHẨM', 'TOTAL ITEM QUANTITY')}</strong></td>
                            <td style="text-align: center;"><strong>${totalQty || items.length}</strong></td>
                            <td colspan="2" style="text-align: right;"><strong>${formatVND(subtotal)}</strong></td>
                        </tr>
                    </tfoot>
                </table>

                <div class="bill-summary-grid">
                    <div class="bill-words-box">
                        <span class="bill-words-label">${L('SỐ TIỀN BẰNG CHỮ', 'AMOUNT IN WORDS')}</span>
                        <strong class="d-block mb-2" style="color: var(--color-black);">${escapeHTML(amountWords)}</strong>
                        <div class="text-muted" style="font-size: 0.76rem;">
                            &bull; ${L('Giá bán đã bao gồm 10% thuế GTGT (VAT).', 'All prices include 10% Value Added Tax (VAT).')}<br>
                            &bull; ${L('Chuyển khoản:', 'Bank Transfer:')} <strong>${STORE_BANK_INFO.bankName}</strong> &mdash; ${L('STK:', 'Account:')} <strong>${STORE_BANK_INFO.accountDisplay}</strong><br>
                            &bull; ${L('Chủ TK:', 'Holder:')} <strong>${STORE_BANK_INFO.accountHolder}</strong> &mdash; ${L('Nội dung:', 'Memo:')} <strong>${escapeHTML(order.order_code)}</strong>
                        </div>
                    </div>

                    <div class="bill-totals-box">
                        <div class="bill-total-line">
                            <span>${L('Tạm tính', 'Subtotal')}</span>
                            <strong>${formatVND(subtotal)}</strong>
                        </div>
                        ${discountAmount > 0 ? `
                            <div class="bill-total-line" style="color: #1B5E20;">
                                <span>${L('Giảm giá Voucher', 'Promo Discount')}${promoCode ? ` (${escapeHTML(promoCode)})` : ''}</span>
                                <strong>&minus;${formatVND(discountAmount)}</strong>
                            </div>
                        ` : ''}
                        <div class="bill-total-line">
                            <span>${L('Phí vận chuyển', 'Shipping Fee')}</span>
                            <strong>${shippingFee === 0 ? L('MIỄN PHÍ (0 VNĐ)', 'FREE (0 VNĐ)') : formatVND(shippingFee)}</strong>
                        </div>
                        <div class="bill-total-grand">
                            <span>${L('TỔNG THANH TOÁN', 'TOTAL AMOUNT')}</span>
                            <span>${formatVND(totalAmount)}</span>
                        </div>
                        <div class="bill-balance-row">
                            <span>${L('Đã thanh toán', 'Amount Paid')}</span>
                            <strong>${formatVND(paidAmount)}</strong>
                        </div>
                        <div class="bill-balance-row" style="border-top: none; margin-top: 0; padding-top: 2px;">
                            <span>${L('Còn phải thanh toán', 'Balance Due')}</span>
                            <strong style="color: ${balanceDue > 0 ? '#B71C1C' : '#1B5E20'};">${formatVND(balanceDue)}</strong>
                        </div>
                    </div>
                </div>

                <section class="bill-dual-qr">
                    <div class="bill-qr-card is-primary">
                        <div class="bill-qr-box is-pay-qr">
                            <div class="js-bill-pay-qr" aria-label="Vietcombank VietQR payment code"></div>
                        </div>
                        <div>
                            <span class="section-kicker" style="margin-bottom: 4px; color: #0B5D3B;">${L('VIETQR NAPAS 24/7 // DỄ QUÉT', 'VIETQR NAPAS 24/7 // EASY SCAN')}</span>
                            <strong class="d-block mb-1" style="font-family: var(--font-heading); font-size: 0.82rem; letter-spacing: 0.06em;">
                                ${L('QUÉT MÃ THANH TOÁN VIETCOMBANK', 'SCAN TO PAY VIA VIETCOMBANK')}
                            </strong>
                            <div style="font-size: 0.78rem; line-height: 1.55;">
                                <div>${L('Ngân hàng:', 'Bank:')} <strong>${STORE_BANK_INFO.bankName}</strong></div>
                                <div>${L('Số TK:', 'Account No.:')} <strong>${STORE_BANK_INFO.accountDisplay}</strong></div>
                                <div>${L('Chủ TK:', 'Account Holder:')} <strong>${STORE_BANK_INFO.accountHolder}</strong></div>
                                <div>${L('Số tiền:', 'Amount:')} <strong>${formatVND(totalAmount)}</strong></div>
                                <div>${L('Nội dung:', 'Memo:')} <strong>${escapeHTML(order.order_code)}</strong></div>
                            </div>
                        </div>
                    </div>

                    <div class="bill-qr-card">
                        <div class="bill-qr-box">
                            <div class="js-bill-qr" aria-label="Official bill verification QR code"></div>
                        </div>
                        <div>
                            <span class="section-kicker" style="margin-bottom: 4px;">${L('XÁC THỰC HÓA ĐƠN', 'E-RECEIPT VERIFY')}</span>
                            <strong class="d-block mb-1" style="font-family: var(--font-heading); font-size: 0.76rem; letter-spacing: 0.06em;">
                                ${L('QUÉT TRA CỨU ĐƠN HÀNG', 'SCAN TO TRACK ORDER')}
                            </strong>
                            <p class="mb-1 text-muted" style="font-size: 0.74rem; line-height: 1.5;">
                                ${L('Kiểm tra trạng thái giao hàng, xác thực chính hãng & hỗ trợ đổi size trong 14 ngày.', 'Check live shipping status, verify authenticity, and claim 14-day size exchange.')}
                            </p>
                            <small class="text-muted" style="font-size: 0.66rem; word-break: break-all;">${escapeHTML(trackUrl)}</small>
                        </div>
                    </div>
                </section>

                <div class="bill-signatures">
                    <div>
                        <div class="bill-sign-title">${L('KHÁCH HÀNG', 'CUSTOMER')}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">${L('(Ký và ghi rõ họ tên)', '(Signature & Full Name)')}</div>
                        <div class="bill-sign-space"></div>
                        <strong>${escapeHTML(order.customer_name || '')}</strong>
                    </div>
                    <div>
                        <div class="bill-sign-title">${L('ĐẠI DIỆN URBAN WEAR', 'URBAN WEAR REPRESENTATIVE')}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">${L('(Xác nhận điện tử)', '(Digitally Verified)')}</div>
                        <div class="bill-sign-space">
                            <span class="bill-sign-stamp">URBAN WEAR&reg; VERIFIED</span>
                        </div>
                        <strong>${STORE_BANK_INFO.accountHolder} &bull; Flagship Studio</strong>
                    </div>
                </div>

                <div class="bill-footer-policy">
                    <strong>${L('CHÍNH SÁCH ĐỔI TRẢ & BẢO HÀNH:', 'RETURN & EXCHANGE POLICY:')}</strong> ${L('Hỗ trợ đổi size trong vòng 14 ngày kể từ ngày nhận hàng (sản phẩm còn nguyên tem mác, chưa qua sử dụng).', 'Complimentary 14-day size exchange on unworn items with original tags attached.')}<br>
                    ${L('Cảm ơn quý khách đã tin chọn', 'Thank you for choosing')} <strong>URBAN WEAR</strong> &mdash; DEFINE YOUR OWN STYLE.
                </div>
            </article>
        `;
    }

    function mountOrderReceiptView(targetEl, initialOrder, options = {}) {
        if (!targetEl || !initialOrder) return;
        const { isModal = false, onOrderUpdated = null } = options;
        let order = { ...initialOrder };

        function renderReceipt() {
            const methodKey = String(order.payment_method || 'cod').toLowerCase();
            const isPaid = String(order.payment_status || '').toLowerCase() === 'paid';
            const isCancelled = String(order.order_status || '').toLowerCase() === 'cancelled';
            const needsQrTransfer = !isPaid && !isCancelled && ['bank_transfer', 'vnpay', 'momo'].includes(methodKey);
            const isMomo = methodKey === 'momo';
            const amountInt = Math.max(0, Math.round(Number(order.total_amount || 0)));

            const qrPayHtml = needsQrTransfer ? `
                <section class="qr-pay-panel no-print">
                    <div class="row g-4 align-items-center">
                        <div class="col-md-auto text-center">
                            <div class="qr-pay-frame js-pay-qr-frame"></div>
                            <div style="font-family: var(--font-heading); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-beige); margin-top: 10px;">
                                ${isMomo
                                    ? L('MỞ APP MOMO / NGÂN HÀNG QUÉT MÃ', 'SCAN WITH MOMO OR BANKING APP')
                                    : L('MỞ APP NGÂN HÀNG QUÉT VIETQR NAPAS 24/7', 'SCAN WITH ANY BANKING APP (VIETQR)')}
                            </div>
                        </div>
                        <div class="col-md">
                            <span class="section-kicker" style="color: var(--color-beige);">
                                ${L('VIETCOMBANK // VIETQR NAPAS 24/7 — QUÉT TỰ ĐIỀN SỐ TIỀN', 'VIETCOMBANK // VIETQR NAPAS 24/7 — AUTO-FILLED AMOUNT')}
                            </span>
                            <h3 class="section-title mb-2" style="color: var(--color-white); font-size: 1.85rem;">
                                ${L('QUÉT MÃ QR ĐỂ THANH TOÁN NGAY', 'SCAN QR TO COMPLETE PAYMENT')}
                            </h3>
                            <p style="font-size: 0.88rem; color: rgba(255,255,255,0.82); margin-bottom: 16px;">
                                ${L('Dùng camera ứng dụng Vietcombank, MBBank, Techcombank, BIDV, MoMo... quét mã QR bên trái. Hệ thống tự động điền đúng số tiền & mã đơn hàng.', 'Scan the QR code on the left with Vietcombank, MBBank, Techcombank, BIDV, or MoMo. Exact amount and order reference are pre-filled automatically.')}
                            </p>
                            <div class="row g-3 mb-3" style="font-size: 0.88rem;">
                                <div class="col-sm-6">
                                    <span class="d-block" style="font-size: 0.64rem; letter-spacing: 0.15em; color: rgba(255,255,255,0.6); font-family: var(--font-heading);">${L('NGÂN HÀNG', 'BANK')}</span>
                                    <strong>${STORE_BANK_INFO.bankName}</strong>
                                </div>
                                <div class="col-sm-6">
                                    <span class="d-block" style="font-size: 0.64rem; letter-spacing: 0.15em; color: rgba(255,255,255,0.6); font-family: var(--font-heading);">${L('CHỦ TÀI KHOẢN', 'ACCOUNT HOLDER')}</span>
                                    <strong>${STORE_BANK_INFO.accountHolder}</strong>
                                </div>
                                <div class="col-sm-6">
                                    <span class="d-block" style="font-size: 0.64rem; letter-spacing: 0.15em; color: rgba(255,255,255,0.6); font-family: var(--font-heading);">${L('SỐ TÀI KHOẢN', 'ACCOUNT NUMBER')}</span>
                                    <strong style="font-size: 1.05rem; letter-spacing: 0.05em;">${STORE_BANK_INFO.accountDisplay}</strong>
                                    <button type="button" class="copy-memo-btn js-copy-acct">${L('COPY STK', 'COPY ACCT')}</button>
                                </div>
                                <div class="col-sm-6">
                                    <span class="d-block" style="font-size: 0.64rem; letter-spacing: 0.15em; color: rgba(255,255,255,0.6); font-family: var(--font-heading);">${L('SỐ TIỀN CHÍNH XÁC', 'EXACT AMOUNT')}</span>
                                    <strong style="color: var(--color-beige); font-size: 1.08rem;">${formatVND(amountInt)}</strong>
                                </div>
                                <div class="col-12">
                                    <span class="d-block" style="font-size: 0.64rem; letter-spacing: 0.15em; color: rgba(255,255,255,0.6); font-family: var(--font-heading);">${L('NỘI DUNG CHUYỂN KHOẢN (BẮT BUỘC)', 'TRANSFER MEMO (REQUIRED)')}</span>
                                    <strong style="font-size: 1rem;">${escapeHTML(order.order_code)}</strong>
                                    <button type="button" class="copy-memo-btn js-copy-memo">${L('COPY MÃ ĐƠN', 'COPY CODE')}</button>
                                </div>
                            </div>
                            <div class="d-flex flex-wrap align-items-center gap-2">
                                <button type="button" class="btn btn-light js-confirm-payment-btn">
                                    <i class="bi bi-check2-circle me-2"></i>${L('TÔI ĐÃ CHUYỂN KHOẢN — XÁC NHẬN ĐÃ THANH TOÁN', 'I HAVE PAID — CONFIRM PAYMENT')}
                                </button>
                            </div>
                            <div class="js-confirm-payment-msg mt-2"></div>
                        </div>
                    </div>
                </section>
            ` : '';

            const actionsHtml = `
                <div class="bill-actions-bar no-print">
                    <button type="button" class="btn btn-dark js-print-bill-btn">
                        <i class="bi bi-printer me-2"></i>${L('IN BILL / IN HÓA ĐƠN', 'PRINT BILL / INVOICE')}
                    </button>
                    <button type="button" class="btn btn-outline-dark js-download-pay-qr-btn">
                        <i class="bi bi-qr-code me-2"></i>${L('TẢI QR VIETCOMBANK', 'DOWNLOAD VIETQR')}
                    </button>
                    <button type="button" class="btn btn-outline-dark js-download-qr-btn">
                        <i class="bi bi-qr-code-scan me-2"></i>${L('TẢI QR TRA CỨU', 'DOWNLOAD TRACK QR')}
                    </button>
                    ${isModal ? `
                        <button type="button" class="btn btn-outline-dark ms-auto js-close-bill-btn">${L('ĐÓNG', 'CLOSE')}</button>
                    ` : `
                        <a href="shop.html" class="btn btn-outline-dark">${L('TIẾP TỤC MUA SẮM', 'CONTINUE SHOPPING')}</a>
                        <a href="login.html?track=${encodeURIComponent(order.order_code)}" class="btn btn-outline-dark">${L('TRA CỨU ĐƠN', 'TRACK ORDER')}</a>
                    `}
                </div>
            `;

            targetEl.innerHTML = `${qrPayHtml}${buildBillSheetHTML(order)}${actionsHtml}`;

            // 1. Tạo mã VietQR Vietcombank chuẩn EMVCo Napas 247 ngay trên Hóa Đơn In Bill (156x156)
            const billPayQrEl = targetEl.querySelector('.js-bill-pay-qr');
            const billEmvPayload = buildVietQrEmvPayload({ amount: amountInt, memo: order.order_code });
            renderQRCodeInto(billPayQrEl, billEmvPayload, 156, 'L');

            // 2. Tạo mã QR xác thực & tra cứu hóa đơn (128x128)
            const billQrEl = targetEl.querySelector('.js-bill-qr');
            renderQRCodeInto(billQrEl, getOrderTrackUrl(order.order_code), 128, 'M');

            // 3. Tạo mã VietQR cỡ lớn (224x224 vector SVG) trên khung thanh toán
            if (needsQrTransfer) {
                const payQrFrame = targetEl.querySelector('.js-pay-qr-frame');
                renderVietQrImageInto(payQrFrame, { amount: amountInt, memo: order.order_code, size: 224 });

                targetEl.querySelector('.js-copy-acct')?.addEventListener('click', (ev) => {
                    copyTextWithFeedback(STORE_BANK_INFO.accountNo, ev.currentTarget, L('COPY STK', 'COPY ACCT'));
                });

                targetEl.querySelector('.js-copy-memo')?.addEventListener('click', (ev) => {
                    copyTextWithFeedback(order.order_code, ev.currentTarget, L('COPY MÃ ĐƠN', 'COPY CODE'));
                });

                targetEl.querySelector('.js-confirm-payment-btn')?.addEventListener('click', async (ev) => {
                    const btn = ev.currentTarget;
                    const msgBox = targetEl.querySelector('.js-confirm-payment-msg');
                    btn.disabled = true;
                    btn.innerHTML = `<i class="bi bi-hourglass-split me-2"></i>${L('ĐANG XÁC NHẬN THANH TOÁN...', 'VERIFYING PAYMENT...')}`;

                    try {
                        const res = await apiPost('order_confirm_payment', { order_code: order.order_code });
                        if (res && res.success && res.order) {
                            order = res.order;
                            showToast(L('ĐÃ THANH TOÁN', 'PAYMENT CONFIRMED'), L(`Đơn hàng #${order.order_code} đã chuyển sang trạng thái PAID.`, `Order #${order.order_code} is now marked PAID.`), null, false);
                            if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
                            renderReceipt();
                        } else {
                            if (msgBox) {
                                msgBox.innerHTML = `<div class="form-alert is-error mt-2 mb-0">${escapeHTML(res?.message || L('Không thể xác nhận thanh toán.', 'Unable to confirm payment.'))}</div>`;
                            }
                            btn.disabled = false;
                            btn.innerHTML = `<i class="bi bi-check2-circle me-2"></i>${L('TÔI ĐÃ CHUYỂN KHOẢN — XÁC NHẬN ĐÃ THANH TOÁN', 'I HAVE PAID — CONFIRM PAYMENT')}`;
                        }
                    } catch (err) {
                        if (msgBox) {
                            msgBox.innerHTML = `<div class="form-alert is-error mt-2 mb-0">${escapeHTML(err.message)}</div>`;
                        }
                        btn.disabled = false;
                        btn.innerHTML = `<i class="bi bi-check2-circle me-2"></i>${L('TÔI ĐÃ CHUYỂN KHOẢN — XÁC NHẬN ĐÃ THANH TOÁN', 'I HAVE PAID — CONFIRM PAYMENT')}`;
                    }
                });
            }

            targetEl.querySelector('.js-print-bill-btn')?.addEventListener('click', () => {
                if (isModal) {
                    document.body.classList.add('is-printing-modal');
                    const cleanup = () => {
                        document.body.classList.remove('is-printing-modal');
                        window.removeEventListener('afterprint', cleanup);
                    };
                    window.addEventListener('afterprint', cleanup);
                    window.print();
                    setTimeout(cleanup, 1500);
                } else {
                    window.print();
                }
            });

            targetEl.querySelector('.js-download-pay-qr-btn')?.addEventListener('click', () => {
                downloadQRFromContainer(targetEl.querySelector('.js-bill-pay-qr'), `VIETQR-VCB-${order.order_code}.png`);
            });
            targetEl.querySelector('.js-download-qr-btn')?.addEventListener('click', () => {
                downloadQRFromContainer(targetEl.querySelector('.js-bill-qr'), `URBAN-WEAR-TRACK-${order.order_code}.png`);
            });
            targetEl.querySelector('.js-close-bill-btn')?.addEventListener('click', () => closeBillModal());
        }

        renderReceipt();

        // Cập nhật lại hóa đơn trực tiếp ngay khi đổi ngôn ngữ VI <-> EN
        if (targetEl._langReceiptHandler) {
            window.removeEventListener('urban:lang-changed', targetEl._langReceiptHandler);
        }
        targetEl._langReceiptHandler = () => {
            if (document.body.contains(targetEl) && targetEl.querySelector('#printableBill')) {
                renderReceipt();
            }
        };
        window.addEventListener('urban:lang-changed', targetEl._langReceiptHandler);
    }

    let billModalEl = null;
    function ensureBillModal() {
        if (billModalEl) return billModalEl;
        billModalEl = document.createElement('div');
        billModalEl.className = 'bill-modal';
        billModalEl.id = 'orderBillModal';
        billModalEl.setAttribute('aria-hidden', 'true');
        billModalEl.setAttribute('role', 'dialog');
        billModalEl.setAttribute('aria-modal', 'true');
        billModalEl.innerHTML = `
            <div class="quickview-backdrop" id="billModalBackdrop"></div>
            <div class="bill-modal-dialog">
                <button type="button" class="quickview-close" id="billModalCloseBtn" aria-label="Close bill receipt">
                    <i class="bi bi-x-lg"></i>
                </button>
                <div id="billModalBody"></div>
            </div>
        `;
        document.body.appendChild(billModalEl);
        billModalEl.querySelector('#billModalCloseBtn').addEventListener('click', closeBillModal);
        billModalEl.querySelector('#billModalBackdrop').addEventListener('click', closeBillModal);
        return billModalEl;
    }

    function openBillModal(order, options = {}) {
        if (!order) return;
        const modal = ensureBillModal();
        const body = modal.querySelector('#billModalBody');
        mountOrderReceiptView(body, order, { isModal: true, onOrderUpdated: options.onOrderUpdated || null });
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        lockBodyScroll(true);
    }

    function closeBillModal() {
        if (!billModalEl) return;
        billModalEl.classList.remove('is-open');
        billModalEl.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-printing-modal');
        lockBodyScroll(false);
    }

    /* E. CONTROLLER TRANG THANH TOÁN & LƯU ĐƠN HÀNG MYSQL (`checkout.html`) */
    async function initCheckoutPage() {
        const container = document.getElementById('checkoutPageContainer');
        if (!container) return;

        const { items, subtotal } = getCartTotals();

        let prefill = { full_name: '', email: '', phone: '', address: '', note: '', payment_method: 'bank_transfer', card_holder: '', card_number: '', card_expiry: '' };
        try {
            const me = await apiGet('me');
            if (me && me.authenticated && me.user) {
                prefill.full_name = me.user.full_name || '';
                prefill.email = me.user.email || '';
                prefill.phone = me.user.phone || '';
                prefill.address = me.user.address || '';
            }
        } catch (_) {}

        let appliedPromo = null;
        let isShowingReceipt = false;

        function computeSummaryNumbers() {
            const discount = appliedPromo ? Number(appliedPromo.discount || 0) : 0;
            const freeShip = subtotal >= FREE_SHIPPING_LIMIT || Boolean(appliedPromo && appliedPromo.free_ship);
            const shippingFee = freeShip ? 0 : SHIPPING_FEE_DEFAULT;
            const totalAmount = Math.max(0, subtotal - discount) + shippingFee;
            return { subtotal, discount, shippingFee, totalAmount };
        }

        function evaluatePromoFallback(code) {
            const c = String(code || '').trim().toUpperCase();
            if (c === 'URBAN10') {
                return { valid: true, code: 'URBAN10', discount: Math.round(subtotal * 0.1), free_ship: false, label: '10% OFF', message: L('Đã áp dụng URBAN10 — Giảm 10% đơn hàng.', 'Applied URBAN10 — 10% off your order.') };
            }
            if (c === 'STREET50') {
                if (subtotal < 500000) {
                    return { valid: false, code: 'STREET50', discount: 0, free_ship: false, message: L('Mã STREET50 yêu cầu đơn hàng tối thiểu 500.000 VNĐ.', 'STREET50 requires a minimum subtotal of 500.000 VNĐ.') };
                }
                return { valid: true, code: 'STREET50', discount: 50000, free_ship: false, label: '-50K VOUCHER', message: L('Đã áp dụng STREET50 — Giảm 50.000 VNĐ.', 'Applied STREET50 — 50.000 VNĐ discount.') };
            }
            if (c === 'FREESHIP') {
                return { valid: true, code: 'FREESHIP', discount: 0, free_ship: true, label: 'FREE SHIPPING', message: L('Đã áp dụng FREESHIP — Miễn phí vận chuyển.', 'Applied FREESHIP — Free shipping unlocked.') };
            }
            return { valid: false, code: c, discount: 0, free_ship: false, message: L('Mã giảm giá không hợp lệ. Thử URBAN10, STREET50 hoặc FREESHIP.', 'Invalid promo code. Try URBAN10, STREET50, or FREESHIP.') };
        }

        function captureCheckoutDraft() {
            const formEl = document.getElementById('checkoutOrderForm');
            if (!formEl) return;
            prefill.full_name = document.getElementById('coName')?.value ?? prefill.full_name;
            prefill.phone = document.getElementById('coPhone')?.value ?? prefill.phone;
            prefill.email = document.getElementById('coEmail')?.value ?? prefill.email;
            prefill.address = document.getElementById('coAddress')?.value ?? prefill.address;
            prefill.note = document.getElementById('coNote')?.value ?? prefill.note;
            prefill.payment_method = formEl.querySelector('input[name="payment_method"]:checked')?.value || prefill.payment_method;
            prefill.card_holder = document.getElementById('coCardHolder')?.value ?? prefill.card_holder;
            prefill.card_number = document.getElementById('coCardNumber')?.value ?? prefill.card_number;
            prefill.card_expiry = document.getElementById('coCardExpiry')?.value ?? prefill.card_expiry;
        }

        function renderCheckoutView() {
            if (isShowingReceipt) return;

            if (items.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-5">
                        <span class="section-kicker">${L('CHƯA CÓ SẢN PHẨM THANH TOÁN', 'NO ITEMS TO CHECKOUT')}</span>
                        <h2 class="section-title mb-3">${L('GIỎ HÀNG CỦA BẠN ĐANG TRỐNG', 'YOUR SHOPPING BAG IS EMPTY')}</h2>
                        <a href="shop.html" class="btn btn-dark mt-2">${L('QUAY LẠI CỬA HÀNG', 'RETURN TO SHOP')}</a>
                    </div>
                `;
                return;
            }

            const initialTotals = computeSummaryNumbers();
            const selMethod = prefill.payment_method || 'bank_transfer';

            container.innerHTML = `
                <form id="checkoutOrderForm" novalidate>
                    <div class="row g-5">
                        <div class="col-lg-7">
                            <span class="section-kicker">${L('BƯỚC 01 // THÔNG TIN GIAO HÀNG', 'STEP 01 // SHIPPING DETAILS')}</span>
                            <h3 class="section-title mb-4" style="font-size: 1.8rem;">${L('THÔNG TIN NHẬN HÀNG', 'DELIVERY INFORMATION')}</h3>

                            <div id="checkoutAlertBox"></div>

                            <div class="row g-3 mb-4">
                                <div class="col-md-6">
                                    <label class="editorial-label" for="coName">${L('HỌ VÀ TÊN *', 'FULL NAME *')}</label>
                                    <input type="text" id="coName" name="customer_name" class="editorial-input" value="${escapeHTML(prefill.full_name)}" placeholder="${L('Nguyễn Văn A', 'Nguyen Van A')}" required>
                                </div>
                                <div class="col-md-6">
                                    <label class="editorial-label" for="coPhone">${L('SỐ ĐIỆN THOẠI *', 'PHONE NUMBER *')}</label>
                                    <input type="tel" id="coPhone" name="customer_phone" class="editorial-input" value="${escapeHTML(prefill.phone)}" placeholder="0901 234 567" required>
                                </div>
                                <div class="col-12">
                                    <label class="editorial-label" for="coEmail">${L('ĐỊA CHỈ EMAIL', 'EMAIL ADDRESS')}</label>
                                    <input type="email" id="coEmail" name="customer_email" class="editorial-input" value="${escapeHTML(prefill.email)}" placeholder="you@example.com">
                                </div>
                                <div class="col-12">
                                    <label class="editorial-label" for="coAddress">${L('ĐỊA CHỈ GIAO HÀNG ĐẦY ĐỦ *', 'FULL SHIPPING ADDRESS *')}</label>
                                    <input type="text" id="coAddress" name="shipping_address" class="editorial-input" value="${escapeHTML(prefill.address)}" placeholder="${L('Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh/TP', 'House number, Street, Ward, District, City')}" required>
                                </div>
                                <div class="col-12">
                                    <label class="editorial-label" for="coNote">${L('GHI CHÚ ĐƠN HÀNG (TÙY CHỌN)', 'ORDER NOTES (OPTIONAL)')}</label>
                                    <textarea id="coNote" name="note" rows="3" class="editorial-textarea" placeholder="${L('Khung giờ nhận hàng hoặc hướng dẫn giao hàng...', 'Delivery time preferences or building instructions...')}">${escapeHTML(prefill.note)}</textarea>
                                </div>
                            </div>

                            <span class="section-kicker">${L('BƯỚC 02 // PHƯƠNG THỨC THANH TOÁN', 'STEP 02 // PAYMENT METHOD')}</span>
                            <h3 class="section-title mb-3" style="font-size: 1.95rem;">${L('CHỌN PHƯƠNG THỨC THANH TOÁN', 'SELECT PAYMENT METHOD')}</h3>

                            <label class="payment-option-card ${selMethod === 'bank_transfer' ? 'is-selected' : ''}">
                                <input type="radio" name="payment_method" value="bank_transfer" ${selMethod === 'bank_transfer' ? 'checked' : ''}>
                                <span class="payment-option-icon is-vcb"><i class="bi bi-qr-code-scan"></i></span>
                                <div class="payment-option-body">
                                    <div class="payment-option-head">
                                        <span class="payment-option-title">${L('CHUYỂN KHOẢN VIETQR — VIETCOMBANK', 'VIETQR BANK TRANSFER — VIETCOMBANK')}</span>
                                        <span class="payment-badge-pill is-vcb">${L('KHUYÊN DÙNG', 'RECOMMENDED')}</span>
                                        <span class="payment-badge-pill is-beige">NAPAS 24/7</span>
                                    </div>
                                    <span class="payment-option-desc">${L('Quét mã QR Vietcombank (<strong>VU DUC HAI &bull; 9981392491</strong>) bằng mọi App ngân hàng &mdash; tự động điền số tiền, dễ quét, miễn phí 24/7.', 'Scan the Vietcombank VietQR (<strong>VU DUC HAI &bull; 9981392491</strong>) with any banking app &mdash; auto-filled amount, instant &amp; zero fee 24/7.')}</span>
                                </div>
                            </label>
                            <div class="payment-detail-panel ${selMethod === 'bank_transfer' ? '' : 'd-none'}" data-payment-panel="bank_transfer">
                                <div class="row g-4 align-items-center">
                                    <div class="col-md-6">
                                        <div class="payment-bank-info" style="grid-template-columns: 1fr;">
                                            <div>
                                                <span>${L('NGÂN HÀNG', 'BANK')}</span>
                                                <strong>${STORE_BANK_INFO.bankName}</strong>
                                            </div>
                                            <div>
                                                <span>${L('CHỦ TÀI KHOẢN', 'ACCOUNT HOLDER')}</span>
                                                <strong>${STORE_BANK_INFO.accountHolder}</strong>
                                            </div>
                                            <div>
                                                <span>${L('SỐ TÀI KHOẢN', 'ACCOUNT NUMBER')}</span>
                                                <strong class="bank-acct-highlight">${STORE_BANK_INFO.accountDisplay}</strong>
                                                <button type="button" class="copy-inline-btn js-copy-bank-acct">${L('COPY STK', 'COPY ACCT')}</button>
                                            </div>
                                            <div>
                                                <span>${L('SỐ TIỀN THANH TOÁN (TỰ CẬP NHẬT)', 'LIVE PAYMENT AMOUNT')}</span>
                                                <strong id="coBankAmount" style="font-size: 1.15rem; color: #0B5D3B;">${formatVND(initialTotals.totalAmount)}</strong>
                                            </div>
                                        </div>
                                        <p class="text-muted mb-0 mt-3" style="font-size: 0.82rem; line-height: 1.5;">
                                            <i class="bi bi-phone me-1 text-dark"></i>${L('Đưa camera điện thoại vào mã QR bên phải để quét nhanh. Sau khi đặt hàng sẽ xuất ngay <strong>Hóa đơn IN BILL đầy đủ kèm mã QR</strong>.', 'Point your smartphone camera at the QR code on the right to scan easily. Placing the order immediately generates your <strong>Full Printable Bill &amp; QR</strong>.')}
                                        </p>
                                    </div>
                                    <div class="col-md-6 text-center">
                                        <div class="payment-qr-card">
                                            <div class="payment-qr-canvas-wrap" id="coLiveVietQr" aria-label="Vietcombank VietQR code"></div>
                                            <div class="payment-qr-caption">VIETCOMBANK &bull; NAPAS 247 &bull; ${STORE_BANK_INFO.accountDisplay}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <label class="payment-option-card ${selMethod === 'momo' ? 'is-selected' : ''}">
                                <input type="radio" name="payment_method" value="momo" ${selMethod === 'momo' ? 'checked' : ''}>
                                <span class="payment-option-icon is-momo"><i class="bi bi-wallet2"></i></span>
                                <div class="payment-option-body">
                                    <div class="payment-option-head">
                                        <span class="payment-option-title">${L('VÍ ĐIỆN TỬ MOMO (QUÉT QR NAPAS 24/7)', 'MOMO E-WALLET (VIETQR NAPAS 24/7)')}</span>
                                        <span class="payment-badge-pill">${L('NHANH 24/7', 'INSTANT 24/7')}</span>
                                    </div>
                                    <span class="payment-option-desc">${L('Mở ứng dụng MoMo quét trực tiếp mã VietQR Napas 24/7 chuyển khoản tức thì vào tài khoản <strong>VU DUC HAI</strong>.', 'Open the MoMo app and scan the Napas 24/7 VietQR directly to settle into <strong>VU DUC HAI</strong>.')}</span>
                                </div>
                            </label>
                            <div class="payment-detail-panel ${selMethod === 'momo' ? '' : 'd-none'}" data-payment-panel="momo">
                                <div class="row g-4 align-items-center">
                                    <div class="col-md-6">
                                        <div class="payment-bank-info" style="grid-template-columns: 1fr;">
                                            <div>
                                                <span>${L('ỨNG DỤNG QUÉT MÃ', 'SUPPORTED APP')}</span>
                                                <strong>MOMO / VIETQR NAPAS 24/7</strong>
                                            </div>
                                            <div>
                                                <span>${L('TÀI KHOẢN NHẬN (VIETCOMBANK)', 'RECIPIENT ACCOUNT (VCB)')}</span>
                                                <strong class="bank-acct-highlight">${STORE_BANK_INFO.accountDisplay}</strong>
                                                <button type="button" class="copy-inline-btn js-copy-bank-acct">${L('COPY STK', 'COPY ACCT')}</button>
                                            </div>
                                            <div>
                                                <span>${L('NGƯỜI NHẬN', 'RECIPIENT')}</span>
                                                <strong>${STORE_BANK_INFO.accountHolder}</strong>
                                            </div>
                                            <div>
                                                <span>${L('SỐ TIỀN THANH TOÁN', 'LIVE PAYMENT AMOUNT')}</span>
                                                <strong id="coMomoAmount" style="font-size: 1.15rem; color: #A50064;">${formatVND(initialTotals.totalAmount)}</strong>
                                            </div>
                                        </div>
                                        <p class="text-muted mb-0 mt-3" style="font-size: 0.82rem;">${L('Mở MoMo &rarr; chọn <strong>Quét Mã</strong> &rarr; quét mã QR bên phải (hỗ trợ chuẩn VietQR Napas 24/7).', 'Open MoMo &rarr; tap <strong>Scan QR</strong> &rarr; scan the Napas 24/7 QR code on the right.')}</p>
                                    </div>
                                    <div class="col-md-6 text-center">
                                        <div class="payment-qr-card">
                                            <div class="payment-qr-canvas-wrap" id="coLiveMomoQr" aria-label="MoMo VietQR code"></div>
                                            <div class="payment-qr-caption" style="color: #A50064;">MOMO &bull; VIETQR NAPAS 247</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <label class="payment-option-card ${selMethod === 'cod' ? 'is-selected' : ''}">
                                <input type="radio" name="payment_method" value="cod" ${selMethod === 'cod' ? 'checked' : ''}>
                                <span class="payment-option-icon"><i class="bi bi-truck"></i></span>
                                <div class="payment-option-body">
                                    <div class="payment-option-head">
                                        <span class="payment-option-title">${L('THANH TOÁN KHI NHẬN HÀNG (COD)', 'CASH ON DELIVERY (COD)')}</span>
                                        <span class="payment-badge-pill is-beige">${L('KIỂM HÀNG TRƯỚC', 'INSPECT FIRST')}</span>
                                    </div>
                                    <span class="payment-option-desc">${L('Thanh toán tiền mặt hoặc quét QR trên hóa đơn khi shipper giao gói hàng URBAN WEAR tận nơi.', 'Pay in cash or scan the VietQR printed on your receipt when your package arrives.')}</span>
                                </div>
                            </label>

                            <label class="payment-option-card ${selMethod === 'visa' ? 'is-selected' : ''}">
                                <input type="radio" name="payment_method" value="visa" ${selMethod === 'visa' ? 'checked' : ''}>
                                <span class="payment-option-icon is-card"><i class="bi bi-credit-card-2-front"></i></span>
                                <div class="payment-option-body">
                                    <div class="payment-option-head">
                                        <span class="payment-option-title">${L('THẺ TÍN DỤNG / GHI NỢ (VISA / MASTERCARD)', 'CREDIT / DEBIT CARD (VISA / MASTERCARD)')}</span>
                                        <span class="payment-badge-pill">${L('PAID NGAY', 'INSTANT PAID')}</span>
                                    </div>
                                    <span class="payment-option-desc">${L('Xác nhận thanh toán tức thì &mdash; hóa đơn IN BILL tự động đóng dấu <strong>ĐÃ THANH TOÁN / PAID</strong>.', 'Instant authorization &mdash; automatically stamps your official printable invoice as <strong>PAID</strong>.')}</span>
                                </div>
                            </label>
                            <div class="payment-detail-panel ${selMethod === 'visa' ? '' : 'd-none'}" data-payment-panel="visa">
                                <div class="row g-3">
                                    <div class="col-12">
                                        <label class="editorial-label" for="coCardHolder">${L('TÊN CHỦ THẺ *', 'CARDHOLDER NAME *')}</label>
                                        <input type="text" id="coCardHolder" class="editorial-input" value="${escapeHTML(prefill.card_holder)}" placeholder="NGUYEN VAN A" autocomplete="cc-name">
                                    </div>
                                    <div class="col-12">
                                        <label class="editorial-label" for="coCardNumber">${L('SỐ THẺ *', 'CARD NUMBER *')}</label>
                                        <input type="text" id="coCardNumber" class="editorial-input" value="${escapeHTML(prefill.card_number)}" placeholder="4532 1100 8822 9900" maxlength="23" inputmode="numeric" autocomplete="cc-number">
                                    </div>
                                    <div class="col-6">
                                        <label class="editorial-label" for="coCardExpiry">${L('NGÀY HẾT HẠN (MM/YY) *', 'EXPIRY (MM/YY) *')}</label>
                                        <input type="text" id="coCardExpiry" class="editorial-input" value="${escapeHTML(prefill.card_expiry)}" placeholder="12/28" maxlength="5" inputmode="numeric" autocomplete="cc-exp">
                                    </div>
                                    <div class="col-6">
                                        <label class="editorial-label" for="coCardCvv">CVV / CVC *</label>
                                        <input type="password" id="coCardCvv" class="editorial-input" placeholder="123" maxlength="4" inputmode="numeric" autocomplete="cc-csc">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-lg-5">
                            <div class="summary-box">
                                <h3 class="summary-heading">${L(`ĐƠN HÀNG CỦA BẠN (${items.length})`, `YOUR ORDER (${items.length})`)}</h3>
                                <div class="mb-3" style="max-height: 290px; overflow-y: auto;">
                                    ${items.map((item) => `
                                        <div class="d-flex align-items-center justify-content-between gap-3 mb-3 pb-3 border-bottom">
                                            <div class="d-flex align-items-center gap-3">
                                                <img src="${escapeHTML(item.image)}" alt="" style="width: 54px; height: 70px; object-fit: cover;">
                                                <div>
                                                    <strong class="d-block" style="font-family: var(--font-heading); font-size: 0.74rem;">${escapeHTML(item.name)}</strong>
                                                    <span class="text-muted" style="font-size: 0.75rem;">${escapeHTML(item.size)} &bull; ${escapeHTML(item.color)} &times; ${Number(item.qty)}</span>
                                                </div>
                                            </div>
                                            <strong style="font-size: 0.86rem; white-space: nowrap;">${formatVND(item.price * item.qty)}</strong>
                                        </div>
                                    `).join('')}
                                </div>

                                <div class="promo-box">
                                    <label class="editorial-label" for="coPromoInput">${L('MÃ GIẢM GIÁ / VOUCHER', 'PROMO CODE / VOUCHER')}</label>
                                    <div class="promo-input-row">
                                        <input type="text" id="coPromoInput" value="${escapeHTML(appliedPromo ? appliedPromo.code : '')}" placeholder="URBAN10, STREET50, FREESHIP" autocomplete="off">
                                        <button type="button" class="btn btn-dark" id="coApplyPromoBtn">${L('ÁP DỤNG', 'APPLY')}</button>
                                    </div>
                                    <div class="promo-chips">
                                        <button type="button" class="promo-chip" data-promo="URBAN10">URBAN10 (-10%)</button>
                                        <button type="button" class="promo-chip" data-promo="STREET50">STREET50 (-50K)</button>
                                        <button type="button" class="promo-chip" data-promo="FREESHIP">FREESHIP</button>
                                    </div>
                                    <div id="coPromoStatus" class="mt-2" style="font-size: 0.8rem;"></div>
                                </div>

                                <div class="summary-row">
                                    <span>${L('Tạm tính', 'Subtotal')}</span>
                                    <strong id="coSubtotalVal">${formatVND(initialTotals.subtotal)}</strong>
                                </div>
                                <div class="summary-row ${initialTotals.discount > 0 ? '' : 'd-none'}" id="coDiscountRow" style="color: #1B5E20;">
                                    <span id="coDiscountLabel">${appliedPromo ? `${L('Mã giảm giá', 'Promo')} (${escapeHTML(appliedPromo.code)})` : L('Mã giảm giá', 'Promo Discount')}</span>
                                    <strong id="coDiscountVal">-${formatVND(initialTotals.discount)}</strong>
                                </div>
                                <div class="summary-row">
                                    <span>${L('Phí vận chuyển', 'Shipping Fee')}</span>
                                    <strong id="coShippingVal">${initialTotals.shippingFee === 0 ? L('MIỄN PHÍ', 'FREE') : formatVND(initialTotals.shippingFee)}</strong>
                                </div>
                                <div class="summary-total">
                                    <span>${L('TỔNG THANH TOÁN', 'TOTAL TO PAY')}</span>
                                    <span id="coTotalVal">${formatVND(initialTotals.totalAmount)}</span>
                                </div>

                                <button type="submit" class="btn btn-dark w-100 mt-4" id="coSubmitBtn">
                                    ${L('ĐẶT HÀNG & XUẤT BILL', 'PLACE ORDER & GENERATE BILL')}
                                </button>
                                <a href="cart.html" class="btn btn-outline-dark w-100 mt-2">${L('← QUAY LẠI GIỎ HÀNG', '← EDIT SHOPPING BAG')}</a>
                                <div class="mt-3 pt-3 border-top d-flex align-items-center gap-2 text-muted" style="font-size: 0.76rem;">
                                    <i class="bi bi-qr-code-scan text-dark" style="font-size: 1rem;"></i>
                                    <span>${L('Mọi đơn hàng đều xuất kèm <strong>Hóa đơn IN BILL đầy đủ &amp; Mã QR xác thực</strong>.', 'Every order includes an official <strong>Printable Sales Invoice &amp; Verification QR</strong>.')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            `;

            const form = document.getElementById('checkoutOrderForm');
            const alertBox = document.getElementById('checkoutAlertBox');
            const submitBtn = document.getElementById('coSubmitBtn');
            const promoInput = document.getElementById('coPromoInput');
            const applyPromoBtn = document.getElementById('coApplyPromoBtn');
            const promoStatus = document.getElementById('coPromoStatus');
            const discountRow = document.getElementById('coDiscountRow');
            const discountLabel = document.getElementById('coDiscountLabel');
            const discountVal = document.getElementById('coDiscountVal');
            const shippingVal = document.getElementById('coShippingVal');
            const totalVal = document.getElementById('coTotalVal');
            const cardNumberInput = document.getElementById('coCardNumber');
            const cardExpiryInput = document.getElementById('coCardExpiry');

            function getSubmitLabel(method) {
                const map = {
                    cod: L('ĐẶT HÀNG & XUẤT HÓA ĐƠN IN BILL', 'PLACE ORDER & GENERATE BILL'),
                    bank_transfer: L('ĐẶT HÀNG & XUẤT BILL VIETQR VIETCOMBANK', 'PLACE ORDER & GENERATE VIETQR BILL'),
                    momo: L('ĐẶT HÀNG & XUẤT BILL MOMO QR', 'PLACE ORDER & GENERATE MOMO QR'),
                    visa: L('THANH TOÁN NGAY & XUẤT BILL ĐÃ PAID', 'PAY NOW & GENERATE PAID BILL')
                };
                return map[method] || L('ĐẶT HÀNG & IN BILL', 'PLACE ORDER NOW');
            }

            function getSelectedPayment() {
                return form.querySelector('input[name="payment_method"]:checked')?.value || 'bank_transfer';
            }

            function updateSubmitLabel() {
                submitBtn.textContent = getSubmitLabel(getSelectedPayment());
            }

            function syncPaymentPanels() {
                const method = getSelectedPayment();
                prefill.payment_method = method;
                form.querySelectorAll('.payment-option-card').forEach((card) => {
                    const radio = card.querySelector('input[name="payment_method"]');
                    card.classList.toggle('is-selected', Boolean(radio && radio.checked));
                });
                form.querySelectorAll('[data-payment-panel]').forEach((panel) => {
                    panel.classList.toggle('d-none', panel.getAttribute('data-payment-panel') !== method);
                });
                updateSubmitLabel();
            }

            function renderLiveCheckoutQRs(amount) {
                const amt = Math.max(0, Math.round(Number(amount) || 0));
                const bankAmtEl = document.getElementById('coBankAmount');
                const momoAmtEl = document.getElementById('coMomoAmount');
                if (bankAmtEl) bankAmtEl.textContent = formatVND(amt);
                if (momoAmtEl) momoAmtEl.textContent = formatVND(amt);

                const vietQrBox = document.getElementById('coLiveVietQr');
                if (vietQrBox) {
                    renderVietQrImageInto(vietQrBox, { amount: amt, memo: 'URBAN WEAR ORDER', size: 210 });
                }

                const momoQrBox = document.getElementById('coLiveMomoQr');
                if (momoQrBox) {
                    renderVietQrImageInto(momoQrBox, { amount: amt, memo: 'URBAN WEAR MOMO', size: 210 });
                }
            }

            function renderAppliedPromoBadge() {
                if (!appliedPromo) {
                    promoStatus.innerHTML = '';
                    return;
                }
                const successText = isVI()
                    ? (appliedPromo.code === 'URBAN10' ? 'Đã áp dụng URBAN10 — Giảm 10% đơn hàng.'
                        : appliedPromo.code === 'STREET50' ? 'Đã áp dụng STREET50 — Giảm 50.000 VNĐ.'
                        : appliedPromo.code === 'FREESHIP' ? 'Đã áp dụng FREESHIP — Miễn phí vận chuyển.'
                        : appliedPromo.message)
                    : (appliedPromo.code === 'URBAN10' ? 'Applied URBAN10 — 10% off your order.'
                        : appliedPromo.code === 'STREET50' ? 'Applied STREET50 — 50.000 VNĐ discount.'
                        : appliedPromo.code === 'FREESHIP' ? 'Applied FREESHIP — Free shipping unlocked.'
                        : appliedPromo.message);

                promoStatus.innerHTML = `
                    <div class="d-flex align-items-center justify-content-between gap-2" style="color: #1B5E20;">
                        <span><i class="bi bi-check-circle-fill me-1"></i>${escapeHTML(successText)}</span>
                        <button type="button" class="btn-link text-decoration-underline fw-bold" id="coRemovePromoBtn" style="font-size: 0.72rem; color: #111;">${L('XÓA', 'REMOVE')}</button>
                    </div>
                `;
                document.getElementById('coRemovePromoBtn')?.addEventListener('click', () => {
                    appliedPromo = null;
                    promoInput.value = '';
                    promoStatus.innerHTML = '';
                    refreshSummaryUI();
                });
            }

            function refreshSummaryUI() {
                const t = computeSummaryNumbers();
                if (t.discount > 0 && appliedPromo) {
                    discountRow.classList.remove('d-none');
                    discountLabel.textContent = `${L('Mã giảm giá', 'Promo')} (${appliedPromo.code})`;
                    discountVal.textContent = `-${formatVND(t.discount)}`;
                } else {
                    discountRow.classList.add('d-none');
                }
                shippingVal.textContent = t.shippingFee === 0 ? L('MIỄN PHÍ', 'FREE') : formatVND(t.shippingFee);
                totalVal.textContent = formatVND(t.totalAmount);
                renderLiveCheckoutQRs(t.totalAmount);
            }

            async function applyPromoCode(rawCode) {
                const code = String(rawCode || '').trim().toUpperCase();
                promoInput.value = code;
                if (!code) {
                    appliedPromo = null;
                    promoStatus.innerHTML = `<span style="color: #B71C1C;">${L('Vui lòng nhập mã giảm giá.', 'Please enter a promo code.')}</span>`;
                    refreshSummaryUI();
                    return;
                }

                applyPromoBtn.disabled = true;
                applyPromoBtn.textContent = '...';
                try {
                    let res;
                    try {
                        res = await apiPost('promo_validate', { promo_code: code, subtotal });
                    } catch (_) {
                        res = evaluatePromoFallback(code);
                    }

                    if (res && (res.valid || res.success)) {
                        appliedPromo = {
                            code: res.code || code,
                            discount: Number(res.discount || 0),
                            free_ship: Boolean(res.free_ship),
                            label: res.label || '',
                            message: res.message || `Applied ${code}.`
                        };
                        renderAppliedPromoBadge();
                    } else {
                        appliedPromo = null;
                        promoStatus.innerHTML = `<span style="color: #B71C1C;">${escapeHTML(res?.message || L('Mã giảm giá không hợp lệ.', 'Invalid promo code.'))}</span>`;
                    }
                } finally {
                    applyPromoBtn.disabled = false;
                    applyPromoBtn.textContent = L('ÁP DỤNG', 'APPLY');
                    refreshSummaryUI();
                }
            }

            form.querySelectorAll('input[name="payment_method"]').forEach((radio) => {
                radio.addEventListener('change', syncPaymentPanels);
            });
            form.querySelectorAll('.js-copy-bank-acct').forEach((btn) => {
                btn.addEventListener('click', () => copyTextWithFeedback(STORE_BANK_INFO.accountNo, btn, L('COPY STK', 'COPY ACCT')));
            });
            syncPaymentPanels();
            renderAppliedPromoBadge();
            renderLiveCheckoutQRs(initialTotals.totalAmount);

            applyPromoBtn?.addEventListener('click', () => applyPromoCode(promoInput.value));
            promoInput?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    applyPromoCode(promoInput.value);
                }
            });
            form.querySelectorAll('.promo-chip').forEach((chip) => {
                chip.addEventListener('click', () => applyPromoCode(chip.getAttribute('data-promo')));
            });

            cardNumberInput?.addEventListener('input', () => {
                const digits = cardNumberInput.value.replace(/\D/g, '').slice(0, 16);
                cardNumberInput.value = digits.replace(/(.{4})/g, '$1 ').trim();
            });
            cardExpiryInput?.addEventListener('input', () => {
                const digits = cardExpiryInput.value.replace(/\D/g, '').slice(0, 4);
                cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
            });

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                alertBox.innerHTML = '';

                const selectedMethod = getSelectedPayment();
                const payload = {
                    customer_name: document.getElementById('coName').value.trim(),
                    customer_phone: document.getElementById('coPhone').value.trim(),
                    customer_email: document.getElementById('coEmail').value.trim(),
                    shipping_address: document.getElementById('coAddress').value.trim(),
                    note: document.getElementById('coNote').value.trim(),
                    payment_method: selectedMethod,
                    promo_code: appliedPromo ? appliedPromo.code : '',
                    items: items.map((i) => ({
                        product_id: i.id,
                        variant_id: i.variant_id || null,
                        color: i.color,
                        size: i.size,
                        quantity: i.qty
                    }))
                };

                if (!payload.customer_name || !payload.customer_phone || !payload.shipping_address) {
                    alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ giao hàng.', 'Please complete your full name, phone number, and shipping address.')}</div>`;
                    return;
                }
                if (!PHONE_REGEX.test(payload.customer_phone)) {
                    alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập số điện thoại hợp lệ (9–15 chữ số).', 'Please enter a valid phone number (9–15 digits).')}</div>`;
                    return;
                }
                if (payload.customer_email && !EMAIL_REGEX.test(payload.customer_email)) {
                    alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập địa chỉ email hợp lệ.', 'Please enter a valid email address.')}</div>`;
                    return;
                }

                if (selectedMethod === 'visa') {
                    const holder = document.getElementById('coCardHolder')?.value.trim() || '';
                    const cardDigits = (cardNumberInput?.value || '').replace(/\D/g, '');
                    const expiry = cardExpiryInput?.value.trim() || '';
                    const cvv = (document.getElementById('coCardCvv')?.value || '').replace(/\D/g, '');

                    if (!holder || cardDigits.length < 13 || cardDigits.length > 19) {
                        alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập tên chủ thẻ và số thẻ hợp lệ (13–19 số).', 'Please enter a valid cardholder name and 13–19 digit card number.')}</div>`;
                        return;
                    }
                    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
                        alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập ngày hết hạn theo định dạng MM/YY (VD: 12/28).', 'Please enter card expiry in MM/YY format (e.g. 12/28).')}</div>`;
                        return;
                    }
                    if (cvv.length < 3 || cvv.length > 4) {
                        alertBox.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập mã CVV gồm 3 hoặc 4 chữ số.', 'Please enter a valid 3 or 4 digit CVV code.')}</div>`;
                        return;
                    }
                }

                submitBtn.disabled = true;
                submitBtn.textContent = L('ĐANG XỬ LÝ ĐƠN HÀNG...', 'PROCESSING ORDER...');

                try {
                    const res = await apiPost('checkout', payload);
                    if (!res.success) {
                        alertBox.innerHTML = `<div class="form-alert is-error">${escapeHTML(res.message || L('Không thể tạo đơn hàng.', 'Unable to place order.'))}</div>`;
                        submitBtn.disabled = false;
                        updateSubmitLabel();
                        return;
                    }

                    clearAllCart();
                    isShowingReceipt = true;
                    mountOrderReceiptView(container, res.order, { isModal: false });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } catch (err) {
                    alertBox.innerHTML = `<div class="form-alert is-error">${escapeHTML(err.message)}</div>`;
                    submitBtn.disabled = false;
                    updateSubmitLabel();
                }
            });
        }

        renderCheckoutView();

        window.addEventListener('urban:lang-changed', () => {
            if (!isShowingReceipt) {
                captureCheckoutDraft();
                renderCheckoutView();
            }
        });
    }

    /* F. CONTROLLER TRANG TÀI KHOẢN / ĐĂNG NHẬP / ĐĂNG KÝ / TRA CỨU ĐƠN (`login.html`) */
    async function initAuthPage() {
        const container = document.getElementById('authPageContainer');
        if (!container) return;

        const initialTrackCode = new URLSearchParams(window.location.search).get('track') || '';
        let autoTrackedOnce = false;
        let lastTrackedOrder = null;

        async function renderView() {
            let me = { authenticated: false, user: null };
            try {
                me = await apiGet('me');
            } catch (_) {}

            if (me.authenticated && me.user) {
                currentUser = me.user;
                updateHeaderUserBadge(currentUser);
                let orders = [];
                try {
                    const ordRes = await apiGet('orders');
                    if (ordRes.success) orders = ordRes.orders || [];
                } catch (_) {}

                const ordersByCode = new Map(orders.map((o) => [o.order_code, o]));

                container.innerHTML = `
                    <div class="row g-5">
                        <div class="col-lg-4">
                            <div class="summary-box">
                                <span class="section-kicker">${L('HỒ SƠ THÀNH VIÊN', 'MEMBER PROFILE')}</span>
                                <h3 class="summary-heading">${escapeHTML(me.user.full_name)}</h3>
                                <p class="mb-2" style="font-size: 0.9rem;"><strong>Email:</strong> ${escapeHTML(me.user.email)}</p>
                                <p class="mb-2" style="font-size: 0.9rem;"><strong>${L('Điện thoại:', 'Phone:')}</strong> ${escapeHTML(me.user.phone || L('Chưa cập nhật', 'Not set'))}</p>
                                <p class="mb-3" style="font-size: 0.9rem;"><strong>${L('Vai trò:', 'Role:')}</strong> <span class="badge badge-new">${escapeHTML(me.user.role)}</span></p>
                                <button type="button" class="btn btn-outline-dark w-100 mt-2" id="logoutBtn">${L('ĐĂNG XUẤT', 'SIGN OUT')}</button>
                            </div>
                        </div>

                        <div class="col-lg-8">
                            <span class="section-kicker">${L('LỊCH SỬ ĐƠN HÀNG MYSQL', 'MYSQL ORDER ARCHIVE')}</span>
                            <h3 class="section-title mb-4" style="font-size: 1.9rem;">${L(`ĐƠN HÀNG CỦA TÔI (${orders.length})`, `MY ORDER HISTORY (${orders.length})`)}</h3>
                            ${orders.length === 0
                                ? `<div class="p-4 border bg-light"><p class="mb-3">${L('Bạn chưa có đơn hàng nào.', "You haven't placed any orders yet.")}</p><a href="shop.html" class="btn btn-dark">${L('BẮT ĐẦU MUA SẮM', 'START SHOPPING')}</a></div>`
                                : orders.map((o) => {
                                    const isPaid = String(o.payment_status || '').toLowerCase() === 'paid';
                                    return `
                                    <div class="order-history-card">
                                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                            <strong style="font-family: var(--font-display); font-size: 1.25rem; letter-spacing: 0.05em;">#${escapeHTML(o.order_code)}</strong>
                                            <div class="d-flex align-items-center gap-2">
                                                <span class="order-status-badge" style="background-color: ${isPaid ? '#111111' : '#FFFFFF'}; color: ${isPaid ? '#FFFFFF' : '#111111'}; border: 1px solid #111111;">${isPaid ? L('ĐÃ THANH TOÁN', 'PAID') : L('CHƯA THANH TOÁN', 'UNPAID')}</span>
                                                <span class="order-status-badge">${escapeHTML(o.order_status)}</span>
                                            </div>
                                        </div>
                                        <p class="text-muted mb-2" style="font-size: 0.84rem;">${L('Ngày đặt:', 'Placed on')} ${escapeHTML(o.created_at)} &bull; ${L('Thanh toán:', 'Payment:')} ${escapeHTML(getPaymentMethodLabel(o.payment_method))}</p>
                                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
                                            <span style="font-size: 0.85rem;">${L('Giao đến:', 'Deliver to:')} ${escapeHTML(o.shipping_address)}</span>
                                            <div class="d-flex align-items-center gap-3">
                                                <strong style="font-size: 1rem;">${formatVND(o.total_amount)}</strong>
                                                <button type="button" class="btn btn-outline-dark js-open-order-bill" data-order-code="${escapeHTML(o.order_code)}" style="min-height: 36px; padding: 6px 14px; font-size: 0.68rem;">
                                                    <i class="bi bi-qr-code me-1"></i>${L('IN BILL / QR', 'PRINT BILL / QR')}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `;}).join('')}
                        </div>
                    </div>
                `;

                container.querySelectorAll('.js-open-order-bill').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const ord = ordersByCode.get(btn.getAttribute('data-order-code'));
                        if (ord) {
                            openBillModal(ord, { onOrderUpdated: () => renderView() });
                        }
                    });
                });

                document.getElementById('logoutBtn')?.addEventListener('click', async () => {
                    await apiPost('logout').catch(() => {});
                    currentUser = null;
                    renderView();
                });

                if (initialTrackCode && !autoTrackedOnce) {
                    autoTrackedOnce = true;
                    const ownOrder = ordersByCode.get(initialTrackCode);
                    if (ownOrder) {
                        openBillModal(ownOrder, { onOrderUpdated: () => renderView() });
                    } else {
                        try {
                            const trackedRes = await apiGet('order_detail', { code: initialTrackCode });
                            if (trackedRes.success && trackedRes.order) {
                                openBillModal(trackedRes.order, { onOrderUpdated: () => renderView() });
                            }
                        } catch (_) {}
                    }
                }
                return;
            }

            const startTab = window.location.hash === '#register' ? 'register' : 'login';

            container.innerHTML = `
                <div class="auth-card">
                    <div class="auth-tabs">
                        <button type="button" class="auth-tab-btn ${startTab === 'login' ? 'is-active' : ''}" data-tab="login">${L('ĐĂNG NHẬP', 'SIGN IN')}</button>
                        <button type="button" class="auth-tab-btn ${startTab === 'register' ? 'is-active' : ''}" data-tab="register">${L('ĐĂNG KÝ TÀI KHOẢN', 'CREATE ACCOUNT')}</button>
                    </div>

                    <div id="authFeedback"></div>

                    <form id="loginForm" style="display: ${startTab === 'login' ? 'block' : 'none'};" novalidate>
                        <div class="mb-3">
                            <label class="editorial-label" for="loginEmail">${L('ĐỊA CHỈ EMAIL', 'EMAIL ADDRESS')}</label>
                            <input type="email" id="loginEmail" class="editorial-input" placeholder="member@urbanwear.vn" autocomplete="email" required>
                        </div>
                        <div class="mb-4">
                            <label class="editorial-label" for="loginPassword">${L('MẬT KHẨU', 'PASSWORD')}</label>
                            <input type="password" id="loginPassword" class="editorial-input" placeholder="${L('Nhập mật khẩu của bạn', 'Enter your password')}" autocomplete="current-password" required>
                        </div>
                        <button type="submit" class="btn btn-dark w-100">${L('ĐĂNG NHẬP URBAN WEAR', 'SIGN IN TO URBAN WEAR')}</button>
                    </form>

                    <form id="registerForm" style="display: ${startTab === 'register' ? 'block' : 'none'};" novalidate>
                        <div class="mb-3">
                            <label class="editorial-label" for="regName">${L('HỌ VÀ TÊN *', 'FULL NAME *')}</label>
                            <input type="text" id="regName" class="editorial-input" placeholder="${L('Nguyễn Văn A', 'Nguyen Van A')}" autocomplete="name" required>
                        </div>
                        <div class="mb-3">
                            <label class="editorial-label" for="regEmail">${L('ĐỊA CHỈ EMAIL *', 'EMAIL ADDRESS *')}</label>
                            <input type="email" id="regEmail" class="editorial-input" placeholder="you@example.com" autocomplete="email" required>
                        </div>
                        <div class="mb-3">
                            <label class="editorial-label" for="regPhone">${L('SỐ ĐIỆN THOẠI', 'PHONE NUMBER')}</label>
                            <input type="tel" id="regPhone" class="editorial-input" placeholder="0901 234 567" autocomplete="tel">
                        </div>
                        <div class="mb-4">
                            <label class="editorial-label" for="regPassword">${L('MẬT KHẨU (TỐI THIỂU 6 KÝ TỰ) *', 'PASSWORD (MIN 6 CHARS) *')}</label>
                            <input type="password" id="regPassword" class="editorial-input" placeholder="${L('Ít nhất 6 ký tự', 'At least 6 characters')}" autocomplete="new-password" required>
                        </div>
                        <button type="submit" class="btn btn-dark w-100">${L('ĐĂNG KÝ THÀNH VIÊN', 'REGISTER MEMBER ACCOUNT')}</button>
                    </form>

                    <div class="mt-5 pt-4 border-top">
                        <span class="section-kicker">${L('TRA CỨU ĐƠN HÀNG & IN LẠI HÓA ĐƠN', 'GUEST ORDER LOOKUP & E-RECEIPT')}</span>
                        <form id="trackOrderForm" class="d-flex gap-2 mt-1">
                            <input type="text" id="trackCodeInput" class="editorial-input" value="${escapeHTML(initialTrackCode)}" placeholder="${L('Nhập mã đơn (VD: UW-20261210-...)', 'Order code (e.g. UW-20261210-...)')}">
                            <button type="submit" class="btn btn-outline-dark">${L('TRA CỨU', 'TRACK')}</button>
                        </form>
                        <div id="trackOrderResult" class="mt-3"></div>
                    </div>
                </div>
            `;

            const feedback = document.getElementById('authFeedback');
            const loginForm = document.getElementById('loginForm');
            const registerForm = document.getElementById('registerForm');

            container.querySelectorAll('.auth-tab-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('.auth-tab-btn').forEach((b) => b.classList.remove('is-active'));
                    btn.classList.add('is-active');
                    const tab = btn.getAttribute('data-tab');
                    feedback.innerHTML = '';
                    loginForm.style.display = tab === 'login' ? 'block' : 'none';
                    registerForm.style.display = tab === 'register' ? 'block' : 'none';
                });
            });

            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                feedback.innerHTML = '';
                const email = document.getElementById('loginEmail').value.trim();
                const password = document.getElementById('loginPassword').value;

                if (!email || !password.trim()) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập đầy đủ email và mật khẩu.', 'Please enter both your email address and password.')}</div>`;
                    return;
                }
                if (!EMAIL_REGEX.test(email)) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập địa chỉ email hợp lệ.', 'Please enter a valid email address.')}</div>`;
                    return;
                }

                try {
                    const res = await apiPost('login', { email, password });
                    if (res.success) {
                        renderView();
                    } else {
                        feedback.innerHTML = `<div class="form-alert is-error">${escapeHTML(res.message)}</div>`;
                    }
                } catch (err) {
                    feedback.innerHTML = `<div class="form-alert is-error">${escapeHTML(err.message)}</div>`;
                }
            });

            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                feedback.innerHTML = '';
                const fullName = document.getElementById('regName').value.trim();
                const email = document.getElementById('regEmail').value.trim();
                const phone = document.getElementById('regPhone').value.trim();
                const password = document.getElementById('regPassword').value;

                if (!fullName || !email || !password.trim()) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập họ tên, email và mật khẩu.', 'Please enter your full name, email address, and password.')}</div>`;
                    return;
                }
                if (!EMAIL_REGEX.test(email)) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập địa chỉ email hợp lệ.', 'Please enter a valid email address.')}</div>`;
                    return;
                }
                if (phone && !PHONE_REGEX.test(phone)) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Vui lòng nhập số điện thoại hợp lệ (9–15 số).', 'Please enter a valid phone number (9–15 digits).')}</div>`;
                    return;
                }
                if (password.trim().length < 6) {
                    feedback.innerHTML = `<div class="form-alert is-error">${L('Mật khẩu phải có ít nhất 6 ký tự.', 'Password must contain at least 6 non-space characters.')}</div>`;
                    return;
                }

                try {
                    const res = await apiPost('register', { full_name: fullName, email, phone, password });
                    if (res.success) {
                        renderView();
                    } else {
                        feedback.innerHTML = `<div class="form-alert is-error">${escapeHTML(res.message)}</div>`;
                    }
                } catch (err) {
                    feedback.innerHTML = `<div class="form-alert is-error">${escapeHTML(err.message)}</div>`;
                }
            });

            const trackResultBox = document.getElementById('trackOrderResult');

            function renderTrackedCard(ord) {
                lastTrackedOrder = ord;
                const isPaid = String(ord.payment_status || '').toLowerCase() === 'paid';
                trackResultBox.innerHTML = `
                    <div class="p-3 bg-light border">
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                            <strong>#${escapeHTML(ord.order_code)}</strong>
                            <div class="d-flex gap-1">
                                <span class="order-status-badge" style="background-color: ${isPaid ? '#111111' : '#FFFFFF'}; color: ${isPaid ? '#FFFFFF' : '#111111'}; border: 1px solid #111111;">${isPaid ? L('ĐÃ THANH TOÁN', 'PAID') : L('CHƯA THANH TOÁN', 'UNPAID')}</span>
                                <span class="order-status-badge">${escapeHTML(ord.order_status)}</span>
                            </div>
                        </div>
                        <p class="mb-1 mt-2" style="font-size: 0.84rem;">${L('Khách hàng:', 'Customer:')} ${escapeHTML(ord.customer_name)} &bull; ${escapeHTML(ord.customer_phone || '')}</p>
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2 pt-2 border-top">
                            <strong style="font-size: 0.9rem;">${L('Tổng tiền:', 'Total:')} ${formatVND(ord.total_amount)}</strong>
                            <button type="button" class="btn btn-dark js-open-tracked-bill" style="min-height: 34px; padding: 6px 14px; font-size: 0.68rem;">
                                <i class="bi bi-printer me-1"></i>${L('XEM & IN BILL (QR)', 'VIEW & PRINT BILL (QR)')}
                            </button>
                        </div>
                    </div>
                `;
                trackResultBox.querySelector('.js-open-tracked-bill')?.addEventListener('click', () => {
                    openBillModal(ord, {
                        onOrderUpdated: (updated) => {
                            renderTrackedCard(updated);
                        }
                    });
                });
            }

            async function performOrderTrack(code, autoOpenModal = false) {
                if (!code) {
                    trackResultBox.innerHTML = `<div class="form-alert is-error mb-0">${L('Vui lòng nhập mã đơn hàng cần tra cứu.', 'Please enter an order code to track.')}</div>`;
                    return;
                }
                try {
                    const res = await apiGet('order_detail', { code });
                    if (res.success && res.order) {
                        renderTrackedCard(res.order);
                        if (autoOpenModal) {
                            openBillModal(res.order, {
                                onOrderUpdated: (updated) => renderTrackedCard(updated)
                            });
                        }
                    } else {
                        trackResultBox.innerHTML = `<div class="form-alert is-error mb-0">${escapeHTML(res.message || L('Không tìm thấy đơn hàng.', 'Order not found.'))}</div>`;
                    }
                } catch (err) {
                    trackResultBox.innerHTML = `<div class="form-alert is-error mb-0">${escapeHTML(err.message)}</div>`;
                }
            }

            document.getElementById('trackOrderForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const code = document.getElementById('trackCodeInput').value.trim();
                await performOrderTrack(code, false);
            });

            if (lastTrackedOrder) {
                renderTrackedCard(lastTrackedOrder);
            } else if (initialTrackCode && !autoTrackedOnce) {
                autoTrackedOnce = true;
                await performOrderTrack(initialTrackCode, true);
            }
        }

        await renderView();
        window.addEventListener('urban:lang-changed', () => renderView());
    }

    /* KHỞI CHẠY TOÀN HỆ THỐNG */
    (async function bootstrapApp() {
        mountLanguageSwitchers();
        applyStaticPageTranslations();
        await syncGlobalBackend();
        await initShopPage();
        await initProductDetailPage();
        initCartPage();
        await initCheckoutPage();
        await initAuthPage();
        applyStaticPageTranslations();
        observeReveals();
    })();

    window.UrbanWearApp = {
        formatVND,
        getLang,
        setLang,
        loadCart,
        saveCart,
        addItemToCart,
        updateCartItemQty,
        removeCartItem,
        clearAllCart,
        openQuickView,
        setCartDrawerOpen,
        openPolicyModal,
        openBillModal
    };
})();
