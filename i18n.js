/* Games Store — tillar (uz / ru / en). Hub, o'yinlar, ilovalar va kitoblar shu faylni ishlatadi. */
(function () {
  'use strict';
  var LANGS = ['uz', 'ru', 'en'];
  var KEY = 'games_lang';

  var DICT = {
    uz: {
      'hub.tagline': 'Tez, aniq, neon Play Market',
      'hub.soonTitle': 'Keyingi o\'yin yo\'lda',
      'hub.soonDesc': 'Yangi o\'yinlar shu yerga qo\'shiladi',
      'best': 'Rekord',
      'btn.install': 'Ilovani o\'rnatish',
      'btn.installShort': 'Yuklab olish',
      'btn.hub': 'Barcha o\'yinlar',
      'btn.store': 'Do\'konga qaytish',
      'btn.play': 'O\'ynash',
      'btn.restart': 'Qayta urinish',
      'btn.share': 'Do\'stlarni chorlash',
      'btn.menu': 'Menyu',
      'btn.resume': 'Davom etish',
      'btn.ios': 'Tushundim',
      'btn.ok': 'Yaxshi',

      // Live Online
      'presence.total': '{n} onlayn',
      'presence.inGame': '{n} shu yerda · {total} jami',
      'presence.offline': 'Oflayn',
      'presence.liveWord': 'onlayn',

      // 1x Demo Gate
      'demo.badgeLeft': '1x bepul demo',
      'demo.badgeUsed': 'Demo tugadi',
      'demo.badgeShort': '1x Demo',
      'demo.needInstallShort': 'O\'rnatish kerak',
      'demo.endedTitle': '1 martalik bepul demo tugadi',
      'demo.endedDesc': 'Brauzerda har bir o\'yin faqat 1 marta demo beriladi. Cheksiz va internetsiz o\'ynash uchun ilovani yuklab oling.',
      'demo.oneTimeInfo': 'Brauzerda 1 martalik bepul demo. O\'rnatilgandan so\'ng cheksiz ishlaydi.',
      'demo.btnInstallNow': 'Yuklab olish / O\'rnatish',

      // Play Market Store
      'tab.games': 'O\'yinlar',
      'tab.apps': 'Ilovalar',
      'tab.books': 'Kitoblar',
      'store.search': 'O\'yin, ilova yoki kitob qidirish...',
      'store.pwaTitle': 'Oflayn + Cheksiz',
      'store.pwaDesc': 'Brauzerda har o\'yin 1x demo. Ilovani o\'rnating — hammasi cheksiz ochiladi!',
      'store.featured': 'Top tanlov',
      'store.gamesAll': 'Barcha o\'yinlar',
      'store.appsAll': 'PWA Ilovalar',
      'store.booksAll': 'Neon Kitoblar',
      'store.items': 'ta',
      'store.empty': 'Hech narsa topilmadi',
      'store.unlocked': 'O\'rnatilgan ✓',
      'store.open': 'Ochish',
      'store.rating': 'Reyting',
      'store.size': 'Hajm',
      'store.offline': 'Internetsiz',
      'store.appsAddTitle': 'Yangi PWA ilova qo\'shish oson',
      'store.appsAddDesc': 'games.js faylidagi APPS ro\'yxatiga yangi PWA havola yoki papka qo\'shing — darhol shu yerda chiqadi.',
      'cat.precision': 'Aniq kesish',
      'cat.reflex': 'Reaksiya',
      'cat.productivity': 'Foydali',
      'cat.selfdev': 'Rivojlanish',
      'cat.guide': 'Qo\'llanma',

      // Neon Slice 50/50
      'hud.acc': 'Aniqlik',
      'hud.streak': 'Seriya',
      'hud.lvlPre': '',
      'hud.lvlSuf': '-daraja',
      'need': 'kerak {a}–{b}%',
      'menu.rule1': 'Barmog\'ingni surib chiziq tort, qo\'yib yubor: shakl kesiladi.',
      'menu.rule2': 'Ikki bo\'lak 50 va 50 ga qancha yaqin bo\'lsa, shuncha yaxshi.',
      'menu.rule3': '49–51% chiqsa PERFECT. Bitta xato bo\'lsa o\'yin tugaydi.',
      'menu.best': 'Rekord:',
      'over.kicker': 'O\'yin tugadi',
      'over.label': 'ketma-ket kesish',
      'over.perfect': 'Perfect',
      'pause.title': 'Pauza',
      'pause.text': 'O\'yin to\'xtatildi. Davom etish uchun bosing.',
      'bar.load': 'Engine yuklanmoqda...',
      'bar.install': 'Ilova o\'rnatilmoqda...',
      'ios.title': 'iPhone\'ga o\'rnatish',
      'ios.s1': 'Safari pastidagi <b>Ulashish</b> tugmasini bosing',
      'ios.s2': 'Ro\'yxatdan <b>Add to Home Screen</b> ni tanlang',
      'ios.s3': 'Yuqoridagi <b>Add</b> tugmasini bosing',
      'manual.title': 'Ilovani yuklab olish',
      'manual.desc': 'Brauzer menyusidan (⋮) «Ilovani o\'rnatish» yoki «Bosh ekranga qo\'shish» ni tanlang. Shundan so\'ng ilova internetsiz va cheksiz ishlaydi.',
      'inst.title': 'O\'rnatildi!',
      'inst.textGame': 'Endi bosh ekrandagi ilova ikonkasidan oching: u butun ekranda, cheksiz va internetsiz ishlaydi.',
      'inst.textHub': 'Endi bosh ekrandagi ilova ikonkasidan oching: u butun ekranda, cheksiz va internetsiz ishlaydi.',
      'toast.installFail': 'O\'rnatib bo\'lmadi. Brauzer menyusidan «Ilovani o\'rnatish» ni tanlang.',
      'toast.installManual': 'Brauzer menyusidan «Ilovani o\'rnatish» yoki «Bosh ekranga qo\'shish» ni tanlang.',
      'toast.copied': 'Nusxalandi. Do\'stlaringizga yuboring!',
      'toast.copyFail': 'Nusxalab bo\'lmadi',
      'share.text': 'Neon Slice 50/50: {n} ta ketma-ket kesish, rekordim {best}! Mendan oshib ko\'ra olasanmi?',
      'hint.first': 'Chiziq tort va qo\'yib yubor',
      'hint.cut': 'Shaklni kesib o\'ting',
      'hint.swipe': 'Barmoq bilan chiziq torting',
      'c.level': 'DARAJA {n}',
      'c.bomb': 'BOMBA!',
      'c.bombSub': 'Chiziq bombaga tegdi',
      'c.close': 'SO CLOSE! {p}%',
      'c.fail': 'XATO! {p}%',
      'c.req': 'kerak edi: {p}% dan yuqori',
      'c.perfect': 'PERFECT 50/50!',
      'c.w1': 'ZO\'R!',
      'c.w2': 'TOZA!',
      'c.w3': 'AJOYIB!',
      'c.time': 'VAQT TUGADI',
      'c.timeSub': 'Chiziq tortishga ulgurmadingiz',
      'k.record': 'Yangi rekord!',
      'k.bomb': 'Bomba portladi',
      'k.time': 'Vaqt tugadi',
      'k.close': 'Ozgina yetmadi',
      'k.fail': 'Aniq kesilmadi',
      'g.slice.desc': 'Shaklni aynan ikkiga bo\'l. 49–51% bo\'lsa PERFECT.',

      // Neon Pulse
      'g.pulse.desc': 'Bitta bosish. Pushti zonada bosing va kombo yig\'ing.',
      'np.tagline': 'Bitta bosish. Bitta imkoniyat. Sof reaksiya.',
      'np.rule1': 'Neon nuqta halqa bo\'ylab aylanadi — pushti zonaga kirganda bosing.',
      'np.rule2': 'Har bir urish yo\'nalishni teskari buradi, tezlashtiradi va zonani kichraytiradi.',
      'np.rule3': 'Oq chiziqda PERFECT chiqadi va kombo ochko beradi!',
      'np.combo': 'Kombo',
      'np.maxCombo': 'Maks kombo',
      'np.scoreLbl': 'ball to\'plandi',
      'np.tapStart': 'BOSHLASH UCHUN BOSING',
      'np.perfect': 'PERFECT!',
      'np.comboPop': 'KOMBO x{x}',
      'np.shareText': 'Neon Pulse o\'yinida {n} ball to\'pladim (rekord: {best})! Mendan o\'ta olasanmi?',

      // Neon Focus App
      'a.focus.desc': '25 daqiqalik diqqatni jamlash (Pomodoro) oflayn taymeri.',
      'app.focus.badge': 'Fokus Taymeri',
      'app.focus.sub': 'O\'qish va ishlash uchun oflayn Pomodoro',
      'app.focus.work': 'Fokus',
      'app.focus.break': 'Tanaffus',
      'app.focus.start': 'Boshlash',
      'app.focus.pause': 'Pauza',
      'app.focus.reset': 'Nolga tushirish',

      // Books
      'book.read': 'O\'qish',
      'book.dlShort': 'Yuklab olish',
      'book.download': 'Yuklab olish (.txt)',
      'book.downloaded': 'Kitob yuklab olindi!',
      'b.flow.title': 'Oqim va Diqqat San\'ati',
      'b.flow.author': 'Neon Kutubxona',
      'b.flow.desc': 'Chalg\'imasdan ishlash, reaksiya va miyani tetik tutish bo\'yicha qisqa amaliy kitobcha.',
      'b.flow.chapters': [
        '1-bob: Oqim (Flow) holati nima?\nInson biror ishga to\'liq sho\'ng\'ib ketganda vaqt sezilmay qoladi. Bu holatga kirish uchun vazifa na juda oson, na juda qiyin bo\'lishi kerak — xuddi Neon Slice va Neon Pulse kabi daraja asta-sekin oshib boradi.',
        '2-bob: 25 daqiqalik chuqur fokus\nTelefon bildirishnomalarini o\'chiring, Neon Focus taymerini 25 daqiqaga qo\'ying va bitta vazifani oxiriga yetkazing. Qisqa 5 daqiqalik tanaffus miyani qayta quvvatlaydi.',
        '3-bob: Kichik g\'alabalar kuchi\nHar kuni 1% yaxshilanish yil oxirida katta sakrashga olib keladi. Kichik seriyalarni (streak) uzmasdan davom eting.'
      ],
      'b.reflex.title': 'Reaksiya va Aniqlik Sirlari',
      'b.reflex.author': 'Arcade Pro Qo\'llanma',
      'b.reflex.desc': '50/50 kesish va ritmik bosishda yuqori rekord qo\'yish usullari.',
      'b.reflex.chapters': [
        '1-bob: Ko\'z va barmoq sinxronizatsiyasi\nNeon Pulse\'da nuqtani quvmang — nigohni pushti zonaning markaziga qarating. Nuqta o\'zi kelishini kuting va bitta yengil teginish qiling.',
        '2-bob: Simmetriya hissi\nNeon Slice\'da chiziqni shakl markazidan o\'tkazing. Shakl aylanayotganda uning burchaklarini emas, umumiy og\'irlik markazini mo\'ljalga oling.',
        '3-bob: Oflayn mashq\nIlovani bosh ekranga o\'rnating va internetsiz rejimda ham reaksiyangizni charxlang!'
      ]
    },
    ru: {
      'hub.tagline': 'Быстрый неоновый Play Market',
      'hub.soonTitle': 'Следующая игра скоро',
      'hub.soonDesc': 'Новые игры появятся здесь',
      'best': 'Рекорд',
      'btn.install': 'Установить приложение',
      'btn.installShort': 'Скачать',
      'btn.hub': 'Все игры',
      'btn.store': 'В магазин',
      'btn.play': 'Играть',
      'btn.restart': 'Ещё раз',
      'btn.share': 'Позвать друзей',
      'btn.menu': 'Меню',
      'btn.resume': 'Продолжить',
      'btn.ios': 'Понятно',
      'btn.ok': 'Хорошо',

      'presence.total': '{n} онлайн',
      'presence.inGame': '{n} в игре · {total} всего',
      'presence.offline': 'Офлайн',
      'presence.liveWord': 'онлайн',

      'demo.badgeLeft': '1x демо бесплатно',
      'demo.badgeUsed': 'Демо окончено',
      'demo.badgeShort': '1x Демо',
      'demo.needInstallShort': 'Нужна установка',
      'demo.endedTitle': 'Разовое демо закончилось',
      'demo.endedDesc': 'В браузере доступна только 1 демо-попытка. Установите приложение для безлимитной игры без интернета.',
      'demo.oneTimeInfo': '1 бесплатная попытка в браузере. После установки — безлимит.',
      'demo.btnInstallNow': 'Скачать / Установить',

      'tab.games': 'Игры',
      'tab.apps': 'Приложения',
      'tab.books': 'Книги',
      'store.search': 'Поиск игр, приложений и книг...',
      'store.pwaTitle': 'Офлайн + Безлимит',
      'store.pwaDesc': 'В браузере 1 демо на игру. Установите приложение — всё откроется навсегда!',
      'store.featured': 'Выбор редакции',
      'store.gamesAll': 'Все игры',
      'store.appsAll': 'PWA Приложения',
      'store.booksAll': 'Неоновые книги',
      'store.items': 'шт.',
      'store.empty': 'Ничего не найдено',
      'store.unlocked': 'Установлено ✓',
      'store.open': 'Открыть',
      'store.rating': 'Рейтинг',
      'store.size': 'Размер',
      'store.offline': 'Без сети',
      'store.appsAddTitle': 'Легко добавить своё PWA',
      'store.appsAddDesc': 'Добавьте запись в список APPS в файле games.js — приложение сразу появится здесь.',
      'cat.precision': 'Точность',
      'cat.reflex': 'Реакция',
      'cat.productivity': 'Полезное',
      'cat.selfdev': 'Саморазвитие',
      'cat.guide': 'Гайд',

      'hud.acc': 'Точность',
      'hud.streak': 'Серия',
      'hud.lvlPre': '',
      'hud.lvlSuf': ' ур.',
      'need': 'нужно {a}–{b}%',
      'menu.rule1': 'Проведи пальцем линию и отпусти: фигура разрежется.',
      'menu.rule2': 'Чем ближе две части к 50 и 50, тем лучше.',
      'menu.rule3': '49–51% это PERFECT. Одна ошибка и игра окончена.',
      'menu.best': 'Рекорд:',
      'over.kicker': 'Игра окончена',
      'over.label': 'разрезов подряд',
      'over.perfect': 'Perfect',
      'pause.title': 'Пауза',
      'pause.text': 'Игра приостановлена. Нажми, чтобы продолжить.',
      'bar.load': 'Загрузка движка...',
      'bar.install': 'Установка приложения...',
      'ios.title': 'Установка на iPhone',
      'ios.s1': 'Нажмите <b>Поделиться</b> внизу Safari',
      'ios.s2': 'Выберите в списке <b>Add to Home Screen</b>',
      'ios.s3': 'Нажмите <b>Add</b> вверху',
      'manual.title': 'Установка приложения',
      'manual.desc': 'Откройте меню браузера (⋮) и выберите «Установить приложение» или «На главный экран».',
      'inst.title': 'Установлено!',
      'inst.textGame': 'Теперь открывайте с иконки на главном экране: безлимитно и без интернета.',
      'inst.textHub': 'Теперь открывайте с иконки на главном экране: безлимитно и без интернета.',
      'toast.installFail': 'Не удалось установить. Выберите «Установить приложение» в меню браузера.',
      'toast.installManual': 'Выберите «Установить приложение» или «На главный экран» в меню браузера.',
      'toast.copied': 'Скопировано. Отправь друзьям!',
      'toast.copyFail': 'Не удалось скопировать',
      'share.text': 'Neon Slice 50/50: {n} разрезов подряд, мой рекорд {best}! Сможешь побить?',
      'hint.first': 'Проведи линию и отпусти',
      'hint.cut': 'Разрежь фигуру',
      'hint.swipe': 'Проведи линию пальцем',
      'c.level': 'УРОВЕНЬ {n}',
      'c.bomb': 'БОМБА!',
      'c.bombSub': 'Линия задела бомбу',
      'c.close': 'SO CLOSE! {p}%',
      'c.fail': 'ОШИБКА! {p}%',
      'c.req': 'нужно было больше {p}%',
      'c.perfect': 'PERFECT 50/50!',
      'c.w1': 'КРУТО!',
      'c.w2': 'ЧИСТО!',
      'c.w3': 'ОТЛИЧНО!',
      'c.time': 'ВРЕМЯ ВЫШЛО',
      'c.timeSub': 'Ты не успел провести линию',
      'k.record': 'Новый рекорд!',
      'k.bomb': 'Бомба взорвалась',
      'k.time': 'Время вышло',
      'k.close': 'Совсем немного не хватило',
      'k.fail': 'Разрез неточный',
      'g.slice.desc': 'Раздели фигуру ровно пополам. 49–51% это PERFECT.',

      'g.pulse.desc': 'Один тап. Попадай в розовую зону и собирай комбо.',
      'np.tagline': 'Один тап. Один шанс. Чистый рефлекс.',
      'np.rule1': 'Неоновая точка вращается по кольцу — жми, когда она в розовой зоне.',
      'np.rule2': 'Каждое попадание меняет направление, ускоряет точку и сужает зону.',
      'np.rule3': 'Белая линия даёт PERFECT и множитель комбо!',
      'np.combo': 'Комбо',
      'np.maxCombo': 'Макс комбо',
      'np.scoreLbl': 'очков набрано',
      'np.tapStart': 'НАЖМИ ЧТОБЫ НАЧАТЬ',
      'np.perfect': 'PERFECT!',
      'np.comboPop': 'КОМБО x{x}',
      'np.shareText': 'Я набрал {n} очков в Neon Pulse (рекорд: {best})! Попробуй побить!',

      'a.focus.desc': 'Офлайн таймер фокусировки (Pomodoro) на 25 минут.',
      'app.focus.badge': 'Таймер фокуса',
      'app.focus.sub': 'Офлайн Pomodoro для учёбы и работы',
      'app.focus.work': 'Фокус',
      'app.focus.break': 'Перерыв',
      'app.focus.start': 'Старт',
      'app.focus.pause': 'Пауза',
      'app.focus.reset': 'Сброс',

      'book.read': 'Читать',
      'book.dlShort': 'Скачать',
      'book.download': 'Скачать (.txt)',
      'book.downloaded': 'Книга скачана!',
      'b.flow.title': 'Искусство Потока и Фокуса',
      'b.flow.author': 'Неоновая Библиотека',
      'b.flow.desc': 'Короткая практическая книга о концентрации, реакции и ясности ума.',
      'b.flow.chapters': [
        'Глава 1: Что такое состояние Потока?\nКогда вы полностью погружены в задачу, время исчезает. Секрет в балансе сложности — как в Neon Slice и Neon Pulse, где темп растёт шаг за шагом.',
        'Глава 2: 25 минут глубокого фокуса\nОтключите уведомления, запустите Neon Focus на 25 минут и доведите дело до конца. Короткий 5-минутный перерыв перезагружает внимание.',
        'Глава 3: Сила маленьких серий\nПостоянство побеждает рывки. Улучшение на 1% каждый день даёт огромный результат через год.'
      ],
      'b.reflex.title': 'Секреты Реакции и Точности',
      'b.reflex.author': 'Гид Arcade Pro',
      'b.reflex.desc': 'Как ставить рекорды в разрезах 50/50 и ритмичных тапах.',
      'b.reflex.chapters': [
        'Глава 1: Синхронизация взгляда и пальца\nВ Neon Pulse не гоняйтесь глазами за точкой — смотрите на центр розовой зоны и жмите в момент входа.',
        'Глава 2: Чувство центра\nВ Neon Slice ведите линию через геометрический центр фигуры, ориентируясь на симметрию сторон.',
        'Глава 3: Тренируйтесь офлайн\nУстановите приложение на главный экран и играйте без интернета без ограничений!'
      ]
    },
    en: {
      'hub.tagline': 'Fast, crisp neon Play Market',
      'hub.soonTitle': 'Next game coming soon',
      'hub.soonDesc': 'New games will be added here',
      'best': 'Best',
      'btn.install': 'Install app',
      'btn.installShort': 'Download',
      'btn.hub': 'All games',
      'btn.store': 'Back to store',
      'btn.play': 'Play',
      'btn.restart': 'Try again',
      'btn.share': 'Challenge friends',
      'btn.menu': 'Menu',
      'btn.resume': 'Resume',
      'btn.ios': 'Got it',
      'btn.ok': 'OK',

      'presence.total': '{n} online',
      'presence.inGame': '{n} playing · {total} total',
      'presence.offline': 'Offline',
      'presence.liveWord': 'online',

      'demo.badgeLeft': '1x free demo',
      'demo.badgeUsed': 'Demo used',
      'demo.badgeShort': '1x Demo',
      'demo.needInstallShort': 'Install needed',
      'demo.endedTitle': '1-time free demo ended',
      'demo.endedDesc': 'Only 1 demo run is allowed per game in the browser. Install the app for unlimited offline play.',
      'demo.oneTimeInfo': '1 free demo play in browser. Install app to unlock unlimited plays.',
      'demo.btnInstallNow': 'Download / Install',

      'tab.games': 'Games',
      'tab.apps': 'Apps',
      'tab.books': 'Books',
      'store.search': 'Search games, apps or books...',
      'store.pwaTitle': 'Offline + Unlimited',
      'store.pwaDesc': '1x demo per game in browser. Install the app to unlock unlimited offline play!',
      'store.featured': 'Editor\'s Choice',
      'store.gamesAll': 'All games',
      'store.appsAll': 'PWA Apps',
      'store.booksAll': 'Neon Books',
      'store.items': 'items',
      'store.empty': 'Nothing found',
      'store.unlocked': 'Installed ✓',
      'store.open': 'Open',
      'store.rating': 'Rating',
      'store.size': 'Size',
      'store.offline': 'Offline',
      'store.appsAddTitle': 'Add your own PWA apps easily',
      'store.appsAddDesc': 'Add an entry to APPS in games.js and it automatically appears here in the store.',
      'cat.precision': 'Precision',
      'cat.reflex': 'Reflex',
      'cat.productivity': 'Utility',
      'cat.selfdev': 'Growth',
      'cat.guide': 'Guide',

      'hud.acc': 'Accuracy',
      'hud.streak': 'Streak',
      'hud.lvlPre': 'Lv ',
      'hud.lvlSuf': '',
      'need': 'need {a}–{b}%',
      'menu.rule1': 'Swipe a line with your finger and release: the shape gets cut.',
      'menu.rule2': 'The closer both pieces are to 50 and 50, the better.',
      'menu.rule3': '49–51% is PERFECT. One mistake ends the game.',
      'menu.best': 'Best:',
      'over.kicker': 'Game over',
      'over.label': 'cuts in a row',
      'over.perfect': 'Perfect',
      'pause.title': 'Paused',
      'pause.text': 'Game paused. Tap to continue.',
      'bar.load': 'Loading engine...',
      'bar.install': 'Installing app...',
      'ios.title': 'Install on iPhone',
      'ios.s1': 'Tap the <b>Share</b> button at the bottom of Safari',
      'ios.s2': 'Choose <b>Add to Home Screen</b> from the list',
      'ios.s3': 'Tap <b>Add</b> at the top',
      'manual.title': 'Install the App',
      'manual.desc': 'Open your browser menu (⋮) and choose "Install app" or "Add to Home screen" to play offline anytime.',
      'inst.title': 'Installed!',
      'inst.textGame': 'Open it from your home screen icon: full screen, unlimited, and works offline.',
      'inst.textHub': 'Open it from your home screen icon: full screen, unlimited, and works offline.',
      'toast.installFail': 'Could not install. Choose "Install app" from your browser menu.',
      'toast.installManual': 'Choose "Install app" or "Add to Home screen" from your browser menu.',
      'toast.copied': 'Copied. Send it to your friends!',
      'toast.copyFail': 'Could not copy',
      'share.text': 'Neon Slice 50/50: {n} cuts in a row, my best is {best}! Can you beat me?',
      'hint.first': 'Swipe a line and release',
      'hint.cut': 'Slice the shape',
      'hint.swipe': 'Swipe a line with your finger',
      'c.level': 'LEVEL {n}',
      'c.bomb': 'BOMB!',
      'c.bombSub': 'The line hit a bomb',
      'c.close': 'SO CLOSE! {p}%',
      'c.fail': 'MISS! {p}%',
      'c.req': 'needed above {p}%',
      'c.perfect': 'PERFECT 50/50!',
      'c.w1': 'NICE!',
      'c.w2': 'CLEAN!',
      'c.w3': 'AWESOME!',
      'c.time': 'TIME UP',
      'c.timeSub': 'You ran out of time to cut',
      'k.record': 'New record!',
      'k.bomb': 'The bomb exploded',
      'k.time': 'Time is up',
      'k.close': 'Just a bit short',
      'k.fail': 'Not an exact cut',
      'g.slice.desc': 'Split the shape exactly in two. 49–51% is PERFECT.',

      'g.pulse.desc': 'One tap. Hit the magenta zone and build huge combos.',
      'np.tagline': 'One tap. One chance. Pure reflex.',
      'np.rule1': 'A neon dot orbits the ring — tap when it enters the magenta zone.',
      'np.rule2': 'Every hit flips direction, speeds up, and shrinks the target zone.',
      'np.rule3': 'Hit the white center for PERFECT and combo multipliers!',
      'np.combo': 'Combo',
      'np.maxCombo': 'Max combo',
      'np.scoreLbl': 'points scored',
      'np.tapStart': 'TAP TO START',
      'np.perfect': 'PERFECT!',
      'np.comboPop': 'COMBO x{x}',
      'np.shareText': 'I scored {n} in Neon Pulse (best: {best})! Can you beat me?',

      'a.focus.desc': '25-minute offline Pomodoro focus timer.',
      'app.focus.badge': 'Focus Timer',
      'app.focus.sub': 'Offline Pomodoro for study and deep work',
      'app.focus.work': 'Focus',
      'app.focus.break': 'Break',
      'app.focus.start': 'Start',
      'app.focus.pause': 'Pause',
      'app.focus.reset': 'Reset',

      'book.read': 'Read',
      'book.dlShort': 'Download',
      'book.download': 'Download (.txt)',
      'book.downloaded': 'Book downloaded!',
      'b.flow.title': 'The Art of Flow & Focus',
      'b.flow.author': 'Neon Library',
      'b.flow.desc': 'A short practical mini-book on focus, sharp reflexes, and mental clarity.',
      'b.flow.chapters': [
        'Chapter 1: What is Flow?\nWhen you are fully immersed in a challenge, time disappears. The secret is matching skill with rising difficulty — just like Neon Slice and Neon Pulse.',
        'Chapter 2: 25 Minutes of Deep Work\nSilence distractions, set Neon Focus to 25 minutes, and finish one meaningful task. A 5-minute break recharges your mind.',
        'Chapter 3: The Power of Streaks\nSmall daily wins compound into mastery. Keep your streak alive.'
      ],
      'b.reflex.title': 'Secrets of Reflex & Precision',
      'b.reflex.author': 'Arcade Pro Guide',
      'b.reflex.desc': 'Tips for hitting 50/50 slices and high-speed Neon Pulse combos.',
      'b.reflex.chapters': [
        'Chapter 1: Eye-Thumb Sync\nIn Neon Pulse, anchor your eyes on the magenta zone instead of chasing the dot. Let it come to you.',
        'Chapter 2: Center of Mass\nIn Neon Slice, aim through the geometric center of rotating polygons rather than their vertices.',
        'Chapter 3: Train Offline\nInstall the app to your home screen to practice anytime with zero lag and no internet needed.'
      ]
    }
  };

  function detect() {
    try {
      var s = localStorage.getItem(KEY);
      if (s && DICT[s]) return s;
    } catch (e) { /* ignore */ }
    var n = ((navigator.languages && navigator.languages[0]) || navigator.language || 'uz').toLowerCase();
    if (n.indexOf('ru') === 0) return 'ru';
    if (n.indexOf('en') === 0) return 'en';
    return 'uz';
  }

  var lang = detect();
  var listeners = [];

  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key]);
    if (s == null) s = DICT.uz[key];
    if (s == null) return key;
    if (typeof s === 'string' && vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    }
    return s;
  }

  function apply(root) {
    root = root || document;
    var i, n;
    n = root.querySelectorAll('[data-i18n]');
    for (i = 0; i < n.length; i++) n[i].textContent = t(n[i].getAttribute('data-i18n'));
    n = root.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < n.length; i++) n[i].innerHTML = t(n[i].getAttribute('data-i18n-html'));
    n = root.querySelectorAll('[data-i18n-placeholder]');
    for (i = 0; i < n.length; i++) n[i].setAttribute('placeholder', t(n[i].getAttribute('data-i18n-placeholder')));
    document.documentElement.lang = lang;
    var btns = document.querySelectorAll('[data-lang]');
    for (i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-lang') === lang;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function set(l) {
    if (!DICT[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ }
    apply();
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](l); } catch (e) { /* ignore */ } }
  }

  window.I18N = {
    t: t,
    apply: apply,
    set: set,
    get: function () { return lang; },
    onChange: function (fn) { listeners.push(fn); },
    langs: LANGS
  };
})();
