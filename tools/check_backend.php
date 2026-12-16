<?php
// Self-check for the quote server code. Uses a temporary folder, sends no email and contacts nothing. Run from anywhere:  php tools/check_backend.php
$dir = sys_get_temp_dir() . '/ffc-check-' . getmypid(); mkdir($dir);
foreach (['CACHE_DIR' => $dir, 'BOT_GUARD' => 'off', 'ADMIN_KEY' => 'check', 'MAIL_TO' => 'team@example.com', 'MAIL_FROM' => 'site@example.com', 'CUSTOMER_CONFIRMATION' => 'on'] as $k => $v) putenv("$k=$v");
define('FFC_PRIVATE', realpath(__DIR__ . '/../ffc-private'));
require FFC_PRIVATE . '/core.php';
register_shutdown_function(function () use ($dir) { foreach (array_merge(glob($dir . '/*.*'), glob($dir . '/locks/*'), [$dir . '/.htaccess']) as $f) @unlink($f); @rmdir($dir . '/locks'); @rmdir($dir); });
$bad = 0;
function ok($what, $pass) { global $bad; echo $pass ? 'ok    ' : 'FAIL  ', $what, "\n"; if (!$pass) $bad++; }
function status_of($fn) { try { $fn(); return 0; } catch (ApiError $e) { return $e->status; } }
function fields($t) { $r = trip_check($t); return $r ? implode(',', $r['fields']) : ''; }

$who = ['first' => 'Test', 'last' => 'Person', 'email' => 'test@example.com', 'phone' => '+12125550106'];
$trip = ['from' => 'New York (JFK)', 'to' => 'London (LHR)', 'via' => ['Paris (CDG)'], 'cabin' => 'First class', 'type' => 'Multi-city', 'adults' => 2, 'children' => 1, 'dep' => '2027-02-15', 'ret' => '2027-03-24'];

// Passengers and route
ok('a possible trip passes', fields($trip) === '');
ok('a trip with no passenger count passes (advisor and assistant requests)', fields(['from' => 'A', 'to' => 'B']) === '');
ok('8 adults and 3 children is refused, not trimmed', fields(['adults' => 8, 'children' => 3] + $trip) === 'passengers');
ok('10 adults is refused', fields(['adults' => 10, 'children' => 0] + $trip) === 'adults');
ok('children without an adult is refused', fields(['adults' => 0, 'children' => 2] + $trip) === 'adults');
ok('9 children is refused', strpos(fields(['children' => 9] + $trip), 'children') !== false);
ok('1.5 adults is refused', fields(['adults' => 1.5, 'children' => 0] + $trip) === 'adults');
ok('JFK to JFK is refused, whatever the city is called', fields(['to' => 'NYC Kennedy (JFK)', 'via' => []] + $trip) === 'route');
ok('the same airport twice in a row later on is refused', fields(['via' => ['London (LHR)']] + $trip) === 'route');
ok('coming back to the first airport is fine', fields(['via' => ['New York (JFK)']] + $trip) === '');
ok('a sixth destination is refused, not dropped', fields(['via' => ['A', 'B', 'C', 'D', 'E']] + $trip) === 'route');

// Saving, repeating and marking as sent
$a = q_create(['ref' => 'FFC-ABCDEFGH', 'trip' => $trip, 'contact' => $who]);
$b = q_create(['ref' => 'FFC-ABCDEFGH', 'trip' => ['adults' => 3] + $trip, 'contact' => $who]);
ok('repeating a create before it was sent gives the same record, corrected', $b['ref'] === $a['ref'] && $b['trip']['adults'] === 3 && count(cload('requests.json')) === 1);
$c = q_create(['ref' => 'FFC-ABCDEFGH', 'trip' => $trip, 'contact' => ['email' => 'other@example.com'] + $who]);
$y = status_of(function () use ($trip, $who) { q_create(['ref' => 'FFC-ABCDEFGH', 'trip' => $trip, 'contact' => $who]); });
ok('a delayed copy of the first version never undoes the correction', $y === 409 && q_find('FFC-ABCDEFGH')['trip']['adults'] === 3);
ok('someone else asking for a taken ID gets a new one', $c['ref'] !== $a['ref'] && q_find($a['ref'])['contact']['email'] === $who['email']);
ok('a new request is unsent', qOut(q_find($a['ref']))['unsent'] === true);
q_sent($a['ref'], q_find($a['ref'])['updated']);
ok('after the email it is sent', qOut(q_find($a['ref']))['unsent'] === false);
$old = q_find($a['ref'])['updated']; q_update($a['ref'], ['trip' => $trip]); q_sent($a['ref'], $old);
ok('a change made while the email goes out stays unsent', qOut(q_find($a['ref']))['unsent'] === true);
ok('a change after sending is marked as a change', qOut(q_find($a['ref']))['change'] === true && qOut(q_find($c['ref']))['change'] === false);
ok('an edit from an out-of-date page is refused', status_of(function () use ($a, $old, $trip) { q_update($a['ref'], ['updated' => $old, 'trip' => $trip]); }) === 409);
ok('two saves in the same millisecond get different versions', q_find($a['ref'])['updated'] > $old);
$z = q_create(['ref' => 'FFC-ZZZZZZZZ', 'trip' => $trip, 'contact' => $who]); q_update($z['ref'], ['trip' => ['adults' => 5] + $trip]);
$y = status_of(function () use ($trip, $who) { q_create(['ref' => 'FFC-ZZZZZZZZ', 'trip' => $trip, 'contact' => $who]); });
ok('a late copy of the first try never undoes an edit, and is told so', $y === 409 && q_find($z['ref'])['trip']['adults'] === 5);
$y = q_create(['ref' => 'FFC-ZZZZZZZZ', 'trip' => ['adults' => 1] + $trip, 'contact' => $who]);
ok('different details after an edit become a new request', $y['ref'] !== $z['ref'] && q_find($z['ref'])['trip']['adults'] === 5);
$v = q_find($z['ref'])['updated']; q_update($z['ref'], ['message' => 'B']); q_sent($z['ref'], $v); $x = qOut(q_find($z['ref']));
ok('a change saved during the first email is unsent, and counts as a change', $x['unsent'] && $x['change']);
ok('JFK and New York (JFK) are the same airport', fields(['to' => 'jfk', 'via' => []] + $trip) === 'route');
ok('only one sender at a time', hold('t') && !hold('t', 0)); touch("$dir/locks/t.hold", time() - 2 * 86400); qpurge();
ok('the clean-up does not let a second sender in', !hold('t', 0));
let_go('t'); ok('once let go, the next sender gets in', hold('t', 0));
$v = q_find($z['ref'])['updated'];
ok('a cut-off send is remembered, and a failed one is not', !q_try($z['ref'], $v, true) && q_try($z['ref'], $v, true) && qOut(q_find($z['ref']))['maybe'] && q_try($z['ref'], $v, false) && !q_try($z['ref'], $v, false));
ok('a version saved meanwhile is not marked as being sent', status_of(function () use ($z, $v) { q_update($z['ref'], ['message' => 'C']); q_try($z['ref'], $v, true); }) === 409 && !qOut(q_find($z['ref']))['maybe']);
ok('the team copy says when it may be a second one', strpos(quote_mail(['trip' => $trip, 'contact' => $who, 'again' => true], 'FFC-ABCDEFGH', null)['text'], 'You may already have this email') !== false);

