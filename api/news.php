<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Makassar');
header('Content-Type: application/json; charset=utf-8');

require_once dirname(__DIR__) . '/src/Database.php';
require_once dirname(__DIR__) . '/src/AuthHelper.php';

try {
    $pdo = Database::connect();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    $fetchRss = static function (string $url): ?SimpleXMLElement {
        $context = stream_context_create([
            'http' => [
                'timeout' => 8,
                'header' => "Accept: application/rss+xml, application/xml, text/xml\r\nAccept-Language: id-ID,id;q=0.9\r\n",
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
            ]
        ]);
        $raw = @file_get_contents($url, false, $context);
        if ($raw === false) return null;

        libxml_use_internal_errors(true);
        $xml = simplexml_load_string($raw);
        return ($xml !== false && isset($xml->channel->item)) ? $xml : null;
    };

    $extractRealUrl = static function (string $link): string {
        $parts = parse_url($link);
        if (!empty($parts['query'])) {
            parse_str($parts['query'], $qs);
            if (!empty($qs['url']) && str_starts_with($qs['url'], 'http')) {
                return $qs['url'];
            }
        }
        return $link;
    };

    $extractImage = static function (SimpleXMLElement $item, string $articleUrl): string {
        $newsNs = $item->children('http://www.bing.com/news/search');
        if (isset($newsNs->Image)) {
            $u = trim((string) $newsNs->Image);
            if (str_starts_with($u, 'http')) return $u;
        }
        if (isset($item->enclosure['url'])) {
            $u = trim((string) $item->enclosure['url']);
            if (str_starts_with($u, 'http')) return $u;
        }
        $media = $item->children('http://search.yahoo.com/mrss/');
        if (isset($media->content['url'])) {
            $u = trim((string) $media->content['url']);
            if (str_starts_with($u, 'http')) return $u;
        }
        if (isset($media->thumbnail['url'])) {
            $u = trim((string) $media->thumbnail['url']);
            if (str_starts_with($u, 'http')) return $u;
        }
        $contentNs = $item->children('http://purl.org/rss/1.0/modules/content/');
        $htmlBlob = (string) $item->description . ' ' . (string) ($contentNs->encoded ?? '');
        if (preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', $htmlBlob, $m)) {
            $u = html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            if (str_starts_with($u, 'http')) return $u;
        }

        if (!str_contains($articleUrl, 'news.google.com/')) {
            $context = stream_context_create([
                'http' => [
                    'method' => 'GET',
                    'timeout' => 3,
                    'follow_location' => 1,
                    'max_redirects' => 3,
                    'header' => "Accept: text/html\r\n",
                    'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
                ]
            ]);
            $html = @file_get_contents($articleUrl, false, $context, 0, 45000);
            if (is_string($html) && $html !== '') {
                if (
                    preg_match('/<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $og) ||
                    preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']/i', $html, $og) ||
                    preg_match('/<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $og)
                ) {
                    $u = html_entity_decode(trim($og[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
                    if (str_starts_with($u, 'http')) return $u;
                }
            }
        }

        return '';
    };

    $isTopicRelevant = static function (string $title, string $desc): bool {
        $text = mb_strtolower($title . ' ' . $desc);

        // Kelompok 1: Kesehatan air tambak, kesehatan hewan tambak, budidaya udang & bandeng
        $pondKeywords = [
            'tambak', 'udang', 'vaname', 'bandeng', 'akuakultur',
            'budidaya udang', 'budidaya bandeng', 'budidaya ikan',
            'kualitas air tambak', 'penyakit udang', 'penyakit ikan',
            'kesehatan ikan', 'kesehatan udang', 'probiotik', 'benur',
            'pakan udang', 'pakan ikan', 'salinitas', 'biosekuriti'
        ];
        foreach ($pondKeywords as $kw) {
            if (str_contains($text, $kw)) {
                return true;
            }
        }

        // Kelompok 2: Cuaca / perairan khusus wilayah Tarakan atau Kalimantan Utara
        $hasRegion = str_contains($text, 'tarakan') || str_contains($text, 'kalimantan utara') || str_contains($text, 'kaltara');
        $weatherMarineKeywords = ['cuaca', 'bmkg', 'perairan', 'gelombang', 'pesisir', 'hujan', 'angin kencang', 'pasang surut', 'nelayan', 'laut'];
        if ($hasRegion) {
            foreach ($weatherMarineKeywords as $wkw) {
                if (str_contains($text, $wkw)) {
                    return true;
                }
            }
        }

        return false;
    };

    $syncNewsToMysql = static function (PDO $pdo) use ($fetchRss, $extractRealUrl, $extractImage, $isTopicRelevant): array {
        // Hapus berita dari tahun sebelum tahun berjalan
        $pdo->exec("DELETE FROM news WHERE YEAR(published_at) < YEAR(CURDATE())");

        // Multi-sumber spesifik: Kesehatan air tambak, kesehatan udang & bandeng, serta cuaca perairan Tarakan/Kaltara
        $sources = [
            [
                'url' => 'https://www.bing.com/news/search?q=' . urlencode('kualitas air tambak udang vaname salinitas pH') . '&setlang=id&cc=ID&format=rss',
                'defaultSource' => 'Portal Akuakultur',
                'category' => 'KESEHATAN AIR TAMBAK',
                'maxItems' => 3,
                'isBing' => true,
                'isGoogle' => false
            ],
            [
                'url' => 'https://www.bing.com/news/search?q=' . urlencode('kesehatan udang vaname ikan bandeng penyakit tambak probiotik') . '&setlang=id&cc=ID&format=rss',
                'defaultSource' => 'Portal Perikanan',
                'category' => 'KESEHATAN HEWAN TAMBAK',
                'maxItems' => 3,
                'isBing' => true,
                'isGoogle' => false
            ],
            [
                'url' => 'https://www.bing.com/news/search?q=' . urlencode('budidaya tambak udang vaname ikan bandeng Indonesia') . '&setlang=id&cc=ID&format=rss',
                'defaultSource' => 'Portal Akuakultur',
                'category' => 'UDANG & BANDENG',
                'maxItems' => 3,
                'isBing' => true,
                'isGoogle' => false
            ],
            [
                'url' => 'https://www.bing.com/news/search?q=' . urlencode('cuaca perairan Tarakan Kalimantan Utara BMKG gelombang') . '&setlang=id&cc=ID&format=rss',
                'defaultSource' => 'Info Cuaca Kaltara',
                'category' => 'CUACA PERAIRAN TARAKAN',
                'maxItems' => 3,
                'isBing' => true,
                'isGoogle' => false
            ],
            [
                'url' => 'https://news.google.com/rss/search?q=' . urlencode('(tambak udang OR ikan bandeng OR kualitas air tambak) when:14d') . '&hl=id&gl=ID&ceid=ID:id',
                'defaultSource' => 'Google News',
                'category' => 'BUDIDAYA TAMBAK',
                'maxItems' => 4,
                'isBing' => false,
                'isGoogle' => true
            ],
            [
                'url' => 'https://news.google.com/rss/search?q=' . urlencode('(cuaca perairan Tarakan OR BMKG Tarakan OR gelombang Kalimantan Utara) when:14d') . '&hl=id&gl=ID&ceid=ID:id',
                'defaultSource' => 'Google News Kaltara',
                'category' => 'CUACA PERAIRAN KALTARA',
                'maxItems' => 4,
                'isBing' => false,
                'isGoogle' => true
            ],
            [
                'url' => 'https://www.antaranews.com/rss/ekonomi.xml',
                'defaultSource' => 'ANTARA News',
                'category' => 'PERIKANAN NASIONAL',
                'maxItems' => 2,
                'isBing' => false,
                'isGoogle' => false
            ],
            [
                'url' => 'https://www.mongabay.co.id/category/kelautan/feed/',
                'defaultSource' => 'Mongabay Kelautan',
                'category' => 'PESISIR & AKUAKULTUR',
                'maxItems' => 2,
                'isBing' => false,
                'isGoogle' => false
            ]
        ];

        $stmt = $pdo->prepare("
            INSERT IGNORE INTO news (category, title, description, image_url, source, url, url_hash, published_at)
            VALUES (:category, :title, :description, :image_url, :source, :url, :url_hash, :published_at)
        ");

        $now = time();
        $cutoff7Days = $now - (7 * 86400);
        $cutoff30Days = $now - (30 * 86400);
        $cutoffThisYear = strtotime(date('Y') . '-01-01 00:00:00');

        $inserted = 0;
        $totalKept = 0;

        foreach ([$cutoff7Days, $cutoff30Days, $cutoffThisYear] as $minTimestamp) {
            if ($totalKept >= 12) break;

            foreach ($sources as $src) {
                if ($totalKept >= 12) break;

                $xml = $fetchRss($src['url']);
                if ($xml === null) continue;

                $keptFromThisSource = 0;
                foreach ($xml->channel->item as $item) {
                    if ($keptFromThisSource >= $src['maxItems'] || $totalKept >= 12) break;

                    $rawPub = trim((string) $item->pubDate);
                    $ts = $rawPub !== '' ? strtotime($rawPub) : $now;
                    if (!$ts) $ts = $now;
                    if ($ts < $minTimestamp) continue;

                    $rawTitle = trim((string) $item->title);
                    $rawLink = trim((string) $item->link);
                    if ($rawTitle === '' || $rawLink === '') continue;

                    $realUrl = $extractRealUrl($rawLink);
                    if (!str_starts_with($realUrl, 'http')) continue;

                    $title = $rawTitle;
                    $sourceName = $src['defaultSource'];

                    if ($src['isGoogle'] && str_contains($rawTitle, ' - ')) {
                        $parts = explode(' - ', $rawTitle);
                        $sourceName = trim(array_pop($parts));
                        $title = trim(implode(' - ', $parts));
                    } elseif ($src['isBing']) {
                        $newsNs = $item->children('http://www.bing.com/news/search');
                        $bingSource = trim((string) ($newsNs->Source ?? ''));
                        if ($bingSource !== '') {
                            $sourceName = $bingSource;
                        } else {
                            $host = parse_url($realUrl, PHP_URL_HOST) ?: $src['defaultSource'];
                            $sourceName = preg_replace('/^www\./', '', $host);
                        }
                    }

                    $desc = trim(html_entity_decode(strip_tags((string) $item->description), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
                    $desc = preg_replace('/\s+/', ' ', $desc);
                    if ($desc === '' || str_starts_with($desc, $title)) {
                        $desc = 'Informasi terkini seputar kesehatan air tambak, budidaya udang dan bandeng, serta prakiraan cuaca perairan Tarakan dan Kalimantan Utara.';
                    }

                    if (!$isTopicRelevant($title, $desc)) continue;

                    $imageUrl = $extractImage($item, $realUrl);
                    $publishedAt = date('Y-m-d H:i:s', min($ts, $now));

                    $stmt->execute([
                        ':category' => $src['category'],
                        ':title' => mb_substr($title, 0, 250),
                        ':description' => mb_substr($desc, 0, 190),
                        ':image_url' => $imageUrl !== '' ? $imageUrl : null,
                        ':source' => mb_substr($sourceName, 0, 100),
                        ':url' => $realUrl,
                        ':url_hash' => hash('sha256', $realUrl),
                        ':published_at' => $publishedAt,
                    ]);

                    if ($stmt->rowCount() > 0) $inserted++;
                    $keptFromThisSource++;
                    $totalKept++;
                }
            }
        }

        return ['inserted' => $inserted, 'fallback' => false, 'error' => null];
    };

    if ($method === 'GET') {
        $forceSync = isset($_GET['sync']) && $_GET['sync'] === '1';
        $meta = $pdo->query("SELECT COUNT(*) AS total, MAX(created_at) AS last_sync FROM news")->fetch(PDO::FETCH_ASSOC);

        $isEmpty = ((int) ($meta['total'] ?? 0)) === 0;
        $lastSyncDate = !empty($meta['last_sync']) ? date('Y-m-d', strtotime($meta['last_sync'])) : '';
        $isNewDay = $lastSyncDate !== date('Y-m-d');
        $isStale = empty($meta['last_sync']) || (strtotime($meta['last_sync']) < (time() - 6 * 3600));

        if ($forceSync || $isEmpty || $isNewDay || $isStale) {
            $syncNewsToMysql($pdo);
        }

        $items = $pdo->query("
            SELECT id, category, title, description, image_url AS imageUrl, source, url, published_at AS publishedAt
            FROM news
            ORDER BY published_at DESC, id DESC
            LIMIT 12
        ")->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'fallback' => false,
            'warning' => null,
            'items' => $items
        ]);
        exit;
    }

    if ($method === 'POST') {
        requireLogin();
        requireRole(['admin']);
        verifyCsrfToken();

        $res = $syncNewsToMysql($pdo);
        echo json_encode([
            'success' => true,
            'message' => "Sinkronisasi harian selesai ({$res['inserted']} berita baru masuk ke MySQL)."
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method tidak diizinkan']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Terjadi kesalahan saat memproses berita']);
}