const $=s=>document.querySelector(s)
const strings={
maintenanceTitle:['Обслуживание','Қызмет көрсету','Maintenance'],
updateNotes:['Журнал обновления для администратора и повторная проверка при смене версии.','Әкімшіге арналған жаңарту журналы және нұсқа өзгергенде қайта тексеру.','Admin update log and release recheck when the version changes.'],
updateLog:['Журнал обновления','Жаңарту журналы','Update log'],
updateChanged:['Версия изменилась. Проверьте новый релиз и подтвердите обновление.','Нұсқа өзгерді. Жаңа нұсқаны тексеріп, жаңартуды растаңыз.','Release changed. Review and confirm the new version.'],
updateStarted:['Проверка началась','Тексеру басталды','Check started'],
updateEnded:['Служба завершила работу','Қызмет аяқталды','Service finished'],
updateFailed:['Служба сообщила об ошибке','Қызмет қате туралы хабарлады','Service failed'],
updateDisk:['Недостаточно места','Бос орын жеткіліксіз','Disk full'],
updateNetwork:['Нет связи с GitHub','GitHub қолжетімсіз','GitHub unreachable'],
updateRefreshFailed:['Не удалось получить список версий','Нұсқалар тізімі алынбады','Release lookup failed'],
updateSame:['Версия уже установлена','Нұсқа орнатылған','Already installed'],
updateInstalling:['Началась установка','Орнату басталды','Installation started'],
renewalRelease:["Автопродление HTTPS панели и предупреждение за 14 дней.","Панель сертификатын автоматты жаңарту және 14 күн бұрын ескерту.","Panel certificate renewal with a 14-day warning."],
sessionMaintenance:["Контроль inode и свободного места, ежедневная очистка старых PHP-сессий по выбору администратора.","Inode пен бос орынды бақылау, әкімші таңдауы бойынша ескі PHP сессияларын күнделікті тазалау.","Disk and inode monitoring with optional daily cleanup of old PHP sessions."],
panelTLS:["Установка сертификата домена для панели HestiaCP с проверкой и восстановлением прежних файлов при ошибке.","HestiaCP панеліне домен сертификатын орнату, тексеру және қате болса бұрынғы файлдарды қайтару.","Install and verify the HestiaCP hostname certificate with rollback on failure."],
universalInstall:["Автовыбор администратора, проверка зависимостей и ремонт служб CleverDrop и совместимых модулей PHP.","Әкімшіні автоматты таңдау, тәуелділіктерді тексеру, CleverDrop қызметтері мен үйлесімді PHP модульдерін жөндеу.","Automatic administrator selection, dependency checks and repair for CleverDrop services and compatible PHP modules."],
courseAccounts:["Прогресс и сертификат выбранного пользователя, встроенный логотип, тренажёр адреса и пояснения терминов.","Таңдалған пайдаланушының нәтижесі мен сертификаты, кірістірілген логотип, мекенжай жаттығуы және терминдер түсіндірмесі.","Selected account progress and certificate, embedded logo, address practice and plain-language definitions."],
coursePractice:["Полноэкранный курс, проект портфолио, тест с разбором, повторное обучение и сертификат с приложением.","Толық экранды курс, портфолио жобасы, жауаптарды талдау, қайта оқу және қосымшасы бар сертификат.","Full-screen portfolio course, case questions with feedback, retakes and redesigned certificate with transcript."],
courseRelease:["Курс по сайтостроению с ИИ на трёх языках, итоговый тест, диплом с приложением и имя из HestiaCP.","Үш тілдегі сайт жасау курсы, қорытынды тест, қосымшасы бар диплом және HestiaCP профиліндегі аты-жөн.","Website course in three languages, final test, diploma with transcript and HestiaCP contact name."],
releaseHistory:["Установленная и доступная версии вверху окна, ниже — история релизов GitHub. При совпадении версий кнопка обновления скрыта.", "Терезенің жоғарғы жағында орнатылған және қолжетімді нұсқалар, төменде GitHub шығарылымдары көрсетіледі.", "Installed and available versions appear above the GitHub release history. The update button is hidden when versions match."],
targetVersion:["Обновление до", "Жаңартылатын нұсқа", "Update to"],
currentRelease:["Установлена актуальная версия", "Соңғы нұсқа орнатылған", "Up to date"],
checkingVersion:["Проверяем версию…", "Нұсқа тексерілуде…", "Checking version…"],
localHistory:["Проверка недоступна. Показана встроенная история.", "Тексеру қолжетімсіз. Жергілікті тарих көрсетілген.", "Check unavailable. Showing bundled history."],
oldHistory:["Данные устарели. Дождитесь проверки GitHub.", "Деректер ескірген. GitHub тексеруін күтіңіз.", "Data is outdated. Waiting for a GitHub check."],
updatedAt:["Проверено", "Тексерілді", "Checked"],
releaseList:["История релизов", "Шығарылымдар тарихы", "Release history"],
seeGitHub:["Описание на GitHub", "GitHub сипаттамасы", "View on GitHub"],

whatsNew:['Что нового в CleverDrop','CleverDrop жаңалықтары','What’s new in CleverDrop'],
updateFlow:['До обновления можно прочитать список изменений. После успешной установки CleverDrop откроет новые возможности через 7 секунд. Повторная установка той же версии пропускается.','Жаңарту алдында өзгерістер тізімін оқыңыз. Орнатудан кейін 7 секундта жаңалықтар ашылады. Бірдей нұсқа қайта орнатылмайды.','Review changes before updating. After success, CleverDrop returns in 7 seconds and shows what changed. Matching versions are skipped.'],
reviewRelease:["Понятное сравнение копии с сайтом, подписи баз данных и действия только для изменённых данных.", "Көшірмені сайтпен салыстыру, дерекқор атаулары және тек өзгерген деректерге арналған әрекеттер.", "Clear backup comparisons, labeled databases and actions for changed data only."],
restoreTitle:["Что изменится при восстановлении", "Қалпына келтіргенде не өзгереді", "What restoring will change"],
publishTitle:["Что изменится на сайте", "Сайтта не өзгереді", "What publishing will change"],
nothingRestore:["Восстановление не требуется", "Қалпына келтіру қажет емес", "No restore needed"],
nothingPublish:["Нет изменений для публикации", "Жарияланатын өзгерістер жоқ", "No changes to publish"],
sameFiles:["Файлы сайта совпадают с копией.", "Сайт файлдары көшірмемен бірдей.", "Site files match the backup."],
sameZip:["Файлы из ZIP не меняют сайт.", "ZIP файлдары сайтты өзгертпейді.", "The ZIP makes no file changes."],
sameData:["Данные совпадают с текущими.", "Деректер ағымдағы деректермен бірдей.", "Data matches the current database."],
diffData:["Данные отличаются от текущих.", "Деректер ағымдағы деректерден өзгеше.", "Data differs from the current database."],
withoutSQL:["В копии нет базы данных. Данные сайта не изменятся.", "Көшірмеде дерекқор жоқ. Сайт деректері өзгермейді.", "No database in this backup. Site data will stay unchanged."],
zipWithoutSQL:["В ZIP нет базы данных. Данные сайта не изменятся.", "ZIP ішінде дерекқор жоқ. Сайт деректері өзгермейді.", "No database in this ZIP. Site data will stay unchanged."],
noTargetDB:["В архиве есть база данных. Сначала выберите базу для этого сайта.", "Архивте дерекқор бар. Алдымен сайттың дерекқорын таңдаңыз.", "The archive contains a database. Select a database for this site first."],
wrongBackupDB:["Копия сделана для другой базы. Восстановление базы недоступно.", "Көшірме басқа дерекқорға тиесілі. Оны қалпына келтіру мүмкін емес.", "This backup belongs to another database. Database restore is unavailable."],
versionLabel:["Версия", "Нұсқа", "Version"],
autoPoint:["Автоматическая копия", "Автоматты көшірме", "Automatic backup"],
createdAt:["Сохранено", "Сақталған уақыты", "Saved"],
zipLabel:["Архив", "Архив", "Archive"],
techDetails:["Технические подробности", "Техникалық мәліметтер", "Technical details"],
entryFile:["Главный файл", "Басты файл", "Entry file"],
sizeLabel:["Размер файлов и данных", "Файлдар мен деректер көлемі", "Files and data size"],
restoreFiles:["Восстановить файлы", "Файлдарды қалпына келтіру", "Restore files"],
restoreDB:["Восстановить базу данных", "Дерекқорды қалпына келтіру", "Restore database"],
restoreBoth:["Восстановить всё", "Барлығын қалпына келтіру", "Restore both"],
restoreLive:["Восстановление изменит действующий сайт. Перед заменой сохраним текущую версию.", "Қалпына келтіру сайтты өзгертеді. Алдымен ағымдағы нұсқа сақталады.", "Restoring changes the live site. We will save the current version first."],
restoreRisk:["При восстановлении базы все текущие данные в ней будут заменены данными из копии.", "Қалпына келтіргенде ағымдағы деректер көшірмедегі деректермен ауыстырылады.", "Restoring the database replaces all its current data with the backup."],
oneFileSet:["Изменятся только файлы сайта.", "Тек сайт файлдары өзгереді.", "Only site files will change."],
oneDataSet:["Изменится только база данных.", "Тек дерекқор өзгереді.", "Only the database will change."],
chooseParts:["Можно заменить файлы, базу данных или всё вместе.", "Файлдарды, дерекқорды немесе екеуін де ауыстыруға болады.", "Choose files, the database or both."],
checkNeeded:["Сначала проверьте предупреждение", "Алдымен ескертуді тексеріңіз", "Review the warning first"],
changesList:["Список изменённых файлов", "Өзгерген файлдар тізімі", "Changed files"],
zipMode:["Как обновить файлы", "Файлдарды жаңарту тәсілі", "How to update files"],
dbNotSelected:["База данных не выбрана", "Дерекқор таңдалмаған", "No database selected"],
archiveSafety:["Перед отправкой архива ИИ проверьте, нет ли в нём паролей и личных данных.", "ЖИ-ге жібермес бұрын архивте құпиясөздер мен жеке деректер жоқ екенін тексеріңіз.", "Check the archive for passwords and personal data before sharing it with AI."],

flowRelease:["Создание сайта по шагам для пользователей. Восстановление доступно в истории изменений.", "Пайдаланушы сайтты кезеңмен жасайды. Қалпына келтіру тарихта қолжетімді.", "Guided site creation for users. Restore versions from history."],
briefStart:["Опишите сайт. Мы составим техническое задание для ИИ. Домен пока не нужен.", "Сайтты сипаттаңыз. ЖИ үшін техникалық тапсырма дайындаймыз. Домен әзірше қажет емес.", "Describe the site to generate an AI brief. No domain needed yet."],
briefReady:["Скопируйте ТЗ в чат с ИИ и попросите готовый ZIP. Когда архив будет у вас, переходите к домену.", "Тапсырманы ЖИ чатына көшіріп, ZIP сұраңыз. Архив дайын болғанда доменге өтіңіз.", "Send the brief to your AI chat and request a ZIP. Continue when the archive is ready."],
readySite:["Сайт уже готов или ТЗ не нужно", "Сайт дайын немесе тапсырма қажет емес", "Site ready or no brief needed"],
toDomain:["Сайт готов · Настроить домен", "Сайт дайын · Доменді баптау", "Site ready · Set up domain"],
domainStep:["Домен и DNS", "Домен және DNS", "Domain and DNS"],
domainHelp:["Введите домен без https://. В DNS у регистратора или хостинга настройте A-запись. CleverDrop не меняет внешние DNS-записи.", "Доменді https:// префиксінсіз енгізіңіз. Тіркеушіде немесе хостингте A жазбасын баптаңыз. CleverDrop сыртқы DNS жазбаларын өзгертпейді.", "Enter the domain without https://. Set its A record at your DNS provider. CleverDrop does not change external DNS records."],
setupStep:["Настройки и создание сайта", "Баптаулар және сайт құру", "Settings and site creation"],
backStep:["Назад", "Артқа", "Back"],
copySpec:["Скопировать ТЗ", "Тапсырманы көшіру", "Copy brief"],
zipStart:["Для готового ZIP", "Дайын ZIP үшін", "For an existing ZIP"],
setupHelp:["ZIP загрузите после создания сайта. Если DNS ещё не обновился, HTTPS можно подключить позже в разделе «Состояние сайта».", "ZIP файлын сайт құрылған соң жүктеңіз. DNS әлі жаңармаса, HTTPS кейін «Сайт күйі» бөлімінде қосылады.", "Upload your ZIP after creating the site. If DNS is pending, enable HTTPS later in Site health."],
uploadNext:["Загрузить ZIP на новый сайт", "Жаңа сайтқа ZIP жүктеу", "Upload ZIP to the new site"],
ownerLabel:["Пользователь", "Пайдаланушы", "User"],

releaseDialogs:['Подсветка шагов, встроенные окна и редактируемое имя версии по домену, дате и времени.','Қадамдарды бөлектеу, кірістірілген терезелер және домен, күн мен уақыттан құралатын нұсқа атауы.','Highlighted steps, in-app dialogs and editable names based on the domain, date and time.'],
versionName:['Название версии','Нұсқа атауы','Version name'],
saveDBPoint:['Сохранить версию базы','Дерекқор нұсқасын сақтау','Save database version'],
dbVersions:['Версии базы','Дерекқор нұсқалары','Database versions'],
independentDBRelease:['Импорт базы работает независимо от файлов сайта.','Дерекқор импорты сайт файлдарына тәуелсіз.','Database import works independently of site files.'],
aiRelease:['Личный OpenAI, предложения правок, быстрый переход в HestiaCP и журнал ошибок сайта.','Жеке OpenAI, өзгерістер ұсыныстары, HestiaCP және сайт қателері журналы.','Personal OpenAI, proposed edits, HestiaCP shortcut, and site error log.'],
liveEditTitle:['Работа через OpenAI API','OpenAI API арқылы жұмыс','Work through OpenAI API'],
liveEditHint:['Опишите задачу в чате. После подтверждения правки появятся на рабочем сайте.','Тапсырманы чатта сипаттаңыз. Растаудан кейін өзгерістер сайтта пайда болады.','Describe the task in chat. After confirmation, the edits go live.'],
zipWorkspace:['Работа с ZIP','ZIP архиві','Work with ZIP'],
zipBack:['Вернуться к сайту','Сайтқа оралу','Back to site'],
archivesTitle:['Работа с ZIP через внешний ИИ','ZIP арқылы сыртқы AI-мен жұмыс','Work with ZIP in an external AI chat'],
zipWorkflowHint:['Для работы с ZIP личный API-ключ не требуется.','ZIP үшін жеке API кілті қажет емес.','A personal API key is optional for the ZIP workflow.'],
integrationsTitle:['Подключения','Қосылымдар','Integrations'],
aiDatabaseOffer:['Для этой задачи нужна база MariaDB. Выберите существующую или создайте новую.','Бұл тапсырмаға MariaDB қажет. Дерекқорды таңдаңыз немесе жасаңыз.','This task needs MariaDB. Choose an existing database or create one.'],
aiBindDatabase:['Привязать выбранную базу','Таңдалған дерекқорды байланыстыру','Link selected database'],
aiDatabaseConfig:['Файл подключения database.php','database.php қосылым файлы','database.php connection file'],
aiDatabaseReady:['База привязана. Повторите запрос, чтобы получить правки сайта.','Дерекқор байланыстырылды. Сұрауды қайталаңыз.','Database linked. Resend the task for site edits.'],
aiAdminKey:['API-ключ администратора','Әкімшінің API кілті','Administrator API key'],
adminAIRelease:['ZIP для пользователей. ИИ администратора разбирает результаты операций и выбранный вывод SSH.','Пайдаланушыларға ZIP. Әкімші AI қызметіне әрекет нәтижелері мен SSH мәтінін жібереді.','ZIP workflow for users. Administrator AI analyzes operation results and selected SSH output.'],
sendContextAI:['Передать в ИИ','AI-ға жіберу','Send to AI'],
aiSettings:['Подключение OpenAI','OpenAI қосылымы','OpenAI connection'],
aiConnected:['Личный ключ OpenAI подключён.','Жеке OpenAI кілті қосылды.','Your personal OpenAI key is connected.'],
aiChat:['Чат с ИИ','AI чаты','AI chat'],
aiConnectHint:['Подключите свой API-ключ OpenAI. Запросы оплачиваются вашим API-проектом.','Өзіңіздің OpenAI API кілтіңізді қосыңыз.','Connect your own OpenAI API key. Your API project pays for requests.'],
aiGetKey:['Создать ключ OpenAI ↗','OpenAI кілтін жасау ↗','Create OpenAI key ↗'],
aiPasteKey:['Вставить из буфера','Буферден қою','Paste from clipboard'],
aiPasteManual:['Браузер не дал доступ к буферу. Вставьте ключ в поле через Ctrl+V или ⌘V.','Буферге қолжетімсіз. Кілтті Ctrl+V немесе ⌘V арқылы қойыңыз.','Clipboard access unavailable. Paste the key with Ctrl+V or ⌘V.'],
aiPasteInvalid:['В буфере нет подходящего API-ключа.','Буферде жарамды API кілті жоқ.','No valid API key found in the clipboard.'],
aiKeyLabel:['API-ключ','API кілті','API key'],
aiConnectButton:['Проверить и сохранить','Тексеру және сақтау','Verify and save'],
aiSend:['Отправить','Жіберу','Send'],
aiShortcut:['Enter — отправить · Shift+Enter — новая строка','Enter — жіберу · Shift+Enter — жаңа жол','Enter to send · Shift+Enter for a new line'],
aiYou:['Вы','Сіз','You'],
aiPublishLive:['Опубликовать на сайте','Сайтта жариялау','Publish to site'],
aiPublished:['Правки опубликованы на сайте.','Өзгерістер сайтта жарияланды.','Changes are live on the site.'],
aiRolledBack:['Сайт не прошёл проверку. CleverDrop восстановил предыдущую версию.','Сайт тексеруден өтпеді. Алдыңғы нұсқа қалпына келтірілді.','The site failed its check. CleverDrop restored the previous version.'],
aiRollbackFailed:['Сайт не прошёл проверку. Проверьте журнал и резервную копию.','Сайт тексеруден өтпеді. Журнал мен сақтық көшірмені тексеріңіз.','The site failed its check. Check the log and backup.'],
aiFullFileRelease:['ИИ возвращает полное содержимое изменённых файлов.','AI өзгертілген файлдардың толық мазмұнын қайтарады.','AI returns complete contents for edited files.'],
channelRelease:['Стабильный и тестовый каналы в панели администратора.','Әкімші панелінде тұрақты және сынақ арналары.','Stable and test channels in the administrator panel.'],
deleteVersion:['Удалить версию','Нұсқаны жою','Delete version'],
retentionRelease:['Хранятся 3 ручные и 2 автоматические версии отдельно. ZIP — постоянный экран сайта.','3 қолмен және 2 автоматты нұсқа сақталады. ZIP — негізгі экран.','Keep 3 manual and 2 automatic versions separately. ZIP is the default site screen.'],
navigationRelease:['Инструкция перенесена влево, история версий открывается отдельным экраном.','Нұсқаулық сол жақта, нұсқалар тарихы бөлек экранда ашылады.','Instructions are in the sidebar and version history opens in a separate view.'],
versionQuota:['Хранятся 3 ручные и 2 автоматические версии.','3 қолмен және 2 автоматты нұсқа сақталады.','Keeps 3 manual and 2 automatic versions.'],
manualVersion:['Ручная копия','Қолмен жасалған','Manual backup'],
automaticVersion:['Автоматическая копия','Автоматты көшірме','Automatic backup'],
zipControlsRelease:['Возвращены создание сайта, управление базой и история версий в ZIP-режиме.','ZIP режимінде сайт құру, дерекқор және нұсқалар тарихы қолжетімді.','Site creation, database controls, and version history are visible in ZIP mode.'],
zipOnlyRelease:['Встроенный чат OpenAI отключён. Работа с сайтами через ZIP и внешний ИИ.','OpenAI чаты өшірілді. ZIP және сыртқы AI арқылы жұмыс.','Built-in OpenAI chat disabled. Work with ZIP and an external AI service.'],
aiDraftReady:['Правки готовы к проверке. Проверьте список изменений перед публикацией.','Өзгерістер дайын. Жариялау алдында тізімді тексеріңіз.','Edits are ready for review. Check the changes before publishing.'],
aiTaskLabel:['Что изменить на сайте?','Сайтта нені өзгерту керек?','What should change on the site?'],
aiSendHint:['OpenAI получит задачу и список файлов сайта. ИИ сам выберет нужные файлы и предложит правки.','Тапсырма мен файлдар тізімі OpenAI қызметіне жіберіледі. AI қажетті файлдарды таңдайды.','OpenAI receives your task and the list of site files. It selects which files to read and proposes edits.'],
aiPropose:['Предложить правки','Өзгерістерді ұсыну','Propose edits'],
aiDisconnect:['Удалить API-ключ','API кілтін жою','Delete API key'],
aiDeleteConfirm:['Удалить сохранённый ключ из CleverDrop? Чат станет недоступен до подключения нового ключа.','CleverDrop ішіндегі кілтті жою керек пе? Жаңа кілт қосылғанша чат қолжетімсіз болады.','Delete the saved key from CleverDrop? Chat will be unavailable until you connect another key.'],
aiKeyDeleted:['API-ключ удалён','API кілті жойылды','API key deleted'],
aiNoChanges:['ИИ не предложил изменений. Уточните задачу.','AI өзгеріс ұсынбады.','No edits proposed. Refine the task.'],
aiScanning:['Читаем список файлов сайта…','Сайт файлдарының тізімі оқылуда…','Listing site files…'],
aiPlanning:['OpenAI выбирает файлы для задачи…','OpenAI қажетті файлдарды таңдауда…','OpenAI is selecting files…'],
aiReading:['Читаем выбранные файлы…','Таңдалған файлдар оқылуда…','Reading selected files…'],
aiGenerating:['OpenAI готовит правки…','OpenAI өзгерістерді дайындауда…','OpenAI is preparing edits…'],
aiPreparing:['Готовим список изменений…','Өзгерістер тізімі дайындалуда…','Preparing changes for review…'],
aiAuthError:['OpenAI отклонил ключ или доступ к модели. Проверьте подключение OpenAI.','OpenAI кілтті немесе модельге қатынауды қабылдамады.','OpenAI rejected the key or model access. Check the connection.'],
aiQuotaError:['OpenAI ограничил запрос. Проверьте баланс, квоту и частоту запросов.','OpenAI сұрауды шектеді. Баланс пен квотаны тексеріңіз.','OpenAI limited the request. Check API balance, quota, and request rate.'],
aiProviderError:['OpenAI вернул ошибку. Повторите запрос позже.','OpenAI қатесі. Кейін қайталаңыз.','OpenAI returned an error. Try again later.'],
aiPlanError:['Не удалось получить список нужных файлов от OpenAI. Уточните задачу.','OpenAI қажетті файлдар тізімін бере алмады.','Could not get a file plan from OpenAI. Refine the task.'],
aiOutputLimit:['OpenAI исчерпал допустимый объём ответа при возврате полного файла. Автоматическая повторная попытка тоже не завершилась.','OpenAI толық файл үшін жауап шегіне жетті.','OpenAI reached its output limit while returning the complete file. The automatic retry also failed.'],
aiInvalidJSON:['OpenAI вернул некорректный JSON. Повторная попытка также не удалась.','OpenAI JSON жауабы жарамсыз.','OpenAI returned invalid JSON, including on retry.'],
aiResponseStopped:['OpenAI остановил ответ до завершения.','OpenAI жауабы аяқталмай тоқтады.','OpenAI stopped the response before completion.'],
aiDraftError:['OpenAI вернул неполный набор правок. Попробуйте разделить задачу на части.','OpenAI толық өзгерістерді бере алмады.','OpenAI returned incomplete edits. Try a smaller task.'],
aiFileError:['CleverDrop не смог обработать файлы для этой задачи. Возможные причины — размер файлов, права доступа или чувствительные данные.','CleverDrop файлдарды өңдей алмады.','CleverDrop could not process the files. Check size, permissions, or sensitive data.'],
aiFailed:['Запрос не выполнен. Проверьте ключ, баланс и выбранные файлы.','Сұрау орындалмады. Кілтті, балансты және файлдарды тексеріңіз.','Request failed. Check your key, balance, and selected files.'],
filenameRelease:['Показ папки с неподдерживаемой кодировкой имён.','Атаулар кодтауы қолдау таппайтын қалтаны көрсету.','Show the folder containing filenames with unsupported encoding.'],
filenameEncoding:['В папке {folder} есть файлы со старой кодировкой имён. Откройте «Файлы», чтобы проверить папку.','{folder} қалтасында атаулары ескі кодтаудағы файлдар бар. Қалтаны «Файлдар» бөлімінен тексеріңіз.','Some filenames in {folder} use an unsupported encoding. Open Files to inspect the folder.'],
projectUnavailable:['Общий ZIP сайта недоступен.','Сайттың толық ZIP архиві қолжетімсіз.','The full site ZIP is unavailable.'],
exportWithDB:['Скачать сайт и базу · ZIP','Сайт пен дерекқорды жүктеу · ZIP','Download site and database · ZIP'],
dbFallback:['Выберите другую базу или «Без базы» вверху страницы.','Жоғарыдан басқа дерекқорды немесе «Дерекқорсыз» таңдаңыз.','Choose another database or “No database” at the top.'],
downloadDatabase:['Скачать базу · ZIP','Дерекқорды жүктеп алу · ZIP','Download database · ZIP'],
importDatabase:['Импортировать базу','Дерекқорды импорттау','Import database'],
dbArchiveHint:['В ZIP нужен database.sql. Файлы сайта останутся без изменений.','ZIP ішінде database.sql болуы керек. Сайт файлдары өзгермейді.','ZIP must contain database.sql. Site files stay unchanged.'],
sqlRelease:['Выбор и привязка базы, отдельный ZIP для импорта и экспорта SQL, настройка лимита.','SQL шегі және сайттың дерекқорын таңдау.','Configurable SQL limits and manual database selection.'],
dbUse:['Выбор влияет на архивы и публикацию в CleverDrop. Настройки подключения сайта сохранятся.','Таңдау архив пен жариялауға әсер етеді. Сайт баптаулары өзгермейді.','This affects backups and publishing in CleverDrop. Site connection settings stay unchanged.'],
changeDbChoice:['Изменить выбор базы','Дерекқор таңдауын өзгерту','Change database selection'],
checkInput:['Проверьте поле','Өрісті тексеріңіз','Check this field'],
saveLabel:['Сохранить','Сақтау','Save'],
stable:["Публикация на действующий сайт, частичные ZIP, отчёт ИИ и именованные точки восстановления.", "Жұмыс істейтін сайтқа жариялау, ішінара ZIP, ЖИ есебі және атаулы қалпына келтіру нүктелері.", "Live publishing, partial ZIPs, AI notes and named restore points."],
statusTools:["Дополнительные инструменты", "Қосымша құралдар", "More tools"],
savePoint:["Сохранить версию", "Нұсқаны сақтау", "Save version"],
pointName:["Хранятся последние 5 копий, включая автоматические.", "Автоматты көшірмелермен бірге соңғы 5 нұсқа сақталады.", "Only the last 5 backups are kept, including automatic backups."],
mergeFiles:["Обновить файлы из ZIP, остальные сохранить", "ZIP файлдарын жаңарту, қалғанын сақтау", "Update files from ZIP and keep all others"],
replaceFiles:["Полностью заменить файлы сайта", "Сайт файлдарын толық ауыстыру", "Replace all website files"],
removeAlert:["Будут удалены файлы, которых нет в ZIP. Количество", "ZIP ішінде жоқ файлдар жойылады. Саны", "Files missing from ZIP will be deleted. Count"],
aiNotes:["Описание из CHANGES.md · проверьте по списку ниже", "CHANGES.md сипаттамасын төмендегі тізіммен салыстырыңыз", "Notes from CHANGES.md · verify against changes below"],
notesPrompt:["Добавь в корень ZIP файл CHANGES.md с кратким описанием изменений без паролей. Сохрани метку домена в PROJECT.md.", "ZIP түбіріне құпиясөзсіз өзгерістер тізімін CHANGES.md файлына жаз. PROJECT.md домен белгісін сақта.", "Include CHANGES.md at ZIP root with a short summary and no credentials. Keep the domain marker in PROJECT.md."],
421:["В PROJECT.md указан другой домен. Проверьте сайт и архив.", "PROJECT.md ішінде басқа домен. Сайт пен архивті тексеріңіз.", "PROJECT.md specifies a different domain. Check the site and ZIP."],
conflictDB:["В конфигурации сайта указана другая база. Проверьте выбор перед публикацией", "Сайтта басқа дерекқор көрсетілген. Таңдауды тексеріңіз", "Site configuration uses a different database. Check your selection"],
guide:["Как обновить сайт", "Сайтты қалай жаңарту керек", "How to update a site"],
nextStep:["Далее", "Келесі", "Next"],
guide1:["Скачайте ZIP. Сохраните оригинал и проверьте, нет ли паролей и личных данных перед передачей ИИ.", "ZIP жүктеп алыңыз. Түпнұсқаны сақтап, ЖИ-ге бермес бұрын құпия деректерді тексеріңіз.", "Download a ZIP. Keep the original and check for credentials and private data before sharing."],
guide2:["Выберите задачу, скопируйте запрос и отправьте его с архивом в чат с ИИ.", "Тапсырманы таңдап, сұрауды көшіріп, архивпен бірге ЖИ-ге жіберіңіз.", "Choose a task and send the copied prompt and ZIP to your AI chat."],
guide3:["Загрузите ZIP и сравните изменения. По умолчанию остальные файлы сохранятся. Публикация сразу изменит действующий сайт.", "ZIP жүктеп, өзгерістерді тексеріңіз. Өзге файлдар сақталады. Жариялау бірден сайтты өзгертеді.", "Upload the ZIP and review changes. Other files are kept by default. Publishing changes the live site immediately."],
guide4:["Проверьте сайт после публикации. Если что-то не так, откройте историю и восстановите предыдущую версию.", "Сайтты тексеріңіз. Қажет болса, тарихтан бұрынғы нұсқаны қалпына келтіріңіз.", "Check the live site. If needed, restore the previous version from history."],
taskLang:["Переведи сайт, сохранив структуру, ссылки и оформление.", "Құрылымын, сілтемелерін және дизайнын сақтап, сайтты аудар.", "Translate the site while preserving layout and links."],
taskForm:["Добавь форму обратной связи с проверкой полей и защитой от спама.", "Өрістерді тексеретін және спамнан қорғайтын байланыс формасын қос.", "Add a contact form with validation and spam protection."],
live:["Публикация сразу изменит действующий сайт.", "Жариялау сайтты бірден өзгертеді.", "Publishing changes the live site immediately."],

releaseStatusOnly:['В списке обновлений HestiaCP остались версия и статус. Ручной запуск доступен в CleverDrop.','HestiaCP жаңартулар тізімінде нұсқа мен күй көрсетіледі. Қолмен жаңарту CleverDrop ішінде қолжетімді.','HestiaCP lists the version and status. Start manual updates in CleverDrop.'],
releasePackages:['CleverDrop в списке обновлений HestiaCP. Автообновление по настройке панели.','CleverDrop HestiaCP жаңартулар тізімінде. Панель баптауы бойынша автоматты жаңарту.','CleverDrop in HestiaCP Updates with automatic updates following panel policy.'],
releaseCrown:['Поиск по доменам, возврат по короне и анимация обновления.','Тәж арқылы әкімші панеліне оралу және жаңарту анимациясы.','Crown shortcut to return to the admin dashboard and animated update progress.'],
returnAdmin:['Вернуться в панель администратора','Әкімші панеліне оралу','Return to admin dashboard'],
releaseAccounts:['Быстрый выбор пользователя, поиск и запоминание выбора в текущей вкладке.','Пайдаланушыны таңдау, іздеу және осы қойындыда есте сақтау.','Account buttons, search and per-tab selection.'],
accountsTitle:['Пользователи','Пайдаланушылар','Users'],
findAccount:['Поиск по логину или домену','Логин немесе домен бойынша іздеу','Search by username or domain'],
noDomains:['Нет сайтов','Сайт жоқ','No sites'],
noMatch:['Совпадений нет','Сәйкестік жоқ','No matches'],
emptySites:['У этого пользователя пока нет доступных сайтов.','Бұл пайдаланушыда әзірше қолжетімді сайттар жоқ.','This user has no available sites yet.'],
releaseActions:['Обновление из окна релизов и раздела обновлений HestiaCP без ввода домена.','Домен енгізбей, шығарылымдар терезесінен және HestiaCP жаңартуларынан жаңарту.','Update from Releases or HestiaCP Updates without typing the domain.'],
adminToolsRelease:['SSH-терминал администратора и уточнение предложенных правок ИИ.','Әкімші SSH терминалы және AI өзгерістерін нақтылау.','Administrator SSH terminal and refinement of proposed AI edits.'],
refineAI:['Уточнить задачу','Тапсырманы нақтылау','Refine task'],
sshSessionHint:['Локальный SSH на порту 22. Держите окно открытым, пока работаете.','22-порттағы жергілікті SSH. Жұмыс кезінде терезені ашық ұстаңыз.','Local SSH on port 22. Keep this window open while working.'],
terminalTitle:['SSH-терминал','SSH терминалы','SSH terminal'],
sshUser:['Пользователь SSH','SSH пайдаланушысы','SSH user'],
sshConnect:['Подключиться','Қосылу','Connect'],
sshClosed:['SSH-сессия завершена.','SSH сеансы аяқталды.','SSH session closed.'],
sshUnavailable:['Не удалось подключить терминал. Проверьте, принимает ли SSH локальные подключения на порту 22.','SSH қосылымын тексеріңіз.','Cannot start the terminal. Check local SSH on port 22.'],
maintLimits:['Лимиты','Шектеулер','Limits'],
sqlLimitField:['Лимит SQL, МиБ','SQL шегі, МиБ','SQL limit, MiB'],
sqlLimitHint:['От 64 до 512 МиБ. Сайт и база вместе должны уложиться в 512 МиБ после распаковки.','64–512 МиБ. Сайт пен дерекқордың жалпы көлемі 512 МиБ дейін.','64 to 512 MiB. Files and SQL combined must fit within 512 MiB after extraction.'],
maintGroupServer:['Диагностика и ремонт','Диагностика және жөндеу','Diagnostics and repair'],
maintGroupSessions:['PHP-сессии','PHP сессиялары','PHP sessions'],
maintGroupApp:['Управление CleverDrop','CleverDrop басқару','Manage CleverDrop'],
maintGroupDanger:['Сброс и удаление','Ысыру және жою','Reset and removal'],
sqlLimitSaved:['Лимит сохранён','Шек сақталды','Limit saved'],
maintOperations:['Действия','Әрекеттер','Actions'],
maintActionLabel:['Действие','Әрекет','Action'],
maintRun:['Запустить','Іске қосу','Run'],
serverAITitle:['Помощник по серверу','Сервер көмекшісі','Server assistant'],
serverAIHint:['Проверьте данные перед отправкой в OpenAI. В SSH выделите нужный текст.','Диагностиканы іске қосыңыз. Сұрақ пен тексеру нәтижелері OpenAI қызметіне жіберіледі.','Run Diagnostics first. Your question and check results are sent to OpenAI.'],
serverAIQuestion:['Вопрос о сервере','Сервер туралы сұрақ','Question about the server'],
serverAIAsk:['Разобрать диагностику','Диагностиканы талдау','Explain diagnostics'],
serverAINext:['Показать предложенное действие','Ұсынылған әрекетті көрсету','Show suggested action'],
serverAIRunFirst:['Сначала запустите «Диагностику» и дождитесь результата.','Алдымен диагностиканы аяқтаңыз.','Run Diagnostics and wait for the results first.'],
serverAIConnect:['Подключите личный ключ в разделе «Подключение OpenAI».','OpenAI жеке кілтін қосыңыз.','Connect your personal OpenAI key first.'],
workspaceUpdate:['Обновление CleverDrop','CleverDrop жаңартуы','CleverDrop update'],
workspaceRelease:['Сайты и подключения слева, чат в рабочей области и отдельный режим ZIP.','Сол жақта сайттар мен қосылымдар, жұмыс аймағында чат және ZIP режимі.','Sidebar sites and integrations, inline AI chat and separate ZIP workflow.'],
adminUpdate:['Перейти к обновлению','Жаңартуға өту','Review update'],
releaseMenu:['Кнопки обновления в CleverDrop и HestiaCP. Исправлена сборка через systemd.','HestiaCP мәзіріне CleverDrop қосылды. Systemd арқылы құрастыру түзетілді.','CleverDrop in the HestiaCP toolbar and a fix for systemd update builds.'],
releaseEntry:['Исправлен переход в управление CleverDrop из закладки и по внешней ссылке.','Бетбелгі мен сыртқы сілтеме арқылы CleverDrop басқаруына кіру түзетілді.','Fixed access to CleverDrop management from bookmarks and external links.'],
releaseSuite:["IP в настройках DNS, автоопределение базы, сравнение файлов и SQL, автоматический откат, мастер ТЗ, снимки до и после, установка и обновление через HestiaCP.", "DNS үшін IP, дерекқорды анықтау, файлдар мен SQL салыстыру, автоматты қалпына келтіру, ЖИ тапсырмасы, екі сурет және HestiaCP арқылы орнату мен жаңарту.", "DNS address, database detection, file and SQL comparisons, automatic rollback, AI brief wizard, before and after snapshots, installation and updates in HestiaCP."],
wizardName:["Конструктор ТЗ сайта для ИИ","ЖИ үшін сайттың техникалық тапсырмасын құрастыру","AI website brief builder"],
projName:["Как называется проект?", "Жобаның атауы қандай?", "Project name"],
projectType:["Какой сайт нужен?", "Қандай сайт қажет?", "Website type"],
typeList:["Лендинг,Корпоративный сайт,Интернет-магазин,Каталог,Образовательный портал,Блог", "Лендинг,Корпоративтік сайт,Интернет-дүкен,Каталог,Білім порталы,Блог", "Landing page,Company site,Online store,Catalogue,Learning portal,Blog"],
sections:["Какие разделы нужны?", "Қандай бөлімдер қажет?", "Required sections"],
needDB:["Нужна ли база данных?", "Дерекқор керек пе?", "Database requirements"],
staticBrief:["Без базы данных", "Дерекқорсыз", "No database"],
withBase:["Да, MariaDB", "Иә, MariaDB", "Yes, MariaDB"],
designBrief:["Какой стиль, цвета и шрифты предпочитаете?", "Қандай стиль, түстер мен қаріптер ұнайды?", "Preferred style, colours and typography"],
makeBrief:["Составить ТЗ для ИИ", "ЖИ үшін тапсырма құру", "Generate AI brief"],
goBack:["К ответам", "Жауаптарға қайту", "Edit answers"],
briefIntro:["Создай готовый к публикации сайт по техническому заданию. Сначала проверь файлы проекта, если приложен ZIP. Уточни недостающие материалы. Не выдумывай контакты или отзывы.", "Техникалық тапсырма бойынша жариялауға дайын сайт жаса. ZIP берілсе, алдымен жобаны тексер. Жетіспейтін материалдарды сұра. Байланыс деректері мен пікірлерді ойдан шығарма.", "Build a deployable website using this brief. Inspect the existing ZIP if provided. Ask for missing materials. Do not invent contact details or reviews."],
briefTech:["Реализуй понятную навигацию, адаптивную вёрстку, доступные формы, проверку ввода, метаданные и оптимизированные изображения. Проверь все ссылки, мобильный вид и отсутствие ошибок. Не требуй root, отдельного сервера или платных API.", "Түсінікті навигация, бейімделетін беттер, қолжетімді формалар, деректерді тексеру, метадеректер және оңтайлы суреттер қажет. Сілтемелер мен мобильді көріністі тексер. Root немесе ақылы API қажет болмасын.", "Provide clear navigation, responsive layouts, accessible forms, input validation, metadata and optimized images. Test links, mobile layout and error handling. Require no root access, separate server or paid APIs."],
briefDB:["Используй MariaDB, UTF-8 и параметризованные запросы. Сохрани настройки подключения и данные. В корне архива нужен полный database.sql. Не добавляй пароли в ТЗ.", "MariaDB, UTF-8 және параметрленген сұрауларды қолдан. Қосылым мен деректерді сақта. Толық database.sql архив түбірінде болсын. Құпиясөз қоспа.", "Use MariaDB, UTF-8 and parameterized queries. Retain settings and existing data. Include a complete database.sql in the ZIP root. Do not invent credentials."],
briefStatic:["Используй HTML, CSS и JavaScript без обязательной базы. Не удаляй данные из исходного ZIP.", "Міндетті дерекқорсыз HTML, CSS, JavaScript қолдан. Бастапқы ZIP деректерін өшірме.", "Use HTML, CSS and JavaScript without requiring a database. Preserve existing ZIP data."],
briefEnd:["Верни полный ZIP для CleverDrop с public_html/index.html или public_html/index.php. Сохрани PROJECT.md и структуру архива, если они есть. Перечисли изменения, шаги запуска и результаты проверок.", "CleverDrop үшін public_html/index.html немесе public_html/index.php бар толық ZIP қайтар. PROJECT.md мен архив құрылымын сақта. Өзгерістерді, іске қосу жолын және тексеру нәтижесін көрсет.", "Return a complete CleverDrop ZIP containing public_html/index.html or public_html/index.php. Preserve PROJECT.md and archive structure where supplied. Include changes, setup steps and test results."],
unbound:["База не привязана. Перед публикацией создайте или выберите её.", "Дерекқор байланыстырылмаған. Жариялаудан бұрын оны құрыңыз немесе таңдаңыз.", "No database linked. Create or select one before publishing."],
autoDB:["База определена по файлам сайта", "Дерекқор сайт файлдарынан анықталды", "Database detected from site files"],
numericIDs:["Строки по числовому ключу первого столбца", "Бірінші бағанның сандық кілті бойынша жолдар", "Rows by numeric first-column key"],
undoGood:["Новая версия вызвала ошибку. Предыдущая версия возвращена.", "Жаңа нұсқада қате бар. Алдыңғы нұсқа қалпына келтірілді.", "New version failed. Previous version restored."],
undoBad:["Ошибка восстановления файлов. Проверьте резервную копию.", "Файлдар қалпына келмеді. Көшірмені тексеріңіз.", "File rollback failed. Check your backup."],
ipMissing:["IP недоступен. Проверьте адрес в HestiaCP.", "IP қолжетімсіз. HestiaCP мекенжайын тексеріңіз.", "IP unavailable. Check HestiaCP."],
dnsSet:["Укажите этот IP в A-записи домена. Для поддомена создайте отдельную A-запись. Проверьте AAAA.", "Доменнің A жазбасына осы IP мекенжайын енгізіңіз. Ішкі доменге жеке A жазбасын қосыңыз. AAAA тексеріңіз.", "Point the domain’s A record to this IP. Add a separate A record for a subdomain. Check AAAA."],
detailsLimit:["Размер до и после, диапазон строк L и фрагменты SHA-256. Подробности для первых 300 файлов.", "Алдыңғы және кейінгі өлшем, жол аралығы, SHA-256 үзінділері. Алғашқы 300 файл.", "Before and after sizes, line ranges and SHA-256 prefixes for the first 300 files."],

sshCheck:['Диагностика блокировок текущего адреса через cleverdrop ssh-check.','Ағымдағы мекенжайдың бұғатталуын cleverdrop ssh-check арқылы тексеру.','Check current SSH address bans with cleverdrop ssh-check.'],
invalidDomain:['Введите новый домен без https:// и пути.','Жаңа доменді https:// және жолсыз енгізіңіз.','Enter a new domain without https:// or a path.'],
suite:["Создание сайтов, SSL, настройки PHP и базы, изолированный предпросмотр и восемь задач для ИИ.", "Сайт құру, SSL, PHP және дерекқор баптаулары, оқшауланған алдын ала қарау және ЖИ үшін сегіз тапсырма.", "Site creation, SSL, PHP and database settings, isolated previews and eight AI tasks."],
create:["Создать сайт", "Сайт құру", "Create site"],
domainName:["Домен или поддомен", "Домен немесе ішкі домен", "Domain or subdomain"],
dnsHelp:["Направьте DNS-запись A на IP сервера. Проверьте также AAAA. После обновления DNS выпустите SSL в настройках.", "DNS A жазбасын сервер IP мекенжайына бағыттап, AAAA жазбасын тексеріңіз. DNS жаңарған соң SSL қосыңыз.", "Point the A record to the server IP and check AAAA. Once DNS updates, issue SSL in settings."],
siteKind:["Начальное содержимое", "Бастапқы мазмұн", "Starter site"],
blankSite:["Пустая страница для загрузки ZIP", "ZIP жүктеуге арналған бос бет", "Blank page for ZIP upload"],
newDB:["Создать и привязать базу", "Дерекқор құру және байланыстыру", "Create and link database"],
settings:["Состояние сайта","Сайт күйі","Site health"],
cert:["Подключить HTTPS", "HTTPS қосу", "Enable HTTPS"],
renewSSL:["Перевыпустить SSL", "SSL жаңарту", "Reissue SSL"],
changePHP:["Сменить PHP", "PHP ауыстыру", "Change PHP"],
clearCache:["Очистить кеш Nginx", "Nginx кешін тазарту", "Purge Nginx cache"],
bindHint:["Новая база заменит выбор в CleverDrop. Для существующего сайта обновите настройки подключения в его коде.", "Жаңа дерекқор CleverDrop таңдауын өзгертеді. Сайт кодындағы қосылым баптауларын жаңартыңыз.", "A new database changes the selection in CleverDrop. Update the existing site’s connection settings in its code."],
dnsCheck:["Проверить DNS и сайт", "DNS пен сайтты тексеру", "Check DNS and site"],
saveKeys:["Сохраните логин и пароль. После закрытия окна они больше не появятся.", "Логин мен құпиясөзді сақтаңыз. Терезені жапқаннан кейін олар көрсетілмейді.", "Save the username and password. They won't be shown again."],
bindDB:["Привязка базы", "Дерекқорды байланыстыру", "Link database"],
forceHTTPS:["Перенаправление на HTTPS", "HTTPS бағыты", "HTTPS redirect"],
wpInstall:["Установка WordPress", "WordPress орнату", "Install WordPress"],
domainCheck:["Проверка каталога сайта", "Сайт бумасын тексеру", "Verify web directory"],
starter:["Начальные файлы", "Бастапқы файлдар", "Starter files"],
certHelp:["Проверьте DNS, доступность порта 80 и журнал Let's Encrypt в HestiaCP.", "DNS, 80 портын және HestiaCP ішіндегі Let's Encrypt журналын тексеріңіз.", "Check DNS, port 80 and the Let's Encrypt log in HestiaCP."],
panelHelp:["Проверьте доступность функции, лимиты и журнал HestiaCP.", "Мүмкіндікті, шектеулерді және HestiaCP журналын тексеріңіз.", "Check feature availability, quotas and HestiaCP logs."],
customTask:["Своя задача", "Өз тапсырмам", "Custom task"],
taskNew:["Создай сайт с нуля.", "Сайтты нөлден құр.", "Build a website from scratch."],
taskDesign:["Обнови дизайн, сохранив функции.", "Функцияларды сақтап, дизайнды жаңарт.", "Redesign the site and preserve functionality."],
taskFeature:["Добавь новую функцию.", "Жаңа функция қос.", "Add a feature."],
taskMobile:["Адаптируй сайт для телефонов и планшетов.", "Сайтты телефондар мен планшеттерге бейімде.", "Adapt the website for phones and tablets."],
taskFix:["Найди причину ошибки и исправь её.", "Қате себебін тауып, түзет.", "Diagnose and fix the issue."],
taskSpeed:["Оптимизируй скорость загрузки страниц.", "Беттердің жүктелуін жылдамдат.", "Improve page load speed."],
taskSEO:["Улучши SEO и метаданные страниц.", "SEO мен беттердің метадеректерін жақсарт.", "Improve SEO and page metadata."],
taskSafety:["Проверь настройки безопасности проекта и предложи исправления.", "Жобаның қауіпсіздік баптауларын тексеріп, түзетулер ұсын.", "Review project security settings and suggest fixes."],

releaseEight:['Ссылка разработчика ведёт на страницу CleverDrop.','Әзірлеуші сілтемесі CleverDrop бетіне апарады.','The developer link opens the CleverDrop page.'],
releaseSix:['Исправлена проверка HTTPS при обновлении приложения и команд управления.','Қолданба мен басқару командаларын жаңартудағы HTTPS тексерісі түзетілді.','Fixed HTTPS verification when updating the app and CLI.'],
releaseFive:['Проверка ZIP и PHP, предупреждения об удалении файлов и диагностика после публикации.','ZIP және PHP тексеру, жойылатын файлдар мен жариялау нәтижесі туралы ақпарат.','ZIP and PHP checks, deletion warnings and post-publish diagnostics.'],
added:['Добавлено','Қосылады','Added'],modified:['Изменено','Өзгертіледі','Changed'],removed:['Будет удалено','Жойылады','Will delete'],
unpacked:['После распаковки','Архивтен кейін','Uncompressed'],
nested:['Убрана внешняя папка','Сыртқы қалта алынды','Outer folder removed'],
important:['Будут удалены важные файлы','Маңызды файлдар жойылады','Important files will be deleted'],
many:['Будет удалено больше половины файлов сайта. Проверьте, что ZIP содержит весь проект.','Сайт файлдарының жартысынан көбі жойылады. ZIP толық екенін тексеріңіз.','More than half the site files will be removed. Check that the ZIP is complete.'],
checkedPHP:['Проверено изменённых PHP-файлов','Тексерілген PHP файлдары','Changed PHP files checked'],
noLint:['Часть файлов не проверена. Проверьте PHP вручную.','Кейбір файлдар тексерілмеді. PHP кодын тексеріңіз.','Not all files were checked. Review PHP manually.'],
badPHP:['PHP не прошёл проверку. Исправьте файлы и загрузите ZIP заново.','PHP тексеруден өтпеді. Файлдарды түзетіп, ZIP қайта жүктеңіз.','PHP check failed. Fix the files and upload again.'],
copyError:['Скопировать сводку для ИИ','ЖИ үшін қорытындыны көшіру','Copy summary for AI'],
errorCopied:['Сводка скопирована без содержимого журнала.','Журнал мәтінінсіз қорытынды көшірілді.','Summary copied without raw logs.'],
healthy:['Опубликовано. Главная страница отвечает.','Жарияланды. Басты бет жауап берді.','Published. Home page responded.'],
attention:['Опубликовано. Проверьте сайт.','Жарияланды. Сайтты тексеріңіз.','Published. Check the site.'],
unknown:['Не удалось проверить','Тексеру мүмкін болмады','Could not verify'],
redirect:['Перенаправление не проверялось дальше','Қайта бағыттау әрі қарай тексерілмеді','Redirect not followed'],
noErrors:['Новых типовых ошибок в журнале не обнаружено','Жаңа типтік қателер анықталмады','No new recognized errors in the log'],
noLog:['Журнал недоступен','Журнал қолжетімсіз','Log unavailable'],
fixPrompt:['Помоги разобраться с результатом проверки сайта после публикации. Дай пошаговый план диагностики.','Сайт жарияланғаннан кейінгі тексеруді түсіндіріп, қадамдар ұсын.','Explain these post-deployment checks and suggest diagnostic steps.'],
publishing:['Публикуем и проверяем сайт…','Сайтты жариялап, тексеріп жатырмыз…','Publishing and checking the site…'],
refreshFailed:['Публикация завершена. Обновите страницу для получения актуальных данных.','Жарияланды. Бетті жаңартыңыз.','Published. Reload the page to refresh the project.'],
releaseFour:['Сведения о сайте, быстрые действия и диагностика установки.','Сайт туралы ақпарат, жылдам әрекеттер және орнатуды тексеру.','Site details, shortcuts and installation checks.'],
visit:['Открыть сайт ↗','Сайтты ашу ↗','Open site ↗'],
releaseSeven:['Открытие выбранной базы в phpMyAdmin и поддержка Nginx HestiaCP 1.10.11.','Таңдалған дерекқорды phpMyAdmin жүйесінде ашу және HestiaCP 1.10.11 Nginx қолдауы.','Open the selected database in phpMyAdmin with HestiaCP 1.10.11 Nginx support.'],
errors:['Журнал ошибок','Қате журналы','Error log'],
emptyLog:['Нет записей','Жазба жоқ','No entries'],
fileCount:['Файлов','Файлдар','Files'],
logNote:['Последние 40 строк. Не передавайте журнал целиком сторонним сервисам.','Соңғы 40 жол. Журналды толықтай бөгде қызметтерге жібермеңіз.','Last 40 lines. Do not share the raw log with third parties.'],
503:['Данные HestiaCP недоступны. Проверьте настройки панели.','HestiaCP деректері қолжетімсіз. Панель баптауларын тексеріңіз.','HestiaCP data unavailable. Check panel settings.'],
guideRelease:['Три шага публикации, переход в public_html и короткие команды обновления.','Жариялаудың үш қадамы, public_html және қысқа жаңарту командалары.','Three publishing steps, direct access to public_html and shorter update commands.'],
ai:['Обработайте с ИИ','ЖИ көмегімен өңдеңіз','Edit with AI'],
instructions:['Прикрепите ZIP к чату с ИИ, опишите изменения и скачайте готовый ZIP.','ZIP файлын ЖИ чатына тіркеңіз, өзгерістерді сипаттап, дайын ZIP файлын жүктеп алыңыз.','Attach the ZIP to your AI chat, describe your changes and download the updated ZIP.'],
copyPrompt:['Скопировать запрос для ИИ','ЖИ сұрауын көшіру','Copy AI prompt'],
copied:['Запрос скопирован. Вставьте его в чат и добавьте описание изменений.','Сұрау көшірілді. Чатқа қойып, өзгерістерді сипаттаңыз.','Prompt copied. Paste it into the chat and describe your changes.'],
prompt:["Изучи PROJECT.md и структуру проекта. Внеси необходимые изменения в сайт согласно моей задаче. Разрешается изменять файлы сайта (public_html/) и базу данных (database.sql). Самостоятельно определи, какие изменения необходимы для выполнения задачи.\n\nСохрани работоспособность сайта, настройки подключения, кодировку, корректную сериализацию и данные, не относящиеся к задаче.\n\nВерни полный ZIP-архив с исходной структурой, готовый для загрузки через CleverDrop. Кратко перечисли выполненные изменения.\n\nМоя задача: ", "PROJECT.md файлын және жобаның құрылымын зертте. Менің тапсырмама сай сайтқа қажетті өзгерістер енгіз. Сайт файлдарын (public_html/) және дерекқорды (database.sql) өзгертуге болады. Қандай өзгерістер қажет екенін өзің анықта.\n\nСайттың жұмысын, қосылым параметрлерін, кодтауды, дұрыс сериализацияны және тапсырмаға қатысы жоқ деректерді сақта.\n\nБастапқы құрылымы сақталған, CleverDrop арқылы жүктеуге дайын толық ZIP архивін қайтар. Енгізілген өзгерістерді қысқаша тізіп шық.\n\nМенің тапсырмам: ", "Read PROJECT.md and review the project structure. Update the website to accomplish my task. You may edit the website files (public_html/) and the database (database.sql). Decide which changes are necessary.\n\nKeep the site working and preserve connection settings, encoding, valid serialization and unrelated data.\n\nReturn the complete ZIP with its original structure, ready to upload through CleverDrop. Briefly list the changes.\n\nMy task: "],
releaseEleven:['ИИ сам определяет, какие файлы и данные нужно изменить для вашей задачи.','ЖИ тапсырмаға сай қандай файлдар мен деректерді өзгерту керегін өзі анықтайды.','The AI decides which files and data need changes for your task.'],
releaseNine:['Отдельный просмотр изменений базы и правки SQL с ИИ.','Дерекқор өзгерістерін бөлек көру және ЖИ арқылы SQL өңдеу.','Separate database preview and AI-assisted SQL edits.'],
siteFilesLabel:['Файлы сайта','Сайт файлдары','Website files'],
dumpDiff:['Дамп отличается от текущей базы','Дамп ағымдағы дерекқордан өзгеше','Dump differs from the current database'],
dumpSame:['Дамп совпадает с текущей базой','Дамп ағымдағы дерекқормен сәйкес','Dump matches the current database'],
insertDiff:['Различия в INSERT (до 12 таблиц)','INSERT айырмашылықтары (12 кестеге дейін)','INSERT differences (up to 12 tables)'],
releaseTen:['Файлы и базу можно загрузить отдельно или вместе.','Файлдар мен дерекқорды бөлек немесе бірге жүктеуге болады.','Publish files and database separately or together.'],
filesOnly:['Загрузить файлы','Файлдарды жүктеу','Upload files'],
databaseOnly:['Загрузить базу данных','Дерекқорды жүктеу','Upload database'],
both:['Загрузить всё','Барлығын жүктеу','Upload both'],
keepFiles:['Файлы сайта не изменятся.','Сайт файлдары өзгермейді.','Site files will stay unchanged.'],
keepDB:['База данных не изменится.','Дерекқор өзгермейді.','The database will stay unchanged.'],
dbSkip:['Выберите соответствующую базу для импорта SQL.','SQL импорттау үшін тиісті дерекқорды таңдаңыз.','Select the matching database to import SQL.'],
dbReplace:['При загрузке базы все её данные будут заменены.','Дерекқорды жүктегенде барлық деректер ауыстырылады.','Uploading the database replaces all its data.'],
videoRemoved:['Удалён виджет','Виджет жойылды','Widget removed'],
updates:['Релизы CleverDrop','CleverDrop шығарылымдары','CleverDrop releases'],
installed:['Установленная версия','Орнатылған нұсқа','Installed version'],
latest:['Добавили FileGator и индикатор подготовки ZIP. Уведомления больше не сдвигают карточки.','FileGator және ZIP дайындау индикаторы қосылды. Хабарландырулар енді карталарды жылжытпайды.','Added FileGator access and ZIP progress. Notifications no longer move the cards.'],
milestones:['История развития','Даму тарихы','Project history'],
design:['Тёмная тема, новый логотип и единое оформление входа с HestiaCP.','Қараңғы тақырып, жаңа логотип және HestiaCP стиліндегі кіру беті.','Dark theme, new logo and login layout aligned with HestiaCP.'],
integration:['Вход через HestiaCP, переключение пользователей и экспорт сайта с базой данных.','HestiaCP арқылы кіру, пайдаланушыны ауыстыру және сайтты дерекқормен экспорттау.','HestiaCP sign-in, account switching and site exports with a database.'],
start:['Первый прототип. Проверка ZIP, резервные копии и восстановление сайта.','Алғашқы үлгі. ZIP тексеру, сақтық көшірме және сайтты қалпына келтіру.','First prototype with ZIP review, backups and site recovery.'],
installGuide:['Установка и обновление ↗','Орнату және жаңарту ↗','Installation and updates ↗'],
allReleases:['Все релизы на GitHub ↗','GitHub-тағы барлық шығарылымдар ↗','All releases on GitHub ↗'],
closeDialog:['Закрыть','Жабу','Close'],
manager:['Файлы','Файлдар','Files'],
switchRelease:['Администратор может открыть файлы выбранного пользователя одним нажатием. Во время операции кнопки блокируются, а уведомления появляются по центру экрана.','Әкімші таңдалған пайдаланушының файлдарын бір рет басып аша алады. Операция кезінде батырмалар бұғатталып, хабарлама экран ортасында көрсетіледі.','Administrators can open the selected user’s files in one click. Controls lock during operations and notifications appear in the center.'],
switchPanel:['HestiaCP переключится на этого пользователя во всех вкладках','HestiaCP барлық қойындыда осы пайдаланушыға ауысады','HestiaCP will switch to this user in all tabs'],
popup:['Разрешите открытие новой вкладки для FileGator.','FileGator үшін жаңа қойынды ашуға рұқсат беріңіз.','Allow a new tab for FileGator.'],
title:['Создавай с ИИ. Публикуй в один клик.','ЖИ көмегімен жаса. Бір шерту арқылы жарияла.','Create with AI. Publish in one click. Controls lock during operations and notifications appear in the center.'],
login:['Войти через HestiaCP','HestiaCP арқылы кіру','Sign in with HestiaCP'],
hint:['Войдите с учётной записью панели управления.','Басқару тақтасындағы тіркелгіңізбен кіріңіз.','Sign in with your control panel account.'],
projects:['Мои сайты','Менің сайттарым','My sites'],
account:['Пользователь','Пайдаланушы','Account'],
download:['Скачайте архив','Жобаны жүктеп алу','Download the ZIP'],
upload:['Загрузите на сервер','Сайтты жаңарту','Upload to server'],
files:['Файлы сайта','Сайт файлдары','Website files'],
cancel:['Отмена','Бас тарту','Cancel'],
export:['Скачать ZIP','ZIP жүктеп алу','Download ZIP'],
drop:['Перетащите ZIP сюда. Перед публикацией вы увидите список изменений.','ZIP файлын осында сүйреңіз. Жариялау алдында өзгерістерді көресіз.','Drop a ZIP here to review changes before publishing.'],
zip:['Загрузить ZIP','ZIP жүктеу','Upload ZIP'],
403:['Нет прав на этот проект. Войдите снова.','Жобаға қолжетімділік жоқ. Қайта кіріңіз.','Access denied. Sign in again.'],
422:['Не удалось прочитать или записать файлы. Проверьте права, ссылки и свободное место.','Файлдарға қатынасты, сілтемелерді және бос орынды тексеріңіз.','Check file permissions, symbolic links and free space.'],
424:['Не удалось обработать базу. Проверьте выбор базы и SQL. Для работы с файлами выберите «Без базы».','Дерекқорды және SQL файлын тексеріңіз. Тек файлдар үшін «Дерекқорсыз» таңдаңыз.','Check your database and SQL. Choose No database for files only.'],
507:['Недостаточно места для резервной копии.','Сақтық көшірмеге орын жеткіліксіз.','Not enough storage for a backup.'],
logout:['Выйти','Шығу','Sign out'],site:['Сайт','Сайт','Site'],db:['База данных','Дерекқор','Database'],
none:['Без базы','Дерекқорсыз','No database'],demo:['Демо · данные до перезапуска','Демо · қайта іске қосқанға дейін','Demo · resets on restart'],
warn:['ZIP включает все файлы и выбранную базу. Проверьте пароли и личные данные перед отправкой ИИ.','ZIP ішінде барлық файлдар мен таңдалған дерекқор бар. ЖИ-ге жібермес бұрын құпиясөздер мен жеке деректерді тексеріңіз.','ZIP contains all files and the selected database. Check credentials and personal data before sharing with AI.'],
review:['+ Добавить · ~ Изменить · − Удалить','+ Қосу · ~ Өзгерту · − Жою','+ Add · ~ Change · − Delete'],
sql:['Выполнить SQL с заменой данных','Деректерді SQL арқылы ауыстыру','Run SQL and replace data'],
publish:['Опубликовать','Жариялау','Publish'],history:['История изменений','Өзгерістер тарихы','Change history'],
restore:['Восстановить','Қалпына келтіру','Restore'],
confirm:['Заменить файлы сайта','Сайт файлдарын ауыстыру','Replace site files'],
confirmDB:['Данные выбранной базы будут перезаписаны!','Таңдалған дерекқор қайта жазылады!','Selected database will be overwritten!'],
preparing:['Готовим ZIP…','ZIP дайындап жатырмыз…','Preparing ZIP…'],
dumping:['Копируем базу данных…','Дерекқорды көшіріп жатырмыз…','Backing up the database…'],
packing:['Упаковываем файлы сайта…','Сайт файлдарын мұрағаттап жатырмыз…','Compressing site files…'],
verifying:['Проверяем архив…','Мұрағатты тексеріп жатырмыз…','Verifying the archive…'],
receiving:['Получаем ZIP','ZIP жүктелуде','Receiving ZIP'],
ready:['Архив готов. Скачивание началось.','Мұрағат дайын. Жүктеу басталды.','Archive ready. Download started.'],
please:['Пожалуйста, подождите','Күте тұрыңыз','Please wait'],
wait:['Обработка…','Өңделуде…','Working…'],done:['Опубликовано','Жарияланды','Published'],
same:['Нет изменений','Өзгерістер жоқ','No changes'],noSites:['У этой учётной записи нет доступных сайтов с каталогом public_html.','Қолжетімді сайттар жоқ','No eligible sites'],
400:['Проверьте ZIP и наличие index.html или index.php','ZIP және index.html немесе index.php файлын тексеріңіз','Check ZIP and index.html or index.php'],
409:['Проект изменился. Обновите страницу.','Жоба өзгерді. Бетті жаңартыңыз.','Project changed. Reload.'],
412:['Проверьте выбор базы и database.sql','Дерекқор мен database.sql файлын тексеріңіз','Check database selection and database.sql'],
413:['Лимит проекта — 512 МиБ и 50 000 файлов. Проверьте также лимит SQL.','Жоба 512 МиБ, 50 000 файлға дейін. SQL шегін тексеріңіз.','Project limit: 512 MiB, 50,000 files. Check the SQL limit.'],
error:['Ошибка. Проверьте сайт и журнал службы.','Қате. Сайт пен қызмет журналын тексеріңіз.','Error. Check the site and service log.']
}
$('#lang').value=localStorage.lang||'RU'
const t=k=>(strings[k]||strings.error)[$('#lang').selectedIndex]
document.documentElement.lang=$('#lang').value.toLowerCase()
document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i))
$('#updates').title=$('#updates').ariaLabel=t('updates')
$('#dismiss').ariaLabel=t('closeDialog')
$('#updates').onclick=()=>{
 const dialog=$('#releases')
 dialog.showModal()
 dialog.scrollTop=0
 refreshHistory()
}
$('#lang').onchange=()=>{localStorage.lang=$('#lang').value;location.reload()}
let current,pending,digest,locked=false
let hideTimer,waitTimer,working=false
$('#hideNotice').ariaLabel=t('closeDialog')
$('#hideNotice').onclick=()=>{if(!locked)message('')}
function setBusy(value){
 locked=value
 document.body.classList.toggle('busy',value)
 for(const node of document.querySelectorAll('header,main,footer')){
   node.inert=value
   node.setAttribute('aria-busy',String(value))
 }
 $('#hideNotice').hidden=value||$('#notice').hidden
}
for(const type of ['dragover','drop']){
 document.addEventListener(type,event=>{
   if(locked){event.preventDefault();event.stopImmediatePropagation()}
 },true)
}
function message(s,error=false,busy=false){
 clearTimeout(hideTimer)
 clearTimeout(waitTimer)
 working=busy
 $('#notice').hidden=!s
 $('#hideNotice').hidden=locked||!s
 $('#notice').classList.toggle('error',error)
 $('#message').textContent=s
 $('#meter').hidden=!busy
 $('#meter').removeAttribute('value')
 if(s&&!busy)hideTimer=setTimeout(()=>message(''),5000)
}
function progress(stage,percent){
 message(t('please')+'\n'+t(stage)+(percent==null?'':' · '+percent+'%'),false,true)
 if(percent!=null)$('#meter').value=percent
}
async function archive(databaseOnly=false){
 const headers={'X-CD-Job':crypto.randomUUID()}
 let polling=true,timer
 progress('preparing')
 async function poll(){
   try{
     const r=await fetch(url('progress'),{headers})
     const stage=r.ok?await r.json():null
     if(polling&&stage)progress(stage)
   }catch{} // A failed status request must not interrupt the ZIP.
   if(polling)timer=setTimeout(poll,650)
 }
 timer=setTimeout(poll,350)
 let response
 try{response=await fetch(url('export',databaseOnly?{dbzip:'yes'}:{}),{headers})}
 finally{polling=false;clearTimeout(timer)}
 if(!response.ok)throw Error(String(response.status))
 const total=Number(response.headers.get('Content-Length'))
 progress('receiving',total?0:null)
 if(!total||!response.body||!window.TransformStream)return response.blob()
 let received=0,last=0
 const stream=response.body.pipeThrough(new TransformStream({
   transform(chunk,controller){
     received+=chunk.length
     const percent=Math.min(100,Math.floor(received*100/total))
     if(percent!==last){last=percent;progress('receiving',percent)}
     controller.enqueue(chunk)
   }
 }))
 return new Response(stream,{headers:{'Content-Type':'application/zip'}}).blob()
}
const url=(op,q={})=>'/api/'+op+'?'+new URLSearchParams({owner:$('#owner').value,site:$('#site').value,...q})
async function api(op,q={},body,headers={}){
 const r=await fetch(url(op,q),body===undefined?{}:{method:'POST',headers:{'X-CleverDrop':'1',...headers},body})
 if(!r.ok){
   const error=Error(String(r.status))
   if(r.status===422&&r.headers.get('Content-Type')?.startsWith('application/json')){
     const detail=await r.json()
     if(detail.code==='filenameEncoding')error.folder=detail.folder
   }
   throw error
 }
 return r.json()
}
async function run(fn){
 if(locked)return
 setBusy(true);message('')
 waitTimer=setTimeout(()=>message(t('wait'),false,true),300)
 try{
   await fn()
   clearTimeout(waitTimer)
   if(working)message('')
 }catch(e){
   $('#publish').disabled=$('#publishDB').disabled=$('#publishBoth').disabled=true
   if(e.message==='401'){
     document.body.classList.add('signed-out');$('#welcome').hidden=false
     $('#workspaceSidebar').hidden=$('#openAISettings').hidden=$('#hestiaAdmin').hidden=$('#maintenanceOpen').hidden=$('#returnAdmin').hidden=$('#adminUpdate').hidden=$('#dashboard').hidden=$('#project').hidden=$('#logout').hidden=true
     message('')
   }else message(t(e.message),true)
 }finally{setBusy(false)}
}
function suggestedName(domain,now=new Date()){
 const pad=n=>String(n).padStart(2,'0')
 const date=[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')
 const time=[now.getHours(),now.getMinutes(),now.getSeconds()].map(pad).join('-')
 return domain.slice(0,60)+'_'+date+'_'+time
}
function ask(action,detail,initial=null,notice=false){
 const box=$('#decision'),field=$('#versionName'),edit=initial!==null
 if(box.open)return Promise.resolve(null)
 clearTimeout(waitTimer)
 message('')
 $('#decisionTitle').textContent=t(action)
 $('#decisionText').textContent=detail
 $('#nameRow').hidden=!edit
 $('#decline').hidden=notice
 const accept=$('#accept')
 accept.textContent=t(notice?'closeDialog':edit?'saveLabel':action)
 field.value=initial??''
 field.oninput=()=>{accept.disabled=edit&&!field.value.trim()}
 field.oninput()
 return new Promise(resolve=>{
   let result=null
   $('#decisionForm').onsubmit=e=>{
     e.preventDefault()
     if(accept.disabled)return
     result=edit?field.value.trim():true
     box.close()
   }
   box.onclose=()=>{field.value='';resolve(result)}
   box.showModal()
   if(edit){field.focus();field.select()}
   else (notice?accept:$('#decline')).focus()
 })
}
for(const form of [$('#createForm'),$('#briefForm')]){
 form.addEventListener('invalid',event=>{
   event.preventDefault()
   const input=event.target
   if(!$('#decision').open)ask('checkInput',input.validationMessage,null,true).then(()=>input.focus())
 },true)
}
function dbLabel(name){return name?t('db')+': '+name:t('dbNotSelected')}
function releaseOrder(a,b){
 const parts=tag=>tag.slice(1).split(/\.|-beta\./).map(Number)
 const x=parts(a),y=parts(b)
 for(let i=0;i<4;i++){
   const delta=(y[i]??Infinity)-(x[i]??Infinity)
   if(delta)return delta
 }
 return 0
}
let historyRequest=0
function resetPanelLog(){
 $('#panelEvents').hidden=true
 $('#panelEvents').textContent=''
}
$('#panelLog').onclick=async()=>{
 const box=$('#panelEvents'),btn=$('#panelLog'),seq=historyRequest
 if(!box.hidden){resetPanelLog();return}
 btn.disabled=true
 try{
   const events=await api('panel-log')
   if(seq!==historyRequest||btn.hidden)return
   box.textContent=events.length?'cleverdrop-panel.service':t('emptyLog')
   for(const event of events){
     const line=document.createElement('p')
     line.textContent=new Date(event.At).toLocaleString(document.documentElement.lang)+' · '+t(event.Code)
     box.append(line)
   }
   box.hidden=false
 }catch{if(seq===historyRequest&&!btn.hidden){box.textContent=t('error');box.hidden=false}}
 finally{btn.disabled=false}
}
async function refreshHistory(){
 resetPanelLog()
 const seq=++historyRequest
 const current=$('#localHistory article a').textContent
 const link=$('#adminUpdate'),state=$('#releaseState'),list=$('#githubHistory')
 $('#currentTag').textContent=current
 state.textContent=t('checkingVersion')
 link.hidden=$('#lastCheck').hidden=list.hidden=true
 $('#localHistory').hidden=false
 $('#releaseCount').textContent=''
 try{
   if(link.getAttribute('href')){
     await api('refresh-releases',{},'')
     if(seq!==historyRequest)return
   }
   const {notes,checked,fresh}=await api('releases')
   if(seq!==historyRequest)return
   const tags=Object.keys(notes).filter(tag=>/^v\d{1,8}\.\d{1,8}\.\d{1,8}(-beta\.\d{1,8})?$/.test(tag)).sort(releaseOrder)
   if(!tags.length)throw Error()
   const latest=tags[0],newer=releaseOrder(latest,current)<0
   const valid=fresh&&releaseOrder(latest,current)<=0
   const entries=tags.map(tag=>{
     const article=document.createElement('article'),a=document.createElement('a'),p=document.createElement('p')
     a.href='https://github.com/zti-kz/cleverdrop/releases/tag/'+tag
     a.target='_blank';a.rel='noopener noreferrer';a.textContent=tag
     article.append(a)
     if(tag===current)article.append(' · '+t('installed'))
     p.textContent=notes[tag]||t('seeGitHub')
     article.append(p)
     return article
   })
   list.replaceChildren(...entries)
   $('#localHistory').hidden=true;list.hidden=false
   $('#releaseCount').textContent='· GitHub ('+tags.length+')'
   $('#lastCheck').textContent=t('updatedAt')+' · '+new Date(checked).toLocaleString(document.documentElement.lang)
   $('#lastCheck').hidden=false
   state.textContent=!valid?t('oldHistory'):newer?t('targetVersion')+' '+latest:t('currentRelease')
   if(valid&&newer&&link.hasAttribute('href')){
     link.textContent=t('adminUpdate')+' · '+latest
     link.hidden=false
   }
 }catch{
   if(seq===historyRequest)state.textContent=t('localHistory')
 }
}
const maintenanceActions={
 status:['Состояние служб','Қызметтер күйі','Service status'],
 doctor:['Диагностика','Диагностика','Diagnostics'],
 repair:['Исправить настройки и HTTPS','Баптаулар мен HTTPS түзету','Repair configuration and HTTPS'],
 'ssh-check':['Блокировки Fail2Ban','Fail2Ban бұғаттаулары','Fail2Ban bans'],
 logs:['Журнал служб','Қызмет журналы','Service log'],
 'sessions-status':['Диск и очистка PHP-сессий','Диск және PHP сессиялары','Disk and PHP session cleanup'],
 'sessions-inspect':['Подсчитать старые сессии','Ескі сессияларды санау','Count old sessions'],
 'sessions-enable':['Очищать сессии ежедневно в 03:17','Күнде 03:17-де тазалау','Enable daily cleanup at 03:17'],
 'sessions-disable':['Отключить ежедневную очистку','Күнделікті тазалауды өшіру','Disable daily cleanup'],
 'sessions-clean':['Удалить старые сессии','Ескі сессияларды жою','Delete old sessions'],
 update:['Версия, обновление и журнал','Нұсқа, жаңарту және журнал','Version, updates and history'],
 reinstall:['Переустановить текущую версию','Ағымдағы нұсқаны қайта орнату','Reinstall this version'],
 reset:['Сбросить и переустановить','Қалпына келтіріп қайта орнату','Reset and reinstall'],
 uninstall:['Удалить CleverDrop','CleverDrop жою','Uninstall CleverDrop']
}
let maintTimer,maintBusy=false
const maintText=list=>list[$('#lang').selectedIndex]
function maintainControls(busy){
 maintBusy=busy
 $('#maintChoice').disabled=$('#saveSQLLimit').disabled=$('#sqlLimitValue').disabled=busy
 const action=$('#maintChoice').value
 $('#maintStart').disabled=busy||(!$('#maintVerify').hidden&&$('#maintWord').value!==action)
}
function chooseMaintenance(){
 const a=$('#maintChoice').value,danger=['reset','uninstall','sessions-clean'].includes(a)
 const warning={
  reset:['История всех сайтов и прогресс курсов уйдут в архив. Сайты, базы и домен сохранятся.','Тарих пен оқу барысы архивке өтеді. Сайттар мен дерекқорлар сақталады.','All history and course progress will be archived. Sites and databases stay intact.'],
  uninstall:['Панель CleverDrop отключится. Домен перейдёт на стандартный прокси и может показать файлы public_html. Данные приложения уйдут в архив.','CleverDrop өшеді. Стандартты прокси public_html файлдарын көрсетуі мүмкін. Деректер архивке өтеді.','CleverDrop will stop. The default proxy may expose public_html. App data will be archived.'],
  reinstall:['Сохранит данные и перезапустит службы. Дождитесь окончания публикаций.','Деректер сақталып, қызметтер қайта іске қосылады. Жариялау аяқталғанша күтіңіз.','Preserves data and restarts services. Wait for all deployments to finish.'],
  repair:['Может изменить пакеты PHP и настройки сертификата панели.','PHP пакеттері мен сертификат баптаулары өзгеруі мүмкін.','May change PHP packages and panel certificate settings.'],
  'ssh-check':['Число заблокированных адресов по правилам. Для своего IP выполните cleverdrop ssh-check в SSH.','Бұғатталған мекенжайлар саны. Өз IP үшін SSH арқылы cleverdrop ssh-check орындаңыз.','Ban counts per jail. Run cleverdrop ssh-check in SSH for your own IP.'],
  logs:['Последние события без приватного текста. Полный журнал доступен через cleverdrop logs.','Соңғы оқиғалар. Толық журнал үшін cleverdrop logs.','Event summary. Use cleverdrop logs for full details.']
 }
 const cleanup=['Удаляет PHP-сессии всех пользователей старше суток. Возможен выход из сайтов.','Барлық пайдаланушылардың бір күннен ескі сессиялары жойылады.','Deletes PHP sessions older than a day for all users. Some users may be signed out.']
 $('#maintHint').textContent=maintText(a.startsWith('sql-limit-')?['Для всех сайтов. Файлы и SQL вместе до 512 МиБ. Для сравнения больших баз нужна свободная память.','Барлық сайттар үшін. Файлдар мен SQL бірге 512 МиБ дейін. Салыстыруға бос жад қажет.','All sites. Files and SQL combined up to 512 MiB. Comparing large dumps requires free RAM.']:warning[a]||(['sessions-enable','sessions-clean'].includes(a)?cleanup:['','','']))
 $('#maintVerify').hidden=!danger
 $('#maintVerify span').textContent=maintText(['Для подтверждения введите ','Растау үшін енгізіңіз ','Type to confirm '])+a
 $('#maintWord').value=''
 $('#maintStart').textContent=t(a==='update'?'workspaceUpdate':'maintRun')
 $('#maintStart').classList.toggle('danger',danger)
 maintainControls(maintBusy)
}
async function maintenanceState(id='',tries=0){
 const out=$('#maintOutput')
 clearTimeout(maintTimer)
 try{
  const r=await api('maintenance')
  if(!$('#maintenanceBox').open)return
  if(id&&r.request!==id){
   if(tries>6)throw Error()
   maintTimer=setTimeout(()=>maintenanceState(id,tries+1),1000);return
  }
  const busy=r.state==='running'
  maintainControls(busy)
  const labels={done:['Готово','Дайын','Done'],running:['Выполняется…','Орындалуда…','Running…'],error:['Ошибка. Проверьте journalctl -u cleverdrop-maintenance','Қате. journalctl -u cleverdrop-maintenance','Failed. Check journalctl -u cleverdrop-maintenance']}
  if(r.action?.startsWith('sql-limit-')){
   const value=r.action.slice('sql-limit-'.length)
   $('#maintLimitResult').textContent=r.state==='done'?t('sqlLimitSaved')+' · '+value+' MiB':maintText(labels[r.state])
   if(r.state==='done')$('#sqlLimitValue').value=value
   if(busy)maintTimer=setTimeout(()=>maintenanceState(r.request),2000)
   return
  }
  out.textContent=r.action?[(r.action.startsWith('sql-limit-')?t('sqlLimitField'):maintText(maintenanceActions[r.action])),maintText(labels[r.state]),...r.lines].join('\n'):''
  if(busy)maintTimer=setTimeout(()=>maintenanceState(r.request),2000)
 }catch{
  out.textContent=maintText(['Связь прервана. После перезапуска войдите заново. Статус в SSH — cleverdrop status.','Байланыс үзілді. Қайта кіріңіз. SSH — cleverdrop status.','Disconnected. Sign in again after restart or run cleverdrop status in SSH.'])
 }
}
function maintenanceTab(assistant,limits=false){
 $('#maintOperations').hidden=assistant||limits

 $('#maintLimits').hidden=!limits
 $('#maintOperationsTab').setAttribute('aria-pressed',String(!assistant&&!limits))
 $('#maintAssistantTab').setAttribute('aria-pressed',String(assistant))
 $('#maintLimitsTab').setAttribute('aria-pressed',String(limits))
}
$('#maintOperationsTab').onclick=()=>maintenanceTab(false)
function openServerAI(context){
 $('#serverAIContext').value=context
 $('#serverAIAnswer').textContent=''
 $('#serverAINext').hidden=true
 $('#serverAI').showModal()
}
$('#maintAssistantTab').onclick=()=>openServerAI($('#maintOutput').textContent||$('#maintLimitResult').textContent)
$('#sshToAI').onclick=()=>openServerAI(sshEmulator?.getSelection()||'')
$('#maintLimitsTab').onclick=async()=>{
 maintenanceTab(false,true)
 const field=$('#sqlLimitValue')
 field.value=''
 $('#maintLimitResult').textContent=t('wait')
 $('#saveSQLLimit').disabled=true
 try{
   const {sqlMiB}=await api('maintenance',{limits:'yes'})
   field.value=sqlMiB
   $('#maintLimitResult').textContent=''
   $('#saveSQLLimit').disabled=maintBusy
 }catch{$('#maintLimitResult').textContent=t('error')}
}
$('#saveSQLLimit').onclick=async()=>{
 const field=$('#sqlLimitValue'),value=field.valueAsNumber
 if(maintBusy||!Number.isInteger(value)||value<64||value>512){
   if(!maintBusy)$('#maintLimitResult').textContent=t('sqlLimitHint')
   return
 }
 maintainControls(true)
 try{
   $('#maintLimitResult').textContent=t('wait')
   const r=await api('maintenance',{},JSON.stringify({action:'sql-limit-'+value}))
   maintenanceState(r.request)
 }catch{maintainControls(false);$('#maintLimitResult').textContent=t('error')}
}
$('#maintenanceOpen').onclick=()=>{
 maintenanceTab(false)
 const select=$('#maintChoice')
 const groups=[
   ['maintGroupServer',['status','doctor','repair','ssh-check','logs']],
   ['maintGroupSessions',['sessions-status','sessions-inspect','sessions-enable','sessions-disable','sessions-clean']],
   ['maintGroupApp',['update','reinstall']],
   ['maintGroupDanger',['reset','uninstall']]
 ]
 select.replaceChildren(...groups.map(([label,actions])=>{
   const group=document.createElement('optgroup')
   group.label=t(label)
   for(const action of actions)group.append(new Option(maintText(maintenanceActions[action]),action))
   return group
 }))
 select.value="status"
 $('#maintOutput').textContent=$('#serverAIAnswer').textContent=''
 $('#serverAINext').hidden=true
 maintainControls(true);chooseMaintenance()
 $('#maintenanceBox').showModal()
 maintenanceState()
}
$('#serverAIAsk').onclick=async()=>{
 if(!$('#serverAITask').value.trim())return
 const button=$('#serverAIAsk'),out=$('#serverAIAnswer'),next=$('#serverAINext')
 button.disabled=true
 next.hidden=true
 out.textContent=t('wait')
 try{
   const reply=await api('ai-maintenance',{},JSON.stringify({task:$('#serverAITask').value,context:$('#serverAIContext').value}))
   out.textContent=reply.Explanation
   if(['doctor','status','repair'].includes(reply.Action)){
     next.hidden=false
     next.onclick=()=>{
       if(maintBusy)return
       $('#serverAI').close()
       maintenanceTab(false)
       $('#maintChoice').value=reply.Action
       chooseMaintenance()
       $('#maintChoice').focus()
     }
   }
 }catch(error){
   out.textContent=t(error.message==='409'?'serverAIRunFirst':error.message==='412'?'serverAIConnect':'aiFailed')
 }finally{button.disabled=false}
}
let sshEmulator,sshGeneration=0,sshOpening=false
function sshAPI(action,extra={}){
 return api('terminal',{},JSON.stringify({action,...extra}))
}
$('#openSSHTerminal').onclick=()=>{
 $('#maintenanceBox').close()
 $('#sshTerminal').showModal()
 $('#sshUser').focus()
}
$('#sshTerminal').addEventListener('close',()=>{
 sshGeneration++
 sshEmulator?.dispose()
 sshEmulator=null
 $('#sshTerminal').classList.remove('session-open')
 $('#sshForm').hidden=false
 $('#sshState').textContent=''
 if(!sshOpening)sshAPI('close').catch(()=>{})
})
$('#sshForm').onsubmit=async event=>{
 event.preventDefault()
 if(sshOpening||sshEmulator)return
 sshOpening=true
 const id=++sshGeneration
 $('#sshState').textContent=t('wait')
 try{
   await sshAPI('open',{user:$('#sshUser').value})
   if(id!==sshGeneration){await sshAPI('close');return}
   sshEmulator=new Terminal({cols:85,rows:28,scrollback:1000,disableStdin:false})
   sshEmulator.open($('#sshScreen'))
   $('#sshTerminal').classList.add('session-open')
   $('#sshForm').hidden=true
   $('#sshState').textContent=''
   let queue=Promise.resolve()
   sshEmulator.onData(data=>{
     queue=queue.then(()=>id===sshGeneration?sshAPI('input',{data}):null).catch(()=>{
       if(id===sshGeneration)$('#sshState').textContent=t('sshUnavailable')
     })
   })
   sshEmulator.focus()
   const poll=async()=>{
     if(id!==sshGeneration)return
     try{
       const r=await sshAPI('read')
       if(id!==sshGeneration)return
       if(r.Data)sshEmulator.write(Uint8Array.from(atob(r.Data),c=>c.charCodeAt(0)))
       if(!r.Done){setTimeout(poll,220);return}
     }catch{if(id!==sshGeneration)return}
     sshEmulator.options.disableStdin=true
     $('#sshState').textContent=t('sshClosed')
   }
   poll()
 }catch{if(id===sshGeneration)$('#sshState').textContent=t('sshUnavailable')}
 finally{sshOpening=false}
}
$('#maintChoice').onchange=chooseMaintenance
$('#maintWord').oninput=()=>maintainControls(maintBusy)
$('#maintStart').onclick=async()=>{
 if(maintBusy)return
 const action=$('#maintChoice').value
 if(action==='update'){$('#maintenanceBox').close();$('#updates').click();return}
 maintainControls(true)
 $('#maintOutput').textContent=maintText(['Запуск…','Іске қосу…','Starting…'])
 try{
 const r=await api('maintenance',{},JSON.stringify({action,confirmation:$('#maintWord').value}))
 chooseMaintenance()
 maintenanceState(r.request)
 }catch{maintainControls(false);$('#maintOutput').textContent=maintText(['Не удалось запустить. Проверьте состояние службы.','Іске қосылмады. Қызметті тексеріңіз.','Cannot start. Check service status.'])}
}
function reset(){
 const review=$('#review')
 review.hidden=true
 if(review.parentElement===$('#aiReviewSlot')){
   $('#zipReviewSlot').after(review)
   review.classList.remove('aiInlineReview')
 }
 pending=null;digest=null
}
function fill(selector,list){
 $(selector).replaceChildren(...list.map(n=>new Option(n,n)))
}
let signedInAs='',accountNames=[]
const accountKey='cleverdrop.lastAccount'
let siteIndex={}
function accountButtons(){
 const filter=$('#accountSearch').value.trim().toLowerCase()
 const list=$('#accountList')
 const cards=[]
 for(const n of accountNames){
  const domains=Array.isArray(siteIndex[n])?siteIndex[n]:[]
  const byName=n.toLowerCase().includes(filter)
  const matches=byName?domains:domains.filter(d=>d.includes(filter))
  if(!byName&&!matches.length)continue
  const card=document.createElement('div')
  card.className='userCard'
  const b=document.createElement('button')
  b.type='button'
  b.textContent=n
  b.setAttribute('aria-pressed',String(n===$('#owner').value))
  b.onclick=()=>{
   if(n!==$('#owner').value)run(()=>sites(matches.length===1?matches[0]:undefined,n))
  }
  card.append(b)
  for(const d of matches){
   const button=document.createElement('button')
   button.className='accountDomain'
   button.type='button'
   button.textContent=d
   button.onclick=()=>run(()=>sites(d,n))
   card.append(button)
  }
  if(!domains.length){
   const empty=document.createElement('small')
   empty.textContent=t('noDomains')
   card.append(empty)
  }
  cards.push(card)
 }
 list.replaceChildren(...cards)
 $('#noMatch').hidden=!!cards.length
}
$('#returnAdmin').title=$('#returnAdmin').ariaLabel=t('returnAdmin')
$('#returnAdmin').onclick=()=>run(()=>sites(undefined,signedInAs))
$('#hestiaAdmin').title='HestiaCP'
$('#hestiaAdmin').onclick=()=>{
 const panel=$('#hestiaAdmin').dataset.panel
 if(panel&&!$('#hestiaAdmin').hidden)window.open(panel,'_blank','noopener,noreferrer')
}
$('#accountSearch').placeholder=$('#accountSearch').ariaLabel=t('findAccount')
$('#accountSearch').oninput=accountButtons
$('#accountSearch').onkeydown=e=>{
 if(e.key==='Enter'&&$('#accountList').childElementCount===1)($('#accountList').querySelectorAll('.accountDomain').length===1?$('#accountList').querySelector('.accountDomain'):$('#accountList').querySelector('button')).click()
}
async function sites(preferred,target=$('#owner').value){
 let c=await api('sites',{owner:target})
 if(!target){
  signedInAs=c.User
  let last
  try{last=JSON.parse(sessionStorage.getItem(accountKey))}catch{}
  if(last?.actor===signedInAs&&c.Users?.includes(last.owner)&&last.owner!==signedInAs){
   try{c=await api('sites',{owner:last.owner});if(c.Sites.includes(last.site))preferred=last.site}
   catch(err){if(err.message!=='403')throw err}
  }
 }

 metadata={}
 $('#health').hidden=true
 reset();current=null;$('#project').hidden=true

 setZIPWorkspace(false)
 $('#dbBox').hidden=true
 $('#workspaceSidebar').hidden=false
 $('#internalAI').close()
 $('#adminUpdate').hidden=true
 resetPanelLog()
 const hestia=$('#hestiaAdmin')
 hestia.hidden=!c.PanelManage
 $('#maintAssistantTab').hidden=$('#sshToAI').hidden=true
 hestia.dataset.panel=c.PanelManage?new URL('/',c.PanelManage).href:''
 $('#maintenanceOpen').hidden=$('#panelLog').hidden=!c.PanelManage
 if(c.PanelManage)$('#adminUpdate').href=c.PanelManage
 else $('#adminUpdate').removeAttribute('href')
 document.body.classList.remove('signed-out');$('#welcome').hidden=true;$('#dashboard').hidden=false
 $('#logout').hidden=c.Demo
 const notice=$('#tlsNotice'), report=c.Renewal
 notice.hidden=!report
 notice.textContent=''
 if(report){
   const language=$('#lang').selectedIndex
   const label=(...values)=>values[language]
   const msg=report.Level==='expired'?label('Сертификат истёк','Сертификат мерзімі аяқталды','Certificate expired'):
     report.Level==='unavailable'?label('Не удалось проверить сертификат','Сертификатты тексеру мүмкін болмады','Certificate check failed'):
     report.Level?label('Сертификат истекает','Сертификат мерзімі аяқталады','Certificate expires'):
     report.Issue==='stale'?label('Нет свежей проверки HTTPS','HTTPS тексерісі ескірген','HTTPS check overdue'):
     label('Проверьте автопродление','Автоматты жаңартуды тексеріңіз','Check automatic renewal')
   const date=report.Expires?new Date(report.Expires*1000).toLocaleString(document.documentElement.lang):''
   notice.textContent=['HestiaCP · HTTPS',report.Host,msg,date,label('Проверьте DNS и Let’s Encrypt','DNS және Let’s Encrypt тексеріңіз','Check DNS and Let’s Encrypt'),'cleverdrop doctor'].filter(Boolean).join(' · ')
 }
 const files=$('#files')
 files.hidden=c.Demo||!c.Sites.length
 files.title=(c.SwitchFiles?t('switchPanel'):t('manager'))+' · '+c.User
 files.onclick=()=>openTool('files')
 $('#panelDB').onclick=()=>openTool('database')
 function openTool(tool){return run(async()=>{
   $('#preferences').close()
   const tab=window.open('about:blank','_blank')
   if(!tab)throw Error('popup')
   tab.opener=null
   try{
     const link=await api(tool,{owner:c.User,db:tool==='database'?$('#db').value:''},'')
     tab.location.replace(link)
     if(c.SwitchFiles&&link.startsWith('https://'))message(t('switchPanel')+' · '+c.User)
   }catch(e){tab.close();throw e}
 })}
 $('#user').textContent=c.Demo?t('demo'):(c.ContactName || c.User)
 $('#user').title=c.User
 const switched=!!c.SwitchFiles&&signedInAs!==c.User
 $('#returnAdmin').hidden=!switched
 canUseAI=false
 setZIPWorkspace(!canUseAI)
 $('#openAISettings').hidden=!canUseAI

 accountNames=(switched?[]:c.Users||[]).slice().sort((a,b)=>Number(b===c.User)-Number(a===c.User))
 $('#account').hidden=accountNames.length<2
 $('#owner').value=c.User
 siteIndex=switched?{}:(c.SiteIndex||{})
 $('#accountSearch').hidden=accountNames.length<2
 accountButtons()
 if(switched||accountNames.length>1){
   try{sessionStorage.setItem(accountKey,JSON.stringify({actor:signedInAs,owner:c.User,site:preferred}))}catch{}
 }
 fill('#site',c.Sites)
 $('#settings').hidden=c.Demo
 $('#newSite').hidden=!!c.Demo||accountNames.length>0
 if($('#wizard').dataset.owner!==c.User){
   $('#wizard').dataset.owner=c.User
   $('#briefForm').reset()
   $('#briefText').value=''
 }
 if(c.Sites.includes(preferred))$('#site').value=preferred
 renderWorkspaceSites()
 fill('#db',c.Databases)
 $('#db').add(new Option(t('none'),''),0)
 $('#selectors').hidden=!c.Sites.length
 $('#emptySites').hidden=!!c.Sites.length
 if(!c.Sites.length)return
 $('#dbBox').hidden=$('#project').hidden=false

 if(!canUseAI)setZIPWorkspace(true)
 await load()
}
$('#closeLogs').ariaLabel=t('closeDialog')
$('#logs').onclose=()=>{$('#logText').textContent='';$('#logPrompt').value='';$('#logPrompt').hidden=true}
$('#summaryLog').onclick=async()=>{
 const kinds=['PHP Fatal error','PHP Parse error','PHP Warning','PHP Notice','Uncaught','Permission denied','AH01071']
 const found=kinds.filter(kind=>$('#logText').textContent.includes(kind))
 const text=[t('fixPrompt'),current.overview.stack,metadata.backend,found.length?found.join(', '):t('unknown')].filter(Boolean).join('\n')
 const field=$('#logPrompt')
 field.value=text;field.hidden=false;field.select()
 try{await navigator.clipboard.writeText(text);$('#logs').close();message(t('errorCopied'))}catch{field.select()}
}
$('#errors').onclick=()=>run(async()=>{
 if($('#preferences').open)$('#preferences').close()
 const result=await api('logs')
 $('#logDomain').textContent=$('#site').value+' · '+t('logNote')
 $('#logText').textContent=result.lines||t('emptyLog')
 $('#logs').showModal()
})
let metadata={},canUseAI=false,historyScreen=false
async function load(){
 $('#openVersionHistory').hidden=true
 $('#health').hidden=true
 metadata={}
 $('#facts').textContent=''
 for(const id of ['visit','panelDB','errors'])$('#'+id).hidden=true
 reset();current=null
 historyScreen=false
 $('#siteWorkspace').classList.remove('historyScreen')
 $('#changes').hidden=true
 $('#versions').replaceChildren()
 $('#info').textContent=t('files')
 $('#choose').hidden=$('#export').hidden=$('#importDatabase').hidden=$('#dbArchiveHint').hidden=true
 $('#openAIChat').hidden=$('#liveEdit').hidden=true
 $('#choose').disabled=true
 $('#dbManagement').hidden=true
 $('#downloadDatabase').hidden=$('#dbVersions').hidden=$('#saveDBPoint').hidden=true
 $('#dbBox').hidden=false
 $('#export').disabled=true
 $('#savePoint').hidden=true
 $('#dbConflict').hidden=true
 $('#db').selectedIndex=-1
 try{metadata=$('#files').hidden?await api('metadata'):await api('identify',{},'')}
 catch(e){
   if(e.message==='412'){
     $('#dbConflict').hidden=false
     $('#dbConflict').textContent=t('dbFallback')
   }
   throw e
 }
 const meta=metadata
 if(!$('#files').hidden){
  $('#visit').href=(meta.ssl==='no'?'http://':'https://')+$('#site').value+'/'
  $('#visit').hidden=$('#errors').hidden=false
  if(meta.db){
    $('#panelDB').textContent=dbLabel(meta.db)+' ↗'
    $('#panelDB').title='phpMyAdmin · '+dbLabel(meta.db)
    $('#panelDB').hidden=false
  }
 }
 $('#db').value=meta.db||''
 $('#dbManagement').hidden=$('#files').hidden
 $('#downloadDatabase').hidden=$('#saveDBPoint').hidden=!meta.db||$('#files').hidden
 if(!$('#saveDBPoint').hidden)await databaseVersions()
 $('#dbEmpty').hidden=!!meta.db
 $('#importDatabase').hidden=$('#dbArchiveHint').hidden=!meta.db||$('#files').hidden||!!meta.conflict
 $('#importDatabase').disabled=!meta.db||$('#files').hidden||!!meta.conflict
 $('#dbConflict').hidden=!meta.conflict
 $('#dbConflict').textContent=t('conflictDB')+' · '+meta.conflict
 $('#info').textContent=t('files')+'\n'+dbLabel(meta.db)
 try{current=await api('state')}
 catch(e){
   if(e.message==='401')throw e
   $('#dbConflict').hidden=false
   $('#dbConflict').textContent=t('projectUnavailable')+' '+(e.folder?t('filenameEncoding').replace('{folder}',()=>e.folder):t(e.message))
   return
 }
 $('#liveEdit').hidden=$('#openAIChat').hidden=!canUseAI
 $('#choose').hidden=$('#export').hidden=false
 $('#export').textContent=t(meta.db?'exportWithDB':'export')
 $('#importDatabase').hidden=$('#dbArchiveHint').hidden=!meta.db||$('#files').hidden||!!meta.conflict
 $('#export').disabled=false
 $('#importDatabase').disabled=!!meta.conflict
 $('#choose').disabled=false
 $('#savePoint').hidden=$('#files').hidden
 if(current.bytes)$('#info').textContent+='\n'+t('sizeLabel')+': '+(current.bytes/1048576).toFixed(1)+' MiB'
 const details=current.overview
 if(meta.detected)message(t('autoDB')+' · '+dbLabel(meta.db))
 $('#facts').textContent=[details.stack,meta.backend,meta.ssl==='yes'?'SSL ✓':meta.ssl==='no'?'HTTP':'',t('fileCount')+' '+details.files].filter(Boolean).join('  ·  ')
 $('#openVersionHistory').hidden=false
 $('#changes').hidden=true
 if(!$('#walk').hidden&&guideStep===4)highlightGuide(false)
 for(const v of current.history){
   const b=document.createElement('button'),row=document.createElement('div')
   row.className='row'
   const title=document.createElement('strong'),line=document.createElement('span'),info=document.createElement('div')
   const date=new Date(v.Date).toLocaleString(document.documentElement.lang)
   title.textContent=v.Label||t('autoPoint')
   line.textContent=(v.Label?t('manualVersion'):t('automaticVersion'))+' · '+t('createdAt')+': '+date+' · '+(v.DB?dbLabel(v.DB):t('none'))
   info.append(title,line);row.append(info)
   b.textContent=t('restore')
   b.onclick=()=>run(async()=>{closeVersionHistory();await check({id:v.ID,name:title.textContent,date,db:v.DB})})
   const remove=document.createElement('button')
   remove.textContent=t('deleteVersion')
   remove.onclick=()=>run(async()=>{
     if(!await ask('deleteVersion',title.textContent))return
     await api('delete-version',{id:v.ID},'')
     row.remove()
   })
   row.append(b,remove);$('#versions').append(row)
 }
}
function setZIPWorkspace(active){
 active=active||!canUseAI
 $('#siteWorkspace').classList.toggle('zipWorkspace',active)
 $('#archives').hidden=!active

}
function openVersionHistory(){
 historyScreen=true
 $('#siteWorkspace').classList.add('historyScreen')
 $('#changes').hidden=false
 $('#openVersionHistory').setAttribute('aria-pressed','true')
}
function closeVersionHistory(){
 historyScreen=false
 $('#siteWorkspace').classList.remove('historyScreen')
 $('#changes').hidden=true
 $('#openVersionHistory').setAttribute('aria-pressed','false')
}
$('#openVersionHistory').onclick=openVersionHistory
$('#closeVersionHistory').onclick=closeVersionHistory
let guideStep=1
function startGuide(){
 setZIPWorkspace(true)
 guideStep=1;$('#walk').hidden=false;localStorage.cdIntro='1';guideText()
}
const narrowGuide=matchMedia('(max-width:900px)')
function clearGuide(){
 for(const item of document.querySelectorAll('.guideActive')){
   item.classList.remove('guideActive')
   item.removeAttribute('aria-current')
 }
}
function highlightGuide(scroll=true){
 clearGuide()
 const walk=$('#walk')
 const card=$(['#downloadCard','#ai','#drop','#overview'][guideStep-1])
 const target=narrowGuide.matches?card:$('#overview')

 const items=guideStep===4?[$('#visit'),$('#changes')].filter(el=>!el.hidden):[card]
 for(const el of items.length?items:[card]){
   el.classList.add('guideActive')
   el.setAttribute('aria-current','step')
 }
 walk.dataset.step=guideStep

}
narrowGuide.onchange=()=>{if(!$('#walk').hidden)highlightGuide(false)}
function guideText(){
 highlightGuide()
 $('#stepNo').textContent=t('guide')+' · '+guideStep+'/4'
 $('#stepText').textContent=t('guide'+guideStep)
 $('#continueGuide').hidden=guideStep===4
 if(guideStep===4)$('#skipGuide').focus({preventScroll:true})
}
$('#guide').onclick=startGuide
$('#continueGuide').onclick=()=>{guideStep++;if(guideStep===4)setZIPWorkspace(false);guideText()}
$('#skipGuide').onclick=()=>{
 clearGuide();$('#walk').hidden=true
}
async function databaseVersions(){
 const records=await api('state',{dbzip:'yes'})
 const list=$('#dbVersionList')
 list.replaceChildren()
 for(const record of records){
   const link=document.createElement('a')
   link.href=url('export',{dbzip:'yes',version:record.ID})
   link.textContent=record.Label||new Date(record.Date).toLocaleString(document.documentElement.lang)
   const row=document.createElement('div')
   row.append(link);list.append(row)
 }
 $('#dbVersions').hidden=!records.length
}
$('#saveDBPoint').onclick=()=>run(async()=>{
 const label=await ask('saveDBPoint',t('pointName'),suggestedName($('#site').value))
 if(!label)return
 await api('checkpoint',{dbzip:'yes',db:metadata.db},label)
 await databaseVersions()
 $('#dbVersions').open=true
 message(t('done'))
})
$('#savePoint').onclick=()=>run(async()=>{
 const label=await ask('savePoint',t('pointName'),suggestedName($('#site').value))
 if(!label)return
 message(t('please')+' · '+t('savePoint'),false,true)
 await api('checkpoint',{rev:current.rev},label)
 await load();openVersionHistory();message(t('done'))
})
function params(){return {dbzip:pending.dbzip?'yes':'no',merge:pending.ai?'yes':pending.id||pending.dbzip?'no':$('#strategy').value,rev:pending.dbzip?(pending.rev||""):current.rev,db:pending.dbzip?metadata.db:"",version:pending.id||'',sql:'no'}}
function checklist(r,restoring=false,conflict='',selectedDB=current?.db){
 const box=$('#checklist'),tech=$('#techBody')
 box.replaceChildren();tech.replaceChildren()
 const add=(text,kind='',target=box)=>{
   const el=document.createElement('p')
   el.textContent=text;el.className=kind;target.append(el)
 }
 const detail=text=>add(text,'',tech)
 const deleted=r.diff['−']||[]
 const count=k=>(r.diff[k]||[]).filter(n=>n!=='database.sql').length
 const hasFiles=['+','~','−'].some(k=>count(k))
 const db=r.database,changed=!!db?.Changed
 const unavailable=r.sql&&(!db||changed&&(!db.Only||conflict))
 const same=!hasFiles&&!changed&&!unavailable
 const key=same?(restoring?'nothingRestore':'nothingPublish'):unavailable||r.lint?.Failed?.length?'checkNeeded':hasFiles&&changed?'chooseParts':changed?'oneDataSet':'oneFileSet'
 $('#outcome').textContent=t(key)
 $('#outcome').className=same?'matched':''
 if(hasFiles){
   const parts=[['+','added'],['~','modified'],['−','removed']].filter(([k])=>count(k))
   add(t('siteFilesLabel')+' · '+parts.map(([k,label])=>t(label)+': '+count(k)).join(' · '),'counts')
 }else add(t(restoring?'sameFiles':'sameZip'),'counts')
 const info=r.review||{}
 if(info.entry)detail(t('entryFile')+': '+info.entry)
 if(info.size)detail(t('unpacked')+': '+(info.size/1048576).toFixed(2)+' MiB')
 if(db){
   add(dbLabel(selectedDB)+' — '+t(changed?'diffData':'sameData'),'dbStatus')
   if(db.Rows?.length)detail(t('numericIDs'))
   for(const d of db.Rows||[])detail(d.Table+'   +'+d.Added+'   ~'+d.Changed+'   −'+d.Removed+'   ·   '+d.Keys.join(', '))
   if(db.Tables?.length)detail(t('insertDiff')+' — '+db.Tables.join(', '))
   for(const v of db.Videos||[])add(v.Table+' · widget_media_video · ID '+v.ID+' — '+(v.Removed?t('videoRemoved')+' '+v.Removed:t('modified')))
   if(changed&&conflict)add(t('conflictDB')+' · '+conflict,'warning')
   else if(changed)add(t(db.Only?(restoring?'restoreRisk':'dbReplace'):(restoring?'wrongBackupDB':'dbSkip')),'warning')
 }else if(r.sql)add(t('noTargetDB'),'warning')
 else if(selectedDB)add(dbLabel(selectedDB)+' — '+t(restoring?'withoutSQL':'zipWithoutSQL'),'dbStatus')
 if(info.prefix)detail(t('nested')+' — '+info.prefix)
 const config=(r.diff['~']||[]).filter(n=>/\/(\.env|\.htaccess|wp-config\.php|configuration\.php|database\.php|config\.php)$/i.test(n))
 if(config.length)add(t('modified')+' · '+config.slice(0,6).join(', '),'warning')
 const critical=deleted.filter(n=>/\/(\.env|\.htaccess|wp-config\.php|config\.php|composer\.json|index\.(php|html?))$/i.test(n))
 if(critical.length)add(t('important')+' — '+critical.slice(0,6).join(', '),'warning')
 if(count('−')>current.overview.files/2)add(t('many'),'warning')
 const lint=r.lint
 if(lint?.Total){
   detail(t('checkedPHP')+' '+lint.Checked+'/'+lint.Total+(lint.Version?' · PHP '+lint.Version:''))
   if(lint.Checked<lint.Total)add(t('noLint'),'warning')
   if(lint.Failed?.length)add(t('badPHP')+' '+lint.Failed.join(', '),'failure')
 }
}
let diagnostic=''
function showHealth(h){
 if(!h)return
 const ok=h.HTTP>=200&&h.HTTP<300&&h.TLS!=='unknown'&&!h.Errors.length
 const items=[h.HTTP?'HTTP '+h.HTTP:t('unknown'),h.TLS==='ok'?'TLS ✓':h.TLS==='off'?'HTTP · TLS —':'TLS · '+t('unknown')]
 if(h.HTTP>=300&&h.HTTP<400)items.push(t('redirect'))
 items.push(h.Logs?(h.Errors.join(', ')||t('noErrors')):t('noLog'))
 diagnostic=t('fixPrompt')+'\n'+items.join('\n')
 $('#healthText').textContent=items.join(' · ')
 $('#healthTitle').textContent=t(h.RollbackFailed?'undoBad':h.RolledBack?'undoGood':ok?'healthy':'attention')
 $('#health').classList.toggle('warning',!ok)
 $('#recover').hidden=h.RolledBack||ok||$('#changes').hidden
 $('#manualError').hidden=true
 $('#health').hidden=false
 $('#health').scrollIntoView({block:'nearest'})
}

$('#recover').onclick=()=>{
 openVersionHistory()
 $('#changes').scrollIntoView({block:'nearest'})
}
$('#hideHealth').onclick=()=>$('#health').hidden=true
$('#copyError').onclick=async()=>{
 try{await navigator.clipboard.writeText(diagnostic);message(t('errorCopied'))}
 catch{const field=$('#manualError');field.value=diagnostic;field.hidden=false;field.select()}
}
async function check(data){
 if(!current&&!data?.dbzip&&!pending?.dbzip)throw Error('409')
 if(data){reset();pending=data;$('#strategy').value='yes';$('#strategyBox').hidden=!!data.id||!!data.dbzip||!!data.ai}
 digest=null
 $('#publish').disabled=true
 const r=await api('check',params(),pending.file||'')
 if(pending.dbzip)pending.rev=r.rev
 digest={files:r.digest,database:r.database?.Only,both:r.database?.Both}
 checklist(r,!!pending.id,metadata.conflict,pending.dbzip?metadata.db:current?.db)
 pending.removed=r.diff['−']?.length||0
 $('#summaryBox').hidden=!r.summary
 $('#summaryBox').open=!!r.summary
 $('#summaryBody').textContent=r.summary||''

  const lines=Object.entries(r.diff).flatMap(([s,a])=>a.map(n=>s+' '+n))
 const restore=!!pending.id
 $('#reviewTitle').textContent=t(restore?'restoreTitle':'publishTitle')
 const source=[t('site')+': '+$('#site').value,t(restore?'versionLabel':'zipLabel')+': '+pending.name]
 if(restore)source.push(t('createdAt')+': '+pending.date)
 if(restore&&pending.db&&current.db!==pending.db)source.push(t('versionLabel')+' · '+dbLabel(pending.db))
 $('#filename').textContent=source.join('\n')
 const visibleLines=lines.filter(line=>line.slice(2)!=='database.sql')
 $('#review pre').hidden=!visibleLines.length
 $('#tech').open=false
 $('#tech').hidden=!$('#techBody').childElementCount&&!visibleLines.length
 const reviewLines=r.fileDetails?.length?[t('detailsLimit'),...r.fileDetails,...['~','+','−'].flatMap(op=>visibleLines.filter(line=>line[0]===op)).slice(r.fileDetails.length)]:visibleLines
 $('#review pre').textContent=t('changesList')+'\n'+reviewLines.join('\n')
 const files=!pending.dbzip&&visibleLines.length>0&&!r.lint?.Failed?.length
 const db=!!digest.database&&!metadata.conflict
 const actions=[['publish',files,'restoreFiles','filesOnly'],['publishDB',db,'restoreDB','databaseOnly'],['publishBoth',db&&files&&digest.both,'restoreBoth','both']]
 for(const [id,show,historyLabel,zipLabel] of actions){
   const button=$('#'+id)
   button.hidden=button.disabled=!show
   button.textContent=t(restore?historyLabel:zipLabel)
 }
 $('#cancel').textContent=t(files||db?'cancel':'closeDialog')
 $('#liveWarning').hidden=!!pending.ai||(!files&&!db)
 $('#liveWarning').textContent=t(restore?'restoreLive':'live')
 historyScreen=false
 $('#siteWorkspace').classList.remove('historyScreen')
 $('#refineAI').hidden=!pending.ai
 const review=$('#review')
 if(pending.ai){
   $('#aiReviewSlot').append(review)
   review.classList.add('aiInlineReview')
   $('#publish').textContent=t('aiPublishLive')
   $('#tech').open=false
 }
 review.hidden=false
 if(!pending.ai)review.scrollIntoView({block:'nearest'})
}
let aiSettingsOnly=false
const aiThreads=new Map()
let aiLastTask=''
function aiThreadKey(){return JSON.stringify([signedInAs,$('#owner').value,$('#site').value])}
function addAIMessage(key,role,text){
 const thread=aiThreads.get(key)||[]
 thread.push({role,text})
 aiThreads.set(key,thread.slice(-20))
 if(key===aiThreadKey())renderAIThread()
}
function renderAIThread(){
 const log=$('#aiConversation'),messages=aiThreads.get(aiThreadKey())||[]
 log.replaceChildren()
 for(const {role,text} of messages){
   const item=document.createElement('article'),name=document.createElement('strong'),body=document.createElement('p')
   item.className=role==='user'?'aiMessage fromUser':'aiMessage'
   name.textContent=role==='user'?t('aiYou'):role==='system'?'CleverDrop':'OpenAI'
   body.textContent=text
   item.append(name,body)
   log.append(item)
 }
 log.hidden=!messages.length
 log.scrollTop=log.scrollHeight
}
async function refreshAI(){
 const {connected}=await api('ai-key')
 $('#aiConnect').hidden=connected
 $('#aiWork').hidden=!connected
 $('#aiTaskPanel').hidden=aiSettingsOnly
 $('#aiConnected').hidden=!aiSettingsOnly
 $('#disconnectAI').hidden=!aiSettingsOnly
 if(connected){
   $('#aiTarget').textContent=$('#site').value+($('#owner').value!==signedInAs?' · '+t('aiAdminKey'):'')
   if(!aiSettingsOnly)renderAIThread()
 }
}
async function aiAction(fn){
 const box=$('#internalAI')
 box.inert=true
 $('#aiStatus').textContent=t('wait')
 try{await fn();if(box.open&&$('#aiStatus').textContent===t('wait'))$('#aiStatus').textContent=''}
 catch{$('#aiStatus').textContent=t('aiFailed')}
 finally{box.inert=false;$('#personalAIKey').value=''}
}
function openAIDialog(settingsOnly){
 aiSettingsOnly=settingsOnly
 $('#internalAITitle').textContent=t(settingsOnly?'aiSettings':'aiChat')
 const field=$('#aiTaskText')
 field.value=''
 field.placeholder=t('aiTaskLabel')
 aiLastTask=''
 $('#askAI').disabled=true
 $('#aiDatabaseOffer').hidden=true
 $('#aiConnect').hidden=$('#aiWork').hidden=$('#disconnectAI').hidden=true
 const dialog=$('#internalAI')
 if(dialog.open)dialog.close()
 dialog.classList.toggle('workspaceChat',!settingsOnly)
 if(settingsOnly){
   document.body.append(dialog)
   dialog.showModal()
 }else{
   $('#workspaceChat').append(dialog)
   dialog.show()
   dialog.scrollIntoView({block:'nearest'})
 }
 aiAction(refreshAI)
}
$('#openAIChat').onclick=()=>openAIDialog(false)
$('#refineAI').onclick=()=>{
 const task=pending?.task
 if(!task)return
 reset()
 openAIDialog(false)
 const field=$('#aiTaskText')
 field.value=task.length<field.maxLength-1?task+'\n':task
 field.oninput()
 field.focus()
 field.setSelectionRange(field.value.length,field.value.length)
}
$('#openAISettings').onclick=()=>openAIDialog(true)
$('#pasteAIKey').onclick=async()=>{
 const field=$('#personalAIKey'),dialog=$('#internalAI')
 try{
   const key=(await navigator.clipboard.readText()).trim()
   if(!dialog.open||$('#aiConnect').hidden)return
   if(!/^sk-[A-Za-z0-9_-]+$/.test(key)||key.length>field.maxLength){
     $('#aiStatus').textContent=t('aiPasteInvalid')
     field.focus()
     return
   }
   field.value=key
   $('#aiStatus').textContent=''
   field.focus()
 }catch{
   if(!dialog.open||$('#aiConnect').hidden)return
   $('#aiStatus').textContent=t('aiPasteManual')
   field.focus()
 }
}
$('#saveAIKey').onclick=()=>aiAction(async()=>{
 await api('ai-key',{},JSON.stringify({key:$('#personalAIKey').value}))
 await refreshAI()
})
$('#disconnectAI').onclick=async()=>{
 if(!aiSettingsOnly)return
 if(!await ask('aiDisconnect',t('aiDeleteConfirm')))return
 await aiAction(async()=>{
   await api('ai-key',{},JSON.stringify({disconnect:true}))
   await refreshAI()
   $('#aiStatus').textContent=t('aiKeyDeleted')
 })
}
$('#aiTaskText').addEventListener('keydown',event=>{
 if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
   event.preventDefault()
   $('#askAI').click()
 }
})
$('#aiTaskText').oninput=()=>{$('#askAI').disabled=!$('#aiTaskText').value.trim()}
$('#askAI').onclick=()=>{
 if($('#internalAI').inert||locked||!$('#aiTaskText').value.trim())return
 aiAction(async()=>{
   const context=url('ai-edit'),revision=current?.rev,task=$('#aiTaskText').value,key=aiThreadKey()
   aiLastTask=task
   $('#aiTaskText').value=''
   $('#aiTaskText').oninput()
   addAIMessage(key,'user',task)
   const job=crypto.randomUUID(),headers={'X-CD-Job':job}
   const started=Date.now()
   let done=false,timer
   const poll=async()=>{
     if(done||url('ai-edit')!==context||!$('#internalAI').open)return
     try{
       const progress=await fetch(context.replace('/api/ai-edit?','/api/progress?'),{headers})
       const stage=await progress.json()
       if(!done&&['aiScanning','aiPlanning','aiReading','aiGenerating','aiPreparing'].includes(stage)){
         $('#aiStatus').textContent=t(stage)+' · '+Math.floor((Date.now()-started)/1000)+' s'
       }
     }catch{}
     if(!done)timer=setTimeout(poll,800)
   }
   timer=setTimeout(poll,350)
   let response
   try{response=await fetch(context,{method:'POST',headers:{...headers,'X-CleverDrop':'1'},body:JSON.stringify({task})})}
   finally{done=true;clearTimeout(timer)}
   $('#aiStatus').textContent=''
   if(url('ai-edit')!==context||current?.rev!==revision||!$('#internalAI').open)return
   if(response.status===202){
     const options=[...$('#db').options].map(option=>option.value).filter(Boolean)
     fill('#aiExistingDB',options)
     $('#aiExistingDBLabel').hidden=$('#aiBindDatabase').hidden=!options.length
     $('#aiDatabaseOffer').hidden=false
     $('#aiStatus').textContent=''
     return
   }
   if(response.status===204){addAIMessage(key,'assistant',t('aiNoChanges'));return}
   if(!response.ok){
     let detail={}
     try{detail=await response.json()}catch{}
     const code=detail?.code
     const known=['aiAuthError','aiQuotaError','aiProviderError','aiPlanError','aiDraftError','aiOutputLimit','aiInvalidJSON','aiResponseStopped']
     const label=known.includes(code)?code:response.status===422?'aiFileError':response.status===412?'serverAIConnect':'aiFailed'
     addAIMessage(key,'system',t(label))
     return
   }
   const file=await response.blob()
   $('#aiStatus').textContent=t('aiPreparing')
   await check({file,name:'AI.zip',ai:true,task})
   $('#aiStatus').textContent=''
   if(!$('#review').hidden)addAIMessage(key,'assistant',t('aiDraftReady'))
 })
}
async function linkFromChat(create){
 const target=$('#aiExistingDB').value
 if(!create&&!target)return
 const detail=create?$('#site').value:target+' · '+t('dbUse')
 if(!await ask(create?'newDB':'aiBindDatabase',detail))return
 const draft=$('#aiTaskText').value||aiLastTask
 await aiAction(async()=>{
   if(create){
     const result=await buttonAction('aiNewDB')
     if(result.Failed)throw Error(result.Failed)
   }else await api('bind',{db:target},'')
   await sites($('#site').value)
   const dialog=$('#internalAI')
   $('#workspaceChat').append(dialog)
   dialog.show()
   $('#aiDatabaseOffer').hidden=true
   $('#aiTaskText').value=draft
   $('#aiTaskText').oninput()
   $('#aiStatus').textContent=t('aiDatabaseReady')
 })
}
$('#aiBindDatabase').onclick=()=>linkFromChat(false)
$('#aiCreateDatabase').onclick=()=>linkFromChat(true)
$('#strategy').onchange=()=>run(()=>check())
const buttonAction=(action,options={},site=$('#site').value)=>api('manage',{site},JSON.stringify({action,...options}))
function receipt(r){
 $('#receiptTitle').textContent=r.Domain
 const results=$('#results')
 results.replaceChildren()
 for(const [items,ok] of [[r.Completed,true],[r.Failed,false]]){
  for(const key of items||[]){
   const node=document.createElement('p')
   node.className=ok?'passed':'failed'
   node.textContent=(ok?'✓ ':'⚠ ')+t(key)+(key==='bindDB'&&r.DB?' · '+r.DB:'')+(ok?'':' — '+t(key==='dnsCheck'?'dnsHelp':key==='cert'?'certHelp':'panelHelp'))
   results.append(node)
  }
 }
 const creds=[]
 if(r.Password)creds.push('MariaDB · localhost\n'+r.Login+'\n'+r.Password)
 if(r.AdminPassword)creds.push('WordPress · /wp-admin/\nwpadmin\n'+r.AdminPassword)
 $('#secrets').textContent=creds.join('\n\n')
 $('#secrets').hidden=$('#saveKeys').hidden=!creds.length
 $('#uploadNew').hidden=!r.Completed?.includes('starter')||!current||$('#site').value!==r.Domain||$('#kind').value!=='blank'
 $('#receipt').showModal()
}
$('#uploadNew').onclick=()=>{$('#receipt').close();$('#choose').click()}
$('#receipt').onclose=()=>{$('#secrets').textContent=''}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function changeSite(action,options={},site=$('#site').value){
 return run(async()=>{
  message(t('please')+'\n'+t(({redirect:'forceHTTPS',php:'changePHP',cache:'clearCache'})[action]||action),false,true)
  const r=await buttonAction(action,options,site)
  try{
   if(r.Completed?.length && action!=='cache')await sites(site)
  }finally{receipt(r)}
 })
}
function platformInfo(){
 return 'HestiaCP · Nginx + Apache · '+($('#needDB').value==='yes'?'PHP-FPM · MariaDB':'HTML · CSS · JavaScript')
}
function dbHint(){$('#platform').textContent=platformInfo()}
$('#needDB').onchange=dbHint
$('#newSite').onclick=()=>{
 if($('#newSite').hidden)return
 $('#types').replaceChildren(...t('typeList').split(',').map(s=>new Option(s,s)))
 dbHint()
 $('#editBrief').click()
 $('#wizard').showModal()
}
$('#editBrief').onclick=()=>{$('#briefForm').hidden=false;$('#briefResult').hidden=true}
$('#briefForm').onsubmit=e=>{
 e.preventDefault()
 const fields=[['projName','projectName'],['projectType','projectType'],['sections','sections'],['designBrief','designBrief']]
 $('#briefText').value=[t('briefIntro'),fields.map(([k,id])=>t(k)+' — '+$('#'+id).value.trim()).join('\n'),platformInfo(),t($('#needDB').value==='yes'?'briefDB':'briefStatic'),t('briefTech'),t('briefEnd')].join('\n\n')
 $('#copiedSpec').hidden=true
 $('#briefForm').hidden=true;$('#briefResult').hidden=false;$('#briefText').focus()
}
$('#copyBrief').onclick=async()=>{
 const text=$('#briefText')
 try{await navigator.clipboard.writeText(text.value);$('#copiedSpec').hidden=false}
 catch{text.focus();text.select()}
}
function builderStage(settings){
 $('#domainStage').hidden=settings
 $('#configStage').hidden=!settings
 $('#builderTitle').textContent=settings?'3/3 · '+t('setupStep'):'2/3 · '+t('domainStep')
 $('#chosenDomain').textContent=$('#domainInput').value.trim().toLowerCase()
 $('#wpEmail').disabled=!settings||$('#kind').value!=='wp'
 if($('#builder').open)$(settings?'#kind':'#domainInput').focus()
}
$('#toDNS').onclick=()=>builderStage(false)
$('#toSpec').onclick=()=>{$('#builder').close();$('#wizard').showModal()}
$('#skipBrief').onclick=$('#toDomain').onclick=()=>{
 const useDB=!$('#briefResult').hidden&&$('#needDB').value==='yes'
 $('#wizard').close()
 run(async()=>{
  const address=await buttonAction('address')
  $('#address').textContent=address.IP?'DNS · A → '+address.IP:t('ipMissing')
  $('#createForm').reset()
  $('#domainInput').setCustomValidity('')
  $('#newOwner').textContent=t('ownerLabel')+' · '+$('#user').textContent
  $('#kind').onchange()
  $('#makeDB').checked=useDB
  builderStage(false)
  $('#builder').showModal()
  $('#domainInput').focus()
 })
}
$('#kind').onchange=()=>{
 const kind=$('#kind').value
 $('#makeDB').disabled=['php','wp'].includes(kind)
 $('#makeDB').checked=['php','wp'].includes(kind)
 $('#makeDB').closest('label').hidden=kind!=='blank'
 $('#emailBox').hidden=kind!=='wp'
 $('#wpEmail').required=kind==='wp'
 $('#wpEmail').disabled=kind!=='wp'
}

