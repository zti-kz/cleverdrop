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
:root{color-scheme:dark;background:#282828}
body{margin:0;overflow:hidden}
/* Give Hestia the real viewport so its own responsive login card is the only panel. */
dialog{position:fixed;inset:0;margin:0;padding:0;border:0;max-width:none;max-height:none;
       width:100%;height:100%;height:100dvh;background:#282828;overflow:hidden}
dialog::backdrop{background:#282828}
iframe{display:block;border:0;width:100%;height:100%}
</style></head><body>
<dialog aria-label="CleverDrop · HestiaCP">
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
