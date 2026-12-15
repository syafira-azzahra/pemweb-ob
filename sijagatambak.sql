-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               10.4.32-MariaDB - mariadb.org binary distribution
-- Server OS:                    Win64
-- HeidiSQL Version:             11.2.0.6213
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table pemweb_m10.announcements
CREATE TABLE IF NOT EXISTS `announcements` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `event_date` date DEFAULT NULL,
  `category` varchar(50) NOT NULL DEFAULT 'Umum',
  `content` text NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table pemweb_m10.announcements: ~0 rows (approximately)
/*!40000 ALTER TABLE `announcements` DISABLE KEYS */;
/*!40000 ALTER TABLE `announcements` ENABLE KEYS */;

-- Dumping structure for table pemweb_m10.kolam
CREATE TABLE IF NOT EXISTS `kolam` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama_kolam` varchar(100) NOT NULL,
  `commodity` varchar(100) NOT NULL DEFAULT 'Udang Vaname',
  `created_at` date DEFAULT curdate(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama_kolam` (`nama_kolam`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table pemweb_m10.kolam: ~2 rows (approximately)
/*!40000 ALTER TABLE `kolam` DISABLE KEYS */;
INSERT INTO `kolam` (`id`, `nama_kolam`, `commodity`, `created_at`) VALUES
	(1, 'Kolam A - Udang Vaname', 'Udang Vaname', '2026-12-07'),
	(2, 'Kolam B - Ikan Bandeng', 'Udang Vaname', '2026-12-07'),
	(3, 'Kolam Petak 1', 'Ikan Bandeng', '2026-12-07');
/*!40000 ALTER TABLE `kolam` ENABLE KEYS */;

-- Dumping structure for table pemweb_m10.news
CREATE TABLE IF NOT EXISTS `news` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category` varchar(100) NOT NULL DEFAULT 'AKUAKULTUR & PERIKANAN',
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` text DEFAULT NULL,
  `source` varchar(120) NOT NULL,
  `url` text NOT NULL,
  `url_hash` char(64) NOT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `url_hash` (`url_hash`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table pemweb_m10.news: ~11 rows (approximately)
/*!40000 ALTER TABLE `news` DISABLE KEYS */;
INSERT INTO `news` (`id`, `category`, `title`, `description`, `image_url`, `source`, `url`, `url_hash`, `published_at`, `created_at`) VALUES
	(1, 'KESEHATAN AIR TAMBAK', 'Pantau Kualitas Air Tambak 24 Jam via Aplikasi, Aquanotes by Aerasea Pamerkan Teknologi IoT di IISE 2026', 'Depok, Stapo.id - Aquanotes by Aerasea, inovasi sistem cerdas pemantauan kualitas air, unjuk gigi dalam gelaran Riset dan Teknologi Indonesia Innovation Su ...', 'https://www.stapo.id/wp-content/uploads/2026/12/featured-1796953447397.webp', 'stapo.id', 'https://www.stapo.id/news/pantau-kualitas-air-tambak-24-jam-via-aplikasi-aqu/', 'a65704d26162df2ccf664f629ba89b7d0c3bbb5bd3702254fcb0f1530de1ba87', '2026-12-11 00:00:00', '2026-12-15 21:27:14'),
	(2, 'KESEHATAN HEWAN TAMBAK', 'Barantin Kaji Risiko Impor Induk Udang dari Kolombia', 'Badan Karantina Indonesia membahas analisis risiko pemasukan induk udang vannamei dari Kolombia untuk melindungi industri budidaya dari penyakit ikan.', 'https://cyrustimes.com/wp-content/uploads/2026/12/barantin-kaji-risiko-impor-induk-udang-dari-kolombia.webp', 'cyrustimes.com', 'https://cyrustimes.com/barantin-kaji-risiko-impor-induk-udang-dari-kolombia/', '9034277ada51571b520515c4eef02501b049e47439be3d32e3bff2e0f8387acb', '2026-12-15 08:03:00', '2026-12-15 21:27:18'),
	(3, 'UDANG & BANDENG', 'KKP Kembangkan Induk Udang Vaname Lokal', 'DENPASAR, NusaBali - Kementerian Kelautan dan Perikanan (KKP) mengembangkan induk udang vaname strain lokal Nusadewa untuk mengurangi ketergantungan industri budidaya udang nasional terhadap', NULL, 'nusabali.com', 'https://www.nusabali.com/berita/239014/kkp-kembangkan-induk-udang-vaname-lokal', '7a1b91c62bbf21b105acef436c694e02060bcefe7fcc7b057659ecfe3128403b', '2026-12-15 10:53:00', '2026-12-15 21:27:24'),
	(5, 'CUACA PERAIRAN TARAKAN', 'BMKG: Waspada Hujan Lebat Disertai Petir di Kalimantan Utara Pagi Tadi, Mulai Pukul 10.40 WIB', 'Pagi tadi sejumlah wilayah di Kalimantan Utara berpotensi diguyur hujan lebat disertai petir. Badan Meteorologi, Klimatologi, dan Geofisika (BMKG) mengeluarkan peringatan dini cuaca pada Sel', 'https://cdn1.katadata.co.id/media/chart_thumbnail_script/260503-bmkg-waspada-hujan-lebat-disertai-petir-di-kalimantan-utara-pagi-tadi-mulai-pukul-10-40-wib.png', 'databoks.katadata.co.id', 'https://databoks.katadata.co.id/lingkungan/statistik/d465556a86e1fcf/bmkg-waspada-hujan-lebat-disertai-petir-di-kalimantan-utara-pagi-tadi-mulai-pukul-10-40-wib', '74afa6b81a02c1791c92980a100b2a090f92d951baad0db7d04ccf3ddb35ab77', '2026-12-15 04:04:00', '2026-12-15 21:27:28'),
	(6, 'BUDIDAYA TAMBAK', 'Bhabinkamtibmas Polsek Kayuagung Dampingi Warga Kembangkan Budidaya Ikan Patin', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'beritaanda.net', 'https://news.google.com/rss/articles/CBMipAFBVV95cUxNWHNZOXZiSkJUV2UyRmNkMVZOMnl3bW82d1RWcWN0WWhHdjE1cnV1SjA3RlYxVEVGbUoyQTRvdWZDMGxrdE5zcThTTzBqS2NRdGhkalVqWkdkbU9YWWdieVl1RU40X1c4OFlUNWFEVk82S3N3MFV1Nk0wQm8zUnRUWlR2NFNDWUsxTU5yREMwS1VZTWZWTHEySllEZ2dXZXA5RVp3Vw?oc=5', '533ef025b1939958d450a5e5f38982bb0e6b92244307d4095e2f958cae837a15', '2026-12-14 12:54:57', '2026-12-15 21:27:29'),
	(7, 'BUDIDAYA TAMBAK', 'Mereka yang Masih Bertahan di Sisa Daratan Pantai Utara Jawa', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'nationalgeographic.grid.id', 'https://news.google.com/rss/articles/CBMirwFBVV95cUxOU3lRWmw3T3dkdlIzWXRPbGpPbTZRSXNJV0ZTSVRSdl9wMEE0eE1qbkxkTVpQRS1hSmRYeFF1M2tqTlVZaWtRNHpoLWZualk4Uy1yWEtXOGJGZTU5cGMzX2ZsQ21WUlpNQkJBREtBd1lCNWJLbTJBM1YxWE5Da0dXOW9lbXY4Y24tZ0ktMHMtdWdILVl3SENndDR4VnJzdlZvYkRsSVViYVJodzhYM1hN0gGuAUFVX3lxTE9HQWpLcnh6OXYxcjhBdnpjV0JUdzRHOW16OWpQYk45eTlwR2Fjb0M0SFhQSEpNWHA0bEdTOWV0c19PTU9ORlN2aTM4U0tWRHVlaE0yV1lNMFNiMjB0TFdOb1BPRmUxZDVmMDFha0Vicl8tMm43MVhOTndkYUFiUVZvRXJrUkwzdC1feEpaVTlsNWtSVkZ2a0xOcWFJRTFXR2lfNmctZ2tyWGpJVjhjdw?oc=5', 'f4c656faddb35a08ca1b2de86ecde464a086d30823a8ac30667fe05f8ec4890a', '2026-12-15 05:00:52', '2026-12-15 21:27:29'),
	(8, 'BUDIDAYA TAMBAK', 'Tambak Bandeng Pintar Binaan PLN UIK Tanjung Jati B Diakui BBPBAP Jepara sebagai Inovasi IoT Tambak', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'Radar Kudus', 'https://news.google.com/rss/articles/CBMi4gFBVV95cUxOOU9XckdjMlZwOHNZR1NDMXhFOEU4TjBUT3hNc3NITFU5SE5YY3RDMWY0NjltQ1Y0VU05U2ppZHJfRVFVZ0l1QUJfV3BaOFRwSjBRU3Z6U1FsbGtEOXU3VFgya2tvaGJJVWJtUV9IZ2VFRkZQWFQzdWxzSXBVOWhGRTZMWXVBXzF4Y0RXRUh2c0kzZHdqT1F1X2VNeGR5WXBaV2tDa0JZNE11RnZFWUg0WGZSaFRRLTB6WmF5NGstdEcyTGNDOFROOU41dW84cFdLczAyNWIxalVJU3A1U2swbEhR0gHnAUFVX3lxTE10OHFIT2NWRVd0bTR2SGdVZEVDQV9fdU1rQ0lzQ25JWU94WWlaQlFlbVByTEkzc2RZd0haWG9yTzltcEZFc1lVRnN1SDZ6OXNLZ3duMzVlY0RBN3JVeHNQSzVBVl9zeDZsbEwxZ3FDcExpVXBxRVlBWml4TUVmUUJPSlkwbGVSUlVsLXNzZ2R6WTRGbmF3dWtZQzA5cEtGZlNmajM1ZnVLQ3p6dThTYmM3akpiVUxlRUFVQVQ5dV90RW1iUW5iU18tbzlSaWVLMTMxVnBudTJWaGdzb0pTNjdOdXBTN1hxdw?oc=5', 'a4a25baf16aa23a71e2625ec1611c07fb6cd61be2b390c173e443505692b7a1d', '2026-12-09 16:42:18', '2026-12-15 21:27:29'),
	(9, 'BUDIDAYA TAMBAK', 'Terobosan Fantastis! Prabowo Mau Bangun 30 Ribu Tambak Ikan Setiap Desa pada 2027', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'usmtv.id', 'https://news.google.com/rss/articles/CBMihAFBVV95cUxNb2ppMDlQVWNmem9LSl9GY3NNbDZGWW5YZG1CQmU5UjhUUFFWbWgtQklRQzBCelkyRHhlSjBwRTZ2SWo0c2RUNWZBTDV0MXhFNTRQNlkzc2JuX05PLTEtOHdKSW5Bc3dRcFhKd3lTdHNFa3JqZG9Da0pocERtTUd3cjhLbzg?oc=5', 'c9909d5f708aa17b7ead5311c4eaa46eab165d3624189f0d4b17919f04248481', '2026-12-11 09:34:26', '2026-12-15 21:27:29'),
	(10, 'CUACA PERAIRAN KALTARA', 'BMKG Prakirakan Mayoritas Wilayah Indonesia Diguyur Hujan, Waspadai Gelombang Tinggi dan Banjir Rob', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'Aktual.com', 'https://news.google.com/rss/articles/CBMiugFBVV95cUxQQk92X1lrMjN1LXdacVRwbkJhYzlGZ0RPN21rc1VBYlpMZU5PVlZFN21NbzlwZFNSd040RTNXbHJnTkdBX2o5dkNnX2k3NlFfdGZUbi1CMS1MQUNLOEJFYVIwN1dTLXc1c3ZlUk1UUmdKWWpna3RIV2ZTbE9rTnUyV19hb0FsSVRVMjE3WEx3X3hRREpkaXdNejl2eHUzOGZFUzR4My1VbUdIM0RWQ09ORU1BUUNvWENISnc?oc=5', '2f2139e34405e962f929fc7a32131e3acaa975252753ad4889d839aab0f0e1e9', '2026-12-09 09:00:22', '2026-12-15 21:27:30'),
	(11, 'CUACA PERAIRAN KALTARA', 'BMKG Minta Waspada Peningkatan Gelombang hingga 2 Meter di Perairan Maluku Utara', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'Kalesang', 'https://news.google.com/rss/articles/CBMisgFBVV95cUxOcGtyMXA3S0NjZGVTWHl4c0stX3Y1RDRNYTVIeXdrSEp4LWU1OENvZXlBQjc2TmtZcWtKS2NFbWtxU1RnZ2J5c2RMaDg0UUg2WXdaT2JHZFNCWVN3Vk05MW5WRUNuREdUdXo5RTlRZGw0OTY0TlVldW1pOWlrdHZYeExWVlh5eExfRndTbUt0bHZndmVzSm0tcVE1Nm1xWmNmdzNhM2RyMkpJeXR1WEhlendn?oc=5', '9a713e9887ee5d9420769bc90dab988faad585f7faac9aedabc913d83fcb1053', '2026-12-13 08:53:18', '2026-12-15 21:27:30'),
	(12, 'CUACA PERAIRAN KALTARA', 'Prakiraan Cuaca Indonesia Sepekan Periode 11 – 17 Desember 2026: Waspada Potensi Hujan Signifikan Seiring Meluasnya Musim Hujan', 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.', NULL, 'BMKG', 'https://news.google.com/rss/articles/CBMihgJBVV95cUxQaEFydW1aV0F4TEFBM3NOdndLR09wTUtYY0RvUnJPcXVLbm1tTWV4S1QtaGg2cEV0d1dMcUI4Q3FtakoxWV9wdmxVNXdvX2l1QUhNSTc0eHFGbUc2dGUtSkl5MTZycTJ1dDhxQnA0c1J3enZQdC1lM1BrU2t5QWhqYXlkS3k2X1RwRWtqUjBPSmQ3V3lpaVlrbzN0VXN4N21JdmpMemdLWXBNZ09LblRJMmNkRkNYLUl2RnpuMkd5dWZWMjhUN2NHLTE4and0T08tSDkwdHRQUW1IM2R3V044YS01MG1sdUR2ZFJDMnQ0SGliTHdNWjMycE5hLWY0T3F1UktSN2V3?oc=5', '404b966e535edc706b5726437da7479b20af3a59bf83d747d910f9b44505f4b2', '2026-12-11 07:00:29', '2026-12-15 21:27:30');
/*!40000 ALTER TABLE `news` ENABLE KEYS */;

-- Dumping structure for table pemweb_m10.pencatatan
CREATE TABLE IF NOT EXISTS `pencatatan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `kolam_id` bigint(20) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `pakan_diberikan` decimal(10,2) NOT NULL,
  `sisa_pakan` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_pencatatan_kolam` (`kolam_id`),
  CONSTRAINT `fk_pencatatan_kolam` FOREIGN KEY (`kolam_id`) REFERENCES `kolam` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table pemweb_m10.pencatatan: ~4 rows (approximately)
/*!40000 ALTER TABLE `pencatatan` DISABLE KEYS */;
INSERT INTO `pencatatan` (`id`, `kolam_id`, `tanggal`, `pakan_diberikan`, `sisa_pakan`) VALUES
	(1, 1, '2026-10-01', 50.00, 5.00),
	(2, 2, '2026-10-02', 40.00, 2.50),
	(3, 1, '2026-10-03', 52.00, 1.50),
	(4, 2, '2026-10-03', 42.00, 0.50),
	(5, 3, '2026-12-07', 39.00, 9.00);
/*!40000 ALTER TABLE `pencatatan` ENABLE KEYS */;

-- Dumping structure for table pemweb_m10.pool_requests
CREATE TABLE IF NOT EXISTS `pool_requests` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `commodity` varchar(100) NOT NULL,
  `note` text NOT NULL,
  `requester` varchar(100) NOT NULL,
  `requester_role` varchar(50) NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Menunggu persetujuan',
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table pemweb_m10.pool_requests: ~0 rows (approximately)
/*!40000 ALTER TABLE `pool_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `pool_requests` ENABLE KEYS */;

-- Dumping structure for table pemweb_m10.users
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','owner','keeper') NOT NULL DEFAULT 'keeper',
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table pemweb_m10.users: ~3 rows (approximately)
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` (`id`, `nama`, `email`, `password_hash`, `role`, `created_at`) VALUES
	(1, 'Admin Tambak', 'admin@sijagatambak.local', '$2y$12$8S.Z9ARHjYVXGq.VtIsOmuqaITm2xGe9Cdz0rSjXffC9h1jMH76Ie', 'admin', '2026-12-07 15:52:53'),
	(2, 'Pemilik Tambak', 'owner@sijagatambak.local', '$2y$12$tbmy/gjIGBDTgOUvWArU9eXzGV9Oeyb1ZhL7.MyPok/ACrZvCKGGm', 'owner', '2026-12-07 15:52:53'),
	(3, 'Penjaga Tambak', 'keeper@sijagatambak.local', '$2y$12$rT5WJssJ3jah35KwvgoUqOAeL.TdW9UAD4kmBEbBGQpp4kyTsv.ea', 'keeper', '2026-12-07 15:52:54');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;

/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