$('#domainInput').oninput=()=>$('#domainInput').setCustomValidity('')
$('#createForm').onsubmit=async e=>{
 e.preventDefault()
 const name=$('#domainInput').value.trim().toLowerCase()
 if(name.length>253||!name.includes('.')||name.split('.').some(v=>!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(v))||Array.from($('#site').options).some(o=>o.value===name)){
   await ask('checkInput',t('invalidDomain'),null,true);$('#domainInput').focus();return
 }
 if(!$('#domainStage').hidden){builderStage(true);return}
 if(!await ask('create',$('#user').textContent+' · '+name))return
 $('#builder').close()
 changeSite('create',{kind:$('#kind').value,lang:document.documentElement.lang,email:$('#wpEmail').value,database:$('#makeDB').checked,ssl:$('#makeSSL').checked,force:$('#makeSSL').checked},name)
}
function preferences(){
 return run(async()=>{
  const r=await buttonAction('settings')
  $('#prefTitle').textContent=r.Domain
  $('#checks').replaceChildren()
  const mark=(label,ok)=>{
   const node=document.createElement('span')
   node.className=ok?'passed':'failed'
   node.textContent=(ok?'✓ ':'• ')+label
   $('#checks').append(node)
  }
  mark('DNS',r.DNS)
  mark('HTTP '+(r.Health.HTTP||'—'),r.Health.HTTP>=200&&r.Health.HTTP<400)
  mark('SSL',r.Health.TLS==='ok')
  if(current?.db)mark(dbLabel(pending?.dbzip?metadata.db:current?.db),!metadata.conflict)
  $('#ipInfo').textContent=(r.IP?'IP · '+r.IP+'  ':'')+(!r.DNS?t('dnsHelp'):'')
  $('#certBtn').hidden=r.SSL||!r.DNS
  $('#dbTools').hidden=!!metadata.db
  $('#moreTools').open=false
  if(r.Health.Errors?.length)$('#ipInfo').textContent+=' · '+r.Health.Errors.join(', ')
  $('#preferences').showModal()
 })
}
$('#settings').onclick=preferences
$('#retest').onclick=()=>{$('#preferences').close();preferences()}
$('#settingsFiles').onclick=()=>{$('#preferences').close();$('#files').click()}
async function applySetting(action,opts={},detail=''){
 if(!await ask(action==='cache'?'clearCache':action,$('#site').value+detail))return false
 $('#preferences').close();changeSite(action,opts);return true
}
$('#certBtn').onclick=()=>applySetting('cert',{force:true})
$('#purge').onclick=()=>applySetting('cache')
$('#createLinked').onclick=$('#addDB').onclick=()=>applySetting('newDB',{},' · '+t('bindHint'))
$('#task').onchange=()=>{$('#manualPrompt').hidden=true}
function taskText(){
 const task=$('#task').value
 const stack=[current?.overview?.stack,metadata.backend,current?.db?'MariaDB':''].filter(Boolean).join(' · ')
 return t('notesPrompt')+'\n'+t('prompt').replace(/\n\n([^\n]+)$/,(_,last)=>'\n\n'+(stack?stack+'\n':'')+last)+(task?t(task)+' ':'')
}

