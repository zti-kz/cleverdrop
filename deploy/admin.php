<?php
// CleverDrop management. The privileged job uses only the fixed GitHub repository and independently verified release.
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
        <script nonce="<?= $nonce ?>">location.replace('/cleverdrop-admin/index.php?panel=1')</script>
        <?php else: ?>
        <p>Браузер скрывает адрес перехода внутри HestiaCP. Разрешите передачу Referer в пределах панели и повторите вход.</p>
        <?php endif; ?>
        <a href="/cleverdrop-admin/index.php?panel=1">Открыть управление CleverDrop</a></html>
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
function cdText($s){return htmlspecialchars($s, ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function cdTag($s){return is_string($s)&&preg_match('/^v\d{1,8}\.\d{1,8}\.\d{1,8}(-beta\.\d{1,8})?$/D',$s);}
$notesFile=$base."releases.json";
$notes=time()-(int)@filemtime($notesFile)<7200 ? json_decode((string)@file_get_contents($notesFile),true) : [];
$tags=array_values(array_filter(is_array($notes)?array_keys($notes):[],'cdTag'));
usort($tags,fn($a,$b)=>version_compare(substr($b,1),substr($a,1)));
$latest=$tags[0]??"";
$updates=array_filter($tags,fn($tag)=>cdTag($version)&&version_compare(substr($tag,1),substr($version,1),'>'));
$previous=str_starts_with($job,"changed:")?substr($job,8):"";
$changed=cdTag($previous);
if($changed && $previous===$latest){$latest="";$updates=[];}
$canStart=$version===""||!empty($updates);
$channel=trim((string)@file_get_contents("/opt/cleverdrop/CHANNEL"));
$commit=trim((string)@file_get_contents("/opt/cleverdrop/COMMIT"));
$channelAction=$_POST["channel"]??"";
$channelRequest=$version!=="" && in_array($channelAction,["test","stable"],true);
$pending=$_SESSION["cd_pending"]??null;
if($pending && time()-$pending["at"]>1300){unset($_SESSION["cd_pending"]);$pending=null;}
if ($_SERVER["REQUEST_METHOD"]==="POST"){
    if (!isset($_SESSION["cd_manage"]) || !is_string($_POST["cd_manage"]??null)
        || !hash_equals($_SESSION["cd_manage"],$_POST["cd_manage"]) ||
        !is_string($_POST["token"]??null) || !hash_equals($_SESSION["token"],$_POST["token"])
        || $job==="running" || $pending || (!$canStart&&!$channelRequest) ||
        ($_SESSION["cd_offer"]??null)!==[$version,$latest]) denyCD();
    unset($_SESSION["cd_manage"]);
    if (@file_put_contents($base."request",($channelRequest?$channelAction:($version?$latest:"start"))."\n",LOCK_EX)===false){http_response_code(503);exit;}
    $_SESSION["cd_pending"]=["from"=>$version,"to"=>($channelRequest?"":$latest),"at"=>time()];
    session_write_close();
    header("Location: /cleverdrop-admin/index.php?started=1",true,303);exit;
}
if ($_SERVER["REQUEST_METHOD"]!=="GET") denyCD();
$busy=$job==="running"||($pending && isset($_GET["started"]));
$success=false;
$failed=$changed||$job==="error";
if($pending&&!$busy){
    $success=$job==="done"&&cdTag($version)&&(!$pending["from"]||(!$pending["to"]||$pending["to"]===$version));
    if(!$success&&!$failed&&time()-$pending["at"]<15)$busy=true;
    else {unset($_SESSION["cd_pending"]);$failed=!$success;}
}
if($busy)header("Refresh: 3; url=/cleverdrop-admin/index.php");
if(!$busy&&!$success&&($canStart||$version)){
    $_SESSION["cd_manage"]=bin2hex(random_bytes(24));
    $_SESSION["cd_offer"]=[$version,$latest];
}
$nonce=bin2hex(random_bytes(16));
header("Content-Security-Policy: default-src 'none'; style-src 'nonce-$nonce'; script-src 'nonce-$nonce'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
?>
<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CleverDrop · HestiaCP</title>
<style nonce="<?= $nonce ?>">body{background:#282828;color:#eee;font:15px/1.6 system-ui}main{max-width:510px;margin:12vh auto;padding:28px;background:#333;border-radius:6px}input,button{display:block;box-sizing:border-box;width:100%;margin:12px 0;padding:10px;color:#fff;background:#222;border:1px solid #666}button{background:#155f79;cursor:pointer}a{color:#8cd7ff}h1{font-size:22px}strong{overflow-wrap:anywhere}
.track{overflow:hidden;height:7px;border-radius:8px;background:#202020;margin:0 0 18px}
.track::before{content:"";display:block;width:40%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#1daae2,#65e1c0);animation:slide 1.65s ease-in-out infinite alternate}
@keyframes slide{from{transform:translateX(0)}to{transform:translateX(150%)}}
@media(prefers-reduced-motion:reduce){.track::before{animation:none;width:100%}}
main{box-sizing:border-box;width:min(540px,96vw);box-shadow:0 12px 40px #0004}
h1{margin:0 0 12px}h2{font-size:16px}small{color:#c3c3c3}
.success{color:#70dfba}.failure{color:#ffbc87}
.action,button{display:block;text-align:center;text-decoration:none;background:#115b74;color:#fff;padding:10px;border:1px solid #4589a3;border-radius:4px;margin:16px 0 8px}
.action:hover,button:hover{background:#167496}
details{margin:15px 0}summary{cursor:pointer;color:#8cd7ff;padding:6px 0}.notes{max-height:36vh;overflow:auto;padding:14px;background:#292929;border-radius:4px;overflow-wrap:anywhere}
.notes p{white-space:pre-wrap;margin:4px 0 14px}
#seconds{font-variant-numeric:tabular-nums}
</style>
<main>
<h1>CleverDrop <?= cdText($version) ?></h1>
<?php if($busy): ?>
<p id="progressTitle" role="status"><?= $version?"Обновляем":"Устанавливаем" ?> CleverDrop. Пожалуйста, подождите…</p>
<div class="track" role="progressbar" aria-labelledby="progressTitle"></div>
<?php elseif($success): ?>
<p class="success" role="status">✓ <?= $pending["from"]?"Обновление завершено":"Установка завершена" ?></p>
<a class="action" id="return" href="https://@HOST@/?updated=<?= rawurlencode($version) ?>&amp;from=<?= rawurlencode($pending["from"]) ?>">Вернуться в CleverDrop</a>
<small>Автоматический переход через <span id="seconds">7</span> с.</small>
<script nonce="<?= $nonce ?>">
const link=document.getElementById('return'),counter=document.getElementById('seconds')
let remaining=7
const timer=setInterval(()=>{
    counter.textContent=--remaining
    if(!remaining){clearInterval(timer);location.replace(link.href)}
},1000)
link.onclick=e=>{e.preventDefault();clearInterval(timer);location.replace(link.href)}
</script>
<?php else: ?>
<?php if($changed): ?>
<p class="failure">Список релизов изменился. Установка <?= cdText($previous) ?> не началась.
<?= $latest && $updates ? "Проверьте изменения ниже и подтвердите новую версию." : (!$latest ? "Обновите страницу через несколько минут." : "") ?></p>
<?php elseif($failed): ?><p class="failure">Операция не завершена. Проверьте журнал cleverdrop-panel.service.</p><?php endif; ?>
<?php if(!$version): ?>
<p>Установка на свободном домене <strong>@HOST@</strong>. Настройте DNS и откройте порты 80 и 443.</p>
<?php elseif(!$latest||!cdTag($version)): ?>
<p>Не удалось проверить доступную версию. Проверка GitHub выполняется каждый час.</p>
<?php elseif(!$updates): ?>
<p class="success">✓ Установлена актуальная версия. Обновление не требуется.</p>
<?php else: ?>
<h2>Обновление до <?= cdText($latest) ?></h2>
<div class="notes"><?php foreach($updates as $tag): ?>
<strong><?= cdText($tag) ?></strong><p><?= cdText(trim($notes[$tag])?:"Для этой версии нет описания.") ?></p>
<?php endforeach; ?></div>
<p>Обновление перезапустит CleverDrop. Дождитесь завершения публикаций.</p>
<?php endif; ?>
<?php if($canStart): ?>
<form method="post" action="/cleverdrop-admin/index.php">
<input type="hidden" name="token" value="<?= cdText($_SESSION["token"]) ?>">
<input type="hidden" name="cd_manage" value="<?= cdText($_SESSION["cd_manage"]) ?>">
<button><?= $version?"Обновить до ".cdText($latest):"Установить CleverDrop" ?></button></form>
<?php endif; ?>
<?php if($version): ?>
<h2>Канал обновлений</h2>
<p><?= $channel==="test"?"Тестовая сборка":"Стабильный выпуск" ?>
<?= preg_match('/^[a-f0-9]{40}$/D',$commit)?" · ".cdText(substr($commit,0,8)):"" ?></p>
<p>Перед установкой сохраняются приложение и конфигурация. Тестовая сборка устанавливается из main.</p>
<form method="post" action="/cleverdrop-admin/index.php">
<input type="hidden" name="token" value="<?= cdText($_SESSION["token"]) ?>">
<input type="hidden" name="cd_manage" value="<?= cdText($_SESSION["cd_manage"]) ?>">
<button name="channel" value="test">Установить тестовую сборку</button>
<button name="channel" value="stable">Установить стабильный выпуск</button>
</form>
<?php endif; ?>
<?php if($tags && $version): ?>
<details><summary>История релизов GitHub (<?= count($tags) ?>)</summary>
<div class="notes"><?php foreach($tags as $tag): ?>
<strong><a href="https://github.com/zti-kz/cleverdrop/releases/tag/<?= cdText($tag) ?>" target="_blank" rel="noopener"><?= cdText($tag) ?></a><?= $tag===$version?" · Установлена":"" ?></strong>
<p><?= cdText(trim($notes[$tag])?:"Для этой версии нет описания.") ?></p>
<?php endforeach; ?></div></details>
<?php endif; ?>
<?php if($version): ?><a class="<?= $canStart?'':'action' ?>" href="https://@HOST@/">Вернуться в CleverDrop</a>
<?php else: ?><a href="/">Вернуться в HestiaCP</a><?php endif; ?>
<?php endif; ?></main></html>
