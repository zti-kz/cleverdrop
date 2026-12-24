<?php
// CleverDrop SSO. Keep the return path fixed, never accept a redirect URL.
// Delegate impersonation and FileGator session reset to Hestia itself.
if (isset($_GET["files"])) {
    header("Cache-Control: no-store");
    header("Referrer-Policy: no-referrer");
    session_start();
    $expected = $_GET["files"];
    $active = !empty($_SESSION["look"]) ? $_SESSION["look"] : ($_SESSION["user"] ?? "");
    $actor = $_GET["actor"] ?? "";
    $site = "";
    $db = "";
    if (isset($_GET["checked"])) {
        $ref = $_GET["checked"];
        $pending = is_string($ref) ? ($_SESSION["cd_dirs"][$ref] ?? null) : null;
        if (!$pending || $pending[0] !== $expected || $pending[2] < time()) {
            http_response_code(403);
            exit;
        }
        unset($_SESSION["cd_dirs"][$ref]);
        $site = $pending[1];
        $db = $pending[3] ?? "";
    } elseif (isset($_GET["sig"])) {
        $site = $_GET["site"] ?? "";
        $db = $_GET["database"] ?? "";
        if (!is_string($db) || ($db !== "" && !preg_match('/^[a-zA-Z0-9_]{1,64}$/D', $db))) {
            http_response_code(403);
            exit;
        }
        $suffix = $db === "" ? "" : ":" . $db;
        $expires = (int) ($_GET["expires"] ?? 0);
        $id = $_GET["id"] ?? "";
        $sig = $_GET["sig"];
        $now = time();
        $valid = is_string($site) && preg_match('/^[a-z0-9][a-z0-9.-]{0,251}[a-z0-9]$/D', $site)
            && is_string($actor) && is_string($expected) && is_string($id) && is_string($sig)
            && preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/D', $expected)
            && preg_match('/^[0-9a-f]{64}$/D', $id)
            && $expires >= $now && $expires <= $now + 30
            && hash_equals(hash_hmac("sha256", "files:$actor:$expected:$expires:$id:$site$suffix", '@KEY@'), $sig)
            && !isset($_SESSION["cd_used"][$id]) && !empty($_SESSION["VERSION"])
            && !empty($_SESSION["token"]) && ($db !== "" || ($_SESSION["FILE_MANAGER"] ?? "") === "true")
            && ($active === $expected || (($_SESSION["userContext"] ?? "") === "admin"
                && ($_SESSION["user"] ?? "") === $actor
                && ($expected !== ($_SESSION["ROOT_USER"] ?? "") || $expected === $actor)));
        if (!$valid) {
            http_response_code(403);
            exit;
        }
        $_SESSION["cd_used"] = array_filter($_SESSION["cd_used"] ?? [], fn($v) => $v >= $now);
        $_SESSION["cd_used"][$id] = $expires;
        if ($active !== $expected) {
            $_SESSION["cd_dirs"] = array_filter($_SESSION["cd_dirs"] ?? [], fn($v) => $v[2] >= $now);
            $_SESSION["cd_dirs"][$id] = [$expected, $site, $expires, $db];
            $params = ["token" => $_SESSION["token"]];
            $route = "/logout/";
            if ($expected !== $actor) {
                $route = "/login/";
                $params["loginas"] = $expected;
            }
            session_write_close();
            $nonce = bin2hex(random_bytes(16));
            header("Content-Security-Policy: default-src 'none'; connect-src 'self'; frame-ancestors 'none'; script-src 'nonce-$nonce'; base-uri 'none'");
            header("Referrer-Policy: same-origin");
            ?>
            <!doctype html><html lang="ru"><meta charset="utf-8"><meta name="color-scheme" content="dark">
            <title>CleverDrop · HestiaCP</title><p>Открываем сеанс пользователя <?= htmlspecialchars($expected) ?>…</p>
            <script nonce="<?= $nonce ?>">
            history.replaceState(null,'','/cleverdrop/?files=<?= $expected ?>')
            fetch(<?= json_encode($route . "?" . http_build_query($params)) ?>,{redirect:'manual',cache:'no-store'})
              .then(()=>location.replace('/cleverdrop/?files=<?= $expected ?>&checked=<?= $id ?>'))
              .catch(()=>document.querySelector('p').textContent='Не удалось переключить пользователя в HestiaCP.')
            </script></html>
            <?php
            exit;
        }
    }
    $protected = ($_SESSION["userContext"] ?? "") === "admin"
        && !empty($_SESSION["look"]) && $_SESSION["look"] === ($_SESSION["ROOT_USER"] ?? "")
        && ($_SESSION["POLICY_SYSTEM_PROTECTED_ADMIN"] ?? "") === "yes";
    if (!is_string($expected) || !preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/D', $expected)
        || empty($_SESSION["user"]) || empty($_SESSION["VERSION"]) || $active !== $expected
        || (!empty($_SESSION["look"]) && ($_SESSION["userContext"] ?? "") !== "admin")
        || $protected || ($db === "" && ($_SESSION["FILE_MANAGER"] ?? "") !== "true")) {
        http_response_code(403);
        header("Content-Type: text/plain; charset=utf-8");
        exit("FileGator недоступен. Проверьте учётную запись и доступ к файлам в HestiaCP.");
    }
    session_write_close();
    if ($db !== "") {
        // Only use the native per-database link, issued inside the current panel session.
        $nonce = bin2hex(random_bytes(16));
        header("Content-Security-Policy: default-src 'none'; connect-src 'self'; frame-ancestors 'none'; script-src 'nonce-$nonce'; base-uri 'none'");
        header("Referrer-Policy: same-origin");
        ?>
        <!doctype html><html lang="ru"><meta charset="utf-8"><meta name="color-scheme" content="dark">
        <title>phpMyAdmin</title><p>Открываем базу <?= $db ?>…</p>
        <script nonce="<?= $nonce ?>">
        history.replaceState(null,'','/cleverdrop/')
        async function openDatabase(){
          const res=await fetch('/list/db/',{redirect:'error',cache:'no-store'})
          if(!res.ok)throw Error()
          const page=new DOMParser().parseFromString(await res.text(),'text/html')
          for(const a of page.querySelectorAll('a[href*="hestia-sso.php?"]')){
            const link=new URL(a.getAttribute('href'),location.origin)
            if(link.protocol!=='https:'||link.hostname!==location.hostname||
              !/^\/[a-zA-Z0-9_-]+\/hestia-sso\.php$/.test(link.pathname))continue
            const q=link.searchParams
            if(q.get('database')!=='<?= $db ?>'||q.get('user')!=='<?= $expected ?>'||!q.get('hestia_token'))continue
            location.replace('https://@HOST@'+link.pathname+link.search)
            return
          }
          throw Error()
        }
        openDatabase().catch(()=>document.querySelector('p').textContent='HestiaCP не выдала ссылку входа для этой базы. Проверьте сеанс и настройки phpMyAdmin SSO.')
        </script></html>
        <?php
        exit;
    }
    if ($site === "") {
        header("Location: /fm/", true, 303);
        exit;
    }
    $nonce = bin2hex(random_bytes(16));
    header("Content-Security-Policy: default-src 'none'; connect-src 'self'; frame-ancestors 'none'; script-src 'nonce-$nonce'; base-uri 'none'");
    ?>
    <!doctype html><html lang="ru"><meta charset="utf-8"><meta name="color-scheme" content="dark">
    <title>FileGator · HestiaCP</title><p>Открываем <?= $site ?>/public_html…</p>
    <script nonce="<?= $nonce ?>">
    history.replaceState(null,'','/cleverdrop/?files=<?= $expected ?>')
    async function openSite(){
        const folder='/web/<?= $site ?>/public_html'
        const user=await fetch('/fm/?r=/getuser',{cache:'no-store',redirect:'error'})
        const token=user.headers.get('x-csrf-token')
        if(!user.ok||!token||(await user.json()).data.username!=='<?= $expected ?>')throw Error()
        const dir=await fetch('/fm/?r=/changedir',{
            method:'POST',redirect:'error',headers:{'Content-Type':'application/json','x-csrf-token':token},
            body:JSON.stringify({to:folder})
        })
        if(!dir.ok||(await dir.json()).data.location.replace(/\/$/,'')!==folder)throw Error()
        location.replace('/fm/')
    }
    openSite().catch(()=>document.querySelector('p').textContent='Не удалось открыть public_html. Проверьте доступ к сайту и сеанс HestiaCP.')
    </script></html>
    <?php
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
