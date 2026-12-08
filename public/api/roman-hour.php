<?php
// The current Roman temporal hour for a GPS coordinate, computed as the app does
// (utils/romanTimeUtils.ts, calculateRomanTime):
//   - the moment is bracketed between a sunrise and the next sunset (or a sunset and
//     the next sunrise); that interval is split into 12 equal temporary hours,
//     numbered 1-12 from the opening event;
//   - day hours are "Prima Hora" ... "Duodecima Hora", night hours "Prima Hora
//     Noctis" ... "Duodecima Hora Noctis";
//   - when the sun does not rise or set (polar day/night) the app falls back to a
//     24 h day or night; the same fallback is used here, so valid input always
//     yields an hour.
//   GET ?lat=<float>&lng=<float>[&ts=<unix seconds>]
//     lat/lng default to the app's default location, Basilea (47.5632, 7.5744);
//     give both or neither. ts defaults to now. No other parameters are read.
//   Response 200: {"hour":1-12,"name":"..."}; 400/405/500: {"error":"..."}.
// Sunrise/sunset use the NOAA solar equations at a 90.833 degree zenith, the same
// horizon the app's astronomy-engine search uses (34' refraction + the sun's radius).
// No timezone is needed: the bracketing events depend only on lat/lng and the UTC
// instant; longitude alone anchors the mean-solar day that is searched. No state,
// no upstream calls.

ini_set('display_errors', '0');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

const DEFAULT_LAT = 47.5632; // App.tsx DEFAULT_LAT ("Basilea")
const DEFAULT_LNG = 7.5744;  // App.tsx DEFAULT_LNG
const DAY_SECONDS = 86400;
const HALF_DAY = 43200;
const ZENITH_DEG = 90.833; // sunrise/sunset horizon: refraction + solar semidiameter

const HOURS_DAY = [
    'Prima Hora', 'Secunda Hora', 'Tertia Hora', 'Quarta Hora', 'Quinta Hora',
    'Sexta Hora', 'Septima Hora', 'Octava Hora', 'Nona Hora', 'Decima Hora',
    'Undecima Hora', 'Duodecima Hora',
];
const HOURS_NIGHT = [
    'Prima Hora Noctis', 'Secunda Hora Noctis', 'Tertia Hora Noctis', 'Quarta Hora Noctis',
    'Quinta Hora Noctis', 'Sexta Hora Noctis', 'Septima Hora Noctis', 'Octava Hora Noctis',
    'Nona Hora Noctis', 'Decima Hora Noctis', 'Undecima Hora Noctis', 'Duodecima Hora Noctis',
];

function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_SLASHES);
    exit;
}

// UTC midnight of the mean-solar day that contains $now at longitude $lng.
function solar_day_start(int $now, float $lng): int {
    $solar = $now + (int) round($lng * 240); // 4 min per degree
    return (int) gmmktime(0, 0, 0, (int) gmdate('n', $solar), (int) gmdate('j', $solar), (int) gmdate('Y', $solar));
}

// Sunrise and sunset of one mean-solar day, as ['t' => unix seconds, 'type' => rise|set].
// With no rise/set (polar day/night) a full day or a noon-to-noon night is synthesized
// exactly as utils/solar.ts getSunTimes does: day = midnight to midnight - 1 s,
// night = both events at local mean noon.
function day_events(int $dayStart, float $lat, float $lng): array {
    $doy = (int) gmdate('z', $dayStart) + 1;
    $gamma = 2 * M_PI / 365 * ($doy - 1); // fractional year at local solar noon

    $eqtime = 229.18 * (0.000075
        + 0.001868 * cos($gamma) - 0.032077 * sin($gamma)
        - 0.014615 * cos(2 * $gamma) - 0.040849 * sin(2 * $gamma));
    $decl = 0.006918
        - 0.399912 * cos($gamma) + 0.070257 * sin($gamma)
        - 0.006758 * cos(2 * $gamma) + 0.000907 * sin(2 * $gamma)
        - 0.002697 * cos(3 * $gamma) + 0.00148 * sin(3 * $gamma); // radians

    $latR = deg2rad($lat);
    $cosHa = cos(deg2rad(ZENITH_DEG)) / (cos($latR) * cos($decl)) - tan($latR) * tan($decl);
    $midnight = (int) round($dayStart - $lng * 240); // the app's observer midnight

    if ($cosHa >= 1.0) { // always below the horizon: full night, noon to noon
        return [
            ['t' => $midnight + HALF_DAY, 'type' => 'rise'],
            ['t' => $midnight + HALF_DAY, 'type' => 'set'],
        ];
    }
    if ($cosHa <= -1.0) { // always above the horizon: full day, midnight to midnight - 1 s
        return [
            ['t' => $midnight, 'type' => 'rise'],
            ['t' => $midnight + DAY_SECONDS - 1, 'type' => 'set'],
        ];
    }

    $haDeg = rad2deg(acos($cosHa));
    $noonMin = 720.0 - 4.0 * $lng - $eqtime;
    $rise = (int) round($dayStart + ($noonMin - 4.0 * $haDeg) * 60);
    $set = (int) round($dayStart + ($noonMin + 4.0 * $haDeg) * 60);
    return [
        ['t' => $rise, 'type' => 'rise'],
        ['t' => $set, 'type' => 'set'],
    ];
}

