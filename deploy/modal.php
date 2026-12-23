<?php
// Served by the Hestia origin. Only the panel's own /login/ handles credentials.
if (!isset($state) || !preg_match('/^[a-f0-9]{64}$/D', $state)) {
    http_response_code(400);
    exit;
}
$nonce = bin2hex(random_bytes(16));
header("Content-Security-Policy: default-src 'none'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; style-src 'nonce-$nonce'; script-src 'nonce-$nonce'");
header("Referrer-Policy: origin");
?>
<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CleverDrop · HestiaCP</title>
<style nonce="<?= $nonce ?>">
:root{color-scheme:dark}body{margin:0;background:#282828;color:#eee;font:14px system-ui}
dialog{padding:0;width:min(660px,96vw);max-width:96vw;border:1px solid #494949;border-radius:6px;background:#282828;box-shadow:0 12px 48px #0006;overflow:hidden}
dialog::backdrop{background:radial-gradient(circle,#4d4d4d,#1f1f1f)}
header{display:flex;align-items:center;justify-content:space-between;padding:0 16px;height:42px;background:#414141}
a{color:inherit;font-size:23px;text-decoration:none}
iframe{width:100%;height:min(530px,calc(100dvh - 100px));border:0;display:block}
</style></head><body>
<dialog aria-label="CleverDrop · HestiaCP">
<header><b>CleverDrop · HestiaCP</b><a href="https://@HOST@/" aria-label="Close">×</a></header>
<iframe title="HestiaCP" src="/login/"></iframe>
</dialog>
<script nonce="<?= $nonce ?>">
const modal=document.querySelector('dialog')
modal.showModal()
modal.oncancel=()=>location.replace('https://@HOST@/')
window.addEventListener('message',event=>{
 if(event.origin===location.origin && event.source===document.querySelector('iframe').contentWindow && event.data==='cleverdrop-ready'){
   location.replace('/cleverdrop/?state=<?= $state ?>')
 }
})
</script>
<noscript><a href="/login/">HestiaCP</a></noscript></body></html>
