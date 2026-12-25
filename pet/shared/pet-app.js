/* pet-app.js — companion pet room (staging prototype) */
(function () {
  'use strict';
  var core = window.korenPetCore;
  if (!core) return;
  var t = core.t;
  var html = document.documentElement;
  var LANG = html.getAttribute('data-lang') || 'ko';
  var INTL = html.getAttribute('data-intl') || 'ko-KR';
  var PET_PRICE = { ko: '₩2,900', en: '$2.99', ja: '¥390', zh: 'NT$89', de: '2,99 €', fr: '2,99 €', es: '2,99 €' };

  function $(id) { return document.getElementById(id); }
  var els = {};

  var state = null;
  var lastInteraction = Date.now();
  var bubbleOverride = null;     // {text, cls, until}
  var excitedLocalUntil = 0;
  var asleep = false;
  var hungrySoundPlayed = false;
  var soundLog = [];
  var prevBody = null, prevMind = null;
  var changeSel = { mode: null, kind: 'puppy', breed: null };
  var adSel = { kind: 'puppy', breed: 'maltipoo' };
  var welcomeOpen = false;

  /* ------------- sound ------------- */
  function playSound(name) {
    var rec = { name: name, played: false, at: Date.now() };
    soundLog.push(rec);
    if (soundLog.length > 60) soundLog.shift();
    var cue = /hungry/.test(name) ? 'hungry' : /purr/.test(name) ? 'thanks' : 'hello';
    if (!window.kpPetVoice) return;
    window.kpPetVoice(cue, function (ok, reason, file) {
      rec.played = ok;
      rec.reason = reason;
      rec.muted = reason === 'night' || reason === 'muted';
      rec.night = reason === 'night';
      if (ok) document.body.dataset.lastSound = file;
    });
  }

  /* ------------- visuals helpers ------------- */
  function sparkle() {
    var box = els.sparkles; if (!box) return;
    box.innerHTML = '';
    for (var i = 0; i < 4; i++) { var sp = document.createElement('i'); sp.textContent = '✦'; box.appendChild(sp); }
    setTimeout(function () { if (box) box.innerHTML = ''; }, 1200);
  }
  function glowGauge(el) {
    if (!el) return;
    el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow');
    setTimeout(function () { el.classList.remove('glow'); }, 950);
  }

  /* ------------- adopt screen ------------- */
  function renderAdopt() {
    els.adoptView.hidden = false;
    els.roomView.hidden = true;
    document.querySelectorAll('#adoptView .kpa-kind').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-kind') === adSel.kind ? 'true' : 'false');
    });
    var grid = els.breedGrid;
    grid.innerHTML = '';
    core.BREED_ORDER[adSel.kind].forEach(function (br) {
      var info = core.breedInfo(br);
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'kpa-breed'; btn.setAttribute('data-breed', br);
      btn.setAttribute('aria-pressed', adSel.breed === br ? 'true' : 'false');
      var img = document.createElement('img');
      img.src = '../assets/pet/' + info.img + '_baby_happy.webp'; img.alt = '';
      var sp = document.createElement('span'); sp.textContent = t('breed.' + br);
      btn.appendChild(img); btn.appendChild(sp);
      btn.addEventListener('click', function () { adSel.breed = br; renderAdopt(); });
      grid.appendChild(btn);
    });
  }

  function onKindPick(kind, inChange) {
    if (inChange) { changeSel.kind = kind; renderChangeBreeds(); return; }
    adSel.kind = kind;
    adSel.breed = core.BREED_ORDER[kind][0];
    renderAdopt();
  }

  function onAdopt() {
    var name = (els.nameInput.value || '').trim();
    if (!name || name.length > 12) { els.nameErr.textContent = t('adopt.nameErr'); els.nameErr.hidden = false; return; }
    els.nameErr.hidden = true;
    var breed = core.BREED_ORDER[adSel.kind].indexOf(adSel.breed) >= 0 ? adSel.breed : core.BREED_ORDER[adSel.kind][0];
    state = core.adopt(adSel.kind, name, breed);
    lastInteraction = Date.now();
    var nightNow = core.isNight(core.nowOf(state));
    bubbleOverride = nightNow
      ? { text: t('night.greet'), cls: 'sleep', until: Date.now() + 4200 }
      : { text: t('pet.bubbleGreet'), cls: '', until: Date.now() + core.GREET_MS + 600 };
    prevBody = null; prevMind = null;
    playSound(adSel.kind === 'kitten' ? core.SOUND_CUE.kitten.hello : core.SOUND_CUE.puppy.hello);
    renderRoom();
    sparkle();
    window.scrollTo(0, 0);
  }

  /* ------------- room render ------------- */
  function refreshRender() {
    state = core.load();
    if (!state || !state.kind) { renderAdopt(); return; }
    renderRoom();
  }

  function renderRoom() {
    var s = state; if (!s || !s.kind) { renderAdopt(); return; }
    els.adoptView.hidden = true;
    els.roomView.hidden = false;
    var nowD = core.nowOf(s), nowMs = Date.now();
    var stage = core.currentStage(s, nowD);
    var aff = core.calcAffinity(s, nowD);
    var hungry = core.isHungry(s, nowD);
    var fedToday = !hungry;
    var night = core.isNight(nowD);
    var joyFeed = !night && (s.excitedUntil || 0) > nowMs;
    var joyGreet = !night && ((s.greetUntil || 0) > nowMs || excitedLocalUntil > nowMs);
    var idle = nowMs - lastInteraction;
    document.body.dataset.night = night ? '1' : '0';
    asleep = night ? true : ((stage.key === 'baby') && idle >= core.SLEEP_IDLE_MS && !joyFeed && !joyGreet);
    var emotion = (joyFeed || joyGreet) ? 'excited' : (hungry ? 'hungry' : 'happy');
    if (asleep) emotion = 'happy';

    /* pet image + animation */
    var src = '../assets/' + core.petImg(s, stage.key, emotion);
    if (els.petImg.getAttribute('src') !== src) els.petImg.setAttribute('src', src);
    els.petImg.setAttribute('alt', t('pet.alt').replace('{name}', s.name));
    els.petBox.classList.remove('anim-happy', 'anim-hungry', 'anim-excited', 'anim-sleep');
    els.petBox.classList.add(joyFeed || joyGreet ? 'anim-excited' : asleep ? 'anim-sleep' : hungry ? 'anim-hungry' : 'anim-happy');
    els.zzz.hidden = !asleep;

    /* stage badge + desc */
    els.petName.textContent = s.name;
    els.stageBadge.textContent = t('stage.' + stage.key);
    els.stageBadge.setAttribute('data-stage', stage.key);
    els.stageDesc.textContent = t('stageDesc.' + stage.key);

    /* VIP ribbon */
    els.vipBadge.hidden = !s.subscribed;
    els.vipRibbon.hidden = !s.subscribed;

    /* bubble */
    var bTxt = '', bCls = '';
    if (joyFeed) { bTxt = t('pet.bubbleThanks'); bCls = 'thanks'; }
    else if (bubbleOverride && bubbleOverride.until > nowMs) { bTxt = bubbleOverride.text; bCls = bubbleOverride.cls || ''; }
    else if (night) { bTxt = t('night.bubble'); bCls = 'sleep'; }
    else if (asleep) { bTxt = t('pet.bubbleSleep'); bCls = 'sleep'; }
    else if (hungry) { bTxt = t('pet.bubbleHungry'); bCls = 'hungry'; }
    else if (core.isFull(s)) { bTxt = t('pet.bubbleFull'); bCls = 'thanks'; }
    else { bTxt = t('pet.bubbleFedIdle'); }
    if (els.bubble.textContent !== bTxt) els.bubble.textContent = bTxt;
    els.bubble.className = 'kpa-bubble' + (bCls ? ' ' + bCls : '');
    els.bubble.dataset.state = joyFeed ? 'thanks' : (hungry && !asleep) ? 'hungry' : asleep ? 'sleep' : fedToday ? 'fed' : 'idle';

    /* affinity */
    els.affVal.textContent = aff;
    var frac = 1, nextTxt;
    if (stage.next != null) {
      frac = Math.max(0, Math.min(1, (aff - stage.min) / (stage.next - stage.min)));
      nextTxt = t('pet.nextStage', { n: Math.max(0, stage.next - aff) });
    } else {
      nextTxt = t('pet.maxStage');
    }
    els.nextStageTxt.textContent = nextTxt;
    els.affBar.style.width = (frac * 100).toFixed(1) + '%';

    /* body / mind gauges */
    els.bodyPct.textContent = s.body + '%';
    els.mindPct.textContent = s.mind + '%';
    els.bodyBar.style.width = s.body + '%';
    els.mindBar.style.width = s.mind + '%';
    if (prevBody !== null && prevBody !== s.body) glowGauge(els.gaugeBody);
    if (prevMind !== null && prevMind !== s.mind) glowGauge(els.gaugeMind);
    prevBody = s.body; prevMind = s.mind;

    renderTrend(s, nowD);

    /* actions */
    els.btnFeed.disabled = !hungry;
    els.feedLabel.textContent = hungry ? t('pet.feedBtn') : t('pet.feedDoneBtn');
    els.mealTimer.textContent = hungry ? t('pet.mealNow') : t('pet.nextMealIn', { time: core.fmtDuration(core.nextResetMs(nowD)) });
    els.mFeed.disabled = !hungry;

    /* full-charge stamps 1/5..5/5 (#70430) — the only reward cue shown on the room after the first meeting (#70453) */
    var sc = Math.max(0, Math.min(core.STAMP_GOAL, s.stampCount || 0));
    els.stampCount.textContent = sc + '/' + core.STAMP_GOAL;
    els.stampBox.setAttribute('data-count', String(sc));
    els.stampBox.classList.toggle('is-goal', sc >= core.STAMP_GOAL);
    var dots = els.stampDots.querySelectorAll('i');
    for (var di = 0; di < dots.length; di++) dots[di].classList.toggle('on', di < sc);

    /* one-time intro line right after adoption (#70453) */
    els.introLine.hidden = !!s.introSeen;

    els.metaLine.textContent = t('pet.togetherDays', { n: s.visitDays.length }) + ' · ' + t('pet.fedDays', { n: s.feedCount || 0 });

    /* CTA after feeding */
    els.ctaCard.hidden = !fedToday;

    /* nudge card */
    var nd = core.nudgeForDisplay(s, nowD);
    if (nd) {
      if (!nd.repeatSameDay) { core.markNudgeShown(s, nd.kind, nowD); state = core.load(); s = state; }
      if (els.nudgeCard.hidden || els.nudgeCard.dataset.kind !== nd.kind) {
        renderNudge(nd.kind);
        els.nudgeCard.dataset.kind = nd.kind;
      }
      els.nudgeCard.hidden = false;
    } else {
      if (!els.nudgeCard.hidden) {
        els.nudgeCard.hidden = true;
        els.nudgeCard.innerHTML = '';
        els.nudgeCard.dataset.kind = '';
      }
    }

    /* email settings block */
    if (s.registered && s.email) {
      els.emailRegistered.hidden = false;
      els.emailRegistered.textContent = t('email.alreadyFmt', { email: s.email });
      els.emailForm.hidden = true;
    } else {
      els.emailRegistered.hidden = true;
      els.emailForm.hidden = false;
    }

    /* notification status */
    updateNotifyStatus();

    /* demo panel */
    renderDemo(s, nowD, aff);
  }

  function renderTrend(s, nowD) {
    var today = core.todayKey(nowD);
    var pts = [], lastB = 45, lastM = 45;
    var fmt = null;
    try { fmt = new Intl.DateTimeFormat(INTL, { weekday: 'short' }); } catch (e) {}
    for (var i = 6; i >= 0; i--) {
      var d = core.addDays(today, -i);
      var h = s.history[d];
      if (h) { lastB = h[0]; lastM = h[1]; }
      var label;
      if (i === 0) label = t('cond.today');
      else if (fmt) { var p = d.split('-'); label = fmt.format(new Date(+p[0], +p[1] - 1, +p[2])); }
      else label = d.slice(5);
      pts.push({ b: lastB, m: lastM, label: label });
    }
    var W = 320, H = 128, L = 12, R = 12, T = 10, B = 26;
    function X(i) { return (L + i * (W - L - R) / 6).toFixed(1); }
    function Y(v) { return (T + (100 - v) * (H - T - B) / 100).toFixed(1); }
    var g = '';
    [15, 50, 100].forEach(function (v) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 15 ? '#FCA5A5' : '#E2E8F0') + '" stroke-width="1" stroke-dasharray="' + (v === 15 ? '3 3' : '') + '"/>';
    });
    var lineB = '', lineM = '', dots = '', xl = '';
    for (var j = 0; j < 7; j++) {
      lineB += (j ? ' ' : '') + X(j) + ',' + Y(pts[j].b);
      lineM += (j ? ' ' : '') + X(j) + ',' + Y(pts[j].m);
      dots += '<circle cx="' + X(j) + '" cy="' + Y(pts[j].b) + '" r="' + (j === 6 ? 4 : 3) + '" fill="#16A34A" stroke="#fff" stroke-width="1.5"/>';
      dots += '<circle cx="' + X(j) + '" cy="' + Y(pts[j].m) + '" r="' + (j === 6 ? 4 : 3) + '" fill="#F59E0B" stroke="#fff" stroke-width="1.5"/>';
      xl += '<text x="' + X(j) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + (j === 6 ? '#10368B' : '#64748B') + '">' + pts[j].label + '</text>';
    }
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + t('cond.trendTitle') + '">' +
      g +
      '<polyline fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + lineB + '"/>' +
      '<polyline fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + lineM + '"/>' +
      dots + xl + '</svg>';
    els.trendWrap.innerHTML = svg;
  }

  /* ------------- nudge card ------------- */
  function renderNudge(kind) {
    var box = els.nudgeCard;
    box.innerHTML = '';
    var msg = document.createElement('p'); msg.className = 'kpa-nudge-msg';
    var btns = document.createElement('div'); btns.className = 'kpa-nudge-btns';
    var later = document.createElement('button');
    later.type = 'button'; later.className = 'kpa-btn kpa-btn-ghost kpa-nudge-later'; later.id = 'nudgeLater';
    later.textContent = t('nudge.laterBtn');
    later.addEventListener('click', function () {
      var s2 = core.load(); if (!s2) return;
      core.snoozeNudge(s2);
      els.nudgeCard.hidden = true; els.nudgeCard.innerHTML = '';
      refreshRender();
    });

    if (kind === 'email') {
      msg.textContent = t('nudge.emailMsg');
      box.appendChild(msg);
      var field = document.createElement('div'); field.className = 'kpa-nudge-field';
      var inp = document.createElement('input'); inp.type = 'email'; inp.id = 'nudgeEmailInput'; inp.setAttribute('inputmode', 'email'); inp.setAttribute('placeholder', t('email.placeholder'));
      var lab = document.createElement('label'); lab.className = 'kpa-consent';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'nudgeEmailConsent';
      var cspan = document.createElement('span'); cspan.textContent = t('email.consentLabel');
      lab.appendChild(cb); lab.appendChild(cspan);
      var notice = document.createElement('p'); notice.className = 'kpa-boldnotice'; notice.id = 'nudgeBoldNotice'; notice.textContent = t('email.boldNotice');
      var err = document.createElement('p'); err.className = 'kpa-msg bad'; err.id = 'nudgeEmailMsg'; err.hidden = true;
      field.appendChild(inp); field.appendChild(lab); field.appendChild(notice); field.appendChild(err);
      box.appendChild(field);
      var send = document.createElement('button'); send.type = 'button'; send.id = 'nudgeEmailSend'; send.className = 'kpa-btn kpa-btn-primary'; send.textContent = t('nudge.emailBtn');
      send.addEventListener('click', function () {
        var em = (inp.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = t('email.invalidMsg'); err.hidden = false; return; }
        if (!cb.checked) { err.textContent = t('email.needConsentMsg'); err.hidden = false; return; }
        core.registerEmail(em);
        core.toast(t('nudge.emailDone'), 1500);
        els.nudgeCard.hidden = true; els.nudgeCard.innerHTML = '';
        refreshRender();
      });
      btns.appendChild(send); btns.appendChild(later);
      box.appendChild(btns);
    } else {
      msg.textContent = kind === 'ai' ? t('nudge.aiMsg') : t('nudge.subMsg');
      box.appendChild(msg);
      var link = document.createElement('a');
      link.className = 'kpa-btn kpa-btn-orange'; link.id = 'nudgePrimary';
      link.href = kind === 'ai' ? ('/play/fortune/' + LANG + '/') : ('/store/' + LANG + '/');
      link.textContent = kind === 'ai' ? t('nudge.aiBtn') : t('nudge.subBtn');
      btns.appendChild(link); btns.appendChild(later);
      box.appendChild(btns);
    }
  }

  /* ------------- actions ------------- */
  function feedAction() {
    var s = core.load(); if (!s || !s.kind) return;
    var res = core.feed(s, core.nowOf(s));
    if (!res.ok) return;
    state = core.load();
    lastInteraction = Date.now();
    bubbleOverride = null;
    excitedLocalUntil = 0;
    playSound(state.kind === 'kitten' ? core.SOUND_CUE.kitten.thanks : core.SOUND_CUE.puppy.thanks);
    sparkle();
    hungrySoundPlayed = true;
    announceFull(res);
    refreshRender();
  }

  /* #70453 — no numeric reward text on the room: only a sparkle toast when 100% is reached (and the ticket at 5/5) */
  function announceFull(res) {
    if (!res || !res.full || !res.full.full) return;
    if (res.full.already) {
      var s1 = core.load();
      core.toast(core.fullToast(s1.name), 1700);
      return;
    }
    var s2 = core.load();
    core.toast(core.fullToast(s2.name), 1700);
    if (res.full.ticket) {
      setTimeout(function () { core.toast(core.ticketToast(), 2400); }, 1800);
    }
  }

  function patAction() {
    var s = core.load(); if (!s || !s.kind) return;
    var nowD = core.nowOf(s);
    var hungry = core.isHungry(s, nowD);
    var res = core.pat(s, nowD);
    state = core.load();
    lastInteraction = Date.now();
    if (hungry) {
      hungrySoundPlayed = true;
      playSound(s.kind === 'kitten' ? core.SOUND_CUE.kitten.hungry : core.SOUND_CUE.puppy.hungry);
      bubbleOverride = { text: t('pet.bubbleHungry'), cls: 'hungry', until: Date.now() + 1800 };
    } else {
      playSound(s.kind === 'kitten' ? core.SOUND_CUE.kitten.pat : core.SOUND_CUE.puppy.pat);
      bubbleOverride = { text: t('pet.bubblePat'), cls: '', until: Date.now() + 1800 };
    }
    sparkle();
    announceFull(res);
    refreshRender();
  }

  /* ------------- welcome modal (#69879) ------------- */
  function maybeShowWelcome(s, nowD) {
    var tk = core.todayKey(nowD);
    if (s.welcomeShownDay === tk) return;
    s.welcomeShownDay = tk;
    core.save(s);
    showWelcomeModal(s);
  }
  function showWelcomeModal(s) {
    if (!s) s = core.load(); if (!s || !s.kind) return;
    var nowD = core.nowOf(s);
    var stage = core.currentStage(s, nowD);
    var hungry = core.isHungry(s, nowD);
    var low = core.isLowCond(s);
    var bad = hungry || low;
    var bad = hungry || low;
    var night = core.isNight(nowD);
    if (night) {
      els.welcomeImg.src = '../assets/' + core.petImg(s, stage.key, 'happy');
      els.welcomeTitle.textContent = t('night.badge');
      els.welcomeMsg.textContent = t('night.greet');
      els.welcomeFeed.hidden = true;
    } else {
      els.welcomeImg.src = '../assets/' + core.petImg(s, stage.key, bad ? 'hungry' : 'excited');
      els.welcomeTitle.textContent = t('welcome.title');
      els.welcomeMsg.textContent = hungry ? t('welcome.hungry') : (low ? t('welcome.lowCond') : t('welcome.good'));
      els.welcomeFeed.hidden = !hungry;
    }
    els.welcomeImg.alt = t('pet.alt').replace('{name}', s.name);
    els.welcomeModal.hidden = false;
    welcomeOpen = true;
    if (!night) playSound(core.SOUND_CUE[s.kind].hello);
  }
  function closeWelcome() { els.welcomeModal.hidden = true; welcomeOpen = false; }

  /* ------------- notify ------------- */
  /* Device preference is separate from the browser's site-wide permission. */
  var reminderKey = 'korenpet_dinner_opt_v1', sentKey = 'korenpet_dinner_day_v1';
  var asking = false, delivery = false, reminderError = '', nextAttempt = 0;
  var reminders = {
    ko:['저녁 알림 안 보내기','저녁 알림을 켰어요.','저녁 알림을 껐어요.','반려친구 방이 열려 있을 때만 현지 시각 저녁 7시부터 9시 전까지, 아직 밥을 주지 않았다면 하루 한 번 알려 드려요.','이 기기에서만 적용돼요. 방을 닫으면 알림이 오지 않아요.','저녁 먹을 시간이에요. 밥을 주세요!','알림 설정을 저장하지 못했어요. 브라우저의 사이트 데이터 설정을 확인해 주세요.','알림을 표시하지 못했어요. 기기의 알림 설정을 확인해 주세요.'],
    en:['Turn off evening reminders','Evening reminders are on.','Evening reminders are off.','While the pet room is open, you’ll get one reminder between 7 and 9 pm local time if your pet still needs dinner.','This setting is for this device only. Closing the room stops reminders.','It’s dinner time! Can you feed me?','Couldn’t save your preference. Check your browser’s site data settings.','Couldn’t show the reminder. Check your device’s notification settings.'],
    ja:['夕食の通知をオフにする','夕食の通知をオンにしました。','夕食の通知をオフにしました。','ペットの部屋を開いている間、まだごはんをあげていない場合は、現地時間の19時から21時前までに1日1回お知らせします。','設定はこの端末にのみ適用されます。部屋を閉じると通知は届きません。','ごはんの時間だよ！ごはんをくれる？','設定を保存できませんでした。ブラウザのサイトデータの設定をご確認ください。','通知を表示できませんでした。端末の通知設定をご確認ください。'],
    zh:['關閉晚餐提醒','已開啟晚餐提醒。','已關閉晚餐提醒。','開著寵物房間時，如果還沒餵晚餐，會在當地時間晚上 7 點到 9 點前提醒你，每天一次。','設定只適用於這部裝置。關閉房間後就不會收到提醒。','晚餐時間到囉！可以餵我吃飯嗎？','無法儲存設定，請檢查瀏覽器的網站資料設定。','無法顯示提醒，請檢查裝置的通知設定。'],
    de:['Abenderinnerung ausschalten','Die Abenderinnerung ist an.','Die Abenderinnerung ist aus.','Solange das Haustierzimmer geöffnet ist, erinnern wir dich zwischen 19 und 21 Uhr Ortszeit einmal täglich, falls dein Tier noch kein Futter bekommen hat.','Gilt nur für dieses Gerät. Wenn du das Zimmer schließt, erhältst du keine Erinnerung.','Zeit fürs Abendessen! Fütterst du mich?','Einstellung nicht gespeichert. Prüfe die Website-Daten im Browser.','Die Erinnerung konnte nicht angezeigt werden. Prüfe die Benachrichtigungseinstellungen deines Geräts.'],
    fr:['Désactiver le rappel du soir','Le rappel du soir est activé.','Le rappel du soir est désactivé.','Si la pièce de votre animal est ouverte et que vous ne lui avez pas encore donné à manger, vous recevrez un seul rappel entre 19 h et 21 h, heure locale.','Ce réglage vaut uniquement pour cet appareil. Fermer la pièce interrompt les rappels.','C’est l’heure du dîner ! Tu me donnes à manger ?','Réglage non enregistré. Vérifiez les paramètres des données de site du navigateur.','Impossible d’afficher le rappel. Vérifiez les réglages de notification de votre appareil.'],
    es:['Desactivar el aviso de la cena','El aviso de la cena está activado.','El aviso de la cena está desactivado.','Si la habitación de tu mascota está abierta y aún no le has dado de cenar, recibirás un solo aviso entre las 19:00 y las 21:00, hora local.','Solo se aplica a este dispositivo. Al cerrar la habitación, dejarás de recibir avisos.','¡Es hora de cenar! ¿Me das de comer?','No se ha guardado el ajuste. Revisa los datos de sitios en tu navegador.','No se ha podido mostrar el aviso. Revisa los ajustes de notificaciones de tu dispositivo.']
  };
  var msg = reminders[LANG] || reminders.en;
  function permission() {
    return window.Notification && typeof Notification.requestPermission === 'function' ? Notification.permission : 'unsupported';
  }
  function reminderOn() {
    if (permission() !== 'granted') return false;
    try {
      var value = localStorage.getItem(reminderKey);
      if (value !== null) return value === 'on';
      var old = core.load();
      return !!(old && old.notifyAsked === true);
    } catch (_) { return false; }
  }
  function updateNotifyStatus() {
    var el = els.notifyStatus, btn = els.btnNotify;
    if (!el || !btn) return;
    var st = permission(), on = reminderOn();
    var label = on ? msg[0] : t('notify.btn');
    if (btn.textContent !== label) btn.textContent = label;
    btn.disabled = asking || st === 'unsupported' || st === 'denied';
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-busy', String(asking));
    el.dataset.state = on ? 'on' : st === 'granted' ? 'off' : st;
    var status = st === 'denied' ? t('notify.statusDenied') : st === 'unsupported' ? t('notify.statusUnsupported') :
      reminderError || (on ? msg[1] : st === 'default' ? t('notify.statusDefault') : msg[2]);
    if (el.textContent !== status) el.textContent = status;
  }
  function setReminder(active) {
    try {
      localStorage.setItem(reminderKey, active ? 'on' : 'off');
      reminderError = ''; nextAttempt = 0;
    } catch (_) { reminderError = msg[6]; }
    updateNotifyStatus();
    if (active && !reminderError) checkDinner();
  }
  function onNotifyAsk() {
    if (asking) return;
    var st = permission();
    if (st === 'granted') { setReminder(!reminderOn()); return; }
    if (st !== 'default') { updateNotifyStatus(); return; }
    asking = true; reminderError = ''; updateNotifyStatus();
    var done = false;
    function finish(result) {
      if (done) return;
      done = true; asking = false;
      if (result === 'granted' && permission() === 'granted') setReminder(true);
      else updateNotifyStatus();
    }
    try {
      var p = Notification.requestPermission(finish);
      if (p && p.then) p.then(finish, function () { finish('default'); });
    } catch (_) { finish('default'); }
  }
  function dinnerDue(day) {
    var now = new Date();
    if (!core.inPushWindow(now) || day !== core.todayKey(now) || !reminderOn()) return false;
    var s = core.load();
    return !!(s && s.kind && core.isHungry(s, now) && localStorage.getItem(sentKey) !== day);
  }
  async function deliverDinner() {
    var now = new Date(), day = core.todayKey(now);
    if (!dinnerDue(day)) return;
    var reg = null;
    if ('serviceWorker' in navigator) {
      try {
        reg = await navigator.serviceWorker.getRegistration();
        if (!reg && dinnerDue(day)) {
          reg = await navigator.serviceWorker.register('/sw.js', {scope:'/', updateViaCache:'none'});
          if (!reg.active) return;
        }
      } catch (_) { reg = null; }
    }
    if (!dinnerDue(day)) return;
    var options = { body:msg[5], tag:'korenpet-dinner-' + day, renotify:false, silent:true, lang:LANG };
    var title = t('notify.h2');
    localStorage.setItem(sentKey, day);
    try {
      if (reg && reg.active && reg.showNotification) await reg.showNotification(title, options);
      else new Notification(title, options);
      reminderError = '';
    } catch (err) {
      if (localStorage.getItem(sentKey) === day) localStorage.removeItem(sentKey);
      throw err;
    }
  }
  function checkDinner() {
    if (delivery || !core.inPushWindow(new Date()) || Date.now() < nextAttempt || !reminderOn()) return;
    delivery = true; nextAttempt = Date.now() + 60000;
    var task = navigator.locks && navigator.locks.request ?
      navigator.locks.request('korenpet-dinner', deliverDinner) : deliverDinner();
    task.catch(function () { if (reminderOn()) reminderError = msg[7]; }).finally(function () {
      delivery = false; updateNotifyStatus();
    });
  }
  function initReminder() {
    var card = document.getElementById('notifyCard');
    if (!card) return;
    els.btnNotify.setAttribute('aria-describedby','notifyStatus');
    els.notifyStatus.setAttribute('role','status');
    els.notifyStatus.setAttribute('aria-live','polite');
    [['notify.desc',3],['notify.protoNote',4]].forEach(function (pair) {
      var node = card.querySelector('[data-i18n="' + pair[0] + '"]');
      if (node) node.textContent = msg[pair[1]];
    });
    var android = card.querySelector('[data-i18n="notify.androidPcBody"]');
    if (android && android.parentElement) android.parentElement.hidden = true;
    function refresh() { updateNotifyStatus(); checkDinner(); }
    window.addEventListener('storage', function (e) {
      if (e.key === reminderKey || e.key === null) { reminderError = ''; nextAttempt = 0; refresh(); }
    });
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',function () { if (!document.hidden) refresh(); });
    refresh();
  }

  /* ------------- email settings ------------- */
  function onEmailSave() {
    var em = (els.setEmailInput.value || '').trim();
    var msg = els.emailMsg;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.className = 'kpa-msg bad'; msg.textContent = t('email.invalidMsg'); msg.hidden = false; return; }
    if (!els.setEmailConsent.checked) { msg.className = 'kpa-msg bad'; msg.textContent = t('email.needConsentMsg'); msg.hidden = false; return; }
    core.registerEmail(em);
    msg.className = 'kpa-msg ok'; msg.textContent = t('email.savedMsg'); msg.hidden = false;
    refreshRender();
  }

  /* ------------- demo tools ------------- */
  function renderDemo(s, nowD, aff) {
    els.demoDay.textContent = t('demo.dayNow', { n: s.simOffsetDays || 0 });
    document.querySelectorAll('[data-toggle]').forEach(function (cb) {
      var k = cb.getAttribute('data-toggle');
      cb.checked = !!s[k];
    });
    var pv = core.nudgePreview(s, nowD);
    var txt;
    if (pv.code === 'subscribed') txt = t('nudge.previewSubscribed');
    else if (pv.code === 'registered') txt = t('nudge.previewRegistered');
    else if (pv.code === 'suggested') txt = t('nudge.previewSuggested');
    else if (pv.code === 'cooldown') txt = t('nudge.previewCooldown');
    else if (pv.code === 'one') txt = t('nudge.previewLabel', { n: 1 });
    else txt = t('nudge.previewZero');
    els.nudgePreview.textContent = t('demo.previewLabel') + txt;
    els.nudgePreview.dataset.code = pv.code;
  }

  function onDemoClick(e) {
    var b = e.currentTarget, act = b.getAttribute('data-demo');
    var fns = {
      feed1: core.debugFeed, active4: core.debugActive4, nextDay: core.debugNextDay, skipDay: core.debugSkipDay,
      resetBaby: core.debugResetBaby, gotoAdult: core.debugGotoAdult, fillMax: core.debugFillMax,
      unsnooze: core.debugUnsnooze
    };
    if (act === 'welcomePreview') {
      core.debugWelcomePreview();
      state = core.load();
      renderRoom();
      showWelcomeModal(state);
      return;
    }
    if (act === 'reset') { core.clearAll(); location.reload(); return; }
    if (fns[act]) { fns[act](); state = core.load(); refreshRender(); }
  }

  /* ------------- change companion (#69932) ------------- */
  function openChangeModal() {
    var s = state; if (!s || !s.kind) return;
    var nowD = core.nowOf(s);
    var free = core.freeChangeAvailable(s, nowD);
    changeSel = { mode: free ? 'free' : null, kind: s.kind, breed: null };
    els.changeFree.hidden = true;
    els.changePay.hidden = true;
    els.changeErr.hidden = true;
    if (free) {
      els.changeTitle.textContent = t('change.freeTitle');
      els.changeDesc.textContent = t('change.freeDesc');
      els.changeStory.hidden = true;
      openChangePicker();
    } else {
      els.changeTitle.textContent = t('change.paidTitle');
      els.changeDesc.textContent = t('change.paidDesc');
      els.changeStory.hidden = false;
      els.changeSubBenefit.hidden = !s.subscribed;
      els.changeFree.hidden = true;
      els.changePay.hidden = true;
      els.optSecond.setAttribute('aria-pressed', 'false');
      els.optVilla.setAttribute('aria-pressed', 'false');
    }
    els.changeModal.hidden = false;
  }
  function openChangePicker() {
    els.changeStory.hidden = true;
    els.changePay.hidden = true;
    els.changeFree.hidden = false;
    changeSel.kind = changeSel.kind || state.kind;
    els.changeName.value = state.name || '';
    renderChangeBreeds();
  }
  function renderChangeBreeds() {
    els.changeKindPuppy.setAttribute('aria-pressed', changeSel.kind === 'puppy' ? 'true' : 'false');
    els.changeKindKitten.setAttribute('aria-pressed', changeSel.kind === 'kitten' ? 'true' : 'false');
    var grid = els.changeBreedGrid; grid.innerHTML = '';
    core.BREED_ORDER[changeSel.kind].forEach(function (br) {
      var info = core.breedInfo(br);
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'kpa-breed'; btn.setAttribute('data-breed', br);
      btn.setAttribute('aria-pressed', changeSel.breed === br ? 'true' : 'false');
      var img = document.createElement('img'); img.src = '../assets/pet/' + info.img + '_baby_happy.webp'; img.alt = '';
      var sp = document.createElement('span'); sp.textContent = t('breed.' + br);
      btn.appendChild(img); btn.appendChild(sp);
      btn.addEventListener('click', function () { changeSel.breed = br; renderChangeBreeds(); });
      grid.appendChild(btn);
    });
    els.changeSubBenefit2.hidden = !state.subscribed;
  }
  function closeChangeModal() { els.changeModal.hidden = true; }
  function onStoryPick(mode) {
    changeSel.mode = mode;
    els.optSecond.setAttribute('aria-pressed', mode === 'second' ? 'true' : 'false');
    els.optVilla.setAttribute('aria-pressed', mode === 'villa' ? 'true' : 'false');
    openChangePicker();
  }
  function onConfirmChange() {
    var name = (els.changeName.value || '').trim();
    var breed = changeSel.breed;
    if (!breed) { els.changeErr.textContent = t('change.chooseTitle'); els.changeErr.hidden = false; return; }
    if (!name || name.length > 12) { els.changeErr.textContent = t('adopt.nameErr'); els.changeErr.hidden = false; return; }
    els.changeErr.hidden = true;
    if (changeSel.mode === 'free' || state.subscribed) { doChange(breed, name); return; }
    els.changeFree.hidden = true;
    els.changePay.hidden = false;
    els.payPrice.textContent = PET_PRICE[LANG] || core.ONE_TIME_PRICE;
  }
  function doChange(breed, name) {
    var res = core.changeCompanion(breed, name, changeSel.mode || 'second');
    if (!res.ok) return;
    state = core.load();
    lastInteraction = Date.now();
    excitedLocalUntil = Date.now() + core.GREET_MS;
    bubbleOverride = { text: t('pet.bubbleGreet'), cls: '', until: Date.now() + core.GREET_MS + 600 };
    prevBody = null; prevMind = null;
    playSound(state.kind === 'kitten' ? core.SOUND_CUE.kitten.hello : core.SOUND_CUE.puppy.hello);
    closeChangeModal();
    if (changeSel.mode !== 'free') core.toast(t('change.payDone'), 1500);
    refreshRender();
    sparkle();
    window.scrollTo(0, 0);
  }

  /* ------------- init ------------- */
  function init() {
    core.applyI18n(document);

    ['adoptView','roomView','breedGrid','nameInput','nameErr','btnAdopt',
     'petName','stageBadge','stageDesc','vipBadge','vipRibbon','petBox','petImg','zzz','sparkles','bubble',
     'affVal','nextStageTxt','affBar','bodyPct','mindPct','bodyBar','mindBar','gaugeBody','gaugeMind','trendWrap',
     'btnFeed','feedLabel','btnPat','mealTimer','metaLine','ctaCard','nudgeCard','mFeed','mGame','mRead','mFortune','mPat',
     'stampBox','stampDots','stampCount','introLine',
     'btnNotify','notifyStatus','setEmailInput','setEmailConsent','emailMsg','btnEmailSave','emailRegistered','emailForm',
     'demoDay','nudgePreview','welcomeModal','welcomeImg','welcomeTitle','welcomeMsg','welcomeClose','welcomeCloseX','welcomeFeed',
     'changeModal','changeTitle','changeDesc','changeCloseX','changeStory','changeSubBenefit','changeSubBenefit2','optSecond','optVilla',
     'changeFree','changeKindPuppy','changeKindKitten','changeBreedGrid','changeName','changeErr','btnChangeConfirm',
     'changePay','payNote','payPrice','btnPayAdopt','btnChange','btnMute','muteIcon','btnLang','langMenu']
      .forEach(function (id) { els[id] = $(id); });

    /* adopt screen */
    document.querySelectorAll('#adoptView .kpa-kind').forEach(function (b) {
      b.addEventListener('click', function () { onKindPick(b.getAttribute('data-kind'), false); });
    });
    els.btnAdopt.addEventListener('click', onAdopt);
    els.nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') onAdopt(); });

    /* room actions */
    els.btnFeed.addEventListener('click', feedAction);
    els.mFeed.addEventListener('click', feedAction);
    els.btnPat.addEventListener('click', patAction);
    els.mPat.addEventListener('click', patAction);
    els.btnNotify.addEventListener('click', onNotifyAsk);
    els.btnEmailSave.addEventListener('click', onEmailSave);

    /* header: mute + language */
    els.btnMute.addEventListener('click', function () {
      var s = core.load(); if (!s) return;
      s.soundMuted = !s.soundMuted; core.save(s); state = s;
      if (s.soundMuted && window.KorenPetSound) window.KorenPetSound.stop();
      if (!s.soundMuted && s.kind) playSound(core.SOUND_CUE[s.kind].hello);
      els.btnMute.setAttribute('aria-pressed', s.soundMuted ? 'true' : 'false');
      els.btnMute.setAttribute('aria-label', s.soundMuted ? t('nav.muteOff') : t('nav.muteOn'));
      els.muteIcon.textContent = s.soundMuted ? '🔇' : '🔊';
    });
    /* Wave 15.4 RB-P2-04 — 자체 언어 선택기 제거(전 사이트 상단 1버튼 원칙 #31) */

    /* welcome modal */
    els.welcomeClose.addEventListener('click', closeWelcome);
    els.welcomeCloseX.addEventListener('click', closeWelcome);
    els.welcomeModal.addEventListener('click', function (e) { if (e.target === els.welcomeModal) closeWelcome(); });
    els.welcomeFeed.addEventListener('click', function () { closeWelcome(); feedAction(); });

    /* change modal */
    els.btnChange.addEventListener('click', openChangeModal);
    els.changeCloseX.addEventListener('click', closeChangeModal);
    els.changeModal.addEventListener('click', function (e) { if (e.target === els.changeModal) closeChangeModal(); });
    els.optSecond.addEventListener('click', function () { onStoryPick('second'); });
    els.optVilla.addEventListener('click', function () { onStoryPick('villa'); });
    els.changeKindPuppy.addEventListener('click', function () { onKindPick('puppy', true); });
    els.changeKindKitten.addEventListener('click', function () { onKindPick('kitten', true); });
    els.btnChangeConfirm.addEventListener('click', onConfirmChange);
    els.btnPayAdopt.addEventListener('click', function () {
      var name = (els.changeName.value || '').trim();
      doChange(changeSel.breed, name);
    });

    /* demo panel */
    document.querySelectorAll('#demoPanel [data-demo]').forEach(function (b) { b.addEventListener('click', onDemoClick); });
    document.querySelectorAll('[data-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var s = core.load(); if (!s) return;
        var k = cb.getAttribute('data-toggle');
        s[k] = cb.checked;
        if (k === 'registered' && cb.checked && !s.email) s.email = 'demo@example.com';
        if (k === 'registered' && !cb.checked) { s.email = ''; }
        core.save(s); refreshRender();
      });
    });

    /* global gesture: wake on touch, first hungry whimper, active time */
    document.addEventListener('pointerdown', function (e) {
      lastInteraction = Date.now();
      var s = state;
      var nightNow = !!(s && s.kind && core.isNight(core.nowOf(s)));
      if (asleep && !nightNow) { asleep = false; bubbleOverride = { text: t('pet.bubbleGreet'), cls: '', until: Date.now() + 2200 }; }
      if (s && s.kind) {
        var hungry = core.isHungry(s, core.nowOf(s));
        var feedBtn = e.target && e.target.closest && e.target.closest('#btnFeed,#welcomeFeed,#mFeed,#btnMute,#btnPat,#mPat');
        if (hungry && !hungrySoundPlayed && !feedBtn) {
          hungrySoundPlayed = true;
          playSound(s.kind === 'kitten' ? core.SOUND_CUE.kitten.hungry : core.SOUND_CUE.puppy.hungry);
        }
      }
    }, true);
    document.addEventListener('keydown', function () {
      lastInteraction = Date.now();
      var s = state;
      var nightNow = !!(s && s.kind && core.isNight(core.nowOf(s)));
      if (asleep && !nightNow) { asleep = false; bubbleOverride = { text: t('pet.bubbleGreet'), cls: '', until: Date.now() + 2200 }; }
    }, true);

    /* boot */
    function boot() {
      state = core.load();
      if (state && state.kind) {
        var nowD = core.nowOf(state);
        core.settle(state, nowD);
        core.bumpStage(state, nowD);
        core.save(state);
        state = core.load();
        lastInteraction = Date.now();
        var nightBoot = core.isNight(core.nowOf(state));
        if (nightBoot) {
          bubbleOverride = { text: t('night.greet'), cls: 'sleep', until: Date.now() + 4200 };
        } else if ((state.greetUntil || 0) > Date.now()) {
          bubbleOverride = { text: t('pet.bubbleGreet'), cls: '', until: state.greetUntil };
        }
        els.btnMute.setAttribute('aria-pressed', state.soundMuted ? 'true' : 'false');
        els.muteIcon.textContent = state.soundMuted ? '🔇' : '🔊';
        els.btnMute.setAttribute('aria-label', state.soundMuted ? t('nav.muteOff') : t('nav.muteOn'));
        renderRoom();
        maybeShowWelcome(state, core.nowOf(state));
      } else {
        renderAdopt();
        els.btnMute.setAttribute('aria-pressed', 'false');
        els.muteIcon.textContent = '🔊';
      }
    }
    boot();
    initReminder();

    /* 1s tick */
    setInterval(function () {
      if (!state || !state.kind) return;
      if (!els.welcomeModal.hidden) { /* keep behind modal */ }
      renderRoom();
    }, 1000);

    setInterval(checkDinner, 30000);

    /* active time: +5s every 5s while visible */
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      var s = core.load(); if (!s || !s.kind) return;
      core.addActiveSeconds(5);
      if (!els.changeModal.hidden || !els.welcomeModal.hidden) { /* still accumulate */ }
    }, 5000);

    /* host-site reactions fired in this tab (window.korenPet.react(...)): show face bubble + full toast */
    window.addEventListener('korenpet:react', function (e) {
      var d = e && e.detail ? e.detail : {};
      if (!d.result) return;
      announceFull(d.result);
      var s0 = core.load();
      if (s0 && s0.kind) {
        if (!core.isNight(core.nowOf(s0))) bubbleOverride = { text: t('w.' + d.event), cls: '', until: Date.now() + 1800 };
        lastInteraction = Date.now();
      }
      refreshRender();
    });

    /* keep in sync across tabs */
    window.addEventListener('korenpet:state', function () { /* app ignores to avoid loops */ });

    window.__kpApp = {
      version: '1.0.0-staging',
      lang: LANG,
      state: function () { return core.load(); },
      render: refreshRender,
      soundLog: function () { return soundLog.slice(); },
      openWelcome: function () { showWelcomeModal(core.load()); },
      openChange: openChangeModal
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