// The event pair [current, next] that contains $now, with calculateRomanTime's ±12 h
// synthesis as a last resort.
function bracket(array $events, int $now): array {
    $n = count($events);
    for ($i = 0; $i < $n - 1; $i++) {
        if ($now >= $events[$i]['t'] && $now < $events[$i + 1]['t']) {
            return [$events[$i], $events[$i + 1]];
        }
    }
    if ($now < $events[0]['t']) {
        $first = $events[0];
        return [['t' => $first['t'] - HALF_DAY, 'type' => $first['type'] === 'rise' ? 'set' : 'rise'], $first];
    }
    $last = $events[$n - 1];
    return [$last, ['t' => $last['t'] + HALF_DAY, 'type' => $last['type'] === 'rise' ? 'set' : 'rise']];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($method !== 'GET') {
    fail(405, 'get only');
}

$latIn = $_GET['lat'] ?? null;
$lngIn = $_GET['lng'] ?? null;
if ($latIn === null && $lngIn === null) {
    $lat = DEFAULT_LAT;
    $lng = DEFAULT_LNG;
} elseif ($latIn === null || $lngIn === null) {
    fail(400, 'give lat and lng together, or neither');
} elseif (!is_string($latIn) || !is_string($lngIn) || !is_numeric($latIn) || !is_numeric($lngIn)) {
    fail(400, 'bad lat/lng');
} else {
    $lat = (float) $latIn;
    $lng = (float) $lngIn;
    if (!is_finite($lat) || !is_finite($lng) || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
        fail(400, 'lat must be -90..90 and lng -180..180');
    }
}

$tsIn = $_GET['ts'] ?? null;
if ($tsIn === null) {
    $now = time();
} elseif (!is_string($tsIn) || preg_match('/^-?\d{1,12}\z/', $tsIn) !== 1) {
    fail(400, 'bad ts');
} else {
    $now = (int) $tsIn;
}

try {
    $dayStart = solar_day_start($now, $lng);
    $events = [];
    for ($i = -2; $i <= 2; $i++) {
        $events = array_merge($events, day_events($dayStart + $i * DAY_SECONDS, $lat, $lng));
    }
    usort($events, function (array $a, array $b): int {
        return ($a['t'] <=> $b['t']) ?: (($a['type'] === 'rise' ? 0 : 1) <=> ($b['type'] === 'rise' ? 0 : 1));
    });
    [$current, $next] = bracket($events, $now);
    $span = $next['t'] - $current['t'];
    $hour = $span > 0 ? (int) floor(($now - $current['t']) / ($span / 12.0)) + 1 : 12;
    $hour = max(1, min(12, $hour));
    $name = ($current['type'] === 'rise' ? HOURS_DAY : HOURS_NIGHT)[$hour - 1];
} catch (Throwable $e) {
    error_log('roman-hour: ' . $e->getMessage());
    fail(500, 'calculation failed');
}

echo json_encode(['hour' => $hour, 'name' => $name], JSON_UNESCAPED_SLASHES);
