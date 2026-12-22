/* KORENART PLAY — core (뷰 전환·스테이지·광고/제휴·진행 저장·공용 UI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP = {};
  /* Google Play TWA 앱 모드(?app=store) — appmode.js 가 window.GAMEOK_APP_MODE 를 세운다 */
  var APP_MODE = false;
  try { APP_MODE = !!(window.GAMEOK_APP_MODE === true || document.documentElement.getAttribute('data-app-mode') === 'store'); } catch (e) {}
  KP.appMode = APP_MODE;
  /* 앱 모드 금지 게임(화투·섯다·포커·블랙잭·바카라·마작·하나후다) — appmode.js 의 차단 목록 */
  function appBlockedId(id) {
    try { return !!(APP_MODE && window.GameokApp && window.GameokApp.isBlocked && window.GameokApp.isBlocked(String(id || ''))); } catch (e) { return false; }
  }
  KP.appBlockedId = appBlockedId;
  KP.lang = window.KP_LANG || 'ko';
  KP.T = window.KP_T || {};
  KP.data = window.KP_DATA || {};
  KP.games = {};

  /* ---------- v7 UX 현지어 문구(4개국) — 급수 선택 화면 · 게임 팝업 최소 바 · 바둑 자동 계가 ---------- */
  var UXT = {
    ko: {
      exit: '✕ 나가기', lobby: '← 놀이터', selectTitle: '급수 선택', entry: '🎮 게임 입장', picked: '선택한 급수',
      guideTitle: '모드 안내', guideAiTitle: '🤖 1인 AI 대전',
      guideAi: '내 차례에 바로 두고, 이기면 다음 급수로 차근차근 올라가요. 전부 100% 무료예요.',
      guideDuelTitle: '🤝 1:1 친선 대결', guideDuel: '친구를 초대해 실시간 한 판 — 이기면 책 열람권 +1장(하루 2장까지), 져도 손실 0. 큰판: 냥 게임머니로 겨루는 고수 전용 방.',
      guideBigTitle: '🔥 고수 큰판', guideBig: '냥 게임머니로 겨루는 고수 전용 방이에요. 1,000만 냥 = 열람권 1장.',
      guideFlow: '급수를 고르고 [🎮 게임 입장]을 누르면 게임 팝업이 열려요. 게임 중 [← 뒤로]나 [✕ 닫기]를 누르면 위의 대분류 탭을 누르지 않고 바로 게임 목록으로 돌아갈 수 있어요.',
      guideLock: "입문·초급·중급은 전 단계 100% 무료예요. 고급은 첫 단계까지 무료이고, 이메일을 한 번 등록하면 이 게임의 고급 나머지가 바로 열려요(+전자책 열람권 1장). 미션(글로벌 AI 무료 가입 20초 +3장 / 친구 추천 +1장)을 하나만 하면 모든 게임의 고급·최고 난이도가 영구 해제돼요. 유료 구독자는 즉시 전부 열려요.",
      curLevel: '급수', goWinCeleb: '게임에서 이겼습니다! 🎉', goAutoNote: '판세가 확정되어 자동으로 계가했어요.', goZoom: '판 크게 보기', goMoveUnit: '수'
    },
    en: {
      exit: '✕ Exit', lobby: '← Lobby', selectTitle: 'Choose your level', entry: '🎮 Enter game', picked: 'Selected level',
      guideTitle: 'Game modes', guideAiTitle: '🤖 Solo vs AI',
      guideAi: 'Play right away on your turn. Win and climb to the next level — 100% free.',
      guideDuelTitle: '🤝 1:1 Friendly duel', guideDuel: 'Invite a friend for a live match — win and earn +1 Book Pass (up to 2 a day); lose and you lose nothing. Big room: a master-only table played with coin game money.',
      guideBigTitle: '🔥 High-Stakes Arena', guideBig: 'A master-only room played with coin game money. 10M Coins = 1 Book Pass.',
      guideFlow: 'Pick a level and tap [🎮 Enter game] to open the game popup. Tap [← Back] or [✕ Close] during play to go straight back to the game list — no need to tap the top category tabs.',
      guideLock: "Starter, Beginner and Intermediate are 100% free. The first Advanced stage is also free — one email registration opens the rest of this game's Advanced levels (+1 Book Pass). One quick partner mission (open a partner offer, 20 s, +3 passes / share with a friend, +1 pass) unlocks Advanced & Expert levels of every game forever. Subscribers get everything instantly with no mission!",
      curLevel: 'Level', goWinCeleb: 'You won the game! 🎉', goAutoNote: 'The result was decided, so the score was counted automatically.', goZoom: 'Zoom board', goMoveUnit: 'moves'
    },
    ja: {
      exit: '✕ やめる', lobby: '← ロビー', selectTitle: '級を選ぶ', entry: '🎮 ゲーム開始', picked: '選択した級',
      guideTitle: 'モード案内', guideAiTitle: '🤖 1人AI対戦',
      guideAi: '自分の番にすぐ打てます。勝てば次の級へ少しずつ上がります。すべて100%無料です。',
      guideDuelTitle: '🤝 1:1 フレンド対戦', guideDuel: '友だちを招待してリアルタイム対局。勝てば読書チケット+1枚(1日2枚まで)、負けても損失ゼロ。大勝負の間：両ゲームマネーで勝負する名人専用室。',
      guideBigTitle: '🔥 大勝負の間', guideBig: '両ゲームマネーで勝負する名人専用の部屋です。1,000万両＝読書チケット1枚。',
      guideFlow: '級を選んで[🎮 ゲーム開始]を押すとゲームのポップアップが開きます。対局中に[← 戻る]や[✕ 閉じる]を押すと、上の大分類タブを押さずにすぐゲーム一覧へ戻れます。',
      guideLock: "入門・初級・中級は全ステージ100%無料です。上級は最初の1ステージまで無料、メールを1回登録するとこのゲームの上級の残りがすぐに開きます（電子書籍チケット+1枚）。ミッション（パートナーのページを20秒チェック+3枚／友だち紹介+1枚）を1つこなすと、全ゲームの上級・最上級がずっと解放されます。有料サブスクはミッションなしで全難易度がすぐに解放！",
      curLevel: '級', goWinCeleb: 'ゲームに勝ちました！🎉', goAutoNote: '勝敗が決まったので自動で地を数えました。', goZoom: '盤を大きく', goMoveUnit: '手'
    },
    zh: {
      exit: '✕ 離開', lobby: '← 大廳', selectTitle: '選擇等級', entry: '🎮 進入遊戲', picked: '已選等級',
      guideTitle: '模式說明', guideAiTitle: '🤖 單人 AI 對戰',
      guideAi: '輪到你就直接落子，贏了再一步步升到下一等級。全部 100% 免費。',
      guideDuelTitle: '🤝 1:1 好友對戰', guideDuel: '邀請好友即時對戰 — 獲勝可獲得圖書券 +1 張（每天最多 2 張），輸了也不損失。大局：用「金幣」遊戲幣和高手對決的專用房。',
      guideBigTitle: '🔥 高手大局', guideBig: '用「金幣」遊戲幣和高手對決的專用房。1,000 萬金幣 = 圖書券 1 張。',
      guideFlow: '選好等級後按[🎮 進入遊戲]，就會打開遊戲彈窗。遊戲中按[← 返回]或[✕ 關閉]，不必按上方大分類，就能直接回到遊戲列表。',
      guideLock: "入門、初級、中級全部關卡 100% 免費。高級第一關也免費，登記一次電郵即可開啟本遊戲高級的其餘關卡（電子書閱覽券 +1 張）。完成一項任務（開啟合作夥伴頁面 20 秒 +3 張／推薦好友 +1 張），所有遊戲的高級與最高難度永久解鎖。付費訂閱不需任務，全難度立即開啟！",
      curLevel: '等級', goWinCeleb: '遊戲獲勝！🎉', goAutoNote: '勝負已定，已自動數地結算。', goZoom: '放大棋盤', goMoveUnit: '手'
    },
    de: {
      exit: '✕ Beenden', lobby: '← Spielplatz', selectTitle: 'Stufe wählen', entry: '🎮 Spiel starten', picked: 'Gewählte Stufe',
      guideTitle: 'Spielmodi', guideAiTitle: '🤖 1 Spieler gegen KI',
      guideAi: 'Zieh gleich bei deinem Zug. Wenn du gewinnst, geht es Stufe für Stufe höher. Alles 100 % gratis.',
      guideDuelTitle: '🤝 1:1 Freundschaftsduell', guideDuel: 'Lade einen Freund zu einer Live-Partie ein – ein Sieg bringt +1 Buch-Pass (bis zu 2 pro Tag), eine Niederlage kostet nichts. Großer Tisch: nur für Meister mit Münzen-Spielgeld.',
      guideBigTitle: '🔥 Großer Meistertisch', guideBig: 'Ein Tisch nur für Meister mit Münzen-Spielgeld. 10 Mio. Münzen = 1 Buch-Pass.',
      guideFlow: 'Wähle eine Stufe und tippe auf [🎮 Spiel starten], um das Spiel-Popup zu öffnen. Mit [← Zurück] oder [✕ Schließen] während des Spiels kommst du ohne Umweg über die oberen Tabs direkt zur Spieleliste zurück.',
      guideLock: "Einstieg, Anfänger und Mittelstufe sind 100 % kostenlos. Auch die erste Fortgeschrittenen-Stufe ist frei – eine E-Mail-Registrierung öffnet die übrigen Fortgeschrittenen-Stufen dieses Spiels (+1 Buch-Pass). EINE kurze Mission (20 s Partnerseite öffnen +3 Pässe / Freund empfehlen +1 Pass) schaltet Fortgeschritten & Experte aller Spiele für immer frei. Abonnenten öffnen sofort alles ohne Mission!",
      curLevel: 'Stufe', goWinCeleb: 'Du hast die Partie gewonnen! 🎉', goAutoNote: 'Das Ergebnis stand fest, daher wurde automatisch gezählt.', goZoom: 'Brett vergrößern', goMoveUnit: 'Züge'
    },
    fr: {
      exit: '✕ Quitter', lobby: '← Aire de jeux', selectTitle: 'Choisir le niveau', entry: '🎮 Lancer le jeu', picked: 'Niveau choisi',
      guideTitle: 'Modes de jeu', guideAiTitle: '🤖 1 joueur contre l’IA',
      guideAi: 'Jouez dès votre tour. Si vous gagnez, vous montez petit à petit au niveau suivant. Tout est 100 % gratuit.',
      guideDuelTitle: '🤝 Duel amical 1:1', guideDuel: 'Invitez un ami à une partie en direct — une victoire rapporte +1 Pass Livre (jusqu’à 2 par jour), une défaite ne coûte rien. Grande table : réservée aux maîtres, jouée avec la monnaie de jeu.',
      guideBigTitle: '🔥 Grande table des maîtres', guideBig: 'Une table réservée aux maîtres, jouée avec la monnaie de jeu. 10 M de pièces = 1 Pass Livre.',
      guideFlow: 'Choisissez un niveau et touchez [🎮 Lancer le jeu] pour ouvrir la fenêtre de jeu. Pendant la partie, [← Retour] ou [✕ Fermer] vous ramène directement à la liste des jeux, sans passer par les onglets du haut.',
      guideLock: "Initiation, Débutant et Intermédiaire sont 100 % gratuits. Le premier niveau Avancé est aussi gratuit : une inscription e-mail ouvre le reste des niveaux Avancé de ce jeu (+1 Pass Livre). UNE petite mission — ouvrez une page partenaire, 20 s (+3 pass) ou recommandez à un ami (+1 pass) — débloque pour toujours Avancé et Expert de tous les jeux. Un abonnement ouvre tout instantanément, sans mission !",
      curLevel: 'Niveau', goWinCeleb: 'Vous avez gagné la partie ! 🎉', goAutoNote: 'Le résultat était acquis, le score a été compté automatiquement.', goZoom: 'Agrandir le plateau', goMoveUnit: 'coups'
    },
    es: {
      exit: '✕ Salir', lobby: '← Plaza de juegos', selectTitle: 'Elegir nivel', entry: '🎮 Entrar al juego', picked: 'Nivel elegido',
      guideTitle: 'Modos de juego', guideAiTitle: '🤖 1 jugador contra la IA',
      guideAi: 'Juega en cuanto sea tu turno. Si ganas, subes poco a poco al siguiente nivel. Todo es 100 % gratis.',
      guideDuelTitle: '🤝 Duelo amistoso 1:1', guideDuel: 'Invita a un amigo a una partida en vivo — si ganas, +1 Pase de Libro (hasta 2 al día); si pierdes, no pierdes nada. Mesa grande: solo para maestros, con moneda de juego.',
      guideBigTitle: '🔥 Gran mesa de maestros', guideBig: 'Una mesa solo para maestros, con moneda de juego. 10 millones de monedas = 1 Pase de Libro.',
      guideFlow: 'Elige un nivel y toca [🎮 Entrar al juego] para abrir la ventana del juego. Durante la partida, [← Atrás] o [✕ Cerrar] te devuelve directamente a la lista de juegos, sin tocar las pestañas de arriba.',
      guideLock: "Iniciación, Principiante e Intermedio son 100 % gratis. El primer nivel Avanzado también es gratis: un registro por correo abre el resto de los niveles Avanzado de este juego (+1 Pase de Libro). UNA misión rápida — abre la página del socio, 20 s (+3 pases) o recomienda a un amigo (+1 pase) — desbloquea para siempre Avanzado y Experto de todos los juegos. ¡Con la suscripción todo se abre al instante, sin misión!",
      curLevel: 'Nivel', goWinCeleb: '¡Has ganado la partida! 🎉', goAutoNote: 'El resultado estaba decidido, así que se contó automáticamente.', goZoom: 'Ampliar tablero', goMoveUnit: 'movimientos'
    }
  };
  KP.u = function (k, vars) {
    if (APP_MODE && window.GAMEOK_APPM_UXT) {
      var ax = window.GAMEOK_APPM_UXT[KP.lang] || window.GAMEOK_APPM_UXT.ko;
      if (ax && ax[k] != null) { var sx = ax[k]; if (vars) for (var xv in vars) sx = sx.split('{' + xv + '}').join(vars[xv]); return sx; }
    }
    var d = UXT[KP.lang] || UXT.ko;
    var s = (d[k] != null) ? d[k] : (UXT.ko[k] != null ? UXT.ko[k] : k);
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  };
  /* 바둑은 초급부터 전 단계 정식 19×19 판 — 급수표 부제와 허브 카드 문구도 19×19 기준으로 맞춘다 */
  var GO_CARD = {
    ko: { desc: '18급부터 아마 5단까지 실제 급수·단 체계. 초급부터 최고난도까지 모두 정식 19×19 바둑판에서 수읽기·사활·끝내기 AI와 대국.', meta: '18급 → 아마 5단 · 22단계 · 19×19' },
    en: { desc: 'Real kyu/dan ranks from 18 kyu to amateur 5 dan. Every level, beginner included, is played on a full 19×19 Go board against a reading, life-and-death, and endgame AI.', meta: '18 kyu → Amateur 5 dan · 22 levels · 19×19' },
    ja: { desc: '18級からアマ5段まで本物の級・段位体系。初級から最高難度まですべて正式な19×19碁盤で、読み・死活・ヨセAIと対局。', meta: '18級 → アマ5段 · 22ステージ · 19×19' },
    zh: { desc: '從18級到業餘5段，採用真實級位・段位體系。從初級到最高難度全部在正式19×19棋盤上，與擅長讀棋、死活、官子的AI對弈。', meta: '18級 → 業餘5段 · 22關卡 · 19×19' }
  };
  function applyGoData() {
    try {
      var sm = (KP.data.stageMeta || {}).go;
      if (sm && sm.stages) for (var i = 0; i < sm.stages.length; i++) if (sm.stages[i].sub !== '19×19') sm.stages[i].sub = '19×19';
      var g = GO_CARD[KP.lang] || GO_CARD.ko;
      var card = document.querySelector('#hub-games-grid [data-game="go"]');
      if (card) {
        var d = card.querySelector('.gcard__desc'); if (d) d.textContent = g.desc;
        var m = card.querySelector('.gcard__meta'); if (m) m.textContent = g.meta;
      }
    } catch (e) {}
  }

  /* ---------- 기본 유틸 ---------- */
  KP.t = function (k, vars) {
    var s;
    if (APP_MODE && window.GAMEOK_APPM_T) {
      var ax = window.GAMEOK_APPM_T[KP.lang] || window.GAMEOK_APPM_T.ko;
      if (ax && ax[k] != null) s = ax[k];
    }
    if (s == null) s = (KP.T[k] != null) ? KP.T[k] : k;
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  };
  KP.track = function (name, params) {
    try {
      if (typeof window.gtag === 'function') {
        var p = params ? Object.assign({}, params) : {};
        p.play_lang = KP.lang;
        window.gtag('event', name, p);
      }
    } catch (e) {}
  };
  KP.rng = function (seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  KP.shuffle = function (arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  };
  KP.h = function (tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'disabled' || k === 'hidden' || k === 'selected' || k === 'checked') { if (v) el.setAttribute(k, ''); }
      else el.setAttribute(k, v);
    }
    if (kids != null) {
      (Array.isArray(kids) ? kids : [kids]).forEach(function (c) {
        if (c == null || c === false) return;
        el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode('' + c) : c);
      });
    }
    return el;
  };
  KP.clear = function (node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; };

  /* ---------- 2026-12-21 polish — 잡힌 기물이 튕겨 나가는 모션(체스·쇼기·상치 공용) ---------- */
  KP.fx = KP.fx || {};
  /* 셀 내용 교체(잡힌 기물 고스트·충격 링은 유지 — AI가 바로 다시 그려도 모션이 끊기지 않게) */
  KP.fx.setCell = function (cell, html) {
    if (!cell) return;
    var g = cell.querySelector('.cap-ghost'), r = cell.querySelector('.cap-ring');
    while (cell.firstChild) cell.removeChild(cell.firstChild);
    if (html) cell.innerHTML = html;
    if (g) cell.appendChild(g);
    if (r) cell.appendChild(r);
  };
  KP.fx.captureGhost = function (cell, html, kind) {
    if (!cell || !html) return;
    try {
      var old = cell.querySelector('.cap-ghost'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var oldRing = cell.querySelector('.cap-ring'); if (oldRing && oldRing.parentNode) oldRing.parentNode.removeChild(oldRing);
      var g = document.createElement('span');
      g.className = 'cap-ghost cap-ghost--' + (kind || 'piece');
      g.setAttribute('aria-hidden', 'true');
      g.innerHTML = html;
      var dist = 52 + Math.random() * 26, dirx = Math.random() < 0.5 ? -1 : 1;
      g.style.setProperty('--gx', (dirx * (26 + Math.random() * 26)).toFixed(1) + 'px');
      g.style.setProperty('--gy', (-dist).toFixed(1) + 'px');
      g.style.setProperty('--gr', (dirx * (240 + Math.random() * 220)) + 'deg');
      var ring = document.createElement('span');
      ring.className = 'cap-ring';
      ring.setAttribute('aria-hidden', 'true');
      cell.appendChild(ring);
      cell.appendChild(g);
      setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 460);
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 540);
    } catch (e) {}
  };

  /* ---------- 2026-12-22 보드게임 공용 사석(획득 기물) 트레이 + 공중 플라이 ----------
     · 위 트레이(opp) = 상대(AI)가 잡은 내 기물 · 아래 트레이(mine) = 내가 잡은 상대 기물
     · 잡히는 순간: 그 칸에서 공중으로 살짝 뜨며(scale+그림자) 잡은 쪽 트레이로 날아가 쌓인다. */
  KP.capTrays = function () {
    var LB = {
      ko: ['🤖 상대가 잡음', '🙋 내가 잡음'], en: ['🤖 Taken by AI', '🙋 Taken by you'],
      ja: ['🤖 相手が取った駒', '🙋 自分が取った駒'], zh: ['🤖 對方吃掉', '🙋 我吃掉'],
      de: ['🤖 Vom Gegner geschlagen', '🙋 Von dir geschlagen'], fr: ['🤖 Pris par l’adversaire', '🙋 Pris par vous'],
      es: ['🤖 Comidas por la IA', '🙋 Comidas por ti']
    }[KP.lang] || ['🤖 Taken by AI', '🙋 Taken by you'];
    var oppArr = [], mineArr = [];
    var trayOpp = KP.h('div', { class: 'captray captray--opp', 'data-cap-tray': 'opp', 'aria-label': LB[0] });
    var trayMine = KP.h('div', { class: 'captray captray--mine', 'data-cap-tray': 'mine', 'aria-label': LB[1] });
    function chip(html, cls) {
      var c = KP.h('span', { class: 'captray__p' + (cls ? ' ' + cls : '') });
      if (html) c.innerHTML = html;
      return c;
    }
    function fill(tray, arr, lb) {
      KP.clear(tray);
      tray.appendChild(KP.h('span', { class: 'captray__lb', text: lb }));
      arr.slice(-11).forEach(function (it) { tray.appendChild(chip(it.html, it.cls)); });
      if (arr.length > 11) tray.appendChild(KP.h('span', { class: 'captray__more', text: '+' + (arr.length - 11) }));
      if (!arr.length) tray.appendChild(KP.h('span', { class: 'captray__empty', text: '—' }));
    }
    function paint() { fill(trayOpp, oppArr, LB[0]); fill(trayMine, mineArr, LB[1]); }
    function add(who, html, cls) {
      (who === 'mine' ? mineArr : oppArr).push({ html: html || '', cls: cls || '' });
      paint();
      var tray = who === 'mine' ? trayMine : trayOpp;
      var nodes = tray.querySelectorAll('.captray__p');
      var last = nodes[nodes.length - 1];
      if (last) { last.classList.add('is-new'); setTimeout(function () { try { last.classList.remove('is-new'); } catch (e) {} }, 420); }
    }
    function fly(cell, html, who, cls) {
      try {
        if (!cell || !cell.getBoundingClientRect) { add(who, html, cls); return; }
        var tray = who === 'mine' ? trayMine : trayOpp;
        var r = cell.getBoundingClientRect(), tr = tray.getBoundingClientRect();
        if (!r.width || !tr.width) { add(who, html, cls); return; }
        var g = document.createElement('div');
        g.className = 'capfly'; g.setAttribute('aria-hidden', 'true');
        g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
        g.innerHTML = html || '';
        g.style.setProperty('--tx', Math.round((tr.left + tr.width / 2) - (r.left + r.width / 2)) + 'px');
        g.style.setProperty('--ty', Math.round((tr.top + tr.height / 2) - (r.top + r.height / 2)) + 'px');
        document.body.appendChild(g);
        setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); add(who, html, cls); }, 520);
      } catch (e) { add(who, html, cls); }
    }
    paint();
    return { opp: trayOpp, mine: trayMine, add: add, fly: fly, paint: paint };
  };

  /* ---------- 2026-12-22 모든 게임 공통: 결과(승리·패배) 현지어 축하/위로 멘트 + 승리 박수 ---------- */
  var RESULT_VOICE = {
    ko: { win: '축하합니다! 이겼어요!', lose: '아쉬워요. 다음에 다시 도전해요!' },
    en: { win: 'Congratulations! You win!', lose: 'Too bad. Try again next time!' },
    ja: { win: 'おめでとうございます！勝ちました！', lose: '残念でした。また挑戦しましょう！' },
    zh: { win: '恭喜！你贏了！', lose: '真可惜，下次再挑戰吧！' },
    de: { win: 'Gratulation! Du hast gewonnen!', lose: 'Schade. Versuch es beim nächsten Mal wieder!' },
    fr: { win: 'Félicitations ! Vous avez gagné !', lose: 'Dommage. Réessayez la prochaine fois !' },
    es: { win: '¡Felicidades! ¡Has ganado!', lose: 'Qué pena. ¡Inténtalo de nuevo la próxima vez!' }
  };
  function resultLine(kind) {
    var r = RESULT_VOICE[KP.lang] || RESULT_VOICE.ko;
    return r[kind] || r.win;
  }
  KP.praiseWin = function (opts) {
    opts = opts || {};
    var voiced = false;
    try { if (KP.voice && KP.voice.callout) voiced = !!KP.voice.callout('win', 'me', { text: KP.t('calloutWin') }); } catch (eV) {}
    try {
      if (KP.sfx) {
        KP.sfx.play('win');
        /* 승리 축하음 뒤에 실제 박수 '짝짝짝짝' + 현지어 축하 안내 */
        setTimeout(function () { try { KP.sfx.play('clap'); } catch (e) {} }, 480);
        if (!voiced) setTimeout(function () { try { KP.sfx.speak(resultLine('win')); } catch (e) {} }, 380);
      }
    } catch (e) {}
  };
  KP.praiseLose = function () {
    var voiced = false;
    try { if (KP.voice && KP.voice.callout) voiced = !!KP.voice.callout('lose', 'opp', { text: KP.t('calloutLose') }); } catch (eV) {}
    try {
      if (KP.sfx) {
        KP.sfx.play('lose');
        if (!voiced) setTimeout(function () { try { KP.sfx.speak(resultLine('lose')); } catch (e) {} }, 420);
      }
    } catch (e) {}
  };

  /* ---------- 클리어 축하 — 색종이 폭발 + 트로피 배지 (pointer-events:none · 2.4초 뒤 자동 제거) ---------- */
  KP.celebrate = function (opts) {
    opts = opts || {};
    try {
      var old = document.getElementById('kp-celebrate'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var el = document.createElement('div');
      el.id = 'kp-celebrate';
      el.className = 'celebrate';
      el.setAttribute('aria-hidden', 'true');
      var html = '<div class="celebrate__burst"></div><div class="celebrate__badge"><span class="celebrate__trophy">🏆</span><span class="celebrate__stars">★★★</span><span class="celebrate__spark">✨</span></div>';
      var cols = ['#F6C93A', '#E0492B', '#0E7C66', '#2E86C8', '#B02AA0', '#FF8A3D', '#FFD75E', '#38C79A'];
      for (var i = 0; i < 36; i++) {
        var left = (Math.random() * 100).toFixed(1), delay = (Math.random() * 0.28).toFixed(2), dur = (1.1 + Math.random() * 0.95).toFixed(2);
        var rot = Math.round(Math.random() * 720 - 360), dx = Math.round(Math.random() * 180 - 90);
        var w = 6 + Math.round(Math.random() * 8), h = 8 + Math.round(Math.random() * 10);
        var round = Math.random() < 0.35 ? '50%' : '2px';
        html += '<i class="confetti" style="left:' + left + '%;background:' + cols[i % cols.length] + ';width:' + w + 'px;height:' + h + 'px;border-radius:' + round + ';--cd:' + delay + 's;--ct:' + dur + 's;--cr:' + rot + 'deg;--cx:' + dx + 'px"></i>';
      }
      el.innerHTML = html;
      document.body.appendChild(el);
      if (opts.sfx !== false && KP.sfx) { try { KP.sfx.play('clap'); } catch (e1) {} }
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2500);
    } catch (e) {}
  };

  /* ---------- 말이 이전 칸에서 새 칸으로 스르륵 이동해 착수하는 모션(장기·체스·쇼기·상치·체커) ----------
     2026-12-22: 칸 크기(%) 추정 대신 실제 출발 칸·도착 칸의 화면 좌표 차이(px)로 정확히 미끄러지게 계산 */
  KP.flyMove = function (cell, fromR, fromC, toR, toC) {
    try {
      if (!cell) return;
      var inner = cell.querySelector('.jp, .piece, .spiece, .xpiece, .checker') || cell.firstElementChild;
      if (!inner) return;
      var fx = (fromC - toC) * 100, fy = (fromR - toR) * 100;
      try {
        var par = cell.parentNode;
        if (par && par.querySelector) {
          var origin = par.querySelector('[data-r="' + fromR + '"][data-c="' + fromC + '"]');
          if (origin && origin !== cell) {
            var rb = cell.getBoundingClientRect(), ob = origin.getBoundingClientRect();
            if (rb.width > 0 && ob.width > 0) {
              fx = ((ob.left + ob.width / 2) - (rb.left + rb.width / 2));
              fy = ((ob.top + ob.height / 2) - (rb.top + rb.height / 2));
            }
          }
        }
      } catch (e0) {}
      inner.style.setProperty('--fx', (typeof fx === 'number' ? fx.toFixed(1) + 'px' : fx));
      inner.style.setProperty('--fy', (typeof fy === 'number' ? fy.toFixed(1) + 'px' : fy));
      inner.classList.remove('is-fly');
      void inner.offsetWidth;
      inner.classList.add('is-fly');
      setTimeout(function () { try { inner.classList.remove('is-fly'); } catch (e) {} }, 560);
    } catch (e) {}
  };

  /* ---------- 진행 저장 ---------- */
  KP.progress = {
    key: function (id) { return 'knplay_' + KP.lang + '_' + id; },
    get: function (id) { try { var v = parseInt(localStorage.getItem(this.key(id)) || '0', 10); return isFinite(v) && v >= 0 ? v : 0; } catch (e) { return 0; } },
    set: function (id, v) { try { localStorage.setItem(this.key(id), String(v)); } catch (e) {} }
  };

  /* ---------- 타임어택 카운트다운 타이머 바 (마지막 5초 째깍 SFX · 시간 초과 콜백) ---------- */
  KP.raceTimer = function (opts) {
    var total = Math.max(1, Number(opts && opts.seconds) || 30);
    var ended = false, lastTickSec = -1, iv = 0, t0 = Date.now();
    var bar = KP.h('div', { class: 'tbar', 'data-kp-tbar': '1', role: 'timer', 'aria-label': 'timer' }, [
      KP.h('div', { class: 'tbar__fill' }),
      KP.h('span', { class: 'tbar__txt' })
    ]);
    var fill = bar.querySelector('.tbar__fill'), txt = bar.querySelector('.tbar__txt');
    function paint(remain) {
      var r = Math.max(0, remain), pct = Math.max(0, Math.min(100, (r / total) * 100));
      fill.style.width = pct.toFixed(1) + '%';
      var s = Math.ceil(r);
      txt.textContent = '⏱ ' + Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
      bar.classList.toggle('is-low', r <= 5.001);
      bar.classList.toggle('is-mid', r > 5.001 && r <= total * 0.4);
      bar.setAttribute('data-remain', String(Math.ceil(r)));
    }
    function stop() { if (ended) return; ended = true; clearInterval(iv); }
    function step() {
      if (ended) return;
      var remain = total - (Date.now() - t0) / 1000;
      if (remain <= 0) {
        paint(0); stop();
        if (KP.sfx) KP.sfx.play('timeup');
        if (opts && opts.onTimeout) { try { opts.onTimeout(); } catch (e) {} }
        return;
      }
      paint(remain);
      var sec = Math.ceil(remain);
      if (remain <= 5.001 && sec !== lastTickSec) { lastTickSec = sec; if (KP.sfx) KP.sfx.play('tick'); }
    }
    paint(total);
    iv = setInterval(step, 100);
    return { el: bar, stop: stop, remaining: function () { return Math.max(0, total - (Date.now() - t0) / 1000); }, total: total };
  };

  /* ---------- 책 열람권: 게임 난이도 그룹(초급·중급·고급·최고난도) 완주 → korenart.kr 서재로 유도 ---------- */
  KP.tickets = (function () {
    var KEY = 'knplay_tickets_v1';
    var REWARD = [1, 1, 1, 3, 3]; /* 입문 +1 · 초급 +1 · 중급 +1 · 고급 +3 · 최고 난이도(보너스) +3 */
    function load() {
      var o = null;
      try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
      if (!o || typeof o !== 'object') o = { count: 0, granted: {}, cleared: {} };
      if (!o.granted) o.granted = {};
      if (!o.cleared) o.cleared = {};
      if (!o.count) o.count = 0;
      return o;
    }
    function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
    function storeUrl() { return 'https://korenart.kr/store/' + ((KP.lang === 'de' || KP.lang === 'fr' || KP.lang === 'es') ? 'en' : (KP.lang || 'ko')) + '/'; }
    /* korenart.kr 스토어와 공용인 책 무료 열람권함(korenart_pickle_bonus_v1)과 동기화 */
    var K_SHARED = 'korenart_pickle_bonus_v1';
    function sharedRemaining() {
      try {
        var o = JSON.parse(localStorage.getItem(K_SHARED) || 'null');
        if (!o) return 0;
        if (typeof o === 'number') return o;
        var cur = Number(o.remaining) || 0;
        if (o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;
        return Math.max(0, cur);
      } catch (e) { return 0; }
    }
    function addShared(n) {
      try { localStorage.setItem(K_SHARED, JSON.stringify({ remaining: sharedRemaining() + n, at: Date.now() })); } catch (e) {}
    }
    function total() { return Math.max(load().count || 0, sharedRemaining()); }
    function refreshHeader(bump) {
      if (APP_MODE) return;   /* 앱 모드: 책 열람권 배지 숨김 */
      try {
        if (typeof document === 'undefined') return;
        var n = total();
        var els = document.querySelectorAll('[data-ticket-count]');
        for (var i = 0; i < els.length; i++) {
          els[i].textContent = KP.t('tkHeader', { n: n });
          els[i].classList.toggle('has-tickets', n >= 1); /* 1장 이상이면 반짝이는 하이라이트로 시선 끌기 */
          if (els[i].tagName === 'A') els[i].setAttribute('href', storeUrl());
          if (bump) { els[i].classList.remove('is-bump'); void els[i].offsetWidth; els[i].classList.add('is-bump'); }
        }
      } catch (e) {}
    }
    function isGranted(gameId, g) { return !!load().granted[gameId + ':' + g]; }
    function clearedArr(o, gameId) {
      if (!o.cleared[gameId]) {
        var meta = KP.stageMeta(gameId) || { stages: [] };
        var ttl = meta.stages.length;
        var prog = KP.progress ? KP.progress.get(gameId) : 0; /* 기존 진행 기록 이어받기 */
        var n = Math.min(prog, Math.max(0, ttl - 1));
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(i);
        o.cleared[gameId] = arr;
      }
      return o.cleared[gameId];
    }
    function checkGroup(gameId, stageIdx) {
      if (APP_MODE) return null;   /* 앱 모드: 책 열람권 보상·배너 없음 */
      var meta = KP.stageMeta(gameId); if (!meta || !meta.stages) return null;
      var st = meta.stages[stageIdx]; if (!st) return null;
      var g = st.g, idxs = [];
      for (var i = 0; i < meta.stages.length; i++) if (meta.stages[i].g === g) idxs.push(i);
      var o = load(), arr = clearedArr(o, gameId);
      if (arr.indexOf(stageIdx) < 0) arr.push(stageIdx);
      var all = idxs.every(function (x) { return arr.indexOf(x) >= 0; });
      save(o);
      if (!all) return null;
      var key = gameId + ':' + g;
      if (o.granted[key]) return null; /* 같은 게임·같은 난이도 그룹은 1회만 */
      var reward = REWARD[g] != null ? REWARD[g] : 0;
      o.granted[key] = { t: Date.now(), r: reward };
      o.count = (o.count || 0) + reward;
      save(o);
      var glabel = (meta.groups[g] && meta.groups[g].label) || '';
      addShared(reward);
      refreshChips(gameId, g);
      refreshHeader(true);
      try { if (KP.track) KP.track('ticket_grant', { game_id: gameId, group: g, reward: reward, total: o.count }); } catch (e) {}
      return { gameId: gameId, g: g, reward: reward, total: o.count, groupLabel: glabel, bonus: g >= 4 };
    }
    function refreshChips(gameId, g) {
      try {
        if (typeof document === 'undefined') return;
        var els = document.querySelectorAll('.ticketchip[data-ticket-game="' + gameId + '"][data-ticket-chip="' + g + '"]');
        for (var i = 0; i < els.length; i++) { els[i].setAttribute('data-ticket-got', '1'); els[i].classList.add('is-got'); els[i].textContent = KP.t('tkChipGot'); }
      } catch (e) {}
    }
    function pwaInstalled() {
      try {
        if (KP.pwa && KP.pwa.isStandalone && KP.pwa.isStandalone()) return true;
        if (KP.pwa && KP.pwa.alreadyInstalled) return !!KP.pwa.alreadyInstalled();
        return localStorage.getItem('knplay_installed_v1') === '1';
      } catch (e) { return false; }
    }
    function pwaBlock(gameId) {
      if (APP_MODE || pwaInstalled()) return null;
      return KP.h('div', { class: 'ticketpwa', 'data-ticket-pwa': '1' }, [
        KP.h('p', { class: 'ticketpwa__txt', text: KP.t('tkPwaText') }),
        KP.h('button', { class: 'btn btn--gold ticketpwa__btn', type: 'button', 'data-ticket-install': '1',
          onclick: function () { try { if (KP.track) KP.track('ticket_pwa_install_click', { game_id: gameId || '' }); } catch (e) {} if (KP.pwa && KP.pwa.openModal) KP.pwa.openModal(); } }, KP.t('tkPwaBtn'))
      ]);
    }
    function isEuLang() { return KP.lang === 'de' || KP.lang === 'fr' || KP.lang === 'es'; }
    function banner(grant) {
      if (APP_MODE || !grant || isEuLang()) return null;
      var title = KP.t(grant.bonus ? 'tkGrantBonus' : 'tkGrantTitle', { group: grant.groupLabel, n: grant.reward });
      return KP.h('div', { class: 'ticketbox' + (grant.bonus ? ' ticketbox--bonus' : ''), 'data-ticket-grant': '1', 'data-ticket-game': grant.gameId, 'data-ticket-group': String(grant.g) }, [
        KP.h('b', { class: 'ticketbox__title', text: title }),
        KP.h('span', { class: 'ticketbox__total', 'data-ticket-total': '1', text: '📚 ' + KP.t('tkGrantTotal', { n: total() }) }),
        KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-ticket-cta': '1',
          onclick: function () { try { if (KP.track) KP.track('ticket_cta_click', { game_id: grant.gameId, group: grant.g }); } catch (e) {} } }, KP.t('tkGrantCta')),
        KP.h('small', { class: 'ticketbox__note', text: KP.t('tkGrantNote') }),
        pwaBlock(grant.gameId)
      ].filter(Boolean));
    }
    /* 이메일 등록(+1장) — 통합 회원 DB(korenart.kr Worker)와 같은 토큰·같은 열람권함 사용 */
    function grantEmailSignup(email) {
      if (APP_MODE) return null;
      var em = String(email || '').trim().toLowerCase();
      var o = load(), key = 'email:' + (em || 'anon');
      if (o.granted[key]) return null;
      o.granted[key] = { t: Date.now(), r: 1, type: 'email' };
      o.count = (o.count || 0) + 1;
      save(o);
      addShared(1);
      refreshHeader(true);
      try {
        var tk = (KP.gate && KP.gate.token) ? KP.gate.token() : '';
        if (tk) fetch('https://korenart-reviews-api.korenart2030.workers.dev/api/member', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'play_unlock', token: tk, method: 'email_ticket', game_id: '', lang: KP.lang }) }).catch(function () {});
      } catch (e) {}
      try { if (KP.track) KP.track('ticket_grant', { source: 'email_signup', reward: 1, total: total() }); } catch (e) {}
      return { reward: 1, total: total(), email: em, type: 'email' };
    }
    /* 이메일 등록 보상 플로팅 배너(자동 사라짐) */
    function flash(grant) {
      if (APP_MODE || isEuLang()) return null;
      try {
        var old = document.getElementById('kp-ticket-flash');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var box = KP.h('div', { id: 'kp-ticket-flash', class: 'ticketbox ticketbox--flash', 'data-ticket-flash': '1', role: 'status' }, [
          KP.h('button', { class: 'ticketbox__x', type: 'button', 'aria-label': KP.t('tkClose'), onclick: function () { if (box.parentNode) box.parentNode.removeChild(box); } }, '✕'),
          KP.h('b', { class: 'ticketbox__title', text: KP.t('tkEmailGrant') }),
          KP.h('span', { class: 'ticketbox__total', text: '📚 ' + KP.t('tkGrantTotal', { n: grant.total }) }),
          KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-ticket-cta': '1' }, KP.t('tkGrantCta'))
        ]);
        document.body.appendChild(box);
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 9000);
        return box;
      } catch (e) { return null; }
    }
    function groupChip(gameId, g) {
      if (APP_MODE || isEuLang()) return null;
      var n = REWARD[g]; if (!n) return null;
      var got = isGranted(gameId, g);
      return KP.h('span', { class: 'ticketchip' + (got ? ' is-got' : ''), 'data-ticket-chip': String(g), 'data-ticket-game': gameId, 'data-ticket-got': got ? '1' : '0',
        text: got ? KP.t('tkChipGot') : KP.t('tkChip', { n: n }) });
    }
    /* 5탄 — 1:1 친선 대결 승리(+1)·친구 초대(+10) 보상 가산 · 열람권 1장 소모(냥 충전) */
    function add(n, tag) {
      n = Math.round(Number(n) || 0); if (n <= 0) return total();
      var o = load(); o.count = (o.count || 0) + n; save(o); addShared(n); refreshHeader(true);
      try { if (KP.track) KP.track('ticket_grant', { source: tag || 'game', reward: n, total: total() }); } catch (e) {}
      return total();
    }
    function spend(n) {
      n = Math.round(Number(n) || 0); if (n <= 0) return true;
      var o = load(), cur = Math.max(0, o.count || 0), sh = sharedRemaining();
      if (Math.max(cur, sh) < n) return false;
      o.count = Math.max(0, cur - n); save(o);
      try { localStorage.setItem(K_SHARED, JSON.stringify({ remaining: Math.max(0, sh - n), at: Date.now() })); } catch (e) {}
      refreshHeader(true);
      try { if (KP.track) KP.track('ticket_spend', { reward: n, total: total() }); } catch (e) {}
      return true;
    }
    return { KEY: KEY, REWARD: REWARD, load: load, total: total, sharedRemaining: sharedRemaining, isGranted: isGranted, checkGroup: checkGroup, banner: banner, groupChip: groupChip, storeUrl: storeUrl, grantEmailSignup: grantEmailSignup, flash: flash, refreshHeader: refreshHeader, pwaInstalled: pwaInstalled, add: add, spend: spend };
  })();

  /* ---------- 전 게임·전 단계 실시간 도전/성공/실패 카운터 (Worker + D1: /api/play/stat · /api/play/stats) ---------- */
  KP.stats = (function () {
    var API = window.KORENART_PLAY_STATS_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/play';
    var cache = {}, loaded = false, loading = null;
    function fmtPct(p) { var n = Math.round((Number(p) || 0) * 10) / 10; return (n % 1 === 0) ? String(n) : String(n); }
    function empty() { return { attempts: 0, wins: 0, losses: 0, win_rate: 0 }; }
    function get(g, s0) { var r = cache[g] && cache[g][String(s0 + 1)]; return r || empty(); }
    function put(g, s1, v) {
      cache[g] = cache[g] || {};
      cache[g][String(s1)] = { attempts: +v.attempts || 0, wins: +v.wins || 0, losses: +v.losses || 0,
        win_rate: +v.win_rate || (v.attempts ? Math.round(v.wins / v.attempts * 1000) / 10 : 0) };
    }
    function load(force) {
      if (loaded && !force) return Promise.resolve(cache);
      if (loading && !force) return loading;
      loading = fetch(API + '/stats', { method: 'GET', cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok || !j.data || !j.data.stats) return cache;
        cache = {};
        var st = j.data.stats;
        for (var g in st) { if (!Object.prototype.hasOwnProperty.call(st, g)) continue; for (var k in st[g]) put(g, k, st[g][k]); }
        loaded = true; loading = null; refreshUI(); return cache;
      }).catch(function () { loading = null; return cache; });
      return loading;
    }
    function record(g, s0, result) {
      if (result !== 'win' && result !== 'loss') return get(g, s0);
      var s1 = s0 + 1, r = get(g, s0);
      var cur = { attempts: r.attempts + 1, wins: r.wins + (result === 'win' ? 1 : 0), losses: r.losses + (result === 'loss' ? 1 : 0) };
      cur.win_rate = cur.attempts ? Math.round(cur.wins / cur.attempts * 1000) / 10 : 0;
      put(g, s1, cur); refreshUI();
      try {
        fetch(API + '/stat', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ game_id: g, stage: s1, result: result }), keepalive: true })
          .then(function (x) { return x.json(); }).then(function (j) {
            if (j && j.ok && j.data) { put(j.data.game_id || g, j.data.stage || s1, j.data); refreshUI(); }
          }).catch(function () {});
      } catch (e) {}
      if (KP.track) KP.track('stage_result', { game_id: g, stage: s1, result: result });
      return cur;
    }
    function vars(r) { return { a: r.attempts, w: r.wins, l: r.losses, p: fmtPct(r.win_rate) }; }
    function text(g, s0) { var r = get(g, s0); if (!r.attempts) return KP.t('statNone'); return KP.t('statLine', vars(r)); }
    function shortText(g, s0) { var r = get(g, s0); return KP.t('statShort', { a: r.attempts, w: r.wins }); }
    function resultText(g, s0) { return KP.t('statResultLine', vars(get(g, s0))); }
    function setEl(el) {
      var g = el.getAttribute('data-kp-stat'), s0 = parseInt(el.getAttribute('data-kp-stat-stage') || '1', 10) - 1;
      var mode = el.getAttribute('data-kp-stat-mode') || 'line';
      el.textContent = (mode === 'short') ? shortText(g, s0) : ((mode === 'result') ? resultText(g, s0) : text(g, s0));
    }
    function refreshUI() { var els = document.querySelectorAll('[data-kp-stat]'); for (var i = 0; i < els.length; i++) setEl(els[i]); }
    function box(g, s0) {
      var b = KP.h('b', { class: 'resultstats__v', 'data-kp-stat': g, 'data-kp-stat-stage': String(s0 + 1), 'data-kp-stat-mode': 'result', text: resultText(g, s0) });
      return KP.h('div', { class: 'resultstats', 'data-kp-statbox': '1' }, [
        KP.h('small', { class: 'resultstats__t', text: KP.t('statResultTitle') }), b
      ]);
    }
    return { load: load, record: record, get: get, text: text, shortText: shortText, resultText: resultText, refresh: refreshUI, box: box };
  })();

  /* ---------- 무료 잠금해제 게이트 (초반 2스테이지 자유 플레이 → 이메일 / AI 제휴 2단계 선택) ----------
     ① 이메일 미등록: '이메일 1초 등록 → 이 게임 끝까지 무료' + '피클(KO)/글로벌 AI(EN·JA·ZH) 무료 가입 → 전 게임 평생 무료'
     ② 이메일 등록됨(다른 게임에 재진입): 이메일 칸 없이 AI 무료 가입 선택지만
     · 회원 DB는 korenart.kr 스토어와 같은 Worker(/api/member)·같은 토큰 키(korenart_member_token_v1)를 그대로 쓴다.
     · 애드센스와는 완전히 분리: 이 잠금 창 안에는 AdSense 슬롯을 두지 않는다(제휴 추천만). */
  KP.gate = (function () {
    var FREE = 2;
    var SUB_DEFAULT = 'https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH';
    var K_TOKEN = 'korenart_member_token_v1', K_EMAIL = 'knplay_member_email_v1', K_REF = 'korenart_ref_code_v1';
    var K_GAMES = 'knplay_unlocked_games_v1', K_AI = 'knplay_ai_unlocked_v1', K_WAIT = 'knplay_ai_wait_v1';
    var K_PASS = 'knplay_allgames_pass_v1';   /* 설치 보상: 전 게임 10판 프리패스 {left, at} */
    var K_REFS = 'knplay_ref_shared_v1', K_AIDONE = 'knplay_ai_done_v1';
    var K_BREF = 'knplay_bonus_ref_v1', K_BAI = 'knplay_bonus_ai_v1';
    var API = (window.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member');
    var WAIT_MS = 20000;
    var modal = null, pending = null, aiBtn = null, msg2 = null, listenersOn = false;
    var FB = {
      gateAdvTitle: '🔓 Unlock Advanced levels — pick one of 3 options', gateAdvSub: 'Starter, Beginner, Intermediate and the first Advanced stage are 100% free. ① Email registration opens the rest of this game’s Advanced levels right away. ② One mission unlocks Advanced & Expert levels of every game forever. ③ A paid subscription opens everything instantly with no mission.',
      gateAdvRegTitle: '✓ Already registered — Advanced levels of this game are open', gateAdvRegSub: 'No need to enter your email again. ② Finish the quick partner mission first (open a partner offer, 20 s, +3 passes) to unlock Advanced & Expert levels of every game forever; ③ a subscription opens everything instantly.',
      gatePlayBtn: '▶ Play this level',
      gateMissionTitle: '🔓 Unlock Master levels — pick ② mission or ③ subscription', gateMissionSub: 'Email registration is done. ② Open a partner offer for 20 s (+3 passes) to unlock Advanced & Expert levels of every game forever. If you need more, share with a friend (+1 pass) as a backup. ③ A subscription opens everything instantly with no mission.',
      gateMissionNewTitle: '🔓 Unlock Master levels — pick one of 3 options', gateMissionNewSub: 'Starter, Beginner, Intermediate and the first Advanced stage are 100% free. ① Email registration opens the rest of this game’s Advanced levels right away. ② One quick partner mission (open a partner offer, 20 s, +3 passes first) unlocks Advanced & Expert levels of every game forever. ③ A paid subscription opens everything instantly with no mission.',
      gateOpt1Title: '① Email registration (first time only) — current game’s remaining Advanced levels + 1 free Book Pass', gateOpt1Desc: 'Register your email once and the rest of this game’s Advanced levels open right away. You also get 1 free Book Pass for ebooks. Already registered? No need to enter it again.',
      gateOpt2Title: '② Quick mission — Advanced & Expert levels of ALL games forever + Book Passes (partner mission 20 s +3 first · friend share +1 backup)', gateOpt2Desc: 'Start with the partner mission — open a partner offer and stay 20 s (+3 passes). Only if you need more, share with a friend (+1 pass) as a backup. With email registration (+1) that is up to 5 Book Passes in total!', gateRefAuxLabel: 'Only if you need more — friend share (+1 pass) as backup',
      gateOpt3Title: '③ Monthly/yearly ad-free subscription — everything unlocked instantly, no mission', gateOpt3Desc: 'A subscription with no ads opens every level of every game immediately — 2.99 €/month or yearly.',
      gateRefBtn: '💬 Share with a friend (+1 pass)', gateAi2Btn: '✨ Open {partner} (20 s) → 3 free book passes', gateSubBtn: '✨ Subscribe — unlock everything now →', gateSubFreeNote: 'A subscription also removes 100% of the ads.',
      gateStage2Missing: 'Finish ① email registration first and everything unlocks right away!', gateAlready: '✓ Email registration complete — no need to enter it again',
      gateM2Done: '✓ Friend share complete', gateM2Or: 'or', gateM3Done: '✓ Partner mission confirmed',
      gateMissionDone: '🎉 Advanced & Expert levels of every game are unlocked forever! +{n} Book Passes added!',
      gateAiFast: 'You have not finished the 20-second visit yet. Once you return to this screen after 20 seconds, it unlocks automatically.', gateM2ShareText: '🎮 gameok.net — 100% free games & puzzles'
    };
    function t(k, v) { var x = KP.t(k, v); if (x === k && FB[k]) { x = FB[k]; if (v) for (var q in v) x = x.split('{' + q + '}').join(v[q]); } return x; }
    function g(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function s(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function token() { return g(K_TOKEN) || g('knplay_token_v1'); }
    function email() { return g(K_EMAIL); }
    function isAi() { return g(K_AI) === '1'; }
    function unlockedGames() { try { var a = JSON.parse(g(K_GAMES) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
    function isRegistered() { return !!(token() || email()); }
    function gameEmailUnlocked(id) { return unlockedGames().indexOf(id) >= 0; }
    function isGameUnlocked(id) { return isAi() || gameEmailUnlocked(id); }
    function passLeft() { try { var o = JSON.parse(g(K_PASS) || '{}'); return Math.max(0, Number(o.left) || 0); } catch (e) { return 0; } }
    function usePass() { var n = passLeft(); if (n <= 0) return 0; n--; s(K_PASS, JSON.stringify({ left: n, at: Date.now() })); return n; }
    function refShared() { return g(K_REFS) === '1'; }
    function aiDone() { return g(K_AIDONE) === '1'; }
    function stage2Done() { return refShared() || aiDone(); }
    function adFree() { try { return (typeof adFreeOn === 'function') && adFreeOn(); } catch (e) { return false; } }
    function appMode() { try { return window.GAMEOK_APP_MODE === true; } catch (e) { return false; } }
    function subUrl() {
      try { if (window.GAMEOK_APP_MODE === true) return ''; if (typeof window.KORENART_SUBSCRIBE_URL === 'string' && window.KORENART_SUBSCRIBE_URL) return window.KORENART_SUBSCRIBE_URL; } catch (e) {}
      return SUB_DEFAULT;
    }
    /* 2026-12-22 v10 5단 난이도 잠금 최종 규칙 (모든 게임 공통 · 전 언어):
       · 입문(g=0) + 초급(g=1) + 중급(g=2): 전 단계 100% 무료 오픈 (가입 없이)
       · 고급(g=3): 첫 1단계만 무료 오픈, 나머지는 아래 1단계로 해제
       · 1단계 — 이메일 등록 (최초 1회): 현재 게임의 고급(g=3) 나머지 잠금 해제 + 전자책 무료 열람권 1장
              (이미 등록한 회원에게는 이메일을 다시 묻지 않고 그 게임 고급을 바로 열어 준다)
       · 2단계 — 친구 추천(+1장) 또는 해외 승인 제휴(파트너) 20초 미션(+3장) 중 하나: 전체 모든 게임의 고급 + 최고 난이도(g=4) 영구 해제
       · 3단계 — 월/연 유료 구독: 미션 없이 전부 즉시 해제 (광고 0)
       · 설치 보상 프리패스(10판)는 그대로 사용 가능 */
    function stageGroup(id, idx) {
      try {
        var sm = KP.data && KP.data.stageMeta && KP.data.stageMeta[id];
        if (sm && sm.stages && sm.stages[idx] && sm.stages[idx].g != null) return Number(sm.stages[idx].g) || 0;
      } catch (e) {}
      return idx <= 2 ? 0 : (idx <= 4 ? 1 : (idx <= 6 ? 2 : (idx <= 8 ? 3 : 4)));
    }
    function stagePosInGroup(id, idx) {
      var gg = stageGroup(id, idx), pos = 0;
      for (var i = 0; i < idx; i++) if (stageGroup(id, i) === gg) pos++;
      return pos;
    }
    function stageLockBase(id, idx) { var gg = stageGroup(id, idx); return gg >= 4 || (gg === 3 && stagePosInGroup(id, idx) > 0); }
    function isStageLocked(id, idx) {
      if (isAi() || adFree()) return false;
      var gg = stageGroup(id, idx);
      if (gg <= 2) return false;                                  /* 입문(0)·초급(1)·중급(2) 전 단계 무료 */
      if (gg === 3) {                                             /* 고급(3): 첫 1단계만 무료, 나머지는 이메일/미션 */
        if (stagePosInGroup(id, idx) === 0) return false;
        if (gameEmailUnlocked(id)) return false;
        return passLeft() <= 0;
      }
      return passLeft() <= 0;                                     /* 최고 난이도(4): 미션/AI/구독 */
    }
    function stageUnlocked(id, idx) { return !isStageLocked(id, idx); }
    function consumePass(id, idx) {
      if (isStageLocked(id, idx) && passLeft() > 0) {
        var n = usePass();
        KP.toast(KP.t('passUsed', { n: n }));
        KP.track('pass_used', { game_id: id, stage: idx + 1, left: n });
      }
    }
    function unlockGame(id) { var a = unlockedGames(); if (a.indexOf(id) < 0) { a.push(id); s(K_GAMES, JSON.stringify(a)); } }
    function unlockAll() { s(K_AI, '1'); try { localStorage.removeItem(K_WAIT); } catch (e) {} }
    function persist(method, gameId) {
      var tk = token(); if (!tk) return;
      apiPost('play_unlock', { token: tk, method: method, game_id: gameId || '', lang: KP.lang }).catch(function () {});
    }
    function maskEmail(e) { if (!e || e.indexOf('@') < 0) return e || ''; var p = e.split('@'); return p[0].slice(0, 2) + '***@' + p[1]; }
    function apiPost(action, payload) {
      var body = JSON.stringify(Object.assign({ action: action }, payload || {}));
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
        .then(function (r) { return r.text(); })
        .then(function (t2) { var j = null; try { j = JSON.parse(t2); } catch (e) {} if (!j || typeof j !== 'object') throw { code: 'SERVER_ERROR' }; if (j.ok === true) return j.data || {}; throw (j.error || { code: 'SERVER_ERROR' }); });
    }
    /* 2단계 보상: 친구 추천 +1장 · 글로벌 AI 20초 +3장 (이메일 등록 +1장은 grantEmailSignup 이 지급) */
    function grantStage2() {
      var n = 0;
      if (refShared() && g(K_BREF) !== '1') { s(K_BREF, '1'); n += 1; }
      if (aiDone() && g(K_BAI) !== '1') { s(K_BAI, '1'); n += 3; }
      if (n > 0) { try { if (KP.tickets) KP.tickets.add(n, 'stage2_unlock'); } catch (e) {} }
      return n;
    }
    function completeAll(gameId) {
      if (isAi()) return;
      var n = grantStage2();
      unlockAll();
      persist('ai_all', gameId || '');
      KP.track('gate_unlock', { method: (refShared() && aiDone()) ? 'ref_and_ai' : (refShared() ? 'ref_share' : 'ai'), partner: (curOffer && curOffer.partner) || (KP.data.aiGate || {}).partner || '', from: gameId || '' });
      KP.toast(t('gateMissionDone', { n: n }));
      if (typeof window.__kpOnUnlock === 'function') { try { window.__kpOnUnlock(); } catch (e) {} }
      try { renderKeepBar(); renderUnlockBar(); } catch (e) {}
    }
    function refreshMission() {
      if (!modal) return;
      try {
        var host = modal.querySelector('[data-gate-emailhost]');
        if (host) host.hidden = isRegistered();
        var done = modal.querySelector('[data-gate-already]');
        if (done) done.hidden = !isRegistered();
        var first = modal.querySelector('[data-gate-opt="email"]');
        if (first) first.classList.toggle('is-done', isRegistered());
        var rb = modal.querySelector('[data-gate-ref]');
        if (rb) { rb.disabled = refShared(); rb.textContent = refShared() ? t('gateM2Done') : t('gateRefBtn'); }
        var ab = modal.querySelector('[data-gate-ai]');
        if (ab) { ab.textContent = offerBtnText(curOffer); }
        if (msg2 && aiDone() && isRegistered() && !isAi()) msg2.textContent = t('gateM3Done');
        var play = modal.querySelector('[data-gate-play]'); if (play) play.hidden = !isRegistered();
      } catch (e) {}
      if (isRegistered() && stage2Done() && !isAi()) {
        completeAll(pending ? pending.id : '');
        finish(true);
      }
    }
    function shareRef() {
      var url = 'https://korenart.kr/play/' + (KP.lang || 'de') + '/?ref=friend';
      var text = t('gateM2ShareText');
      try {
        if (navigator.share) { navigator.share({ title: 'gameok.net', text: text, url: url }).catch(function () {}); }
        else if (KP.copyText) { KP.copyText(text + ' ' + url, function () { KP.toast(t('gateM2Done')); }); }
        else { KP.toast(t('gateM2Done')); }
      } catch (e) { KP.toast(t('gateM2Done')); }
      s(K_REFS, '1');
      KP.track('ref_share', { from: 'gate' });
      if (!isRegistered() && msg2) msg2.textContent = t('gateStage2Missing');
      refreshMission();
    }
    function onAiElapsed() {
      s(K_AIDONE, '1');
      try { localStorage.removeItem(K_WAIT); } catch (e) {}
      if (isRegistered()) {
        completeAll(pending ? pending.id : '');
        finish(true);
      } else {
        if (msg2) msg2.textContent = t('gateStage2Missing');
        refreshMission();
      }
    }
    function onChange() {
      if (document.visibilityState === 'hidden') return;
      var w = parseInt(g(K_WAIT) || '0', 10);
      if (!w || isAi()) return;
      var elapsed = Date.now() - w;
      if (elapsed >= WAIT_MS) {
        onAiElapsed();
      } else if (elapsed >= 500 && msg2) {
        msg2.textContent = t('gateAiFast');
      }
    }
    function bindListeners() {
      if (listenersOn) return; listenersOn = true;
      document.addEventListener('visibilitychange', onChange);
      window.addEventListener('focus', onChange);
      window.addEventListener('pageshow', onChange);
    }
    function finish(unlocked) {
      var p = pending; pending = null;
      if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
      modal = null; aiBtn = null; msg2 = null;
      try { document.body.classList.remove('gate-open'); } catch (e) {}
      if (unlocked && p && typeof p.cb === 'function') p.cb();
    }
    function emailOption(onOk) {
      var msg = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' });
      var input = KP.h('input', { class: 'gate__input', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: KP.t('gateEmailPlaceholder'), 'aria-label': KP.t('gateEmailPlaceholder') });
      var btn = KP.h('button', { class: 'btn btn--primary gate__mailbtn', type: 'submit' }, KP.t('gateEmailBtn'));
      var form = KP.h('form', { class: 'gate__form', novalidate: 'novalidate' }, [input, btn]);
      var opt = KP.h('div', { class: 'gate__opt gate__opt--mail' }, [
        KP.h('small', { class: 'gate__keep', text: KP.t('gateKeepHint') }),
        form, KP.h('small', { class: 'gate__note', text: KP.t('gateEmailNote') }), msg
      ]);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var em = String(input.value || '').trim();
        msg.className = 'gate__msg';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = KP.t('gateEmailBad'); input.setAttribute('aria-invalid', 'true'); try { input.focus(); } catch (e) {} return; }
        input.removeAttribute('aria-invalid');
        btn.disabled = true; btn.textContent = KP.t('gateSending');
        var sbody = { email: em, lang: KP.lang, interests: ['living'], consent_newsletter: true, consent_privacy: true };
        var refc = g(K_REF);
        if (refc && refc !== 'friend') sbody.referred_by = refc;
        apiPost('signup', sbody)
          .then(function (data) {
            if (data && data.token) { s(K_TOKEN, data.token); s('knplay_token_v1', data.token); }
            s(K_EMAIL, em);
            try { if (g(K_REF)) localStorage.removeItem(K_REF); } catch (e0) {}
            var gid = pending ? pending.id : '';
            if (gid) unlockGame(gid);
            persist('email', gid);
            try { if (KP.tickets) { var tg1 = KP.tickets.grantEmailSignup(em); if (tg1) { KP.toast(KP.t('tkEmailGrant')); KP.tickets.flash(tg1); } } } catch (e1) {}
            KP.track('email_signup', { from: 'play-gate', game_id: gid });
            KP.track('gate_unlock', { method: 'email', game_id: gid });
            KP.toast(KP.t('gateEmailOk'));
            onOk();
          })
          .catch(function (e) {
            btn.disabled = false; btn.textContent = KP.t('gateEmailBtn');
            msg.className = 'gate__msg gate__msg--err';
            if (e && e.code === 'EMAIL_EXISTS') {
              msg.textContent = KP.t('gateEmailExists') + ' ';
              var rs = KP.h('button', { class: 'gate__resend', type: 'button', onclick: function () {
                apiPost('resend_magic_link', { email: em, lang: KP.lang }).then(function () { msg.textContent = KP.t('gateResent'); }).catch(function () { msg.textContent = KP.t('gateEmailErr'); });
              } }, KP.t('gateResend'));
              msg.appendChild(rs);
            } else {
              msg.textContent = KP.t('gateEmailErr');
            }
          });
      });
      return opt;
    }
    /* ── 2026-12-22 해외 승인 제휴 로테이션 (CJ Affiliate: NordVPN 40% · Corel 5~10%) ──
       · ko(피클)는 그대로 — 이 헬퍼는 en/ja/zh/de/fr/es 게이트 ② 미션에만 쓰인다.
       · 풀: KP.data.aiGate.pool[lang] — 페이지/방문마다 랜덤 1곳(단일 제휴 고정 금지)
       · 클릭한 제휴(id)는 localStorage(korenart_offer_done_v1)에 60일 기록 → 다음 방문엔 미가입 제휴 우선(모두 완료면 풀 전체 폴백)
       · [data-kp-offer-rotate] "↻ Show another offer" 버튼 → 같은 언어 풀에서 즉시 교체
       · {PID} 는 사이트별 CJ Website property 번호(gameok.net=101966187 · korenart.kr=101966186)로 치환 */
    var OFFER_DONE_KEY = 'korenart_offer_done_v1';
    var OFFER_DONE_TTL = 60 * 24 * 60 * 60 * 1000;
    var OFFER_PID_FALLBACK = { korenart: '101966186', gameok: '101966187' };
    var OFFER_MORE_TXT = {
      en: '↻ Show another offer', ja: '↻ 別のミッションを見る', zh: '↻ 查看另一個任務',
      de: '↻ Anderes Angebot anzeigen', fr: '↻ Voir une autre offre', es: '↻ Ver otra oferta'
    };
    var curOffer = null;
    function offerLangKey(lang) {
      var x = String(lang || '').toLowerCase();
      if (x.indexOf('ja') === 0 || x === 'jp') return 'ja';
      if (x.indexOf('zh') === 0) return 'zh';
      if (x.indexOf('de') === 0) return 'de';
      if (x.indexOf('fr') === 0) return 'fr';
      if (x.indexOf('es') === 0) return 'es';
      return 'en';
    }
    function offerPid() {
      try {
        var ids = ((KP.data && KP.data.aiGate) || {}).pid || {};
        var isGameok = /(^|\.)gameok\.net$/i.test(location.hostname || '');
        return String(isGameok ? (ids.gameok || OFFER_PID_FALLBACK.gameok) : (ids.korenart || OFFER_PID_FALLBACK.korenart));
      } catch (e) { return OFFER_PID_FALLBACK.korenart; }
    }
    function offerResolveUrl(u) { return String(u || '').replace(/\{PID\}/g, offerPid()); }
    function offerDoneMap() { try { var o = JSON.parse(g(OFFER_DONE_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
    function offerMarkDone(id) { if (!id) return; try { var o = offerDoneMap(); o[id] = Date.now(); s(OFFER_DONE_KEY, JSON.stringify(o)); } catch (e) {} }
    function offerIsDone(id, map) { var t0 = Number((map || offerDoneMap())[id] || 0); return !!(t0 && (Date.now() - t0) < OFFER_DONE_TTL); }
    function offerPool(lang) {
      var key = offerLangKey(lang);
      try {
        var pool = ((KP.data && KP.data.aiGate) || {}).pool || {};
        var arr = pool[key];
        if (!arr || !arr.length) return [];
        return arr.filter(function (o) { return o && o.url; }).map(function (o) {
          var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
          c.id = c.id || c.partner || 'offer';
          c.partner = c.partner || 'Partner';
          c.url = offerResolveUrl(c.url);
          /* 2026-12-22 — CJ 광고주별 사이트 전용 실링크(예: Rocket Languages → gameok.net=jdoqocy·korenart.kr=dpbolvw) */
          if (c.urlGameok && /(^|\.)gameok\.net$/i.test(location.hostname || '')) c.url = offerResolveUrl(c.urlGameok);
          return c;
        });
      } catch (e) { return []; }
    }
    function offerPick(lang, rotate) {
      var key = offerLangKey(lang);
      var pool = offerPool(key);
      if (!pool.length) return null;
      var st = window.__KP_OFFER_PICK = window.__KP_OFFER_PICK || {};
      var cur = st[key] || null;
      var done = offerDoneMap();
      var fresh = pool.filter(function (o) { return !offerIsDone(o.id, done); });
      var list = fresh.length ? fresh : pool;
      var pick = null;
      function same(a, b) { return !!(a && b && a.id === b.id); }
      if (rotate) {
        var idx = -1;
        for (var i = 0; i < list.length; i++) if (same(list[i], cur)) { idx = i; break; }
        pick = list[(idx + 1) % list.length];
        if (list.length > 1 && same(pick, cur)) pick = list[(idx + 2) % list.length];
      } else if (cur) {
        for (var j = 0; j < pool.length; j++) if (same(pool[j], cur)) { pick = pool[j]; break; }
      }
      if (!pick) {
        if (list.length === 1) pick = list[0];
        else {
          var cand = list[Math.floor(Math.random() * list.length)], tries = 0;
          while (cur && same(cand, cur) && tries++ < 8) cand = list[Math.floor(Math.random() * list.length)];
          pick = cand;
        }
      }
      st[key] = pick;
      return pick;
    }
    function offerBtnText(o) { return aiDone() ? t('gateM3Done') : KP.t('gateAi2Btn', { partner: (o && o.partner) || '' }); }
    function open(gameId, stageIdx, cb) {
      var gate = KP.data.aiGate || { partner: 'AI', url: '#' };
      var isPickle = (KP.lang === 'ko') || gate.mode === 'pickle';
      curOffer = isPickle ? null : offerPick(KP.lang, false);
      var partner = curOffer ? curOffer.partner : (gate.partner || 'AI');
      var gg = stageGroup(gameId, stageIdx);
      if (gg < 3) gg = 3;                 /* 잠긴 첫 그룹 = 고급(3) */
      var isExpert = gg >= 4;             /* 최고 난이도(4)만 미션 모달 */
      var registered = isRegistered();
      if (modal) finish(false);
      pending = { id: gameId, stage: stageIdx, cb: cb, g: gg };
      var box = KP.h('div', { class: 'gate__box gate__box--v9', role: 'dialog', 'aria-modal': 'true' });
      box.setAttribute('data-gate-group', String(gg));
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      var mode = isExpert ? 'mission' : (registered ? 'advreg' : 'adv');
      if (mode === 'advreg') unlockGame(gameId);   /* 이미 등록한 회원: 다시 묻지 않고 이 게임 고급을 바로 해제 */
      box.appendChild(KP.h('h2', { class: 'gate__h', text: isExpert ? (registered ? t('gateMissionTitle') : t('gateMissionNewTitle')) : (registered ? t('gateAdvRegTitle') : t('gateAdvTitle')) }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: isExpert ? (registered ? t('gateMissionSub') : t('gateMissionNewSub')) : t('gateAdvSub') }));

      /* ① 이메일 등록 — 비로그인 상태에서만 입력 폼, 등록 완료면 ✓ 표시 */
      var opt1 = KP.h('section', { class: 'gate__optv gate__optv--mail' + (registered ? ' is-done' : ''), 'data-gate-opt': 'email' }, [
        KP.h('b', { class: 'gate__optvtitle', text: t('gateOpt1Title') }),
        KP.h('small', { class: 'gate__optvdesc', text: t('gateOpt1Desc') }),
        KP.h('div', { class: 'gate__already', 'data-gate-already': '1', hidden: registered ? null : '' }, t('gateAlready'))
      ]);
      var ehost = KP.h('div', { class: 'gate__emailhost', 'data-gate-emailhost': '1' });
      if (registered) ehost.hidden = true;
      else ehost.appendChild(emailOption(function () {
        if (pending && pending.g >= 4) { refreshMission(); }
        else { finish(true); }
      }));
      opt1.appendChild(ehost);
      box.appendChild(opt1);

      /* ② 미션 — 2026-12-21 순서 역전: 1순위 고단가 미션(글로벌 AI 20초 +3장) 위·크게, 2순위 친구 추천(+1장) 아래·보조 */
      msg2 = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' }, aiDone() ? t('gateM3Done') : '');
      var refBtn = KP.h('button', { class: 'btn btn--ghost gate__refbtn gate__refbtn--aux', type: 'button', 'data-gate-ref': '1', onclick: shareRef }, refShared() ? t('gateM2Done') : t('gateRefBtn'));
      aiBtn = KP.h('a', { class: 'btn btn--gold gate__aibtn gate__aibtn--main', href: curOffer ? curOffer.url : gate.url, target: '_blank', rel: curOffer ? 'sponsored noopener noreferrer' : 'sponsored noopener', 'data-kn-gate-ai': '1', 'data-gate-ai': '1' }, offerBtnText(curOffer));
      if (curOffer) { aiBtn.setAttribute('data-kp-offer-id', curOffer.id || ''); }
      aiBtn.addEventListener('click', function (e) {
        s(K_WAIT, String(Date.now()));
        msg2.textContent = curOffer ? KP.t('gateAiWaitNote', { partner: curOffer.partner }) : KP.t('gateAiWaitNote');
        if (curOffer) {
          /* 2026-12-22 — 클릭한 제휴는 '완료'로 기록 → 다음 방문엔 다른 제휴 우선 노출 */
          try { offerMarkDone(curOffer.id); } catch (e0) {}
          /* standalone PWA 앱에서 외부 링크가 앱 창을 바꾸지 않도록 window.open(..., '_blank', 'noopener,noreferrer')
             · master-frame.mf5.js 캡처 핸들러가 이미 처리(defaultPrevented)했으면 중복으로 열지 않는다 */
          if (!(e && e.defaultPrevented)) {
            try {
              if (e && e.preventDefault) e.preventDefault();
              window.open(curOffer.url, '_blank', 'noopener,noreferrer');
            } catch (e1) {}
          }
        }
      });
      var aiDesc = KP.h('p', { class: 'gate__aidesc', text: KP.t('gateAiDesc', { partner: partner }) });
      var offerMore = null;
      if (curOffer && offerPool(KP.lang).length > 1) {
        offerMore = KP.h('button', { class: 'btn btn--ghost gate__offermore', type: 'button', 'data-kp-offer-rotate': '1' }, OFFER_MORE_TXT[offerLangKey(KP.lang)] || OFFER_MORE_TXT.en);
        offerMore.addEventListener('click', function (e) {
          try { if (e && e.preventDefault) e.preventDefault(); } catch (e0) {}
          var nxt = offerPick(KP.lang, true);
          if (!nxt) return;
          curOffer = nxt;
          try {
            aiBtn.setAttribute('href', nxt.url);
            aiBtn.setAttribute('data-kp-offer-id', nxt.id || '');
            if (!aiDone()) aiBtn.textContent = KP.t('gateAi2Btn', { partner: nxt.partner });
            aiDesc.textContent = KP.t('gateAiDesc', { partner: nxt.partner });
            if (msg2) msg2.textContent = aiDone() ? t('gateM3Done') : '';
          } catch (e1) {}
          KP.track('offer_rotate', { partner: nxt.partner, id: nxt.id || '', lang: KP.lang });
        });
      }
      var opt2 = KP.h('section', { class: 'gate__optv gate__optv--s2', 'data-gate-opt': 's2', 'data-gate-step': 's2' }, [
        KP.h('b', { class: 'gate__optvtitle', text: t('gateOpt2Title') }),
        KP.h('small', { class: 'gate__optvdesc', text: t('gateOpt2Desc') }),
        aiBtn,
        offerMore,
        aiDesc,
        msg2,
        KP.h('div', { class: 'gate__or gate__or--aux', text: t('gateM2Or') }),
        KP.h('small', { class: 'gate__auxlabel', text: t('gateRefAuxLabel') }),
        refBtn
      ]);
      box.appendChild(opt2);

      /* ③ 월/연 유료 구독 — 미션 없이 즉시 전부 해제 (앱 모드에서는 숨김) */
      var su = subUrl();
      if (su) {
        box.appendChild(KP.h('section', { class: 'gate__optv gate__optv--sub', 'data-gate-opt': 'sub' }, [
          KP.h('b', { class: 'gate__optvtitle', text: t('gateOpt3Title') }),
          KP.h('small', { class: 'gate__optvdesc', text: t('gateOpt3Desc') }),
          KP.h('a', { class: 'btn btn--gold gate__subbtn', href: su, target: '_blank', rel: 'sponsored noopener', 'data-kn-gate-sub': '1' }, t('gateSubBtn')),
          KP.h('small', { class: 'gate__keep', text: t('gateSubFreeNote') })
        ]));
      }

      var playBtn = KP.h('button', { class: 'btn btn--primary gate__playbtn', type: 'button', 'data-gate-play': '1', onclick: function () { finish(true); } }, t('gatePlayBtn'));
      if (mode === 'advreg') { if (!registered) playBtn.hidden = true; box.appendChild(playBtn); }
      box.appendChild(KP.h('p', { class: 'gate__fm', text: KP.t('freeMapNote') }));
      box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', onclick: function () { finish(false); } }, KP.t('gateLater')));
      modal = KP.h('div', { id: 'kp-gate', class: 'gate gate--v9', 'data-gate-mode': mode, 'data-gate-group': String(gg) }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) finish(false); });
      document.body.appendChild(modal);
      try { document.body.classList.add('gate-open'); } catch (e) {}
      bindListeners();
      KP.track('gate_view', { game_id: gameId, stage: stageIdx + 1, mode: mode, group: gg });
      if (!registered) { try { var fi = box.querySelector('.gate__input'); if (fi) fi.focus(); } catch (e) {} }
      refreshMission();
    }
    function syncMe() {
      var tk = token();
      if (!tk || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      apiPost('me', { token: tk }).then(function (data) {
        var m = data && data.member;
        if (!m) return;
        if (m.email) s(K_EMAIL, m.email);
        if (m.play_all === true || m.play_all === 1) unlockAll();
        if (m.play_games) {
          var list = Array.isArray(m.play_games) ? m.play_games : String(m.play_games).split(',');
          list.forEach(function (x) { if (x) unlockGame(String(x).trim()); });
        }
      }).catch(function () {});
    }
    function absorbToken() {
      try {
        var q = new URLSearchParams(location.search);
        var tk = q.get('km_token') || q.get('token') || '';
        if (tk && /^[A-Za-z0-9_-]{16,128}$/.test(tk)) { s(K_TOKEN, tk); s('knplay_token_v1', tk); }
        if (tk) {
          q.delete('km_token'); q.delete('token');
          var qs = q.toString();
          try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
        }
      } catch (e) {}
      consumeMailLink();
    }
    /* 2026-12-22 — 7개국(de/fr/es 포함) 메일 링크: /play/<lang>/?magic=TOKEN · ?claim=TOKEN · ?ref=CODE
       · magic → action=magic  → 같은 회원 토큰 키(korenart_member_token_v1) 저장 + 이메일 저장
       · claim → action=claim  → 이메일 인증 + 무료 열람권 +1 + 자동 로그인
       · ref   → 추천 코드 기억 → 이메일 등록(signup) 때 referred_by 로 전달 (친구 등록 시 추천인 +10장)
       worker 의 claimLinkFor/memberMagicLink/referralLinkOf 가 de/fr/es 를 /play/<lang>/ 로 보내므로 여기서 받는다. */
    function consumeMailLink() {
      try {
        var q = new URLSearchParams(location.search);
        var magic = q.get('magic') || '';
        var claim = q.get('claim') || '';
        var ref = q.get('ref') || '';
        if (ref && !magic && !claim) {
          if (ref !== 'friend') { try { s(K_REF, String(ref).trim().toUpperCase()); } catch (e) {} }
          q.delete('ref');
          var qsr = q.toString();
          try { history.replaceState(null, '', location.pathname + (qsr ? '?' + qsr : '') + location.hash); } catch (e) {}
          return;
        }
        if (!magic && !claim) return;
        q.delete('magic'); q.delete('claim');
        var qs = q.toString();
        try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
        var action = magic ? 'magic' : 'claim';
        var payload = magic ? { m: magic, lang: KP.lang } : { claim: claim, lang: KP.lang };
        apiPost(action, payload).then(function (data) {
          if (data && data.token) { s(K_TOKEN, data.token); s('knplay_token_v1', data.token); }
          var m = data && data.member;
          if (m) {
            if (m.email) s(K_EMAIL, m.email);
            try { localStorage.setItem('korenart_member_v1', JSON.stringify(m)); } catch (e) {}
            if (m.play_all === true || m.play_all === 1) unlockAll();
            if (m.play_games) {
              var list = Array.isArray(m.play_games) ? m.play_games : String(m.play_games).split(',');
              list.forEach(function (x) { if (x) unlockGame(String(x).trim()); });
            }
          }
          try { KP.toast(KP.t('gateEmailOk')); } catch (e) {}
          try { renderKeepBar(); renderUnlockBar(); } catch (e) {}
        }).catch(function () {
          try { KP.toast(KP.t('gateEmailErr')); } catch (e) {}
        });
      } catch (e) {}
    }
    function checkReturn() {
      if (isAi() || adFree()) return;
      if (isRegistered() && stage2Done()) { completeAll(''); return; }
      var w = parseInt(g(K_WAIT) || '0', 10);
      if (w && Date.now() - w >= WAIT_MS) {
        s(K_AIDONE, '1');
        try { localStorage.removeItem(K_WAIT); } catch (e) {}
        if (isRegistered()) completeAll('');
      }
    }
    function openEmailKeep() {
      if (modal) finish(false);
      var box = KP.h('div', { class: 'gate__box', role: 'dialog', 'aria-modal': 'true' });
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      box.appendChild(KP.h('h2', { class: 'gate__h', text: KP.t('gateKeepTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('gateKeepSub') }));
      box.appendChild(emailOption(function () { finish(false); try { renderKeepBar(); renderUnlockBar(); } catch (e) {} }));
      box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', onclick: function () { finish(false); } }, KP.t('gateLater')));
      modal = KP.h('div', { id: 'kp-gate', class: 'gate', 'data-gate-mode': 'keep' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) finish(false); });
      document.body.appendChild(modal);
      try { document.body.classList.add('gate-open'); } catch (e) {}
      bindListeners();
      KP.track('keep_modal_view', { method: 'email' });
      try { var fi = box.querySelector('.gate__input'); if (fi) fi.focus(); } catch (e) {}
    }
    /* ---------- 2026-12-22 — 열람권 0장 펀널: '다음 할 일' 한 단계만 안내 ---------- */
    function memberCached() {
      try { var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); return (m && typeof m === 'object') ? m : null; } catch (e) { return null; }
    }
    /* 상태: ① 이메일 무료 등록(미등록이면 여기) → ② 무료 AI/제휴 미션(미완료면 여기) → ③ 친구 초대·공유(무제한) */
    function ticketFunnel() {
      var mc = memberCached();
      var logged = isRegistered() || !!(mc && (mc.email || mc.member_id || mc.id));
      var mission = isAi() || aiDone() || !!(mc && (mc.play_all === true || mc.play_all === 1 || mc.play_all === '1' || mc.ai_done === true || mc.ai_done === 1));
      var offer = null;
      try {
        var gate = KP.data.aiGate || { partner: 'AI', url: '#' };
        var isPickle = (KP.lang === 'ko') || gate.mode === 'pickle';
        if (!isPickle) offer = offerPick(KP.lang, false);
        if (!offer) offer = { id: 'pickle', partner: gate.partner || 'AI', url: gate.url || '#' };
      } catch (e) { offer = { id: 'ai', partner: 'AI', url: '#' }; }
      return { loggedIn: logged, missionDone: mission, step: !logged ? 1 : (!mission ? 2 : 3), offer: offer };
    }
    /* ① 이메일 무료 등록 모달 — 성공 시 onDone 호출 */
    function openEmailSignup(onDone) {
      if (modal) finish(false);
      pending = null;
      var box = KP.h('div', { class: 'gate__box', role: 'dialog', 'aria-modal': 'true', 'data-gate-email-signup': '1' });
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      box.appendChild(KP.h('h2', { class: 'gate__h', text: KP.t('tkFunnelEmailTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('tkFunnelEmailSub') }));
      box.appendChild(emailOption(function () { try { if (typeof onDone === 'function') onDone(); } catch (e) {} finish(false); try { renderKeepBar(); renderUnlockBar(); } catch (e2) {} }));
      box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', onclick: function () { finish(false); } }, KP.t('gateLater')));
      modal = KP.h('div', { id: 'kp-gate', class: 'gate', 'data-gate-mode': 'email-signup' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) finish(false); });
      document.body.appendChild(modal);
      try { document.body.classList.add('gate-open'); } catch (e) {}
      bindListeners();
      KP.track('email_signup_view', { from: 'funnel' });
      try { var fi2 = box.querySelector('.gate__input'); if (fi2) fi2.focus(); } catch (e3) {}
    }
    /* ② 미션 클릭 처리: 20초 대기 시작 + 완료 기록 + 복귀 감지 리스너 */
    function noteMissionClick(offer) {
      s(K_WAIT, String(Date.now()));
      try { if (offer && offer.id) offerMarkDone(offer.id); } catch (e) {}
      bindListeners();
      KP.track('offer_click', { partner: (offer && offer.partner) || '', id: (offer && offer.id) || '', from: 'funnel' });
    }
    return { FREE: FREE, open: open, openEmailKeep: openEmailKeep, absorbToken: absorbToken, finish: finish, isAi: isAi, isRegistered: isRegistered, isStageLocked: isStageLocked, isGameUnlocked: isGameUnlocked, freeStages: function () { return FREE; }, stageGroup: stageGroup, stageUnlocked: stageUnlocked, isStageLockBase: stageLockBase, unlockGame: unlockGame, unlockAll: unlockAll, syncMe: syncMe, checkReturn: checkReturn, email: email, token: token, passLeft: passLeft, usePass: usePass, consumePass: consumePass, refShared: refShared, aiDone: aiDone, stage2Done: stage2Done, ticketFunnel: ticketFunnel, openEmailSignup: openEmailSignup, noteMissionClick: noteMissionClick };
  })();

  /* ---------- 광고 (AdSense, 타이머 새로고침 없음 · 사용자 동작으로 뷰 전환할 때만 새 슬롯) ---------- */
  var AD_CLIENT = 'ca-pub-5399070090279363';
  var AD_SLOT = '2322607975';
  function adFreeOn() {
    try {
      if (window.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1') return true;
      if (localStorage.getItem('korenart_adfree_v1') === '1') return true;
      var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
    } catch (e) {}
    return false;
  }
  KP.ads = { count: 0, isAdFree: adFreeOn, setAdFree: function (v) { try { localStorage.setItem('knplay_adfree_v1', v ? '1' : '0'); } catch (e) {} } };
  KP.renderAd = function (host) {
    if (!host) return;
    if (adFreeOn()) { host.style.display = 'none'; KP.clear(host); return; }   /* 유료 구독자(ad_free === true): 광고 100% 숨김 */
    try { if (host.offsetParent === null && window.getComputedStyle(host).display === 'none') return; } catch (e) {}
    host.style.display = '';
    KP.clear(host);
    KP.ads.count++;
    host.setAttribute('data-ad-count', String(KP.ads.count));
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    var lbl = KP.h('span', { class: 'adlbl', 'aria-hidden': 'true', text: KP.t('adLabel') });
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', AD_CLIENT);
    ins.setAttribute('data-ad-slot', AD_SLOT);
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    host.appendChild(lbl);
    host.appendChild(ins);
    if (!document.querySelector('script[data-kp-ads="1"]')) {
      var s = document.createElement('script');
      s.async = true;
      s.setAttribute('data-kp-ads', '1');
      s.setAttribute('data-kp-ad-count', String(KP.ads.count));
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(AD_CLIENT);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    setTimeout(function () {
      var st = ins.getAttribute('data-ad-status');
      if (st === 'unfilled') host.style.display = 'none';
    }, 4500);
  };

  /* ---------- 제휴 카드(data-mz-aff="auto") 순환 ---------- */
  var affIdx = 0;
  var AMZ_TAG = { us: 'solo' + 'biztools-20', uk: 'korenart-21', jp: 'korenart-22' };
  function affUrl(item) {
    if (item.amz) {
      var host = item.amz === 'us' ? 'amazon.com' : (item.amz === 'uk' ? 'amazon.co.uk' : 'amazon.co.jp');
      return 'https://www.' + host + '/s?k=' + encodeURIComponent(item.q || '') + '&tag=' + AMZ_TAG[item.amz];
    }
    return item.url || '#';
  }
  function affCard(item) {
    return KP.h('div', { class: 'affbox' }, [
      KP.h('span', { class: 'affbox__tag', text: KP.t('adLabel') }),
      KP.h('a', { href: affUrl(item), target: '_blank', rel: 'sponsored nofollow noopener', 'data-kn-aff': item.id || '1' }, [
        KP.h('b', { text: item.label }),
        KP.h('span', { text: item.note }),
        KP.h('em', { text: item.cta + ' →' })
      ]),
      KP.h('small', { text: KP.t('affDisc') })
    ]);
  }
  KP.renderAff = function () {
    var list = KP.data.aff || [];
    var slots = document.querySelectorAll('[data-mz-aff="auto"]');
    /* ZH(대만)은 제휴 0건 절대 규칙 · ad_free 구독자는 100% 숨김 */
    if (APP_MODE || KP.lang === 'zh' || !list.length || adFreeOn()) {
      for (var z = 0; z < slots.length; z++) { KP.clear(slots[z]); slots[z].style.display = 'none'; }
      return;
    }
    /* 2026-12-22: 보이는 슬롯끼리 같은 제휴 카드가 중복되지 않도록 — 카드가 모자라면 남는 슬롯은 숨김 */
    var used = {};
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var vis = affInVisibleArea(slot);
      var pick = -1;
      for (var k = 0; k < list.length; k++) {
        var cand = (affIdx + i + k) % list.length;
        if (vis && used[affKey(list[cand], cand)]) continue;
        pick = cand; break;
      }
      if (pick < 0) { KP.clear(slot); slot.style.display = 'none'; slot.removeAttribute('data-aff-idx'); slot.removeAttribute('data-aff-id'); continue; }
      var item = list[pick];
      if (vis) used[affKey(item, pick)] = 1;
      KP.clear(slot);
      slot.style.display = '';
      slot.appendChild(affCard(item));
      slot.setAttribute('data-aff-idx', String(pick));
      slot.setAttribute('data-aff-id', item.id || '');
    }
  };
  KP.nextAff = function () {
    if (APP_MODE) return;
    var list = KP.data.aff || [];
    if (!list.length) return;
    affIdx = (affIdx + 1) % list.length;
    KP.renderAff();
  };

  /* ---------- 한 판이 오래 걸리는 게임: 플레이 화면 하단 자체 제휴 배너 27초 간격 부드러운 로테이션 ---------- */
  var playAffIdx = 0, playAffIv = 0;
  function playAffHost() { return document.getElementById('gv-playaff'); }
  function stopPlayAff() {
    if (playAffIv) { clearInterval(playAffIv); playAffIv = 0; }
    var h = playAffHost();
    if (h) { h.hidden = true; KP.clear(h); h.classList.remove('is-swap'); }
  }
  /* ---------- 제휴 카드 중복 방지 헬퍼 (2026-12-22) ---------- */
  function affKey(item, idx) { return (item && item.id) ? String(item.id) : ('i' + idx); }
  function affInVisibleArea(el) {
    try {
      var p = el && el.parentElement;
      while (p && p !== document.body) {
        if (p.hidden) return false;
        var cs = window.getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        p = p.parentElement;
      }
      return !!el;
    } catch (e) { return true; }
  }
  function visibleAutoAffIds() {
    var ids = {}, slots = document.querySelectorAll('[data-mz-aff="auto"]');
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (s.style.display === 'none') continue;
      if (!affInVisibleArea(s)) continue;
      var id = s.getAttribute('data-aff-id'); if (id) ids[id] = 1;
    }
    return ids;
  }
  function paintPlayAff(swap) {
    var list = KP.data.aff || [], h = playAffHost();
    if (!h) return;
    if (APP_MODE || KP.lang === 'zh' || !list.length || adFreeOn()) { stopPlayAff(); return; }
    /* 게임뷰의 다른 제휴 슬롯(#gv-aff)과 같은 카드가 겹치면 다음 카드로 — 대안이 없으면 숨김 */
    var taken = visibleAutoAffIds();
    var idx = -1;
    for (var k = 0; k < list.length; k++) {
      var cand = (playAffIdx + k) % list.length;
      if (!taken[affKey(list[cand], cand)]) { idx = cand; break; }
    }
    if (idx < 0) { h.hidden = true; KP.clear(h); return; }
    playAffIdx = idx;
    var item = list[idx];
    var card = affCard(item);
    card.classList.add('playaff__card');
    var put = function () { KP.clear(h); h.appendChild(card); h.setAttribute('data-aff-idx', String(idx)); h.removeAttribute('data-swap'); h.setAttribute('data-aff-id', item.id || ''); h.hidden = false; };
    if (swap) {
      h.classList.add('is-swap');
      setTimeout(function () { put(); h.classList.remove('is-swap'); }, 260);
    } else put();
  }
  KP.startPlayAff = function () {
    stopPlayAff();
    var list = KP.data.aff || [];
    if (APP_MODE || KP.lang === 'zh' || !list.length || adFreeOn() || !playAffHost()) return;
    paintPlayAff(false);
    playAffIv = setInterval(function () {
      if (document.hidden) return;
      if (!KP.cur || !KP.cur.def) { stopPlayAff(); return; }
      var l2 = KP.data.aff || []; if (!l2.length) return;
      playAffIdx = (playAffIdx + 1) % l2.length;
      paintPlayAff(true);
      try { if (KP.track) KP.track('play_aff_rotate', { idx: playAffIdx, id: (l2[playAffIdx] || {}).id || '' }); } catch (e) {}
    }, 27000);
  };
  KP.stopPlayAff = stopPlayAff;

  /* ---------- 토스트 ---------- */
  var toastTimer = 0;
  KP.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) { el = KP.h('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.appendChild(el); }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 1900);
  };

  /* ---------- 뷰 전환 ---------- */
  function hubEl() { return document.getElementById('hub'); }
  function gvEl() { return document.getElementById('gameview'); }
  function closeWinPop() { try { var o = document.getElementById('go-winpop'); if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) {} }
  KP.showHub = function () {
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff();
    closeWinPop();
    KP.cur = null;
    detail = null;
    document.body.classList.remove('playing');
    document.body.classList.remove('detail-open');
    var de = document.getElementById('gamedetail'); if (de) de.hidden = true;
    gvEl().hidden = true;
    hubEl().hidden = false;
    try { if (window.KP.room && KP.room.renderHubVip) KP.room.renderHubVip(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    KP.renderAff();
    renderKeepBar(); renderUnlockBar();
    if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
    /* 게임 중 보류된 서비스워커 새로고침이 있으면 게임을 나온 지금 반영한다(게임 중 튕김 방지) */
    try { if (KP.__kpSwFlushReload) KP.__kpSwFlushReload('hub'); } catch (e) {}
  };
  function enterGameView() {
    document.body.classList.add('playing');
    hubEl().hidden = true;
    var gv = gvEl();
    gv.hidden = false;
    try { gv.scrollTop = 0; } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  /* 게임 팝업 닫기 → 바로 뒤의 급수 선택 화면으로 복귀(없으면 허브로) */
  KP.exitGame = function () {
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff();
    closeWinPop();
    KP.cur = null;
    document.body.classList.remove('playing');
    var gv = gvEl(); if (gv) gv.hidden = true;
    if (detail && detail.id && KP.games[detail.id]) {
      renderDetail();
      try { window.scrollTo(0, 0); } catch (e) {}
    } else {
      KP.showHub();
    }
    try { if (KP.__kpSwFlushReload) KP.__kpSwFlushReload('exit'); } catch (e) {}
  };

  /* ---------- v7 급수 선택(게임 상세) 화면 — 게임 팝업 뒤에 깔리는 배경 화면 ---------- */
  var detail = null; /* { id, stage } */
  function detailEl() {
    var el = document.getElementById('gamedetail');
    if (!el) {
      el = KP.h('div', { id: 'gamedetail', 'data-gamedetail': '1', hidden: '' });
      var gv = gvEl();
      if (gv && gv.parentNode) gv.parentNode.insertBefore(el, gv); else document.body.appendChild(el);
    }
    return el;
  }
  function detailLangbarHTML() {
    var L = [['ko', '한국어', 'ko'], ['en', 'English', 'en'], ['ja', '日本語', 'ja'], ['zh', '繁體中文', 'zh-Hant']];
    var E = [['de', 'Deutsch', 'de'], ['fr', 'Français', 'fr'], ['es', 'Español', 'es']];
    var curEu = (KP.lang === 'de' || KP.lang === 'fr' || KP.lang === 'es');
    var q = APP_MODE ? '&app=store' : '';
    var h = '<nav class="langbar langbar--detail" data-langbar="1" aria-label="Language">';
    for (var i = 0; i < L.length; i++) {
      var on = KP.lang === L[i][0];
      h += '<a class="langbar__btn' + (on ? ' is-on' : '') + '" href="../' + L[i][0] + '/?lang=' + L[i][0] + q + '" data-set-lang="' + L[i][0] + '" lang="' + L[i][2] + '" hreflang="' + L[i][0] + '"' + (on ? ' aria-current="true"' : '') + '>' + L[i][1] + '</a>';
    }
    h += '<span class="langbar__eu' + (curEu ? ' is-on' : '') + '" data-lang-eu="1"><button class="langbar__btn langbar__toggle" type="button" data-lang-toggle="1" aria-expanded="false" aria-haspopup="true" aria-controls="eu-lang-menu-detail">🌐 Deutsch · Français · Español</button><span class="langbar__menu" id="eu-lang-menu-detail" role="menu" hidden>';
    for (var k = 0; k < E.length; k++) {
      var on2 = KP.lang === E[k][0];
      h += '<a class="langbar__item' + (on2 ? ' is-on' : '') + '" href="../' + E[k][0] + '/?lang=' + E[k][0] + q + '" data-set-lang="' + E[k][0] + '" data-eu-lang="' + E[k][0] + '" lang="' + E[k][2] + '" hreflang="' + E[k][0] + '" role="menuitem"' + (on2 ? ' aria-current="true"' : '') + '>' + E[k][1] + '</a>';
    }
    h += '</span></span>';
    return h + '</nav>';
  }
  function buildDetailShell() {
    var host = detailEl();
    if (host.getAttribute('data-gd-shell')) return host;
    host.setAttribute('data-gd-shell', '1');
    var isEu = (KP.lang === 'de' || KP.lang === 'fr' || KP.lang === 'es');
    var storeUrl = 'https://korenart.kr/store/' + (isEu ? 'en' : (KP.lang || 'ko')) + '/';
    /* 서유럽(de/fr/es)은 현지어 스토어가 없어 영어 스토어로 연결 — 도착 언어를 라벨에 명시 */
    var libHint = KP.lang === 'de' ? ' (Englisch)' : KP.lang === 'fr' ? ' (anglais)' : KP.lang === 'es' ? ' (inglés)' : '';
    var top = KP.h('div', { class: 'gd-top' });
    var back = KP.h('button', { class: 'btn btn--ghost gd-back', type: 'button', 'data-gd-back': '1', onclick: function () { KP.showHub(); } }, KP.u('lobby'));
    var title = KP.h('div', { class: 'gd-title', id: 'gd-title' });
    var lib = KP.h('a', { class: 'gd-link gd-link--lib', href: storeUrl, target: '_blank', rel: 'noopener', hreflang: libHint ? 'en' : null, 'data-library-link': '1' }, '📚 ' + KP.t('navLibrary') + libHint);
    var tkt = KP.h('a', { class: 'gd-link gd-tickets', href: storeUrl, target: '_blank', rel: 'noopener', 'data-ticket-count': '1', 'data-ticket-link': '1' }, KP.t('tkHeader', { n: 0 }));
    top.appendChild(back); top.appendChild(title);
    if (!APP_MODE && !isEu) { top.appendChild(lib); top.appendChild(tkt); }   /* 앱 모드·서유럽(de/fr/es): 영어 스토어 링크 숨김(현지어 스토어 없음) */
    var sheet = KP.h('div', { class: 'gd-sheet' }, [
      top,
      KP.h('div', { class: 'gd-langrow', html: detailLangbarHTML() }),
      KP.h('div', { class: 'gd-body', id: 'gd-body' })
    ]);
    host.appendChild(sheet);
    try { if (KP.tickets && KP.tickets.refreshHeader) KP.tickets.refreshHeader(); } catch (e) {}
    return host;
  }
  function pickDetailStage(idx) {
    if (!detail) return;
    if (KP.gate && KP.gate.isStageLocked(detail.id, idx)) {
      KP.gate.open(detail.id, idx, function () { detail.stage = idx; renderDetail(); });
      return;
    }
    detail.stage = idx;
    if (KP.sfx) KP.sfx.play('select');
    renderDetail();
  }
  function enterFromDetail() {
    if (!detail) return;
    if (KP.gate && KP.gate.isStageLocked(detail.id, detail.stage)) { KP.gate.open(detail.id, detail.stage, function () { KP.openGame(detail.id, detail.stage); }); return; }
    KP.openGame(detail.id, detail.stage);
  }
  function renderDetail() {
    if (!detail) return;
    var def = KP.games[detail.id]; if (!def) return;
    var host = buildDetailShell();
    host.hidden = false;
    var card = document.querySelector('#hub-games-grid [data-game="' + detail.id + '"]');
    var icoEl = card ? card.querySelector('.gcard__ico') : null;
    var descEl = card ? card.querySelector('.gcard__desc') : null;
    var metaEl = card ? card.querySelector('.gcard__meta') : null;
    var icoHtml = (icoEl && icoEl.innerHTML && icoEl.innerHTML.trim()) || '';
    var icoTxt = (icoEl && icoEl.textContent) || def.icon || '🎮';
    var desc = (descEl && descEl.textContent) || '';
    var meta = (metaEl && metaEl.textContent) || '';
    var title = KP.t(def.titleKey);
    var tEl = document.getElementById('gd-title'); if (tEl) tEl.textContent = title;
    var body = KP.clear(document.getElementById('gd-body'));
    /* 2026-12-22: 게임 소개 + 모드 안내는 기본 접힘 — 들어가자마자 급수 버튼·[게임 입장]이 한눈에 보이게 */
    var GD_INTRO_L10N = {
      ko: '게임 소개 · 모드 안내', en: 'Game intro & modes', ja: 'ゲーム紹介・モード案内', zh: '遊戲介紹・模式說明',
      de: 'Spielinfo & Modi', fr: 'Présentation et modes', es: 'Presentación y modos'
    };
    var introLbl = GD_INTRO_L10N[KP.lang] || GD_INTRO_L10N.ko;
    var intro = KP.h('div', { class: 'gd-intro', id: 'gd-intro', 'data-gd-intro': '1' });
    var introToggle = KP.h('button', { class: 'gd-intro-toggle', id: 'gd-intro-toggle', type: 'button', 'data-gd-intro-toggle': '1', 'aria-expanded': 'false', 'aria-controls': 'gd-intro' });
    function paintIntroToggle(open) {
      intro.hidden = !open;
      introToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      introToggle.textContent = '☰ ' + introLbl + (open ? ' ▴' : ' ▾');
    }
    introToggle.addEventListener('click', function () { paintIntroToggle(intro.hidden); });
    /* 게임 소개 */
    var icoSpan = KP.h('span', { class: 'gd-hero__ico', 'aria-hidden': 'true', html: icoHtml || icoTxt });
    intro.appendChild(KP.h('div', { class: 'gd-hero' }, [
      icoSpan,
      KP.h('div', { class: 'gd-hero__txt' }, [
        KP.h('h1', { class: 'gd-hero__title', text: title }),
        desc ? KP.h('p', { class: 'gd-hero__desc', text: desc }) : null,
        meta ? KP.h('span', { class: 'gd-hero__meta', text: meta }) : null
      ])
    ]));
    /* 모드 안내 */
    var gc = KP.h('div', { class: 'gd-guide__cards' });
    gc.appendChild(KP.h('div', { class: 'gd-gcard gd-gcard--ai' }, [KP.h('b', { text: KP.u('guideAiTitle') }), KP.h('span', { text: KP.u('guideAi') })]));
    var canDuel = !APP_MODE && !!(window.KP.duel && KP.duel.DUEL_GAMES && KP.duel.DUEL_GAMES.indexOf(detail.id) >= 0);
    if (canDuel) gc.appendChild(KP.h('div', { class: 'gd-gcard gd-gcard--duel' }, [KP.h('b', { text: KP.u('guideDuelTitle') }), KP.h('span', { text: KP.u('guideDuel') })]));
    if (KP.room && KP.room.bigAllowed && KP.room.bigAllowed(detail.id)) gc.appendChild(KP.h('div', { class: 'gd-gcard gd-gcard--big' }, [KP.h('b', { text: KP.u('guideBigTitle') }), KP.h('span', { text: KP.u('guideBig') })]));
    intro.appendChild(KP.h('section', { class: 'gd-guide', 'aria-label': KP.u('guideTitle') }, [
      KP.h('h2', { class: 'gd-h2', text: '🎮 ' + KP.u('guideTitle') }),
      gc,
      KP.h('p', { class: 'gd-guide__flow', text: KP.u('guideFlow') }),
      KP.h('p', { class: 'gd-guide__lock', text: KP.u('guideLock') })
    ]));
    try { var __gbl = guideBookLink(detail.id); if (__gbl) intro.appendChild(__gbl); } catch (eG) {}
    body.appendChild(introToggle);
    body.appendChild(intro);
    paintIntroToggle(false);
    /* 급수·난이도 표 (모바일에서도 항상 펼쳐진 선택 표) */
    var cleared = KP.progress.get(detail.id);
    var table = KP.stageTable(detail.id, detail.stage, function (idx) { pickDetailStage(idx); }, cleared - 1, { open: true });
    body.appendChild(KP.h('section', { class: 'gd-stages', 'aria-label': KP.u('selectTitle') }, [
      KP.h('h2', { class: 'gd-h2', text: '🏅 ' + KP.u('selectTitle') }),
      table
    ]));
    /* 선택한 급수 + [게임 입장] */
    var picked = KP.stageName(detail.id, detail.stage) || KP.stageLabel(detail.id, detail.stage) || '';
    body.appendChild(KP.h('div', { class: 'gd-enterbar', 'data-gd-enterbar': '1' }, [
      KP.h('div', { class: 'gd-picked' }, [KP.h('small', { text: KP.u('picked') }), KP.h('b', { id: 'gd-picked-label', 'data-gd-picked': '1', text: picked })]),
      KP.h('button', { class: 'btn btn--primary gd-enterbtn', type: 'button', 'data-gd-enter': '1', onclick: enterFromDetail }, KP.u('entry'))
    ]));
    try { if (KP.stats && KP.stats.refresh) KP.stats.refresh(); } catch (e) {}
  }
  KP.openDetail = function (id, stageOpt) {
    if (appBlockedId(id)) return;
    var def = KP.games[id]; if (!def) return;
    applyGoData();
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff(); closeWinPop(); KP.cur = null;
    document.body.classList.remove('playing');
    var gv = gvEl(); if (gv) gv.hidden = true;
    var total = def.stages.length, saved = KP.progress.get(id);
    var st = (stageOpt != null) ? stageOpt : Math.min(saved, total - 1);
    if (st < 0 || st >= total) st = 0;
    if (KP.gate && KP.gate.isStageLocked(id, st)) st = 0;
    detail = { id: id, stage: st };
    document.body.classList.add('detail-open');
    hubEl().hidden = true;
    renderDetail();
    try { window.scrollTo(0, 0); } catch (e) {}
    try { KP.track('game_detail_open', { game_id: id }); } catch (e) {}
  };
  /* 게임 팝업 안 최소 상단 바(core 생성): ✕ 나가기 · 제목 · 현재 급수 */
  function setupGameView() {
    try {
      var gv = gvEl(); if (!gv) return;
      var top = gv.querySelector('.gv-top');
      if (top && !top.getAttribute('data-minbar')) {
        top.setAttribute('data-minbar', '1');
        var back = document.getElementById('gv-back');
        if (back) {
          /* 2026-12-22: 게임 중에도 대분류 탭을 누르지 않고 한 번에 목록으로 — [← 뒤로] · [✕ 닫기] 두 버튼 */
          var backLbl = KP.t('gvBack') || '← 뒤로';
          back.textContent = backLbl;
          back.setAttribute('aria-label', backLbl);
          back.title = backLbl;
        }
        var closeBtn = document.getElementById('gv-close');
        if (closeBtn) {
          var closeLbl = KP.t('gvClose') || '✕ 닫기';
          closeBtn.textContent = closeLbl;
          closeBtn.setAttribute('aria-label', closeLbl);
          closeBtn.title = closeLbl;
        }
        var title = document.getElementById('gv-title');
        if (title && !document.getElementById('gv-nowstage')) {
          var now = KP.h('span', { id: 'gv-nowstage', class: 'gv-nowstage', 'data-gv-stage': '1' });
          title.parentNode.insertBefore(now, title.nextSibling);
        }
      }
      var sb = document.getElementById('gv-stagebar'); if (sb) sb.hidden = true;
    } catch (e) {}
  }

  /* ---------- 게임(보드·퍼즐) 스테이지 프레임 ---------- */
  KP.register = function (id, def) { KP.games[id] = def; };
  KP.cur = null;

  KP.setStage = function (n) {
    var c = KP.cur; if (!c || !c.def) return;
    var total = c.def.stages.length;
    if (n < 0) n = 0; if (n > total - 1) n = total - 1;
    if (KP.gate && KP.gate.isStageLocked(c.id, n)) {
      /* 초반 자유 스테이지 이후 → 2단계 선택형 무료 잠금해제 관문 */
      KP.gate.open(c.id, n, function () { KP.setStage(n); });
      return;
    }
    if (KP.gate) KP.gate.consumePass(c.id, n);
    c.stage = n;
    try {
      if (window.innerWidth < 700) {
        var tb = document.querySelector('.stagetable__body'), tg = document.querySelector('[data-kn-table-toggle]');
        if (tb && !tb.hidden) { tb.hidden = true; if (tg) { tg.textContent = KP.t('stageTableShow'); tg.setAttribute('aria-expanded', 'false'); } }
      }
    } catch (e) {}
    var done = KP.progress.get(c.id);
    if (n + 1 > done) KP.progress.set(c.id, Math.min(total - 1, n + 1));
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    KP.renderGame();
  };
  KP.openGame = function (id, stageOpt) {
    if (appBlockedId(id)) return;
    var def = KP.games[id];
    if (!def) return;
    applyGoData();
    var saved = KP.progress.get(id);
    var total = def.stages.length;
    var st = (stageOpt != null) ? stageOpt : Math.min(saved, total - 1);
    if (st < 0 || st >= total) st = 0;
    if (KP.gate && KP.gate.isStageLocked(id, st)) st = 0;
    /* 팝업 뒤(배경)에 급수 선택 화면을 항상 깔아 둔다 — [✕ 나가기]로 닫으면 이 화면으로 복귀 */
    if (!detail || detail.id !== id) {
      detail = { id: id, stage: st };
      document.body.classList.add('detail-open');
      hubEl().hidden = true;
      renderDetail();
    } else {
      detail.stage = st;
    }
    KP.cur = { id: id, def: def, stage: st, cleanup: null };
    enterGameView();
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    KP.track('game_open', { game_id: id });
    KP.renderGame();
    if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-' + (GAME_SLUG[id] || id));
  };

  /* 단계 이름: stageMeta(4개국 현지어)에서 — 급수·단·레이팅·칭호 */
  KP.stageMeta = function (id) { return ((KP.data.stageMeta || {})[id]) || null; };
  KP.stageLabel = function (id, idx) {
    var m = KP.stageMeta(id); if (!m || !m.stages[idx]) return '';
    return m.stages[idx].label;
  };
  KP.stageName = function (id, idx) {
    var m = KP.stageMeta(id); if (!m || !m.stages[idx]) return '';
    var st = m.stages[idx]; return st.label + (st.sub ? ' · ' + st.sub : '');
  };

  /* 난이도 그룹 테이블(초급·중급·고급·최고난도) + 단계별 실시간 도전/성공/실패 카운터 */
  KP.stageTable = function (gameId, curStage, onPick, clearedMax, opts) {
    var meta = KP.stageMeta(gameId);
    var host = KP.h('div', { class: 'stagetable', 'data-stage-table': gameId });
    if (!meta) return host;
    var body = KP.h('div', { class: 'stagetable__body' });
    var cur = meta.stages[curStage] || meta.stages[0] || { label: '' };
    var toggle = KP.h('button', { class: 'stagetable__toggle', type: 'button', 'aria-expanded': 'true', 'data-kn-table-toggle': '1' }, KP.t('stageTableHide'));
    toggle.addEventListener('click', function () {
      var hidden = body.hidden = !body.hidden;
      toggle.textContent = hidden ? KP.t('stageTableShow') : KP.t('stageTableHide');
      toggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    });
    host.appendChild(KP.h('div', { class: 'stagetable__head' }, [
      KP.h('span', { class: 'stagetable__title', text: KP.t('stageTableTitle') }),
      KP.h('span', { class: 'stagetable__cur', 'data-stage-current': '1', text: cur.label + (cur.sub ? ' · ' + cur.sub : '') }),
      toggle
    ]));
    meta.groups.forEach(function (g, gi) {
      var grp = KP.h('div', { class: 'stgroup', 'data-group': String(gi) });
      grp.appendChild(KP.h('div', { class: 'stgroup__head' }, [KP.h('b', { text: g.label }), KP.h('small', { text: g.sub }), (KP.tickets ? KP.tickets.groupChip(gameId, gi) : null)].filter(Boolean)));
      var cells = KP.h('div', { class: 'stgroup__cells' });
      meta.stages.forEach(function (st, idx) {
        if (st.g !== gi) return;
        var locked = !!(KP.gate && KP.gate.isStageLocked(gameId, idx));
        var cls = 'stcell' + (idx === curStage ? ' is-on' : '') + (clearedMax != null && idx <= clearedMax ? ' is-done' : '') + (locked ? ' is-locked' : '');
        var btn = KP.h('button', {
          class: cls, type: 'button', 'data-stage': String(idx + 1), 'data-locked': locked ? '1' : null,
          'aria-label': KP.t('stageAria', { n: idx + 1 }) + ' · ' + st.label + (locked ? ' · ' + KP.t('lockedTag') : ''),
          onclick: function () { if (onPick) onPick(idx); }
        }, [
          KP.h('b', { class: 'stcell__label', text: st.label }),
          st.sub ? KP.h('small', { class: 'stcell__sub', text: st.sub }) : null,
          KP.h('small', { class: 'stcell__stat', 'data-kp-stat': gameId, 'data-kp-stat-stage': String(idx + 1), 'data-kp-stat-mode': 'short', text: KP.stats ? KP.stats.shortText(gameId, idx) : '' }),
          locked ? KP.h('span', { class: 'stcell__lock', 'aria-hidden': 'true', text: '🔒' }) : null
        ]);
        cells.appendChild(btn);
      });
      grp.appendChild(cells);
      body.appendChild(grp);
    });
    host.appendChild(body);
    /* 모바일에서는 단계 표를 접어 두어 게임판이 첫 화면에 바로 보이게 한다 (급수 선택 화면은 opts.open으로 항상 펼침) */
    if (!(opts && opts.open)) {
      try { if (typeof window !== 'undefined' && window.innerWidth < 700) { body.hidden = true; toggle.textContent = KP.t('stageTableShow'); toggle.setAttribute('aria-expanded', 'false'); } } catch (e) {}
    }
    return host;
  };
  /* ---------- 결과(승/패/무) 모달 공통 닫기 — ✕ 버튼·하단 닫기·바깥 어두운 배경 클릭·Escape ---------- */
  function ensureResultCloseStyle() {
    try {
      if (document.getElementById('kp-result-x-style')) return;
      var st = document.createElement('style'); st.id = 'kp-result-x-style';
      st.textContent = '.result{position:relative}' +
        '.result--modal h3,.result--celebrate h3{padding-right:46px}' +
        '.result__x{position:absolute;top:6px;right:6px;width:40px;height:40px;border-radius:50%;border:2px solid #14342B;background:#fff;color:#14342B;font-size:20px;font-weight:900;line-height:1;cursor:pointer;z-index:5;display:flex;align-items:center;justify-content:center;padding:0}' +
        '.result__x:hover,.result__x:focus{background:#14342B;color:#fff}' +
        '.result__close{white-space:nowrap}' +
        '.result-backdrop{position:fixed;inset:0;z-index:288;background:rgba(8,20,16,.55)}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function attachResultClose(box) {
    if (!box || box.__kpResClose) return box;
    box.__kpResClose = true;
    ensureResultCloseStyle();
    var label = (KP.t && (KP.t('gateClose') || '')) || '닫기';
    function close(ev) {
      try { if (ev && ev.stopPropagation) ev.stopPropagation(); } catch (e) {}
      try { if (box.__kpResBeforeClose) box.__kpResBeforeClose(); } catch (e2) {}
      try { if (box.__kpResCleanup) box.__kpResCleanup(); } catch (e3) {}
      if (box.parentNode) box.parentNode.removeChild(box);
    }
    box.__kpResCloseFn = close;
    /* 1) 우측 상단 큰 ✕ */
    var x = KP.h('button', { class: 'result__x', type: 'button', 'data-result-close': '1', 'aria-label': label, title: label }, '✕');
    x.addEventListener('click', close);
    box.insertBefore(x, box.firstChild);
    /* 2) 하단 버튼줄에 닫기(판 계속 보기) 보조 버튼 — 기존 다시 하기·다음 단계는 그대로 */
    var ctrls = box.querySelector('.ctrls');
    var cb = KP.h('button', { class: 'btn btn--ghost result__close', type: 'button', 'data-result-close': '2', onclick: close }, '✕ ' + label);
    if (ctrls) ctrls.appendChild(cb); else box.appendChild(cb);
    /* 3) 어두운 배경 클릭·Escape */
    setTimeout(function () {
      if (!box.parentNode) return;
      var onDocClick = function (ev) {
        if (!box.parentNode) { cleanup(); return; }
        if (ev.target === box || (box.contains && box.contains(ev.target))) return;
        close();
      };
      var onKey = function (ev) { if (ev && (ev.key === 'Escape' || ev.key === 'Esc')) close(ev); };
      function cleanup() {
        try { document.removeEventListener('click', onDocClick, true); } catch (e) {}
        try { document.removeEventListener('keydown', onKey, true); } catch (e2) {}
      }
      box.__kpResCleanup = cleanup;
      document.addEventListener('click', onDocClick, true);
      document.addEventListener('keydown', onKey, true);
    }, 80);
    return box;
  }

  function stageBar() {
    /* v7: 게임 팝업 안에는 급수표를 넣지 않는다 — 순수 게임 화면만. (1:1 대결 중 상태 줄만 표시) */
    var c = KP.cur, bar = KP.clear(document.getElementById('gv-stagebar'));
    if (!bar) return;
    bar.hidden = true;
    if (window.KP.duel && KP.duel.active && KP.duel.active()) { bar.hidden = false; bar.appendChild(KP.duel.statusEl()); }
  }

  KP.renderGame = function () {
    var c = KP.cur; if (!c || !c.def) return;
    if (c.cleanup) { try { c.cleanup(); } catch (e) {} c.cleanup = null; }
    closeWinPop();
    try { if (KP.sfx) KP.sfx.play('entry'); } catch (eE) {}   /* 게임 입장 팡파레(딘-디-딘-딘~) */
    try { if (KP.idleTurn) KP.idleTurn.touch(); } catch (eI) {}
    document.getElementById('gv-title').textContent = KP.t(c.def.titleKey);
    var nowEl = document.getElementById('gv-nowstage');
    if (nowEl) { var sn = KP.stageName(c.id, c.stage) || KP.stageLabel(c.id, c.stage) || ''; nowEl.textContent = KP.u('curLevel') + (sn ? ' · ' + sn : ''); }
    document.getElementById('gameview').classList.toggle('gv--art', false);
    stageBar();
    var body = KP.clear(document.getElementById('gv-body'));
    var ctx = {
      id: c.id, stage: c.stage, stageCount: c.def.stages.length,
      nextStage: function () { KP.setStage(c.stage + 1); },
      restart: function () { KP.setStage(c.stage); },
      setStage: function (n) { KP.setStage(n); },
      clearStage: function (info) { return KP.clearStage(ctx, info); },
      track: KP.track,
      toast: KP.toast,
      onCleanup: function (fn) { c.cleanup = fn; },
      duel: (window.KP.duel && KP.duel.ctx) ? KP.duel.ctx(c) : null,
      statsBox: function () { return (KP.stats && c.def) ? KP.stats.box(c.id, c.stage) : null; },
      recordResult: function (kind) { if (KP.stats) KP.stats.record(c.id, c.stage, kind === 'win' ? 'win' : 'loss'); },
      loseStage: function (info) {
        info = info || {};
        if (KP.stats) KP.stats.record(c.id, c.stage, 'loss');
        try { KP.renderAd(document.getElementById('gv-ad')); } catch (e0) {}
        KP.praiseLose();
        var kids = [KP.h('h3', { text: info.title || KP.t('loseTitle') })];
        if (info.sub) kids.push(KP.h('p', { text: info.sub }));
        if (info.extra) kids.push(info.extra);
        if (KP.stats) kids.push(KP.stats.box(c.id, c.stage));
        kids.push(KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
          (ctx.stage < ctx.stageCount - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
        ].filter(Boolean)));
        var loseBox = KP.h('div', { class: 'result result--modal' }, kids);
        attachResultClose(loseBox);
        try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, 'loss', info, loseBox); } catch (e1) {}
        try { if (window.KP.duel && KP.duel.waitingResult) KP.duel.waitingResult(ctx, loseBox, 'loss'); } catch (e2) {}
        try { if (window.KP.room && KP.room.afterRoundCheck) KP.room.afterRoundCheck(ctx); } catch (e3) {}
        return loseBox;
      }
    };
    ctx.refreshAd = function () {
      KP.renderAd(document.getElementById('gv-ad'));
      KP.nextAff();
    };
    try { c.def.render(body, ctx); } catch (e) {
      body.appendChild(KP.h('p', { class: 'statusbar', text: String(e && e.message || e) }));
    }
    try { KP.renderAd(document.getElementById('gv-ad-top')); } catch (e) {}
    try { KP.startPlayAff(); } catch (e) {}
    try { if (window.KP.room && KP.room.renderBar) KP.room.renderBar(c.id); } catch (e) {}
    KP.track('game_start', { game_id: c.id, stage: c.stage + 1 });
  };

  KP.clearStage = function (ctx, info) {
    info = info || {};
    var c = KP.cur, total = ctx.stageCount;
    var cleared = Math.max(KP.progress.get(ctx.id), Math.min(total, ctx.stage + 1));
    KP.progress.set(ctx.id, Math.min(total - 1, cleared));
    if (KP.stats) KP.stats.record(ctx.id, ctx.stage, 'win');
    var ticketGrant = null;
    try { if (KP.tickets) ticketGrant = KP.tickets.checkGroup(ctx.id, ctx.stage); } catch (e) {}
    KP.praiseWin();
    try { if (!info.noCelebrate) KP.celebrate({ title: info.title, sfx: false }); } catch (eC) {}
    KP.track('stage_clear', Object.assign({ game_id: ctx.id, stage: ctx.stage + 1 }, info.params || {}));
    if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
    var last = ctx.stage >= total - 1;
    var box = KP.h('div', { class: 'result result--celebrate result--modal', role: 'status' }, [
      info.stars ? KP.h('div', { class: 'stars', text: info.stars }) : null,
      KP.h('h3', { text: info.title || KP.t('winTitle') }),
      info.sub ? KP.h('p', { html: info.sub }) : null,
      KP.h('div', { class: 'ctrls' }, [
        (!last) ? KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-next': '1', onclick: function () { KP.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null,
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-again': '1', onclick: function () { KP.setStage(ctx.stage); } }, KP.t('again'))
      ].filter(Boolean))
    ]);
    if (last && info.lastSub) {
      box.insertBefore(KP.h('p', { html: info.lastSub }), box.querySelector('.ctrls'));
    }
    if (ticketGrant && KP.tickets) box.insertBefore(KP.tickets.banner(ticketGrant), box.querySelector('.resultstats') || box.querySelector('.ctrls'));
    if (KP.stats) box.insertBefore(KP.stats.box(ctx.id, ctx.stage), box.querySelector('.ctrls'));
    try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, 'win', info, box); } catch (e1) {}
    try { if (KP.duel && KP.duel.waitingResult) KP.duel.waitingResult(ctx, box, 'win'); } catch (e2) {}
    try { if (KP.room && KP.room.afterRoundCheck) KP.room.afterRoundCheck(ctx); } catch (e3) {}
    attachResultClose(box);
    try { KP.renderAd(document.getElementById('gv-ad')); } catch (e) {}
    return box;
  };

  /* ---------- 책 CTA (결과 화면 → 정식 교재·열람권 무료 보기) ---------- */
  KP.bookCta = function (book, opts) {
    if (APP_MODE || !book) return null;   /* 앱 모드: 교재·유료 스토어 CTA 숨김 */
    opts = opts || {};
    var memberUrl = book.memberUrl || ('https://korenart.kr/store/member/?lang=' + KP.lang);
    return KP.h('div', { class: 'bookcta' }, [
      KP.h('div', { class: 'bookcta__kicker', text: opts.kicker || KP.t('bookKicker') }),
      KP.h('b', { text: book.title }),
      KP.h('p', { text: book.desc }),
      KP.h('div', { class: 'bookcta__btns' }, [
        KP.h('a', { class: 'btn btn--book', href: book.url, target: '_blank', rel: 'noopener', 'data-book-key': book.key || 'book', onclick: function () { KP.track('book_click', { book_id: book.key || 'book', from: opts.from || 'result' }); } }, KP.t('bookOpen')),
        KP.h('a', { class: 'btn btn--ghost', href: memberUrl, target: '_blank', rel: 'noopener', 'data-book-key': (book.key || 'book') + '_ticket', onclick: function () { KP.track('book_click', { book_id: (book.key || 'book') + '_ticket', from: opts.from || 'result' }); } }, KP.t('bookTicket'))
      ])
    ]);
  };

  /* ---------- 게임 그림 공략서 직통 버튼 (실물 그림 1:1 공략서 — GAMEOK 1:1 직통) ---------- */
  var GUIDE_BOOKS = {
    hwatu: { url: 'https://korenart.kr/read/gostop-guide-kr/',
      ko: '📖 그림 공략서 무료 보기 · 실물 화투 48장', en: '📖 Free illustrated guide · 48 real Hwatu cards',
      ja: '📖 図解攻略本を無料で読む · 実物花札48枚', zh: '📖 免費看圖解攻略書 · 實物花牌48張',
      de: '📖 Illustrierter Leitfaden – gratis · 48 echte Hanafuda-Karten', fr: '📖 Guide illustré gratuit · 48 cartes Hanafuda réelles', es: '📖 Guía ilustrada gratis · 48 cartas Hanafuda reales' },
    yutnori: { url: 'https://korenart.kr/read/yutnori-guide-kr/',
      ko: '📖 그림 공략서 무료 보기 · 실물 윷판 29칸', en: '📖 Free illustrated guide · real 29-space board',
      ja: '📖 図解攻略本を無料で読む · 実物29マス盤', zh: '📖 免費看圖解攻略書 · 實物29格棋盤',
      de: '📖 Illustrierter Leitfaden – gratis · echtes 29-Felder-Brett', fr: '📖 Guide illustré gratuit · plateau réel de 29 cases', es: '📖 Guía ilustrada gratis · tablero real de 29 casillas' },
    janggi: { url: 'https://korenart.kr/read/janggi-guide-kr/',
      ko: '📖 그림 공략서 무료 보기 · 실물 장기판·기물 32개', en: '📖 Free illustrated guide · real board & 32 pieces',
      ja: '📖 図解攻略本を無料で読む · 実物盤と32駒', zh: '📖 免費看圖解攻略書 · 實物棋盤與32棋子',
      de: '📖 Illustrierter Leitfaden – gratis · echtes Brett & 32 Steine', fr: '📖 Guide illustré gratuit · plateau réel et 32 pièces', es: '📖 Guía ilustrada gratis · tablero real y 32 piezas' }
  };
  function guideBook(gameId) {
    var g = GUIDE_BOOKS[gameId]; if (!g) return null;
    return { url: g.url, label: g[KP.lang] || g.ko };
  }
  function guideBookLink(gameId, cls) {
    if (APP_MODE) return null;   /* 앱 모드(?app=store): 외부 스토어 CTA 숨김 */
    var g = guideBook(gameId); if (!g) return null;
    return KP.h('a', {
      class: 'gd-guidebook' + (cls ? ' ' + cls : ''), href: g.url, target: '_blank', rel: 'noopener',
      'data-guide-book': gameId,
      onclick: function () { try { KP.track('guide_book_click', { game_id: gameId }); } catch (e) {} }
    }, g.label);
  }
  KP.guideBook = guideBook;
  KP.guideBookLink = guideBookLink;

  /* ---------- 보드 그리드 공용 헬퍼 ---------- */
  KP.board = function (opts) {
    var cols = opts.cols, rows = opts.rows || opts.cols;
    var el = KP.h('div', { class: 'board ' + (opts.cls || ''), role: 'grid' });
    el.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    if (rows !== cols) {
      el.style.aspectRatio = cols + ' / ' + rows;
      el.style.width = 'min(96vw, 500px, calc((100dvh - 250px) * ' + (cols / rows).toFixed(3) + '))';
    }
    var cells = [];
    for (var r = 0; r < rows; r++) {
      var row = [];
      for (var c = 0; c < cols; c++) {
        var at = { type: 'button', class: 'cell', 'data-r': String(r), 'data-c': String(c), 'aria-label': (r + 1) + ',' + (c + 1) };
        var st = '';
        if (c === cols - 1) st += 'border-right:0;';
        if (r === rows - 1) st += 'border-bottom:0;';
        if (st) at.style = st;
        var b = KP.h('button', at);
        if (opts.onCell) b.addEventListener('click', (function (rr, cc) { return function () { opts.onCell(rr, cc); }; })(r, c));
        el.appendChild(b); row.push(b);
      }
      cells.push(row);
    }
    var wrap = KP.h('div', { class: 'boardwrap' }, el);
    return { el: el, wrap: wrap, cells: cells, cols: cols, rows: rows };
  };

  /* ---------- 교차점 보드(오목·바둑) — 선과 선이 만나는 교차점에 돌을 놓는 정통 판 ---------- */
  KP.starPoints = function (n) {
    if (n === 19) return [[3, 3], [3, 9], [3, 15], [9, 3], [9, 9], [9, 15], [15, 3], [15, 9], [15, 15]];
    if (n === 15) return [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]];
    if (n === 13) return [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    if (n === 9) return [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    if (n === 7) return [[3, 3]];
    if (n === 5) return [[2, 2]];
    return [[Math.floor(n / 2), Math.floor(n / 2)]];
  };
  KP.intersectBoard = function (opts) {
    var n = opts.cols, cls = opts.cls || '';
    var wrap = KP.h('div', { class: 'boardwrap' });
    var el = KP.h('div', { class: 'board iboard ' + cls, role: 'grid' });
    var pad = 6.5, span = 100 - pad * 2, step = span / (n - 1);
    var svg = '<svg class="iboard__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var p = (pad + i * step).toFixed(3);
      var sw = (i === 0 || i === n - 1) ? 0.42 : 0.26;
      svg += '<line x1="' + pad + '" y1="' + p + '" x2="' + (100 - pad) + '" y2="' + p + '" stroke="#7A5A2A" stroke-width="' + sw + '"/>';
      svg += '<line x1="' + p + '" y1="' + pad + '" x2="' + p + '" y2="' + (100 - pad) + '" stroke="#7A5A2A" stroke-width="' + sw + '"/>';
    }
    KP.starPoints(n).forEach(function (sp) {
      var x = (pad + sp[1] * step).toFixed(3), y = (pad + sp[0] * step).toFixed(3);
      svg += '<circle class="iboard__star" data-star="1" cx="' + x + '" cy="' + y + '" r="1.25" fill="#5B3E16"/>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
    var size = (100 / n) * 0.95;
    var cells = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) {
        var ix = +(pad + c * step).toFixed(3), iy = +(pad + r * step).toFixed(3);
        var b = KP.h('button', { type: 'button', class: 'cell', 'data-r': String(r), 'data-c': String(c), 'data-ix': String(ix), 'data-iy': String(iy), 'data-is-intersect': '1', 'aria-label': (r + 1) + ',' + (c + 1) });
        b.style.left = ix + '%';
        b.style.top = iy + '%';
        b.style.width = size + '%';
        b.style.height = size + '%';
        if (opts.onCell) b.addEventListener('click', (function (rr, cc) { return function () { opts.onCell(rr, cc); }; })(r, c));
        el.appendChild(b); row.push(b);
      }
      cells.push(row);
    }
    wrap.appendChild(el);
    return { el: el, wrap: wrap, cells: cells, cols: n, rows: n };
  };

  /* ---------- 퀴즈·퍼즐처럼 스테이지 프레임 밖의 커스텀 뷰 ---------- */
  KP.enterView = function (title, options) {
    options = options || {};
    try { if (KP.sfx) KP.sfx.play('entry'); } catch (eE) {}
    stopPlayAff();
    detail = null;
    document.body.classList.remove('detail-open');
    var de = document.getElementById('gamedetail'); if (de) de.hidden = true;
    enterGameView();
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} }
    KP.cur = { id: options.id || 'view', def: null, stage: 0, cleanup: null };
    document.getElementById('gv-title').textContent = title;
    KP.clear(document.getElementById('gv-stagebar'));
    var body = KP.clear(document.getElementById('gv-body'));
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    if (KP.reviews && KP.reviews.set) KP.reviews.set(options.reviewSlug || 'gameok-hub');
    return body;
  };
  KP.setCleanup = function (fn) { if (KP.cur) KP.cur.cleanup = fn; };

  /* ---------- 테마 토글 ---------- */
  function setTheme(mode) {
    try {
      if (mode) { document.documentElement.setAttribute('data-theme', mode); localStorage.setItem('knplay_theme', mode); }
      else document.documentElement.removeAttribute('data-theme');
      var b = document.getElementById('themebtn');
      if (b) b.textContent = (mode === 'dark') ? '☀️' : '🌙';
    } catch (e) {}
  }
  function isDark() {
    var th = document.documentElement.getAttribute('data-theme');
    if (th) return th === 'dark';
    try { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
  }

  /* ---------- 100종 허브 탐색: 카테고리·검색·정렬 (모바일 한눈에) ---------- */
  /* ---------- 100종 허브 탐색: 분류별 대표 요약 + [이 분류 모두 보기] + 검색·정렬 (r4) ---------- */
  /* 🔮 사주·운세 슬림 체험 배너 문구 (4개국 현지어) */
  var FORTUNE_PROMO = {
    ko: '사주·운세 — 무료 사주팔자·2027 신수 보기',
    en: 'Tarot & Psychic — free Four Pillars birth chart & 2027 fortune',
    ja: '占い・開運 — 無料の四柱推命・2027年運',
    zh: '命理・占卜 — 免費八字命盤・2027 流年運勢'
  };
  var FORTUNE_PROMO_GO = { ko: '보기 →', en: 'Open →', ja: '見る →', zh: '去看看 →' };
  var hubInited = false;
  var HUB_L10N = {
    ko: { countAll: '전체 {n}종', countCat: '{c} · {n}종', countSearch: '검색 결과 {n}종', more: '이 분류 모두 보기 →', moreAria: '{c} 모두 보기', countN: '{n}종' },
    en: { countAll: 'All {n} games', countCat: '{c} · {n} games', countSearch: '{n} results', more: 'View all →', moreAria: 'View all {c}', countN: '{n} games' },
    ja: { countAll: '全 {n}種', countCat: '{c} · {n}種', countSearch: '検索結果 {n}件', more: 'この分類をすべて見る →', moreAria: '{c}をすべて見る', countN: '{n}種' },
    zh: { countAll: '全部 {n} 款', countCat: '{c} · {n} 款', countSearch: '搜尋結果 {n} 款', more: '查看此分類全部 →', moreAria: '查看{c}全部', countN: '{n} 款' },
    de: { countAll: 'Alle {n} Spiele', countCat: '{c} · {n} Spiele', countSearch: '{n} Treffer', more: 'Alle anzeigen →', moreAria: 'Alle {c} anzeigen', countN: '{n} Spiele' },
    fr: { countAll: '{n} jeux au total', countCat: '{c} · {n} jeux', countSearch: '{n} résultats', more: 'Tout voir →', moreAria: 'Voir tout {c}', countN: '{n} jeux' },
    es: { countAll: 'Todos: {n} juegos', countCat: '{c} · {n} juegos', countSearch: '{n} resultados', more: 'Ver todos →', moreAria: 'Ver todo {c}', countN: '{n} juegos' }
  };
  function initHubTools() {
    if (hubInited) return;
    var tools = document.getElementById('hub-tools'); if (!tools) return;
    hubInited = true;
    var gGrid = document.getElementById('hub-games-grid'), qGrid = document.getElementById('hub-quiz-grid');
    var quizSec = document.getElementById('sec-quiz');
    var search = document.getElementById('hub-search'), clear = document.getElementById('hub-search-clear');
    var sortBtn = document.getElementById('hub-sort'), countEl = document.getElementById('hub-count'), empty = document.getElementById('hub-empty');
    var catBtns = Array.prototype.slice.call(document.querySelectorAll('[data-hub-cat]'));
    var hubEl = document.getElementById('hub');
    var L = HUB_L10N[KP.lang] || HUB_L10N.ko;
    var state = { cat: 'all', q: '', sort: 'pop' };

    /* 2026-12-22 어르신 가독성: 모바일에서 분류 탭이 한 줄을 넘으면 1줄 + ▾/▴ 접힘·펼침 */
    (function initCatsToggle() {
      var catsEl = document.getElementById('hub-cats');
      if (!catsEl) return;
      var old = document.getElementById('hub-cats-toggle');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      catsEl.classList.remove('is-open');
      /* 2026-12-22 — korenart.kr 과 똑같은 빨간 캡슐(더보기 ▼ / 접기 ▲) 7개국 라벨 */
      var TGL = {
        ko: ['게임 종류 더보기 ▼', '접기 ▲', '게임 종류 더 보기', '게임 종류 접기'],
        en: ['More game types ▼', 'Less ▲', 'More game types', 'Collapse game types'],
        ja: ['ゲーム種類一覧 ▼', '閉じる ▲', 'ゲーム種類一覧を開く', 'ゲーム種類を閉じる'],
        zh: ['更多遊戲類型 ▼', '收合 ▲', '更多遊戲類型', '收合遊戲類型'],
        de: ['Mehr Spielarten ▼', 'Weniger ▲', 'Mehr Spielarten', 'Spielarten einklappen'],
        fr: ['Plus de types de jeux ▼', 'Moins ▲', 'Plus de types de jeux', 'Réduire les types de jeux'],
        es: ['Más tipos de juegos ▼', 'Menos ▲', 'Más tipos de juegos', 'Menos tipos de juegos']
      }[KP.lang] || ['More game types ▼', 'Less ▲', 'More game types', 'Collapse game types'];
      var tg = document.createElement('button');
      tg.type = 'button'; tg.id = 'hub-cats-toggle'; tg.className = 'hubcats__toggle';
      tg.setAttribute('data-hub-cats-toggle', '1');
      tg.setAttribute('aria-controls', 'hub-cats');
      function setOpen(open) {
        catsEl.classList.toggle('is-open', !!open);
        tg.textContent = open ? TGL[1] : TGL[0];
        tg.setAttribute('aria-label', open ? TGL[3] : TGL[2]);
        tg.setAttribute('title', open ? TGL[3] : TGL[2]);
        tg.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) tg.hidden = false;
      }
      tg.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        setOpen(!catsEl.classList.contains('is-open'));
        if (!catsEl.classList.contains('is-open')) refreshToggle();
      });
      catsEl.appendChild(tg);
      setOpen(false);
      function refreshToggle() {
        if (catsEl.classList.contains('is-open')) { tg.hidden = false; return; }
        tg.hidden = (catsEl.scrollWidth <= catsEl.clientWidth + 2);
      }
      try { window.addEventListener('resize', refreshToggle); } catch (e) {}
      setTimeout(refreshToggle, 50); setTimeout(refreshToggle, 500);
      catBtns.forEach(function (b) {
        b.addEventListener('click', function () { if (catsEl.classList.contains('is-open')) { setOpen(false); setTimeout(refreshToggle, 20); } });
      });
      window.__hubCatsToggle = { setOpen: setOpen, refresh: refreshToggle, el: catsEl, btn: tg };
    })();
    var SUMMARY_LIMIT = 6;
    var cards = Array.prototype.slice.call(document.querySelectorAll('#hub-games-grid .gcard')).filter(function (c) {
      if (appBlockedId(c.getAttribute('data-game')) || appBlockedId(c.getAttribute('data-card-id'))) {
        if (c.parentNode) c.parentNode.removeChild(c);
        return false;
      }
      return true;
    });
    var quizCards = qGrid ? Array.prototype.slice.call(qGrid.querySelectorAll('.gcard')) : [];
    cards.forEach(function (c, i) { c.setAttribute('data-pop', String(i)); });
    quizCards.forEach(function (c, i) { c.setAttribute('data-pop', String(i)); });

    /* 분류 목록 — 탭 순서 · KP.data.hubCats(4개국 현지어 라벨) */
    var cats = [];
    catBtns.forEach(function (b) {
      var id = b.getAttribute('data-hub-cat');
      if (!id || id === 'all') return;
      var label = (b.textContent || '').replace(/\s*[\d,]+\s*$/, '').trim() || id;
      cats.push({ id: id, label: label });
    });
    try {
      if (KP.data && KP.data.hubCats) KP.data.hubCats.forEach(function (h) {
        if (!h || !h.id || !h.label) return;
        for (var k = 0; k < cats.length; k++) if (cats[k].id === h.id) cats[k].label = h.label;
      });
    } catch (e) {}
    /* 앱 모드: 분류 라벨(화투·카드·마작 / Cards & Casino 등)을 카드 게임 라벨로 교체 */
    if (APP_MODE) {
      try {
        if (window.GameokApp && window.GameokApp.catLabel) cats.forEach(function (c) {
          var al = window.GameokApp.catLabel(c.id, KP.lang);
          if (al) {
            c.label = al;
            var btn = document.querySelector('#hub-cats [data-hub-cat="' + c.id + '"]');
            if (btn) {
              for (var ci = 0; ci < btn.childNodes.length; ci++) {
                if (btn.childNodes[ci].nodeType === 3 && String(btn.childNodes[ci].nodeValue || '').trim()) { btn.childNodes[ci].nodeValue = al + ' '; break; }
              }
            }
          }
        });
      } catch (e) {}
    }

    /* 카드 → 분류별 섹션(대표 요약 그리드)으로 재배치 */
    var byCat = {}, known = {};
    cats.forEach(function (c) { known[c.id] = 1; });
    cards.forEach(function (c) {
      var cat = c.getAttribute('data-cat') || '';
      if (!known[cat]) cat = '';
      if (!byCat[cat]) byCat[cat] = [];
      byCat[cat].push(c);
      if (c.parentNode) c.parentNode.removeChild(c);
    });
    KP.clear(gGrid);
    gGrid.className = 'hubgroups';
    var sections = {}, sectionList = [];
    cats.forEach(function (cat) {
      var list = byCat[cat.id] || [];
      var sec = document.createElement('section');
      sec.className = 'hcat'; sec.setAttribute('data-hcat', cat.id);
      var head = document.createElement('div'); head.className = 'hcat__head';
      var tw = document.createElement('div'); tw.className = 'hcat__titlewrap';
      var h3 = document.createElement('h3'); h3.className = 'hcat__title'; h3.textContent = cat.label;
      var cnt = document.createElement('span'); cnt.className = 'hcat__count'; cnt.setAttribute('data-hcat-count', cat.id);
      tw.appendChild(h3); tw.appendChild(cnt);
      var more = document.createElement('button'); more.type = 'button'; more.className = 'hcat__more';
      more.setAttribute('data-hcat-more', cat.id);
      more.textContent = L.more;
      more.setAttribute('aria-label', L.moreAria.split('{c}').join(cat.label));
      head.appendChild(tw); head.appendChild(more);
      var grid = document.createElement('div'); grid.className = 'grid hcat__grid'; grid.setAttribute('data-hcat-grid', cat.id);
      list.forEach(function (c) { grid.appendChild(c); });
      sec.appendChild(head);
      /* 🔮 사주·운세 슬림 체험 배너 — 각 게임 분류 상단 (일반 웹만 / 앱 모드 ?app=store 에서는 숨김) */
      if (!APP_MODE && FORTUNE_PROMO[KP.lang]) {
        var promo = document.createElement('a');
        promo.className = 'fortune-slim';
        promo.setAttribute('data-fortune-entry', '1');
        promo.href = '../fortune/' + (KP.lang || 'ko') + '/';
        promo.innerHTML = '<span class="fortune-slim__ico" aria-hidden="true">🔮</span><span class="fortune-slim__txt">' + (FORTUNE_PROMO[KP.lang] || FORTUNE_PROMO.ko) + '</span><span class="fortune-slim__go">' + (FORTUNE_PROMO_GO[KP.lang] || FORTUNE_PROMO_GO.ko) + '</span>';
        sec.appendChild(promo);
      }
      sec.appendChild(grid);
      gGrid.appendChild(sec);
      var S = { id: cat.id, label: cat.label, sec: sec, grid: grid, more: more, count: cnt, total: list.length };
      sections[cat.id] = S; sectionList.push(S);
      more.addEventListener('click', function () { setCat(cat.id, true); });
    });
    /* 분류에 속하지 않은 카드가 있으면 그대로 두어 누락 방지 */
    if (byCat[''] && byCat[''].length) { var misc = document.createElement('div'); misc.className = 'grid hcat__grid'; byCat[''].forEach(function (c) { misc.appendChild(c); }); gGrid.appendChild(misc); }

    function counts() {
      var n = { all: cards.length };
      cats.forEach(function (c) { n[c.id] = (sections[c.id] ? sections[c.id].total : 0); });
      return n;
    }
    function paintCounts() {
      var n = counts();
      var els = document.querySelectorAll('[data-cat-n]');
      for (var i = 0; i < els.length; i++) {
        var k = els[i].getAttribute('data-cat-n');
        els[i].textContent = String(k === 'all' ? n.all : (n[k] || 0));
      }
    }
    function sortGrid(grid) {
      if (!grid) return;
      var ch = Array.prototype.slice.call(grid.children);
      ch.sort(function (a, b) {
        if (state.sort === 'name') {
          var ta = (a.querySelector('.gcard__title') || a).textContent, tb = (b.querySelector('.gcard__title') || b).textContent;
          try { return ta.localeCompare(tb, KP.lang); } catch (e) { return ta < tb ? -1 : 1; }
        }
        return (+a.getAttribute('data-pop') || 0) - (+b.getAttribute('data-pop') || 0);
      });
      ch.forEach(function (c) { grid.appendChild(c); });
    }
    function sortAll() {
      sectionList.forEach(function (S) { sortGrid(S.grid); });
      if (qGrid) sortGrid(qGrid);
    }
    function apply() {
      var q = state.q.trim().toLowerCase();
      var searching = !!q;
      var isAll = state.cat === 'all';
      sortAll();
      var shownGames = 0;
      sectionList.forEach(function (S) {
        var ch = Array.prototype.slice.call(S.grid.children);
        var visible = 0;
        for (var i = 0; i < ch.length; i++) {
          var c = ch[i];
          var okQ = !q || (c.textContent || '').toLowerCase().indexOf(q) >= 0;
          var okCat = isAll || state.cat === S.id;
          c.hidden = !(okCat && okQ);
          if (okCat && okQ) visible++;
        }
        var summary = isAll && !searching;
        if (summary) {
          /* 대표 SUMMARY_LIMIT개만 보여 주고 나머지는 hidden */
          var shown = 0;
          for (var j = 0; j < ch.length; j++) {
            if (ch[j].hidden) continue;
            shown++;
            if (shown > SUMMARY_LIMIT) ch[j].hidden = true;
          }
        }
        S.sec.hidden = visible === 0;
        S.sec.classList.toggle('is-summary', summary);
        S.sec.classList.toggle('is-active', !isAll && state.cat === S.id);
        S.count.textContent = L.countN.split('{n}').join(String(searching ? visible : S.total));
        S.more.hidden = !(summary && visible > SUMMARY_LIMIT);
        shownGames += visible;
      });
      /* 퀴즈 섹션: 전체 보기에서만 상시, 검색 중이면 일치 카드만 */
      var qVisible = 0;
      if (qGrid) {
        for (var k = 0; k < quizCards.length; k++) {
          var qc = quizCards[k];
          var okq = isAll && (!q || (qc.textContent || '').toLowerCase().indexOf(q) >= 0);
          qc.hidden = !okq;
          if (okq) qVisible++;
        }
      }
      if (quizSec) quizSec.hidden = qVisible === 0;
      var view = searching ? 'search' : (isAll ? 'summary' : 'category');
      tools.setAttribute('data-hub-view', view);
      tools.setAttribute('data-hub-cat-active', state.cat);
      if (hubEl) { hubEl.setAttribute('data-hub-view', view); hubEl.setAttribute('data-hub-cat-active', state.cat); }
      if (countEl) {
        var txt;
        if (searching) txt = L.countSearch.split('{n}').join(String(shownGames));
        else if (isAll) txt = L.countAll.split('{n}').join(String(cards.length));
        else { var cur = sections[state.cat]; txt = L.countCat.split('{c}').join(cur ? cur.label : state.cat).split('{n}').join(String(cur ? cur.total : 0)); }
        countEl.textContent = txt;
      }
      if (empty) empty.hidden = shownGames > 0 || qVisible > 0;
      if (clear) clear.hidden = !state.q;
    }
    function setCat(id, scrollToTools) {
      state.cat = id || 'all';
      catBtns.forEach(function (x) {
        var on = (x.getAttribute('data-hub-cat') || 'all') === state.cat;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      apply();
      if (scrollToTools) {
        try { var top = tools.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 6; window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); } catch (e) {}
      }
    }
    catBtns.forEach(function (b) {
      b.addEventListener('click', function () { setCat(b.getAttribute('data-hub-cat') || 'all', false); });
    });
    if (search) search.addEventListener('input', function () { state.q = search.value || ''; apply(); });
    if (clear) clear.addEventListener('click', function () { if (search) { search.value = ''; state.q = ''; apply(); try { search.focus(); } catch (e) {} } });
    if (sortBtn) sortBtn.addEventListener('click', function () {
      state.sort = state.sort === 'pop' ? 'name' : 'pop';
      sortBtn.setAttribute('data-hub-sort', state.sort);
      sortBtn.textContent = KP.t(state.sort === 'pop' ? 'hubSortPop' : 'hubSortName');
      apply();
    });
    paintCounts(); apply();
  }

  /* ---------- 서비스 워커 구버전 캐시 고착 방지: updateViaCache none · reg.update() · controllerchange 자동 새로고침
     · 2026-12-22: 게임 플레이 중(body.playing)에 SW가 교체돼도 절대 새로고침(튕김)하지 않는다!
       → window.__kpSwReloadPending = true 로 보류하고, 게임을 나가 허브로 돌아올 때(KP.showHub) 또는 다음 방문에 반영. ---------- */
  function initSWUpdate() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    var K_RL = 'knplay_sw_reload_at', K_PEND = 'knplay_sw_reload_pending';
    function isPlaying() { try { return !!(document.body && document.body.classList && document.body.classList.contains('playing')); } catch (e) { return false; } }
    function canReload() {
      try { var t = Number(sessionStorage.getItem(K_RL) || 0); if (t && (Date.now() - t) < 20000) return false; sessionStorage.setItem(K_RL, String(Date.now())); return true; } catch (e) { return true; }
    }
    function clearPending() { try { window.__kpSwReloadPending = false; } catch (e) {} try { sessionStorage.removeItem(K_PEND); } catch (e2) {} }
    KP.__kpSwFlushReload = function (reason) {
      var pending = false;
      try { pending = !!(window.__kpSwReloadPending || sessionStorage.getItem(K_PEND) === '1'); } catch (e) { pending = !!window.__kpSwReloadPending; }
      if (!pending) return false;
      if (isPlaying()) return false;   /* 아직 게임 중이면 계속 보류 — 절대 게임 중 튕기지 않는다 */
      clearPending();
      if (!canReload()) return false;
      try { if (window.KP && KP.track) KP.track('sw_controllerchange_reload', { reason: reason || 'deferred' }); } catch (e3) {}
      try { location.reload(); } catch (e4) {}
      return true;
    };
    try {
      navigator.serviceWorker.register('../sw.js', { scope: '../', updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
        try { if (reg.waiting && reg.waiting.postMessage) reg.waiting.postMessage('SKIP_WAITING'); } catch (e) {}
        try {
          setInterval(function () { if (document.visibilityState === 'visible') { try { reg.update(); } catch (e) {} } }, 30 * 60 * 1000);
        } catch (e) {}
      }).catch(function () {});
      try {
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          /* 게임 중 튕김 방지: 플레이 중이면 새로고침하지 않고 보류 플래그만 세운다 */
          if (isPlaying()) {
            try { window.__kpSwReloadPending = true; sessionStorage.setItem(K_PEND, '1'); } catch (e) {}
            try { if (window.KP && KP.track) KP.track('sw_controllerchange_deferred', {}); } catch (e) {}
            return;
          }
          if (!canReload()) return;
          try { if (window.KP && KP.track) KP.track('sw_controllerchange_reload', { reason: 'controllerchange' }); } catch (e) {}
          try { location.reload(); } catch (e) {}
        });
      } catch (e) {}
      try {
        navigator.serviceWorker.ready.then(function (reg) { try { reg.update(); } catch (e) {} }).catch(function () {});
      } catch (e) {}
      /* 다음 방문: 게임 중이 아니면 새 SW가 이미 이 페이지를 제어하고 있으므로 보류 플래그만 정리한다 */
      try { setTimeout(function () { try { if (!isPlaying()) clearPending(); } catch (e) {} }, 0); } catch (e) {}
    } catch (e) {}
  }

  /* ---------- 부트 ---------- */
  /* ============================================================================
     2026-12-22 턴 무입력 초읽기 (5·4·3·2·1) + 자동 진행
       · 카드·패 턴제(고스톱·맞고·섯다·포커·블랙잭·바카라·마작·하트·야추): 15초 무입력 → 마지막 5초 초읽기 → 자동 1장/1수
       · 전략 보드 대전(장기·바둑·오목·체스·쇼기·샹치·리버시·커넥트4·체커·리버시X·윷놀이): 30초 무입력 → 마지막 5초 → 자동 착수/던지기
       · 혼자 푸는 퍼즐(스도쿠·2048·낱말·지뢰찾기·솔리테어 등)은 제외
     ============================================================================ */
  var TURN_CARD = ['hwatu', 'hanafuda', 'seotda', 'poker5', 'blackjack', 'baccarat', 'mahjong', 'twmahjong', 'hearts', 'yacht'];
  var TURN_BOARD = ['janggi', 'go', 'gomoku', 'chess', 'shogi', 'xiangqi', 'othello', 'connect4', 'checkers', 'reversix', 'yutnori', 'backgammon', 'chinesecheckers', 'morris9', 'hex', 'mancala'];
  var COUNT_L10N = { ko: '초읽기', en: 'Time', ja: 'カウントダウン', zh: '倒數', de: 'Countdown', fr: 'Décompte', es: 'Cuenta atrás' };

  function turnKind(id) {
    if (TURN_CARD.indexOf(id) >= 0) return 'card';
    if (TURN_BOARD.indexOf(id) >= 0) return 'board';
    return '';
  }
  function firstEnabled(root, sel) {
    var els = root.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (!e.disabled && e.getClientRects().length) return e; }
    return null;
  }
  function gameOverEl(root) {
    var r = root.querySelector('.result');
    if (!r) return false;
    try { return r.getClientRects().length > 0; } catch (e) { return false; }
  }
  /* 보드: 선택→이동 2단계 게임은 후보 기물을 차례로 눌러 이동점이 뜨면 그곳을 누른다 */
  function boardSelectMove(root, pieceSel, targetSel) {
    var t = root.querySelector(targetSel);
    if (t) { t.click(); return true; }
    var cells = root.querySelectorAll(pieceSel);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c.disabled || !c.getClientRects().length) continue;
      c.click();
      var tg = root.querySelector(targetSel);
      if (tg) { tg.click(); return true; }
    }
    return false;
  }
  var TURN_ADAPTERS = {
    hwatu: {
      detect: function (root) { var w = root.querySelector('.mtg'); if (!w || w.getAttribute('data-mtg-over') === '1') return false; var t = w.getAttribute('data-mtg-turn'); return t === 'p' || t === 'pick' || t === 'choice'; },
      act: function (root) {
        var w = root.querySelector('.mtg'); if (!w) return false; var t = w.getAttribute('data-mtg-turn');
        if (t === 'p') { var b = firstEnabled(w, '.mtg__hand .mtgcard'); if (b) { b.click(); return true; } }
        if (t === 'pick') { var c = w.querySelector('[data-mtg-choice]'); if (c) { c.click(); return true; } }
        if (t === 'choice') { var s = w.querySelector('[data-mtg-stop-btn]'); if (s) { s.click(); return true; } }
        return false;
      }
    },
    hanafuda: {
      detect: function (root) { return !!firstEnabled(root, '.hnd__hand .hncard'); },
      act: function (root) { var b = firstEnabled(root, '.hnd__hand .hncard'); if (b) { b.click(); return true; } return false; }
    },
    seotda: {
      detect: function (root) { return !!firstEnabled(root, '.sdt__ctrl button'); },
      act: function (root) { var b = firstEnabled(root, '.sdt__ctrl button'); if (b) { b.click(); return true; } return false; }
    },
    poker5: {
      detect: function (root) { var a = root.querySelector('[data-pk-draw]'), b = root.querySelector('[data-pk-stand]'); return !!((a && !a.disabled) || (b && !b.disabled)); },
      act: function (root) { var b = root.querySelector('[data-pk-stand]'); if (b && !b.disabled) { b.click(); return true; } var a = root.querySelector('[data-pk-draw]'); if (a && !a.disabled) { a.click(); return true; } return false; }
    },
    blackjack: {
      detect: function (root) { var b = root.querySelector('[data-bj-stand]'); return !!(b && !b.disabled); },
      act: function (root) { var b = root.querySelector('[data-bj-stand]'); if (b && !b.disabled) { b.click(); return true; } return false; }
    },
    baccarat: {
      detect: function (root) { var a = root.querySelector('[data-bc-pick]'); return !!(a && !a.disabled); },
      act: function (root) { var b = root.querySelector('[data-bc-pick]'); if (b && !b.disabled) { b.click(); return true; } return false; }
    },
    mahjong: {
      detect: function (root) { return !!firstEnabled(root, '.mjopt'); },
      act: function (root) { var b = firstEnabled(root, '.mjopt'); if (b) { b.click(); return true; } return false; }
    },
    hearts: {
      detect: function (root) { return !!firstEnabled(root, '.v6hand .v6card--art'); },
      act: function (root) {
        var pass = root.querySelector('[data-ht-passbtn]');
        if (pass && !pass.disabled) {
          var cards = Array.prototype.slice.call(root.querySelectorAll('.v6hand .v6card--art')).filter(function (e) { return !e.disabled && !e.classList.contains('v6card--back') && e.getClientRects().length; });
          if (cards.length >= 3) { cards[0].click(); cards[1].click(); cards[2].click(); pass.click(); return true; }
        }
        var c = firstEnabled(root, '.v6hand .v6card--art'); if (c) { c.click(); return true; }
        return false;
      }
    },
    yacht: {
      detect: function (root) { var r = root.querySelector('[data-yc-roll]'); if (r && !r.disabled) return true; return !!firstEnabled(root, '[data-yc-cat]'); },
      act: function (root) { var r = root.querySelector('[data-yc-roll]'); if (r && !r.disabled) { r.click(); return true; } var c = firstEnabled(root, '[data-yc-cat]'); if (c) { c.click(); return true; } return false; }
    },
    janggi: {
      detect: function (root) { return !!root.querySelector('.jgpt'); },
      act: function (root) { return boardSelectMove(root, '.jgpt', '.jgpt.is-move, .jgpt.is-cap'); }
    },
    chess: {
      detect: function (root) { return !!root.querySelector('.board--chess .cell'); },
      act: function (root) { return boardSelectMove(root, '.board--chess .cell', '.board--chess .cell.is-move, .board--chess .cell.is-cap'); }
    },
    checkers: {
      detect: function (root) { return !!root.querySelector('.board--checkers .cell'); },
      act: function (root) { return boardSelectMove(root, '.board--checkers .cell', '.board--checkers .cell.is-move, .board--checkers .cell.is-cap'); }
    },
    shogi: {
      detect: function (root) { return !!root.querySelector('.board--shogi .cell'); },
      act: function (root) { return boardSelectMove(root, '.board--shogi .cell', '.board--shogi .cell.is-move, .board--shogi .cell.is-cap'); }
    },
    xiangqi: {
      detect: function (root) { return !!root.querySelector('.board--xiangqi .cell'); },
      act: function (root) { return boardSelectMove(root, '.board--xiangqi .cell', '.board--xiangqi .cell.is-move, .board--xiangqi .cell.is-cap'); }
    },
    othello: {
      detect: function (root) { return !!root.querySelector('.othcell.is-move, .othcell'); },
      act: function (root) { var m = root.querySelector('.othcell.is-move'); if (m) { m.click(); return true; } var c = firstEnabled(root, '.othcell'); if (c) { c.click(); return true; } return false; }
    },
    connect4: {
      detect: function (root) { return !!root.querySelector('.c4cell'); },
      act: function (root) { var cells = root.querySelectorAll('.c4cell'); for (var i = 0; i < 7 && i < cells.length; i++) { cells[i].click(); return true; } return false; }
    },
    reversix: {
      detect: function (root) { return !!root.querySelector('.board .cell'); },
      act: function (root) { return boardSelectMove(root, '.board .cell', '.board .cell.is-move'); }
    },
    go: {
      detect: function (root) { return !!root.querySelector('.board--go .cell'); },
      act: function (root) {
        var cells = root.querySelectorAll('.board--go .cell');
        for (var i = 0; i < cells.length; i++) {
          var c = cells[i];
          if (!c.getClientRects().length) continue;
          if (c.querySelector('.stone') || c.textContent.trim()) continue;
          c.click();
          return true;
        }
        return false;
      }
    },
    gomoku: {
      detect: function (root) { return !!root.querySelector('.board--gomoku .cell'); },
      act: function (root) {
        var cells = root.querySelectorAll('.board--gomoku .cell');
        for (var i = 0; i < cells.length; i++) {
          var c = cells[i];
          if (c.querySelector('.stone') || c.textContent.trim()) continue;
          c.click(); return true;
        }
        return false;
      }
    },
    yutnori: {
      detect: function (root) { return !!(root.querySelector('[data-yut-throw], .yutpiece.is-selectable')); },
      act: function (root) {
        var th = root.querySelector('[data-yut-throw]');
        if (th && !th.disabled) { th.click(); return true; }
        var p = root.querySelector('.yutpiece.is-selectable'); if (p) { p.click(); return true; }
        return false;
      }
    },
    backgammon: {
      detect: function (root) { return !!(root.querySelector('[data-bg-roll], [data-bg-mv], [data-bg-pt], [data-bg-done]')); },
      act: function (root) {
        var r = root.querySelector('[data-bg-roll]'); if (r && !r.disabled) { r.click(); return true; }
        var m = root.querySelector('[data-bg-mv]'); if (m && !m.disabled) { m.click(); return true; }
        var pts = root.querySelectorAll('[data-bg-pt]');
        for (var i = 0; i < pts.length; i++) { if (pts[i].disabled) continue; pts[i].click(); var m2 = root.querySelector('[data-bg-mv]'); if (m2 && !m2.disabled) { m2.click(); return true; } }
        var d = root.querySelector('[data-bg-done]'); if (d && !d.disabled) { d.click(); return true; }
        return false;
      }
    },
    chinesecheckers: {
      detect: function (root) { return !!root.querySelector('[data-cc-cell]'); },
      act: function (root) {
        var hi = root.querySelector('[data-cc-cell].is-hit, [data-cc-cell].is-move'); if (hi) { hi.click(); return true; }
        var cells = root.querySelectorAll('[data-cc-cell]');
        for (var i = 0; i < cells.length; i++) {
          if (cells[i].disabled || !cells[i].getClientRects().length) continue;
          cells[i].click();
          var h = root.querySelector('[data-cc-cell].is-hit, [data-cc-cell].is-move');
          if (h) { h.click(); return true; }
        }
        return false;
      }
    },
    morris9: {
      detect: function (root) { return !!root.querySelector('[data-mr-pt]'); },
      act: function (root) {
        var hi = root.querySelector('[data-mr-pt].is-hit, [data-mr-pt].is-move'); if (hi) { hi.click(); return true; }
        var cells = root.querySelectorAll('[data-mr-pt]');
        for (var i = 0; i < cells.length; i++) {
          if (cells[i].disabled || !cells[i].getClientRects().length) continue;
          cells[i].click();
          var h = root.querySelector('[data-mr-pt].is-hit, [data-mr-pt].is-move');
          if (h) { h.click(); return true; }
        }
        return false;
      }
    },
    hex: {
      detect: function (root) { return !!root.querySelector('[data-hx-cell]'); },
      act: function (root) { var c = firstEnabled(root, '[data-hx-cell]'); if (c) { c.click(); return true; } return false; }
    },
    mancala: {
      detect: function (root) { return !!root.querySelector('[data-mc-pit]'); },
      act: function (root) { var c = firstEnabled(root, '[data-mc-pit]'); if (c) { c.click(); return true; } return false; }
    }
  };

  var idle = { last: 0, shown: -1, busy: false, overlay: null, iv: 0 };
  var IDLE_CFG = { card: 15000, board: 30000 };
  function countdownEl() {
    if (idle.overlay && idle.overlay.parentNode) return idle.overlay;
    var el = KP.h('div', { id: 'kp-countdown', class: 'kp-countdown', 'data-kp-countdown': '1', 'aria-live': 'assertive' }, [
      KP.h('span', { class: 'kpc__label' }),
      KP.h('b', { class: 'kpc__num' })
    ]);
    el.hidden = true;
    document.body.appendChild(el);
    idle.overlay = el;
    return el;
  }
  function hideCountdown() {
    if (idle.shown !== -1) { idle.shown = -1; }
    if (idle.overlay) idle.overlay.hidden = true;
    try { document.body.classList.remove('kp-cd-on'); } catch (eCB) {}
  }
  function idleTouch() { idle.last = Date.now(); hideCountdown(); }
  function idleStep() {
    try {
      var gv = document.getElementById('gameview');
      var root = document.getElementById('gv-body');
      var id = (KP.cur && KP.cur.id) || '';
      var kind = turnKind(id);
      if (!gv || gv.hidden || !root || !kind || appBlockedId(id)) { hideCountdown(); idle.last = Date.now(); return; }
      if (idle.busy) return;
      var ad = TURN_ADAPTERS[id]; if (!ad) { hideCountdown(); return; }
      var active = false;
      try { active = !gameOverEl(root) && !!ad.detect(root); } catch (e) { active = false; }
      if (!active) { hideCountdown(); idle.last = Date.now(); return; }
      var limit = IDLE_CFG[kind] || 15000;
      var elapsed = Date.now() - idle.last;
      var remain = limit - elapsed;
      if (remain <= 0) {
        hideCountdown();
        idle.busy = true;
        try { ad.act(root); } catch (e) {}
        idle.last = Date.now(); idle.shown = -1;
        setTimeout(function () { idle.busy = false; idle.last = Date.now(); }, 500);
        return;
      }
      if (remain <= 5000) {
        var num = Math.max(1, Math.ceil(remain / 1000));
        var el = countdownEl();
        var lbl = COUNT_L10N[KP.lang] || COUNT_L10N.ko;
        /* 2026-12-22 (2차 지시): 헤더 우측 상단의 작은 배지 '⏱ 5' — 라벨은 아이콘만, 현지어 이름은 aria-label 로 */
        if (el.querySelector('.kpc__label').textContent !== '⏱') el.querySelector('.kpc__label').textContent = '⏱';
        el.setAttribute('aria-label', '⏱ ' + lbl + ' ' + num);
        var numEl = el.querySelector('.kpc__num');
        if (idle.shown !== num) {
          numEl.textContent = String(num);
          el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick');
          try { if (KP.sfx) KP.sfx.play('tick'); } catch (e) {}
        }
        el.hidden = false;
        try { document.body.classList.add('kp-cd-on'); } catch (eCB2) {}
        el.setAttribute('data-kp-cd', String(num));
        idle.shown = num;
      } else {
        hideCountdown();
      }
    } catch (e) {}
  }
  function idleStart() {
    idle.last = Date.now(); idle.shown = -1;
    if (idle.iv) return;
    ['pointerdown', 'touchstart', 'keydown', 'wheel', 'mousedown'].forEach(function (ev) {
      try { document.addEventListener(ev, idleTouch, { passive: true, capture: true }); } catch (e) { try { document.addEventListener(ev, idleTouch); } catch (e2) {} }
    });
    idle.iv = setInterval(idleStep, 200);
  }
  KP.idleTurn = { touch: idleTouch, cfg: IDLE_CFG, has: function (id) { return !!turnKind(id); } };
  try { idleStart(); } catch (e) {}

  KP.boot = function () {
    /* 앱 모드: 리스너 연결·분류 집계 전에 금지 게임·모의 도박 요소를 먼저 제거 */
    if (APP_MODE) { try { if (window.GameokApp && window.GameokApp.cleanDom) window.GameokApp.cleanDom(); } catch (e) {} }
    try {
      var saved = localStorage.getItem('knplay_theme');
      if (saved === 'dark' || saved === 'light') setTheme(saved);
    } catch (e) {}
    var tb = document.getElementById('themebtn');
    if (tb) {
      tb.textContent = isDark() ? '☀️' : '🌙';
      tb.addEventListener('click', function () { setTheme(isDark() ? 'light' : 'dark'); });
    }
    try { if (KP.tickets) KP.tickets.refreshHeader(); } catch (e) {}
    setupGameView();
    applyGoData();
    buildDetailShell();
    document.querySelectorAll('[data-game]').forEach(function (b) {
      b.addEventListener('click', function () { KP.openDetail(b.getAttribute('data-game')); });
    });
    document.querySelectorAll('[data-ai-open]').forEach(function (b) {
      b.addEventListener('click', function () { KP.openDetail(b.getAttribute('data-ai-open'), 0); });
    });
    document.querySelectorAll('[data-quiz]').forEach(function (b) {
      b.addEventListener('click', function () {
        var qid = b.getAttribute('data-quiz');
        if (qid === 'brain' && KP.openBrain) KP.openBrain();
        else if (KP.openQuiz) KP.openQuiz(qid);
      });
    });
    var back = document.getElementById('gv-back');
    if (back) back.addEventListener('click', function () { KP.showHub(); });
    var closeBtn = document.getElementById('gv-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { KP.showHub(); });
    KP.renderAff();
    if (KP.stats) KP.stats.load();
    KP.renderAd(document.getElementById('hub-ad'));
    KP.renderAd(document.getElementById('hub-ad-top'));
    try {
      setInterval(function () { if (!document.hidden && !document.body.classList.contains('playing')) KP.nextAff(); }, 15000);
    } catch (e) {}
    /* 무료 잠금해제 상태 표시 · 서버(회원 DB) 동기화 · 새 탭 복귀 감지 */
    if (KP.gate) {
      KP.gate.absorbToken();
      KP.gate.checkReturn();
      KP.gate.syncMe();
      renderUnlockBar(); renderKeepBar();
      if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
      window.__kpOnUnlock = function () {
        renderUnlockBar();
        if (KP.cur && KP.cur.def) { KP.renderAd(document.getElementById('gv-ad')); KP.nextAff(); KP.renderGame(); }
      };
    }
    try { initHubTools(); } catch (e) {}
    try { if (window.KP.duel && KP.duel.boot) KP.duel.boot(); } catch (e) {}
    try { if (window.KP.room && KP.room.renderHubVip) KP.room.renderHubVip(); } catch (e) {}
    try { if (KP.nyang) KP.nyang.refresh(); } catch (e) {}
    if (APP_MODE) { try { if (window.GameokApp && GameokApp.fixLangLinks) GameokApp.fixLangLinks(); } catch (e) {} }
    try { initSWUpdate(); } catch (e) {}
  };
  KP.refreshKeepBar = function () { try { renderKeepBar(); renderUnlockBar(); } catch (e) {} };
  var GAME_SLUG = { gomoku: 'omok', go: 'baduk', chess: 'chess', checkers: 'checkers', wordle: 'wordle', shogi: 'shogi', xiangqi: 'xiangqi', mahjong: 'mahjong', crossword: 'crossword', sudoku: 'sudoku' };
  function renderKeepBar() {
    var show = !!(KP.gate && KP.gate.isAi() && !KP.gate.isRegistered());
    document.querySelectorAll('[data-keepbar]').forEach(function (host) {
      KP.clear(host);
      host.hidden = !show;
      if (!show) return;
      var btn = KP.h('button', { class: 'btn btn--gold btn--sm keepbar__btn', type: 'button', 'data-kn-keep': '1', onclick: function () { KP.gate.openEmailKeep(); } }, KP.t('gateKeepBtn'));
      host.appendChild(KP.h('div', { class: 'keepbar' }, [KP.h('span', { class: 'keepbar__txt', text: KP.t('keepBar') }), btn]));
    });
  }
  function renderUnlockBar() {
    var host = document.getElementById('unlockbar');
    if (!host || !KP.gate) return;
    KP.clear(host);
    if (KP.gate.isAi()) { host.appendChild(KP.h('div', { class: 'unlockbar unlockbar--all', text: KP.t('unlockedAllBadge') })); host.hidden = false; }
    else if (KP.gate.isRegistered()) { host.appendChild(KP.h('div', { class: 'unlockbar', text: KP.t('unlockedGameBadge') })); host.hidden = false; }
    else host.hidden = true;
  }
})();
