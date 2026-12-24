<?php
// CleverDrop panel shortcut. Included by Hestia's custom script loader.
if (($_SESSION["userContext"] ?? "") === "admin" &&
    ($_SESSION["user"] ?? "") === "@ADMIN@" && empty($_SESSION["look"]) &&
    !empty($_SESSION["VERSION"]) && empty($read_only)) {
?>
<script>
document.addEventListener('DOMContentLoaded', function () {
    if (!/^\/list\/updates(?:\/index\.php|\/)?$/.test(location.pathname)) return;
    const bar = document.querySelector('.toolbar .toolbar-buttons');
    if (!bar || bar.querySelector('a[href="/cleverdrop-admin/"]')) return;
    const link = document.createElement('a');
    link.href = '/cleverdrop-admin/';
    link.className = 'button button-secondary';
    const icon = document.createElement('i');
    icon.className = 'fas fa-cloud icon-blue';
    icon.setAttribute('aria-hidden','true');
    const lang = document.documentElement.lang.toLowerCase().slice(0,2);
    const installed = <?= is_file('/opt/cleverdrop/VERSION') ? 'true' : 'false' ?>;
    const labels = installed
        ? {ru:'Обновить CleverDrop', kk:'CleverDrop жаңарту', en:'Update CleverDrop'}
        : {ru:'Установить CleverDrop', kk:'CleverDrop орнату', en:'Install CleverDrop'};
    link.append(icon, document.createTextNode(labels[lang] || labels.en));
    bar.append(link);
}, {once:true});
</script>
<?php } ?>
