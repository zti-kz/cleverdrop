<?php
// CleverDrop SSO. Keep the return path fixed, never accept a redirect URL.
// Never change the panel session to match an owner selected in CleverDrop.
if (isset($_GET["files"])) {
    header("Cache-Control: no-store");
    header("Referrer-Policy: no-referrer");
    session_start();
    $expected = $_GET["files"];
    $active = !empty($_SESSION["look"]) ? $_SESSION["look"] : ($_SESSION["user"] ?? "");
    $protected = ($_SESSION["userContext"] ?? "") === "admin"
        && !empty($_SESSION["look"]) && $_SESSION["look"] === ($_SESSION["ROOT_USER"] ?? "")
        && ($_SESSION["POLICY_SYSTEM_PROTECTED_ADMIN"] ?? "") === "yes";
    if (!is_string($expected) || !preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/D', $expected)
        || empty($_SESSION["user"]) || empty($_SESSION["VERSION"]) || $active !== $expected
        || (!empty($_SESSION["look"]) && ($_SESSION["userContext"] ?? "") !== "admin")
        || $protected || ($_SESSION["FILE_MANAGER"] ?? "") !== "true") {
        http_response_code(403);
        header("Content-Type: text/plain; charset=utf-8");
        exit("FileGator недоступен. Проверьте учётную запись и доступ к файлам в HestiaCP.");
    }
    session_write_close();
    header("Location: /fm/", true, 303);
    exit;
}
$state = $_GET["state"] ?? "";
if (!is_string($state) || !preg_match('/^[0-9a-f]{64}$/D', $state)) {
    http_response_code(400);
    exit;
}
header("Cache-Control: no-store");
$probe = ($_GET["probe"] ?? "") === "1";
if ($probe) {
    if (($_SERVER["HTTP_ORIGIN"] ?? "") !== "https://@HOST@") {
        http_response_code(403);
        exit;
    }
    header("Vary: Origin");
    header("Access-Control-Allow-Origin: https://@HOST@");
    header("Access-Control-Allow-Credentials: true");
    header("Content-Type: application/json; charset=utf-8");
}
session_start();
if (empty($_SESSION["user"]) || empty($_SESSION["VERSION"])) {
    if ($probe) {
        session_write_close();
        http_response_code(401);
        exit;
    }
    if (($_GET["modal"] ?? "") === "1") {
        $_SESSION["request_uri"] = "/cleverdrop/?state=" . $state . "&finish=1";
        session_write_close();
        require __DIR__ . "/modal.php";
        exit;
    }
    $_SESSION["request_uri"] = "/cleverdrop/?state=" . $state;
    session_write_close();
    header("Location: /login/", true, 303);
    exit;
}
session_write_close();
$TAB = "WEB";
require $_SERVER["DOCUMENT_ROOT"] . "/inc/main.php";
$login = $_SESSION["user"] ?? "";
if (!empty($_SESSION["look"])) {
    if (($_SESSION["userContext"] ?? "") !== "admin") {
        http_response_code(403);
        exit;
    }
    $login = $_SESSION["look"];
}
if ($read_only || !preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/D', $login)) {
    http_response_code(403);
    exit;
}
if (!$probe && ($_GET["finish"] ?? "") === "1") {
    $nonce = bin2hex(random_bytes(16));
    header("Content-Security-Policy: default-src 'none'; frame-ancestors 'self'; script-src 'nonce-$nonce'");
    header("Referrer-Policy: origin");
    ?>
    <script nonce="<?= $nonce ?>">
    if (parent === window) location.replace('/cleverdrop/?state=<?= $state ?>')
    else parent.postMessage('cleverdrop-ready', location.origin)
    </script>
    <?php
    exit;
}
$signature = hash_hmac('sha256', $state . "." . $login, '@KEY@');
header("Referrer-Policy: no-referrer");
if ($probe) {
    echo json_encode(["user" => $login, "signature" => $signature]);
    exit;
}
header("Location: https://@HOST@/#" . $login . "." . $signature, true, 303);
exit;