// The two emails
$p = ['trip' => $trip, 'contact' => $who, 'kind' => 'new', 'consent' => false, 'localTime' => 'LOCALTIME', 'tz' => 'Zone/Secret', 'env' => ['tz' => 'Zone/Secret']];
$m = quote_mail($p, $a['ref'], null); $cm = confirm_mail($p, $a['ref']);
ok('the advisor email has every stop and the return', strpos($m['text'], 'New York (JFK) > London (LHR) > Paris (CDG)') !== false && strpos($m['text'], '24 Mar 2027') !== false);
ok('the visitor email has the multi-city return, in text and HTML', preg_match('/Return: .*24/', $cm['text']) && preg_match('/>Return<.{0,300}24/s', $cm['html']));
ok('time and time zone are withheld without consent', !preg_match('/LOCALTIME|Zone.Secret/', $m['text'] . $m['html']));
$m = quote_mail(['consent' => true] + $p, $a['ref'], ['ip' => '', 'place' => '']);
ok('and included with consent', strpos($m['text'], 'LOCALTIME (Zone/Secret)') !== false);

// The store: busy, then damaged
$before = file_get_contents("$dir/requests.json");
$h = fopen("$dir/requests.json.lock", 'c'); flock($h, LOCK_EX); $h2 = fopen("$dir/limits.json.lock", 'c'); flock($h2, LOCK_EX);
ok('a busy store answers 503 and nothing is written', status_of(function () use ($a) { q_update($a['ref'], ['message' => 'x']); }) === 503 && file_get_contents("$dir/requests.json") === $before);
ok('a busy counter does not stop the visitor', limit_hit('check', 5, 1000) === true);
flock($h, LOCK_UN); flock($h2, LOCK_UN);
file_put_contents("$dir/requests.json", substr($before, 0, 100)); touch("$dir/requests.json", time() - 300 * 86400);
ok('the clean-up leaves a damaged store alone', status_of('qpurge') === 503 && !store_damaged('requests.json'));
ok('a damaged store says try again, not unknown reference', status_of(function () use ($a) { q_find($a['ref']); }) === 503);
$d = q_create(['trip' => $trip, 'contact' => $who]); $kept = glob("$dir/requests.json.damaged-*");
ok('a damaged store is set aside untouched and new requests still save', q_find($d['ref']) && $kept && file_get_contents($kept[0]) === substr($before, 0, 100));

// The daily fare-search limit: 300 stay for visitors
$use = function ($n, $src, $back = false) { file_put_contents(cdir() . '/throttle.json', json_encode(['d' => day_et(), 'n' => $n, 'by' => []])); return duffel_slots(microtime(true) + 60, 2, $src, $back); };
ok('background searches run up to 700 of 1,000', is_array($use(698, 'refresh')) && is_array($use(698, 'prices')));
ok('then the refresh, price lookups and their retries all stop', $use(699, 'refresh') === 'share' && $use(699, 'prices') === 'share' && $use(699, 'retry', true) === 'share');
ok('and visitors can still use the last 300', is_array($use(998, 'visitor')) && $use(999, 'visitor') === 'cap');

// Two downloads at once (also exercises the PHP 7.4 / 8 handle difference)
$r = http_multi(['x' => ['url' => 'file:///nope'], 'y' => ['url' => 'http://127.0.0.1:9/', 'timeout' => 2]]);
ok('two failed downloads are both reported', count($r) === 2 && $r['x']['error'] && $r['y']['error']);

echo $bad ? "\n$bad FAILED\n" : "\nall passed\n";
exit($bad ? 1 : 0);
