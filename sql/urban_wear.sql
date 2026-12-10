-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 09, 2026 lúc 02:56 PM
-- Phiên bản máy phục vụ: 10.11.16-MariaDB
-- Phiên bản PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `urban_wear`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `carts`
--

CREATE TABLE `carts` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `session_key` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cart_items`
--

CREATE TABLE `cart_items` (
  `id` int(11) NOT NULL,
  `cart_id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `tagline` varchar(255) DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `status` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `tagline`, `image`, `status`, `created_at`) VALUES
(1, 'T-SHIRTS', 't-shirts', '280GSM HEAVYWEIGHT JERSEY', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85', 1, '2026-11-29 05:44:42'),
(2, 'HOODIES', 'hoodies', '480GSM BOXY FRENCH TERRY', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85', 1, '2026-11-29 05:44:42'),
(3, 'PANTS', 'pants', 'WIDE-LEG & TACTICAL CARGO', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=85', 1, '2026-11-29 05:44:42'),
(4, 'JACKETS', 'jackets', 'VARSITY, LEATHER & SHELL', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85', 1, '2026-11-29 05:44:42'),
(5, 'ACCESSORIES', 'accessories', 'HEADWEAR & UTILITY BAGS', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85', 1, '2026-11-29 05:44:42');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `order_code` varchar(50) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `customer_name` varchar(150) NOT NULL,
  `customer_phone` varchar(20) NOT NULL,
  `customer_email` varchar(190) DEFAULT NULL,
  `shipping_address` text NOT NULL,
  `subtotal` decimal(12,0) NOT NULL DEFAULT 0,
  `shipping_fee` decimal(12,0) NOT NULL DEFAULT 0,
  `total_amount` decimal(12,0) NOT NULL DEFAULT 0,
  `payment_method` varchar(50) DEFAULT 'cod',
  `payment_status` enum('unpaid','paid','refunded') DEFAULT 'unpaid',
  `order_status` enum('pending','confirmed','shipping','completed','cancelled') DEFAULT 'pending',
  `note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_sku` varchar(70) DEFAULT NULL,
  `color_name` varchar(100) DEFAULT NULL,
  `size` varchar(20) DEFAULT NULL,
  `unit_price` decimal(12,0) NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL,
  `line_total` decimal(12,0) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(280) NOT NULL,
  `gender` enum('men','women','unisex') DEFAULT 'unisex',
  `price` decimal(12,0) NOT NULL,
  `sale_price` decimal(12,0) DEFAULT NULL,
  `short_desc` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `material` varchar(255) DEFAULT NULL,
  `fit` varchar(255) DEFAULT NULL,
  `is_new` tinyint(1) DEFAULT 0,
  `is_bestseller` tinyint(1) DEFAULT 0,
  `rating` decimal(2,1) DEFAULT 0.0,
  `review_count` int(11) DEFAULT 0,
  `main_image` varchar(500) DEFAULT NULL,
  `status` enum('active','hidden','out_of_stock') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `products`
--

INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `gender`, `price`, `sale_price`, `short_desc`, `description`, `material`, `fit`, `is_new`, `is_bestseller`, `rating`, `review_count`, `main_image`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'UW-FW26-001', 'MONOLITH ACID WASH OVERSIZED TEE', 'monolith-acid-wash-oversized-tee', 'unisex', 650000, 550000, '280GSM heavyweight combed cotton tee treated with a bespoke vintage mineral wash. Cut in an architectural drop-shoulder boxy silhouette.', NULL, '100% Heavyweight Organic Cotton (280 GSM)', 'Boxy / Drop-Shoulder Fit', 1, 0, 4.9, 64, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(2, 2, 'UW-FW26-002', 'CONCRETE 480GSM BOXY HOODIE', 'concrete-480gsm-boxy-hoodie', 'unisex', 1190000, 990000, 'Ultra-dense 480GSM French terry hoodie engineered with a double-layered structured hood, drop shoulders, and clean kangaroo pocket.', NULL, '100% Loopback French Terry (480 GSM)', 'Cropped Boxy Street Fit', 1, 1, 5.0, 112, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(3, 3, 'UW-FW26-003', 'UTILITY WIDE-LEG CARGO TROUSERS', 'utility-wide-leg-cargo-trousers', 'men', 1080000, NULL, 'Heavy twill wide-leg cargo pants featuring 3D gusseted bellow pockets, articulated knee pleats, and adjustable ankle drawcords.', NULL, '100% Brushed Cotton Ripstop Twill', 'Relaxed Wide-Leg Fit', 1, 0, 4.8, 49, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(4, 4, 'UW-FW26-004', 'NOCTURNAL LEATHER VARSITY JACKET', 'nocturnal-leather-varsity-jacket', 'unisex', 2250000, 1890000, 'Statement wool-blend varsity jacket crafted with matte pebble-grain sleeves, tonal chenille insignia, and quilted satin lining.', NULL, '70% Melton Wool, 30% Vegan Pebble Leather', 'Oversized Outerwear Fit', 1, 1, 5.0, 78, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(5, 1, 'UW-FW26-005', 'STUDIO ESSENTIAL HEAVY TEE — WHITE', 'studio-essential-heavy-tee-white', 'unisex', 540000, 460000, 'Our signature high-neck ribbed tee with subtle high-density chest branding. Designed to hold structure wear after wear.', NULL, '100% Combed Ring-Spun Cotton (270 GSM)', 'Relaxed Boxy Fit', 0, 1, 4.9, 168, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(6, 2, 'UW-FW26-006', 'VOID TWO-WAY METAL ZIP HOODIE', 'void-two-way-metal-zip-hoodie', 'unisex', 1250000, NULL, 'Minimalist full-zip hoodie built with brushed silver YKK two-way hardware for effortless editorial proportion styling.', NULL, '100% Heavyweight Fleece Cotton (460 GSM)', 'Boxy Silhouette', 0, 1, 5.0, 134, 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(7, 3, 'UW-FW26-007', 'ARCHITECTURAL PLEATED WIDE DENIM', 'architectural-pleated-wide-denim', 'women', 1050000, 890000, '14oz raw-washed selvedge denim tailored with deep front pleats and an elongated puddle-drape leg opening.', NULL, '100% 14oz Non-Stretch Cotton Denim', 'High-Rise Wide Drape', 0, 1, 4.9, 95, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(8, 5, 'UW-FW26-008', 'DISTRESSED EMBLEM 6-PANEL CAP', 'distressed-emblem-6-panel-cap', 'unisex', 450000, 390000, 'Sun-faded cotton twill cap finished with subtle hand-distressed brim edges and raised 3D URBAN WEAR embroidery.', NULL, '100% Heavy Washed Cotton Twill', 'Adjustable Metal Strapback', 0, 1, 4.8, 87, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(9, 4, 'UW-FW26-009', 'STEALTH TECHNICAL SHELL JACKET', 'stealth-technical-shell-jacket', 'men', 1650000, 1390000, 'Water-resistant 3-layer urban shell parka featuring concealed storm placket, matte waterproof zips, and cord-lock hem.', NULL, '100% Recycled Technical Nylon Membrane', 'Relaxed Technical Fit', 0, 0, 4.9, 41, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(10, 5, 'UW-FW26-010', 'CORDURA MODULAR CROSSBODY BAG', 'cordura-modular-crossbody-bag', 'unisex', 720000, 620000, 'Ballistic Cordura messenger bag with magnetic fidlock-inspired strap hardware and multi-compartment street organization.', NULL, '1000D Ballistic Nylon & Matte Alloy', 'One Size Adjustable', 1, 0, 4.9, 53, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(11, 2, 'UW-FW26-011', 'RAW-SEAM HEAVY KNIT SWEATER', 'raw-seam-heavy-knit-sweater', 'women', 980000, 840000, 'Chunky fisherman-ribbed cotton jumper detailed with exposed reverse seams and relaxed elongated sleeves.', NULL, '100% Heavy Gauge Combed Cotton Knit', 'Oversized Editorial Drape', 0, 0, 4.8, 37, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45'),
(12, 1, 'UW-FW26-012', 'IDENTITY BACKPRINT GRAPHIC TEE', 'identity-backprint-graphic-tee', 'unisex', 590000, NULL, 'Architectural typography screen-printed on heavyweight black jersey using matte plastisol ink.', NULL, '100% Organic Heavy Jersey (280 GSM)', 'Boxy Streetwear Cut', 0, 0, 4.9, 79, 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=900&q=85', 'active', '2026-11-29 05:47:45', '2026-11-29 05:47:45');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `product_images`
--

CREATE TABLE `product_images` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `sort_order` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `image_url`, `sort_order`) VALUES
(1, 1, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85', 1),
(2, 1, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85', 2),
(3, 1, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=85', 3),
(4, 2, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85', 1),
(5, 2, 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85', 2),
(6, 3, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=85', 1),
(7, 3, 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85', 2),
(8, 4, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85', 1),
(9, 4, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85', 2),
(10, 5, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=85', 1),
(11, 5, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85', 2),
(12, 6, 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85', 1),
(13, 6, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85', 2),
(14, 7, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=85', 1),
(15, 7, 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85', 2),
(16, 8, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85', 1),
(17, 8, 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=1200&q=85', 2),
(18, 9, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85', 1),
(19, 9, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=85', 2),
(20, 10, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85', 1),
(21, 10, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85', 2),
(22, 11, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85', 1),
(23, 12, 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1200&q=85', 1),
(24, 1, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85', 1),
(25, 1, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85', 2),
(26, 1, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1200&q=85', 3),
(27, 2, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85', 1),
(28, 2, 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85', 2),
(29, 3, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=85', 1),
(30, 3, 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85', 2),
(31, 4, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85', 1),
(32, 4, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85', 2),
(33, 5, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=85', 1),
(34, 5, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85', 2),
(35, 6, 'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85', 1),
(36, 6, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85', 2),
(37, 7, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=85', 1),
(38, 7, 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1200&q=85', 2),
(39, 8, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85', 1),
(40, 8, 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=1200&q=85', 2),
(41, 9, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85', 1),
(42, 9, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=85', 2),
(43, 10, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85', 1),
(44, 10, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85', 2),
(45, 11, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85', 1),
(46, 12, 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1200&q=85', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `product_variants`
--

CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `color_name` varchar(100) NOT NULL,
  `color_hex` varchar(7) DEFAULT NULL,
  `size` varchar(20) NOT NULL,
  `stock` int(10) UNSIGNED DEFAULT 0,
  `sku` varchar(70) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `color_name`, `color_hex`, `size`, `stock`, `sku`) VALUES
(1, 1, 'Washed Obsidian', '#111111', 'S', 10, NULL),
(2, 1, 'Washed Obsidian', '#111111', 'M', 10, NULL),
(3, 1, 'Washed Obsidian', '#111111', 'L', 10, NULL),
(4, 1, 'Washed Obsidian', '#111111', 'XL', 10, NULL),
(5, 1, 'Sand Beige', '#D8CBB8', 'S', 10, NULL),
(6, 1, 'Sand Beige', '#D8CBB8', 'M', 10, NULL),
(7, 1, 'Sand Beige', '#D8CBB8', 'L', 10, NULL),
(8, 1, 'Sand Beige', '#D8CBB8', 'XL', 10, NULL),
(9, 1, 'Concrete Grey', '#777777', 'S', 10, NULL),
(10, 1, 'Concrete Grey', '#777777', 'M', 10, NULL),
(11, 1, 'Concrete Grey', '#777777', 'L', 10, NULL),
(12, 1, 'Concrete Grey', '#777777', 'XL', 10, NULL),
(13, 2, 'Jet Black', '#111111', 'S', 10, NULL),
(14, 2, 'Jet Black', '#111111', 'M', 10, NULL),
(15, 2, 'Jet Black', '#111111', 'L', 10, NULL),
(16, 2, 'Jet Black', '#111111', 'XL', 10, NULL),
(17, 2, 'Stone Beige', '#D8CBB8', 'S', 10, NULL),
(18, 2, 'Stone Beige', '#D8CBB8', 'M', 10, NULL),
(19, 2, 'Stone Beige', '#D8CBB8', 'L', 10, NULL),
(20, 2, 'Stone Beige', '#D8CBB8', 'XL', 10, NULL),
(21, 3, 'Charcoal', '#222222', 'S', 10, NULL),
(22, 3, 'Charcoal', '#222222', 'M', 10, NULL),
(23, 3, 'Charcoal', '#222222', 'L', 10, NULL),
(24, 3, 'Charcoal', '#222222', 'XL', 10, NULL),
(25, 3, 'Sand Khaki', '#D8CBB8', 'S', 10, NULL),
(26, 3, 'Sand Khaki', '#D8CBB8', 'M', 10, NULL),
(27, 3, 'Sand Khaki', '#D8CBB8', 'L', 10, NULL),
(28, 3, 'Sand Khaki', '#D8CBB8', 'XL', 10, NULL),
(29, 4, 'Obsidian / Bone', '#111111', 'M', 10, NULL),
(30, 4, 'Obsidian / Bone', '#111111', 'L', 10, NULL),
(31, 4, 'Obsidian / Bone', '#111111', 'XL', 10, NULL),
(32, 4, 'Sand / Black', '#D8CBB8', 'M', 10, NULL),
(33, 4, 'Sand / Black', '#D8CBB8', 'L', 10, NULL),
(34, 4, 'Sand / Black', '#D8CBB8', 'XL', 10, NULL),
(35, 5, 'Optic White', '#FFFFFF', 'S', 10, NULL),
(36, 5, 'Optic White', '#FFFFFF', 'M', 10, NULL),
(37, 5, 'Optic White', '#FFFFFF', 'L', 10, NULL),
(38, 5, 'Optic White', '#FFFFFF', 'XL', 10, NULL),
(39, 5, 'Jet Black', '#111111', 'S', 10, NULL),
(40, 5, 'Jet Black', '#111111', 'M', 10, NULL),
(41, 5, 'Jet Black', '#111111', 'L', 10, NULL),
(42, 5, 'Jet Black', '#111111', 'XL', 10, NULL),
(43, 5, 'Warm Beige', '#D8CBB8', 'S', 10, NULL),
(44, 5, 'Warm Beige', '#D8CBB8', 'M', 10, NULL),
(45, 5, 'Warm Beige', '#D8CBB8', 'L', 10, NULL),
(46, 5, 'Warm Beige', '#D8CBB8', 'XL', 10, NULL),
(47, 6, 'Charcoal Black', '#222222', 'S', 10, NULL),
(48, 6, 'Charcoal Black', '#222222', 'M', 10, NULL),
(49, 6, 'Charcoal Black', '#222222', 'L', 10, NULL),
(50, 6, 'Charcoal Black', '#222222', 'XL', 10, NULL),
(51, 6, 'Ash Grey', '#777777', 'S', 10, NULL),
(52, 6, 'Ash Grey', '#777777', 'M', 10, NULL),
(53, 6, 'Ash Grey', '#777777', 'L', 10, NULL),
(54, 6, 'Ash Grey', '#777777', 'XL', 10, NULL),
(55, 7, 'Washed Slate', '#222222', 'S', 10, NULL),
(56, 7, 'Washed Slate', '#222222', 'M', 10, NULL),
(57, 7, 'Washed Slate', '#222222', 'L', 10, NULL),
(58, 7, 'Washed Slate', '#222222', 'XL', 10, NULL),
(59, 7, 'Jet Black', '#111111', 'S', 10, NULL),
(60, 7, 'Jet Black', '#111111', 'M', 10, NULL),
(61, 7, 'Jet Black', '#111111', 'L', 10, NULL),
(62, 7, 'Jet Black', '#111111', 'XL', 10, NULL),
(63, 8, 'Obsidian Black', '#111111', 'ONE SIZE', 10, NULL),
(64, 8, 'Sand Beige', '#D8CBB8', 'ONE SIZE', 10, NULL),
(65, 9, 'Matte Black', '#111111', 'M', 10, NULL),
(66, 9, 'Matte Black', '#111111', 'L', 10, NULL),
(67, 9, 'Matte Black', '#111111', 'XL', 10, NULL),
(68, 9, 'Stone Beige', '#D8CBB8', 'M', 10, NULL),
(69, 9, 'Stone Beige', '#D8CBB8', 'L', 10, NULL),
(70, 9, 'Stone Beige', '#D8CBB8', 'XL', 10, NULL),
(71, 10, 'Obsidian', '#111111', 'ONE SIZE', 10, NULL),
(72, 11, 'Sand Beige', '#D8CBB8', 'S', 10, NULL),
(73, 11, 'Sand Beige', '#D8CBB8', 'M', 10, NULL),
(74, 11, 'Sand Beige', '#D8CBB8', 'L', 10, NULL),
(75, 11, 'Jet Black', '#111111', 'S', 10, NULL),
(76, 11, 'Jet Black', '#111111', 'M', 10, NULL),
(77, 11, 'Jet Black', '#111111', 'L', 10, NULL),
(78, 12, 'Jet Black', '#111111', 'S', 10, NULL),
(79, 12, 'Jet Black', '#111111', 'M', 10, NULL),
(80, 12, 'Jet Black', '#111111', 'L', 10, NULL),
(81, 12, 'Jet Black', '#111111', 'XL', 10, NULL),
(82, 12, 'Optic White', '#FFFFFF', 'S', 10, NULL),
(83, 12, 'Optic White', '#FFFFFF', 'M', 10, NULL),
(84, 12, 'Optic White', '#FFFFFF', 'L', 10, NULL),
(85, 12, 'Optic White', '#FFFFFF', 'XL', 10, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `rating` tinyint(3) UNSIGNED NOT NULL,
  `comment` text DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `role` enum('customer','admin') DEFAULT 'customer',
  `status` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_cart_session` (`session_key`),
  ADD KEY `fk_carts_user` (`user_id`);

--
-- Chỉ mục cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_cart_variant` (`cart_id`,`variant_id`),
  ADD KEY `fk_cart_items_variant` (`variant_id`);

--
-- Chỉ mục cho bảng `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Chỉ mục cho bảng `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_code` (`order_code`),
  ADD KEY `fk_orders_user` (`user_id`);

--
-- Chỉ mục cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_order_items_order` (`order_id`),
  ADD KEY `fk_order_items_product` (`product_id`),
  ADD KEY `fk_order_items_variant` (`variant_id`);

--
-- Chỉ mục cho bảng `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `fk_products_category` (`category_id`);

--
-- Chỉ mục cho bảng `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_images_product` (`product_id`);

--
-- Chỉ mục cho bảng `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_product_variant` (`product_id`,`color_name`,`size`),
  ADD UNIQUE KEY `sku` (`sku`);

--
-- Chỉ mục cho bảng `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_product_review` (`user_id`,`product_id`),
  ADD KEY `fk_reviews_product` (`product_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `carts`
--
ALTER TABLE `carts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT cho bảng `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=86;

--
-- AUTO_INCREMENT cho bảng `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cart_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_order_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `fk_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
