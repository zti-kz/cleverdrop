<?php
// CleverDrop management. The privileged job accepts no arguments from HTTP.
header("Cache-Control: no-store");
header("Referrer-Policy: same-origin");
session_start();
function denyCD() { http_response_code(403); exit; }
if (empty($_SESSION["user"]) || empty($_SESSION["VERSION"])) {
    $_SESSION["request_uri"]="/cleverdrop-admin/";
    session_write_close();
    header("Location: /login/",true,303);exit;
}
if (($_SESSION["userContext"]??"")!=="admin" || !empty($_SESSION["look"]) ||
    $_SESSION["user"]!=="@ADMIN@" || empty($_SESSION["token"])) denyCD();
// Hestia requires an in-panel referrer for protected GETs. The landing
// document exposes no management data and can only open the fixed panel URL.
if ($_SERVER["REQUEST_METHOD"]==="GET") {
    $ref=parse_url($_SERVER["HTTP_REFERER"]??"");
    $origin=($ref["host"]??"").(isset($ref["port"])?":".$ref["port"]:"");
    if (!$origin || strcasecmp($origin,$_SERVER["HTTP_HOST"]??"")!==0) {
        session_write_close();
        $nonce=bin2hex(random_bytes(16));
        header("Content-Security-Policy: default-src 'none'; script-src 'nonce-$nonce'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
        ?>
        <!doctype html><html lang="ru"><meta charset="utf-8">
        <meta name="color-scheme" content="dark"><meta name="referrer" content="same-origin">
        <title>CleverDrop · HestiaCP</title>
        <?php if (!isset($_GET["panel"])): ?>
        <script nonce="<?= $nonce ?>">location.replace('/cleverdrop-admin/?panel=1')</script>
        <?php else: ?>
        <p>Браузер скрывает адрес перехода внутри HestiaCP. Разрешите передачу Referer в пределах панели и повторите вход.</p>
        <?php endif; ?>
        <a href="/cleverdrop-admin/?panel=1">Открыть управление CleverDrop</a></html>
        <?php
        exit;
    }
}
session_write_close();
$TAB="SERVER";
require $_SERVER["DOCUMENT_ROOT"]."/inc/main.php";
if (($read_only??true) || !empty($_SESSION["look"]) || ($_SESSION["userContext"]??"")!=="admin"
    || ($_SESSION["user"]??"")!=="@ADMIN@") denyCD();
$base="/opt/cleverdrop-panel/";
$version=trim((string)@file_get_contents("/opt/cleverdrop/VERSION"));
$job=trim((string)@file_get_contents($base."status"));
if ($_SERVER["REQUEST_METHOD"]==="POST"){
    if (!isset($_SESSION["cd_manage"]) || !is_string($_POST["cd_manage"]??null)
        || !hash_equals($_SESSION["cd_manage"],$_POST["cd_manage"]) ||
        !is_string($_POST["token"]??null) || !hash_equals($_SESSION["token"],$_POST["token"])
        || $job==="running") denyCD();
    unset($_SESSION["cd_manage"]);
    if (@file_put_contents($base."request","start\n",LOCK_EX)===false){http_response_code(503);exit;}
    session_write_close();
    header("Location: /cleverdrop-admin/?started=1",true,303);exit;
}
if ($_SERVER["REQUEST_METHOD"]!=="GET") denyCD();
$_SESSION["cd_manage"]??=bin2hex(random_bytes(24));
$nonce=bin2hex(random_bytes(16));
header("Content-Security-Policy: default-src 'none'; style-src 'nonce-$nonce'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
$busy=$job==="running" || isset($_GET["started"]);
if ($busy) header("Refresh: 5; url=/cleverdrop-admin/");
$labels=["done"=>"Операция завершена", "error"=>"Ошибка. Проверьте журнал cleverdrop-panel.service", "running"=>"Выполняется…"];
?>
<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CleverDrop · HestiaCP</title>
<style nonce="<?= $nonce ?>">body{background:#282828;color:#eee;font:15px/1.6 system-ui}main{max-width:510px;margin:12vh auto;padding:28px;background:#333;border-radius:6px}input,button{display:block;box-sizing:border-box;width:100%;margin:12px 0;padding:10px;color:#fff;background:#222;border:1px solid #666}button{background:#155f79;cursor:pointer}a{color:#8cd7ff}h1{font-size:22px}strong{overflow-wrap:anywhere}
.track{overflow:hidden;height:7px;border-radius:8px;background:#202020;margin:0 0 18px}
.track::before{content:"";display:block;width:40%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#1daae2,#65e1c0);animation:slide 1.65s ease-in-out infinite alternate}
@keyframes slide{from{transform:translateX(0)}to{transform:translateX(150%)}}
@media(prefers-reduced-motion:reduce){.track::before{animation:none;width:100%}}
</style>
<main><a href="/">← HestiaCP</a><h1>CleverDrop · <?= htmlspecialchars($version) ?></h1>
<?php if($busy): ?>
<p id="progressTitle" role="status"><?= $version?"Обновляем":"Устанавливаем" ?> CleverDrop. Пожалуйста, подождите…</p>
<div class="track" role="progressbar" aria-labelledby="progressTitle"></div>
<?php else: ?>
<p><?= $labels[$job]??"" ?></p>
<p><?= $version?"Обновление до последнего релиза GitHub перезапустит CleverDrop. Дождитесь окончания публикаций.":"Установка выполняется на свободном домене. Настройте DNS и откройте порты 80 и 443." ?></p>
<form method="post" action="/cleverdrop-admin/">
<input type="hidden" name="token" value="<?= htmlspecialchars($_SESSION["token"],ENT_QUOTES) ?>">
<input type="hidden" name="cd_manage" value="<?= htmlspecialchars($_SESSION["cd_manage"],ENT_QUOTES) ?>">
<p><strong>@HOST@</strong></p>
<button><?= $version?"Обновить CleverDrop":"Установить CleverDrop" ?></button></form>
<?php endif; if($version): ?><a href="https://@HOST@/">Открыть CleverDrop ↗</a><?php endif; ?></main></html>
