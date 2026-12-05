/* Games — tillar (uz / ru / en). Hub ham, o'yinlar ham shu faylni ishlatadi.
   Til localStorage'da 'games_lang' kalitida saqlanadi, shuning uchun hubda
   tanlangan til o'yinda ham o'zi qoladi.
   Yangi matn qo'shish: DICT ichida uchala tilga bir xil kalit yozing.
   HTML'da:  data-i18n="kalit"   (oddiy matn)   yoki   data-i18n-html="kalit"   (<b> bor matn)
   JS'da:    I18N.t('kalit', { n: 5 })                                               */
(function () {
  'use strict';
  var LANGS = ['uz', 'ru', 'en'];
  var KEY = 'games_lang';

  var DICT = {
    uz: {
      'hub.tagline': 'Tez, aniq, neon o\'yinlar',
      'hub.soonTitle': 'Keyingi o\'yin yo\'lda',
      'hub.soonDesc': 'Yangi o\'yinlar shu yerga qo\'shiladi',
      'best': 'Rekord',
      'btn.install': 'Ilovani o\'rnatish',
      'btn.hub': 'Barcha o\'yinlar',
      'btn.play': 'O\'ynash',
      'btn.restart': 'Qayta urinish',
      'btn.share': 'Do\'stlarni chorlash',
      'btn.menu': 'Menyu',
      'btn.resume': 'Davom etish',
      'btn.ios': 'Tushundim',
      'btn.ok': 'Yaxshi',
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
      'inst.title': 'O\'rnatildi!',
      'inst.textGame': 'Endi bosh ekrandagi ilova ikonkasidan oching: u butun ekranda va internetsiz ishlaydi. Barcha o\'yinlar shu yerda.',
      'inst.textHub': 'Endi bosh ekrandagi ilova ikonkasidan oching: u butun ekranda va internetsiz ishlaydi.',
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
      'g.slice.desc': 'Shaklni aynan ikkiga bo\'l. 49–51% bo\'lsa PERFECT.'
    },
    ru: {
      'hub.tagline': 'Быстрые, точные, неоновые игры',
      'hub.soonTitle': 'Следующая игра скоро',
      'hub.soonDesc': 'Новые игры появятся здесь',
      'best': 'Рекорд',
      'btn.install': 'Установить приложение',
      'btn.hub': 'Все игры',
      'btn.play': 'Играть',
      'btn.restart': 'Ещё раз',
      'btn.share': 'Позвать друзей',
      'btn.menu': 'Меню',
      'btn.resume': 'Продолжить',
      'btn.ios': 'Понятно',
      'btn.ok': 'Хорошо',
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
      'inst.title': 'Установлено!',
      'inst.textGame': 'Теперь открывай через значок на главном экране: на весь экран и без интернета. Все игры тоже здесь.',
      'inst.textHub': 'Теперь открывай через значок на главном экране: на весь экран и без интернета.',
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
      'g.slice.desc': 'Раздели фигуру ровно пополам. 49–51% это PERFECT.'
    },
    en: {
      'hub.tagline': 'Fast, precise, neon games',
      'hub.soonTitle': 'Next game coming soon',
      'hub.soonDesc': 'New games will be added here',
      'best': 'Best',
      'btn.install': 'Install app',
      'btn.hub': 'All games',
      'btn.play': 'Play',
      'btn.restart': 'Try again',
      'btn.share': 'Challenge friends',
      'btn.menu': 'Menu',
      'btn.resume': 'Resume',
      'btn.ios': 'Got it',
      'btn.ok': 'OK',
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
      'inst.title': 'Installed!',
      'inst.textGame': 'Now open it from the icon on your home screen: full screen and works offline. All games are here too.',
      'inst.textHub': 'Now open it from the icon on your home screen: full screen and works offline.',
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
      'g.slice.desc': 'Split the shape exactly in two. 49–51% is PERFECT.'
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
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }

  function apply(root) {
    root = root || document;
    var i, n;
    n = root.querySelectorAll('[data-i18n]');
    for (i = 0; i < n.length; i++) n[i].textContent = t(n[i].getAttribute('data-i18n'));
    n = root.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < n.length; i++) n[i].innerHTML = t(n[i].getAttribute('data-i18n-html'));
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
