const $=s=>document.querySelector(s)
const strings={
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
adminUpdate:['Обновить CleverDrop','CleverDrop жаңарту','Update CleverDrop'],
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
413:['Лимит проекта — 512 МиБ и 50 000 файлов. SQL — до 64 МиБ.','Жоба тым үлкен','Project too large'],
error:['Ошибка. Проверьте сайт и журнал службы.','Қате. Сайт пен қызмет журналын тексеріңіз.','Error. Check the site and service log.']
}
$('#lang').value=localStorage.lang||'RU'
const t=k=>(strings[k]||strings.error)[$('#lang').selectedIndex]
document.documentElement.lang=$('#lang').value.toLowerCase()
document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i))
$('#updates').title=$('#updates').ariaLabel=t('updates')
$('#dismiss').ariaLabel=t('closeDialog')
$('#updates').onclick=()=>$('#releases').showModal()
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
async function archive(){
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
 try{response=await fetch(url('export'),{headers})}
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
 if(!r.ok)throw Error(String(r.status))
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
     $('#returnAdmin').hidden=$('#adminUpdate').hidden=$('#dashboard').hidden=$('#project').hidden=$('#logout').hidden=true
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
function reset(){
 $('#review').hidden=true;pending=null;digest=null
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
 $('#siteBox').hidden=$('#dbBox').hidden=true
 $('#adminUpdate').hidden=!c.PanelManage
 if(c.PanelManage)$('#adminUpdate').href=c.PanelManage
 else $('#adminUpdate').removeAttribute('href')
 document.body.classList.remove('signed-out');$('#welcome').hidden=true;$('#dashboard').hidden=false
 $('#logout').hidden=c.Demo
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
 $('#user').textContent=c.Demo?t('demo'):c.User
 const switched=!!c.SwitchFiles&&signedInAs!==c.User
 $('#returnAdmin').hidden=!switched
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
 fill('#db',c.Databases)
 $('#db').add(new Option(t('none'),''),0)
 $('#selectors').hidden=!c.Sites.length
 $('#emptySites').hidden=!!c.Sites.length
 if(!c.Sites.length)return
 $('#siteBox').hidden=$('#dbBox').hidden=$('#project').hidden=false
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
 $('#preferences').close()
 const result=await api('logs')
 $('#logDomain').textContent=$('#site').value+' · '+t('logNote')
 $('#logText').textContent=result.lines||t('emptyLog')
 $('#logs').showModal()
})
let metadata={}
async function load(){
 $('#health').hidden=true
 metadata={}
 $('#facts').textContent=''
 for(const id of ['visit','panelDB','errors'])$('#'+id).hidden=true
 reset();current=null
 $('#changes').open=false
 $('#changes').hidden=true
 $('#versions').replaceChildren()
 $('#info').textContent=t('files')
 $('#choose').disabled=true
 $('#db').value=''
 const meta=metadata=$('#files').hidden?await api('metadata'):await api('identify',{},'')
 if(!$('#files').hidden){
  $('#visit').href=(meta.ssl==='no'?'http://':'https://')+$('#site').value+'/'
  $('#visit').hidden=$('#errors').hidden=false
  if(meta.db){
    $('#panelDB').textContent=meta.db+' ↗'
    $('#panelDB').title='phpMyAdmin · '+meta.db
    $('#panelDB').hidden=false
  }
 }
 $('#db').value=meta.db
 const chooser=$('#dbBox')
 const advanced=!!meta.db&&!meta.conflict
 $(advanced?'#moreTools':'#selectors').append(chooser)
 chooser.hidden=$('#db').options.length<2
 $('#dbConflict').hidden=!meta.conflict
 $('#dbConflict').textContent=t('conflictDB')+' · '+meta.conflict
 $('#info').textContent=t('files')+(meta.db?' + '+meta.db:'')
 current=await api('state')
 $('#choose').disabled=false
 $('#savePoint').hidden=$('#files').hidden
 if(!localStorage.cdIntro && !accountNames.length)startGuide()
 if(current.bytes)$('#info').textContent+=' · '+(current.bytes/1048576).toFixed(1)+' MiB'
 const details=current.overview
 if(meta.detected)message(t('autoDB')+' · '+meta.db)
 $('#facts').textContent=[details.stack,meta.backend,meta.ssl==='yes'?'SSL ✓':meta.ssl==='no'?'HTTP':'',current.db?'MariaDB':'',t('fileCount')+' '+details.files].filter(Boolean).join('  ·  ')
 $('#changes').hidden=!current.history.length
 if(!$('#walk').hidden&&guideStep===4)highlightGuide(false)
 for(const v of current.history){
   const b=document.createElement('button'),row=document.createElement('div')
   row.className='row'
   row.textContent=(v.Label?v.Label+" · ":"")+new Date(v.Date).toLocaleString(document.documentElement.lang)+' · '+(v.DB||t('none'))
   b.textContent=t('restore')
   b.onclick=()=>run(()=>check({id:v.ID,name:row.firstChild.textContent}))
   row.append(b);$('#versions').append(row)
 }
}
let guideStep=1
function startGuide(){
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
 if(walk.nextElementSibling!==target)target.before(walk)
 const items=guideStep===4?[$('#visit'),$('#changes')].filter(el=>!el.hidden):[card]
 for(const el of items.length?items:[card]){
   el.classList.add('guideActive')
   el.setAttribute('aria-current','step')
 }
 walk.dataset.step=guideStep
 if(scroll&&narrowGuide.matches)walk.scrollIntoView({block:'start'})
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
$('#continueGuide').onclick=()=>{guideStep++;guideText()}
$('#skipGuide').onclick=()=>{
 clearGuide();$('#walk').hidden=true;$('#overview').before($('#walk'))
}
$('#savePoint').onclick=()=>run(async()=>{
 const label=await ask('savePoint',t('pointName'),suggestedName($('#site').value))
 if(!label)return
 message(t('please')+' · '+t('savePoint'),false,true)
 await api('checkpoint',{rev:current.rev},label)
 await load();$('#changes').open=true;message(t('done'))
})
function params(){return {merge:pending.id?'no':$('#strategy').value,rev:current.rev,version:pending.id||'',sql:'no'}}
function checklist(r){
 const box=$('#checklist')
 box.replaceChildren()
 const add=(text,kind='')=>{
   const el=document.createElement('p')
   el.textContent=text;el.className=kind;box.append(el)
 }
 const deleted=r.diff['−']||[]
 const count=k=>(r.diff[k]||[]).filter(n=>n!=='database.sql').length
 add([t('siteFilesLabel'),t('added')+' '+count('+'),t('modified')+' '+count('~'),t('removed')+' '+count('−')].join('  ·  '),'counts')
 const info=r.review||{}
 add([info.entry,r.sql&&!r.database?'database.sql':'',info.size?t('unpacked')+' '+(info.size/1048576).toFixed(2)+' MiB':''].filter(Boolean).join('  ·  '))
 const db=r.database
 if(db){
   add(current.db+' · database.sql — '+t(db.Changed?'dumpDiff':'dumpSame'),'dbStatus')
   if(db.Rows?.length)add(t('numericIDs'))
   for(const d of db.Rows||[])add(d.Table+'   +'+d.Added+'   ~'+d.Changed+'   −'+d.Removed+'   ·   '+d.Keys.join(', '))
   if(db.Tables?.length)add(t('insertDiff')+' — '+db.Tables.join(', '))
   for(const v of db.Videos||[])add(v.Table+' · widget_media_video · ID '+v.ID+' — '+(v.Removed?t('videoRemoved')+' '+v.Removed:t('modified')))
   if(db.Changed)add(t(db.Only?'dbReplace':'dbSkip'),'warning')
 }
 if(info.prefix)add(t('nested')+' — '+info.prefix)
 const config=(r.diff['~']||[]).filter(n=>/\/(\.env|\.htaccess|wp-config\.php|configuration\.php|database\.php|config\.php)$/i.test(n))
 if(config.length)add(t('modified')+' · '+config.slice(0,6).join(', '),'warning')
 const critical=deleted.filter(n=>/\/(\.env|\.htaccess|wp-config\.php|config\.php|composer\.json|index\.(php|html?))$/i.test(n))
 if(critical.length)add(t('important')+' — '+critical.slice(0,6).join(', '),'warning')
 if(count('−')>current.overview.files/2)add(t('many'),'warning')
 const lint=r.lint
 if(lint?.Total){
   add(t('checkedPHP')+' '+lint.Checked+'/'+lint.Total+(lint.Version?' · PHP '+lint.Version:''))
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
 $('#changes').open=true
 $('#changes').scrollIntoView({block:'nearest'})
}
$('#hideHealth').onclick=()=>$('#health').hidden=true
$('#copyError').onclick=async()=>{
 try{await navigator.clipboard.writeText(diagnostic);message(t('errorCopied'))}
 catch{const field=$('#manualError');field.value=diagnostic;field.hidden=false;field.select()}
}
async function check(data){
 if(!current)throw Error('409')
 if(data){reset();pending=data;$('#strategy').value='yes';$('#strategy').hidden=!!data.id}
 digest=null
 $('#publish').disabled=true
 const r=await api('check',params(),pending.file||'')
 digest={files:r.digest,database:r.database?.Only,both:r.database?.Both}
 checklist(r)
 pending.removed=r.diff['−']?.length||0
 $('#summaryBox').hidden=!r.summary
 $('#summaryBox').open=!!r.summary
 $('#summaryBody').textContent=r.summary||''
  const lines=Object.entries(r.diff).flatMap(([s,a])=>a.map(n=>s+' '+n))
 $('#filename').textContent=pending.name+' → '+$('#site').value
 const visibleLines=r.database?lines.filter(line=>line.slice(2)!=='database.sql'):lines
 $('#review pre').hidden=!!r.database&& !visibleLines.length
 const reviewLines=r.fileDetails?.length?[t('detailsLimit'),...r.fileDetails,...['~','+','−'].flatMap(op=>visibleLines.filter(line=>line[0]===op)).slice(r.fileDetails.length)]:visibleLines
 $('#review pre').textContent=reviewLines.join('\n')||t('same')
 if(r.sql&&!current.db)$('#review pre').textContent+='\n'+t('dbSkip')
 $('#publishDB').hidden=!r.sql||!current.db
 $('#publishDB').disabled=!digest.database
 $('#publishBoth').hidden=!digest.both||!visibleLines.length
 $('#publishBoth').disabled=!!r.lint?.Failed?.length
 $('#changes').open=false
 $('#review').hidden=false;$('#publish').disabled=!visibleLines.length||!!r.lint?.Failed?.length
 $('#review').scrollIntoView({block:'nearest'})
}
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
  if(current?.db)mark(current.db,!metadata.conflict)
  $('#ipInfo').textContent=(r.IP?'IP · '+r.IP+'  ':'')+(!r.DNS?t('dnsHelp'):'')
  $('#certBtn').hidden=r.SSL||!r.DNS
  $('#dbTools').hidden=!!current?.db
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
$('#addDB').onclick=()=>applySetting('newDB',{},' · '+t('bindHint'))
$('#task').onchange=()=>{$('#manualPrompt').hidden=true}
function taskText(){
 const task=$('#task').value
 const stack=[current?.overview?.stack,metadata.backend,current?.db?'MariaDB':''].filter(Boolean).join(' · ')
 return t('notesPrompt')+'\n'+t('prompt').replace(/\n\n([^\n]+)$/,(_,last)=>'\n\n'+(stack?stack+'\n':'')+last)+(task?t(task)+' ':'')
}

$('#site').onchange=()=>run(async()=>{
 if(!$('#returnAdmin').hidden){
  try{sessionStorage.setItem(accountKey,JSON.stringify({actor:signedInAs,owner:$('#owner').value,site:$('#site').value}))}catch{}
 }
 await load()
})
$('#db').onchange=()=>run(async()=>{
 if($('#preferences').open)$('#preferences').close()
 if(metadata.db&&!await ask('changeDbChoice',metadata.db+' → '+($('#db').value||t('none'))+'?')){$('#db').value=metadata.db;return}
 reset();current=null
 await api('bind',{db:$('#db').value},'');await load()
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
$('#export').onclick=()=>run(async()=>{
 const blob=await archive()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=$('#site').value+'.zip'
 a.click();message(t('ready'));setTimeout(()=>URL.revokeObjectURL(a.href),60000)
})
$('#cancel').onclick=reset
function publishScope(scope){return run(async()=>{
 if(!digest?.[scope])return
 const files=scope!=='database',db=scope!=='files'
 const question=[files?t(!pending.id&&$('#strategy').value==='yes'?'mergeFiles':'confirm')+' '+$('#site').value+'?':t('keepFiles'),db?t('confirmDB')+' '+current.db:t('keepDB')]
 if(files&&pending.removed)question.unshift(t('removeAlert')+' · '+pending.removed)
 if(db&&metadata.conflict){message(t('conflictDB')+' · '+metadata.conflict,true);return}
 if(!await ask(pending.id?'restore':'publish',question.join('\n')))return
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
function selectFile(files){
 run(async()=>{
   reset()
   if(files.length!==1||!files[0].name.toLowerCase().endsWith('.zip'))throw Error('400')
   if(files[0].size>530*1048576)throw Error('413')
   await check({file:files[0],name:files[0].name})
 })
}
$('#file').onchange=e=>{selectFile([...e.target.files]);e.target.value=''}
const drop=$('#drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.ondragleave();selectFile([...e.dataTransfer.files])}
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
})