function renderWorkspaceSites(){
 const select=$('#site'),list=$('#workspaceSiteList')
 list.replaceChildren()
 $('#workspaceDomain').textContent=select.value||t('projects')
 for(const option of select.options){
   const button=document.createElement('button')
   button.type='button'
   button.textContent=option.value
   if(option.selected)button.setAttribute('aria-current','true')
   button.onclick=()=>{
     if(locked||select.value===option.value)return
     select.value=option.value
     select.onchange()
   }
   list.append(button)
 }
}
$('#site').onchange=()=>run(async()=>{
 $('#internalAI').close()
 renderWorkspaceSites()
 if(!$('#returnAdmin').hidden){
  try{sessionStorage.setItem(accountKey,JSON.stringify({actor:signedInAs,owner:$('#owner').value,site:$('#site').value}))}catch{}
 }
 await load()
})
$('#db').onchange=()=>run(async()=>{
 if($('#preferences').open)$('#preferences').close()
 if(!await ask('changeDbChoice',(metadata.db||t('none'))+' → '+($('#db').value||t('none'))+'? '+t('dbUse'))){if(metadata.db===undefined)$('#db').selectedIndex=-1;else $('#db').value=metadata.db||'';return}
 reset();current=null
 try{await api('bind',{db:$('#db').value},'')}catch(e){if(metadata.db===undefined)$('#db').selectedIndex=-1;else $('#db').value=metadata.db||'';throw e}
 await load()
})
$('#copyPrompt').onclick=()=>run(async()=>{
 const text=taskText(),field=$('#manualPrompt')
 try{
   await navigator.clipboard.writeText(text)
   field.hidden=true
   message(t('copied'))
 }catch{
   field.value=text
   field.hidden=false
   setTimeout(()=>field.select(),0)
 }
})
$('#importDatabase').onclick=()=>$('#databaseArchive').click()
$('#databaseArchive').onchange=e=>{selectFile([...e.target.files],true);e.target.value=''}
$('#export').onclick=()=>downloadArchive(false)
$('#downloadDatabase').onclick=()=>downloadArchive(true)
const downloadArchive=databaseOnly=>run(async()=>{
 const blob=await archive(databaseOnly)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=$('#site').value+(databaseOnly?'-'+metadata.db:'')+'.zip'
 a.click();message(t('ready'));setTimeout(()=>URL.revokeObjectURL(a.href),60000)
})
$('#cancel').onclick=reset
async function publishAI(){
 if(locked||!pending?.ai||!digest?.files)return
 const key=aiThreadKey()
 locked=true
 try{
   await aiAction(async()=>{
     $('#aiStatus').textContent=t('publishing')
     const result=await api('publish',{...params(),scope:'files',sql:'no',digest:digest.files},pending.file)
     reset()
     $('#aiStatus').textContent=''
     addAIMessage(key,'assistant',t(result.health?.RollbackFailed?'aiRollbackFailed':result.health?.RolledBack?'aiRolledBack':'aiPublished'))
     try{
       current=await api('state')
     }catch{
       current=null
       addAIMessage(key,'assistant',t('refreshFailed'))
     }
   })
 }finally{locked=false}
}
function publishScope(scope){
 if(pending?.ai)return publishAI()
 return run(async()=>{
 if(!digest?.[scope])return
 const files=scope!=='database',db=scope!=='files'
 const question=[files?t(!pending.id&&$('#strategy').value==='yes'?'mergeFiles':'confirm')+' '+$('#site').value+'?':t('keepFiles'),db?dbLabel(pending?.dbzip?metadata.db:current?.db)+' · '+t(pending.id?'restoreRisk':'confirmDB'):t('keepDB')]
 if(files&&pending.removed)question.unshift(t('removeAlert')+' · '+pending.removed)
 if(db&&metadata.conflict){message(t('conflictDB')+' · '+metadata.conflict,true);return}
 if(!await ask(pending.id?({files:'restoreFiles',database:'restoreDB',both:'restoreBoth'})[scope]:'publish',question.join('\n')))return
 message(t('publishing'),false,true)
 const result=await api('publish',{...params(),scope,sql:db?'yes':'no',digest:digest[scope]},pending.file||'')
 try{await load()}catch(e){
   if(e.message==='401')throw e
   message(t('refreshFailed'),true)
 }
 if(result.health)showHealth(result.health)
 else if(working)message(t('done'))
})
}
$('#publish').onclick=()=>publishScope('files')
$('#publishDB').onclick=()=>publishScope('database')
$('#publishBoth').onclick=()=>publishScope('both')
$('#choose').onclick=()=>$('#file').click()
function selectFile(files,dbzip=false){
 run(async()=>{
   reset()
   if(files.length!==1||!files[0].name.toLowerCase().endsWith('.zip'))throw Error('400')
   if(files[0].size>530*1048576)throw Error('413')
   await check({file:files[0],name:files[0].name,dbzip})
 })
}
$('#file').onchange=e=>{selectFile([...e.target.files]);e.target.value=''}
const drop=$('#drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.ondragleave();selectFile([...e.dataTransfer.files])}
function showUpdateReturn(){
 const saved=sessionStorage.getItem('cdUpdateReturn')
 if(!saved)return
 sessionStorage.removeItem('cdUpdateReturn')
 const [updated,from]=JSON.parse(saved)
 const entries=[...document.querySelectorAll('#localHistory article')]
 if(entries[0]?.querySelector('a')?.textContent!==updated)return
 const index=entries.findIndex(el=>el.querySelector('a')?.textContent===from)
 const news=$('#whatsNewList')
 news.replaceChildren(...entries.slice(0,index>0?index:1).map(el=>el.cloneNode(true)))
 $('#whatsNew').showModal()
}
async function authenticate(user,signature){
 await api('auth',{},'',{'X-CD-User':user,'X-CD-Signature':signature})
 sessionStorage.removeItem('signedOut')
}
async function silentLogin(){
 const {url}=await api('probe',{},'')
 const response=await fetch(url,{credentials:'include',redirect:'error',signal:AbortSignal.timeout(6500)})
 if(!response.ok)throw Error('401')
 const {user,signature}=await response.json()
 await authenticate(user,signature)
}
$('#logout').onclick=()=>run(async()=>{
 await api('logout',{},'')
 sessionStorage.removeItem(accountKey)
 sessionStorage.signedOut='yes'
 location.reload()
})
run(async()=>{
 const query=new URLSearchParams(location.search)
 if(query.has('updated'))sessionStorage.setItem('cdUpdateReturn',JSON.stringify([query.get('updated'),query.get('from')]))
 const hash=location.hash.slice(1);history.replaceState(null,'','/')
 if(hash){
   const [user,signature]=hash.split('.')
   await authenticate(user,signature)
 }
 try{await sites()}catch(err){
   if(err.message!=='401'||sessionStorage.signedOut||hash)throw err
   try{await silentLogin()}catch{throw Error('401')}
   await sites()
 }
 showUpdateReturn()

})
