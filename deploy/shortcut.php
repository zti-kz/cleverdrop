<?php
// Loaded by Hestia only for the administrator of this installation.
if (($_SESSION["userContext"] ?? "") === "admin" &&
    ($_SESSION["user"] ?? "") === "@ADMIN@" && empty($_SESSION["look"]) &&
    !empty($_SESSION["VERSION"]) && empty($read_only)) {
$cd_current = trim((string)@file_get_contents('/opt/cleverdrop/VERSION'));
$cd_latest = time()-(int)@filemtime('/opt/cleverdrop-panel/available') < 7200 ? trim((string)@file_get_contents('/opt/cleverdrop-panel/available')) : '';
?>
<script>
document.addEventListener('DOMContentLoaded', function () {
    if (!/^\/list\/updates(?:\/index\.php|\/)?$/.test(location.pathname)) return;
    const table = document.querySelector('.units-table.js-units-container');
    if (!table || document.getElementById('cleverdrop-package')) return;
    const platform = <?= json_encode(trim((string)@file_get_contents('/opt/cleverdrop-panel/platform')),JSON_HEX_TAG) ?>;
    const current = <?= json_encode($cd_current,JSON_HEX_TAG) ?>;
    const latest = <?= json_encode($cd_latest,JSON_HEX_TAG) ?>;
    const state = <?= json_encode(trim((string)@file_get_contents('/opt/cleverdrop-panel/status')),JSON_HEX_TAG) ?>;
    const lang = document.documentElement.lang.toLowerCase().slice(0,2);
    const text = (ru,kk,en)=>({ru,kk,en}[lang]||en);
    const row=document.createElement('div');
    row.id='cleverdrop-package';
    row.className='units-table-row js-unit';
    function cell(value,extra=''){
        const el=document.createElement('div');
        el.className='units-table-cell '+extra;
        el.textContent=value;
        row.append(el);
        return el;
    }
    cell('CleverDrop','units-table-heading-cell u-text-bold');
    const description=cell(text('Публикация сайтов','Сайттарды жариялау','Website deployment'));
    const auto=document.querySelector('.toolbar-buttons a[href*="/delete/cron/autoupdate/"]');
    const off=document.querySelector('.toolbar-buttons a[href*="/add/cron/autoupdate/"]');
    if(current && (auto||off))description.append(' · '+(auto?text('Автообновление вкл.','Автожаңарту қосулы','Auto-update on'):text('Автообновление выкл.','Автожаңарту өшірулі','Auto-update off')));
    const update=!!current&&!!latest&&<?= json_encode(version_compare(ltrim($cd_latest,'v'),ltrim($cd_current,'v'),'>')) ?>;
    cell((current||'—')+(current&&platform?'+'+platform:'')+(update?' → '+latest:''),'u-text-center-desktop');
    const status=cell('','u-text-center-desktop');
    const icon=document.createElement('i');
    const running=state==='running';
    icon.className='fas '+(running?'fa-spinner fa-spin':state==='error'?'fa-exclamation-triangle icon-red':update?'fa-arrow-up icon-blue':current&&latest?'fa-check-circle icon-green':'fa-cloud icon-blue');
    icon.setAttribute('aria-hidden','true');
    const label=running?text('Выполняется','Орындалуда','Running'):state==='error'?text('Ошибка обновления','Жаңарту қатесі','Update failed'):!current?'CleverDrop':!latest?text('Версия не проверена','Нұсқа тексерілмеді','Version not checked'):update?text('Доступно обновление','Жаңарту бар','Update available'):text('Установлена последняя версия','Соңғы нұсқа орнатылды','Up to date');
    if (current || running) {
        status.title=label;
        status.setAttribute('role','img');
        status.setAttribute('aria-label',label);
        status.append(icon);
    } else {
        const link=document.createElement('a');
        link.href='/cleverdrop-admin/';
        link.className='button button-secondary';
        link.title=label;
        link.append(icon,document.createTextNode(text('Установить','Орнату','Install')));
        status.append(link);
    }
    table.append(row);
}, {once:true});
</script>
<?php } ?>
