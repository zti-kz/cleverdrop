<?php
// CleverDrop panel shortcut. Included by Hestia's custom script loader.
if (($_SESSION["userContext"] ?? "") === "admin" &&
    ($_SESSION["user"] ?? "") === "@ADMIN@" && empty($_SESSION["look"]) &&
    !empty($_SESSION["VERSION"]) && empty($read_only)) {
?>
<script>
document.addEventListener('DOMContentLoaded', function () {
    const bar = document.querySelector('.top-bar-menu');
    if (!bar || bar.querySelector('a[href="/cleverdrop-admin/"]')) return;
    const settings = bar.querySelector('a[href="/list/server/"]')?.closest('li');
    const next = settings || bar.querySelector('li.top-bar-menu-item');
    if (!next) return;
    const item = document.createElement('li');
    item.className = 'top-bar-menu-item';
    const link = document.createElement('a');
    link.href = '/cleverdrop-admin/';
    link.className = 'top-bar-menu-link';
    link.title = 'CleverDrop';
    link.style.cssText = 'width:auto;gap:6px;white-space:nowrap';
    const icon = document.createElement('i');
    icon.className = 'fas fa-cloud';
    icon.setAttribute('aria-hidden','true');
    const name = document.createElement('span');
    name.textContent = 'CleverDrop';
    name.style.cssText = 'font-size:14px;font-weight:600';
    link.append(icon,name);
    item.append(link);
    next.before(item);
}, {once:true});
</script>
<?php } ?>
