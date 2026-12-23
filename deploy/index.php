<?php
// CleverDrop SSO. The installer replaces both placeholders.
$TAB = "WEB";
require $_SERVER["DOCUMENT_ROOT"] . "/inc/main.php";
$state = $_GET["state"] ?? "";
$login = $_SESSION["user"] ?? "";
if ($read_only || !empty($_SESSION["look"]) || !is_string($state) ||
    !preg_match('/^[0-9a-f]{64}$/D', $state) ||
    !preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/D', $login)) {
    http_response_code(403);
    exit;
}
$signature = hash_hmac('sha256', $state . "." . $login, '@KEY@');
header("Cache-Control: no-store");
header("Referrer-Policy: no-referrer");
header("Location: https://@HOST@/#" . $login . "." . $signature, true, 303);
exit;
