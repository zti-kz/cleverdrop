const $ = s => document.querySelector(s)
let rev, pending, busy
async function action(mode, file) {
  if (busy) return
  busy = true
  pending = null
  $('#publish').hidden = true
  $('pre').textContent = ''
  $('#message').textContent = 'Проверяем…'
  try {
    const res = await fetch('/api/' + mode + '?rev=' + rev, mode === 'state' ? {} :
      {method:'POST',headers:{'X-CleverDrop':'local'},body:file})
    if (!res.ok) throw Error(res.status === 409 ? 'Версия изменилась. Обновите страницу.' :
      'Проверьте ZIP, размер и наличие index.html. Допустимы HTML, CSS, JS, PNG, JPG, WebP.')
    const data = await res.json()
    rev = data.rev
    $('#info').textContent = 'portfolio.local · версия ' + rev + ' · файлов ' + data.files
    $('#undo').disabled = !data.undo
    const lines = Object.entries(data.diff).flatMap(([sign,names])=>names.sort().map(n=>sign+' '+n))
    let message = {state:'',publish:'Версия опубликована локально.',undo:'Файлы восстановлены.',check:'Изменений нет.'}[mode]
    if (mode === 'check' && lines.length) {
      pending = file
      $('pre').textContent = lines.join('\n')
      message = 'Полная замена. + добавится, ~ изменится, − удалится'
      $('#publish').hidden = false
    }
    $('#message').textContent = message
  } catch(e) { $('#message').textContent = e.message }
  finally {busy = false}
}
const drop = $('#drop')
drop.ondragover = e => {e.preventDefault();drop.classList.add('over')}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = e => {e.preventDefault();drop.ondragleave();action('check',e.dataTransfer.files[0])}
$('input').onchange = e => {action('check',e.target.files[0]);e.target.value=''}
$('#publish').onclick = () => action('publish',pending)
$('#undo').onclick = () => action('undo')
action('state')
