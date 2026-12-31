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
      guideAi: '내 차례에 바로 두고, 이기면 다음 급수로 차근차근 올라가요. 전부 무료예요.',
      guideDuelTitle: '🤝 1:1 친선 대결', guideDuel: '친구를 초대해 실시간 한 판 — 이기면 책 열람권 +1장(하루 2장까지), 져도 손실 0. 큰판: 냥 게임머니로 겨루는 고수 전용 방.',
      guideBigTitle: '🔥 고수 큰판', guideBig: '냥 게임머니로 겨루는 고수 전용 방이에요. 무료 열람권 1장 → 1,000만 냥 충전 (하루 3장 · 역교환 불가).',
      guideFlow: '급수를 고르고 [🎮 게임 입장]을 누르면 게임 팝업이 열려요. 게임 중 [✕ 닫기]를 누르면 위의 대분류 탭을 누르지 않고 바로 게임 목록으로 돌아갈 수 있어요.',
      guideLock: "무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요. 친구 초대 내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요. 공유·방문만으로는 지급되지 않아요. 구독 중에는 모든 게임의 잠금이 해제돼요.",
      curLevel: '급수', goWinCeleb: '게임에서 이겼습니다! 🎉', goAutoNote: '판세가 확정되어 자동으로 계가했어요.', goZoom: '판 크게 보기', goMoveUnit: '수'
    },
    en: {
      exit: '✕ Exit', lobby: '← Lobby', selectTitle: 'Choose your level', entry: '🎮 Enter game', picked: 'Selected level',
      guideTitle: 'Game modes', guideAiTitle: '🤖 Solo vs AI',
      guideAi: 'Play right away on your turn. Win and climb to the next level — free.',
      guideDuelTitle: '🤝 1:1 Friendly duel', guideDuel: 'Invite a friend for a live match — win and earn +1 Book Pass (up to 2 a day); lose and you lose nothing. Big room: a master-only table played with coin game money.',
      guideBigTitle: '🔥 High-Stakes Arena', guideBig: 'A master-only room played with coin game money. Free Book Pass 1 → 10M Coins top-up (up to 3 a day · no reverse exchange).',
      guideFlow: 'Pick a level and tap [🎮 Enter game] to open the game popup. Tap [✕ Close] during play to go straight back to the game list — no need to tap the top category tabs.',
      guideLock: "Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan). Invite friends For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like. Sharing or visiting alone earns nothing. All game levels stay unlocked while you subscribe.",
      curLevel: 'Level', goWinCeleb: 'You won the game! 🎉', goAutoNote: 'The result was decided, so the score was counted automatically.', goZoom: 'Zoom board', goMoveUnit: 'moves'
    },
    ja: {
      exit: '✕ やめる', lobby: '← ロビー', selectTitle: '級を選ぶ', entry: '🎮 ゲーム開始', picked: '選択した級',
      guideTitle: 'モード案内', guideAiTitle: '🤖 1人AI対戦',
      guideAi: '自分の番にすぐ打てます。勝てば次の級へ少しずつ上がります。すべて無料です。',
      guideDuelTitle: '🤝 1:1 フレンド対戦', guideDuel: '友だちを招待してリアルタイム対局。勝てば読書チケット+1枚(1日2枚まで)、負けても損失ゼロ。大勝負の間：両ゲームマネーで勝負する名人専用室。',
      guideBigTitle: '🔥 大勝負の間', guideBig: '両ゲームマネーで勝負する名人専用の部屋です。無料閲覧券1枚 → 1,000万両にチャージ（1日3枚まで・逆交換不可）。',
      guideFlow: '級を選んで[🎮 ゲーム開始]を押すとゲームのポップアップが開きます。対局中に[← 戻る]や[✕ 閉じる]を押すと、上の大分類タブを押さずにすぐゲーム一覧へ戻れます。',
      guideLock: "無料会員登録を終えてこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。 友だちを招待 紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。 共有やアクセスだけでは特典は付きません。定期購読中は全ゲームの全難易度を遊べます。",
      curLevel: '級', goWinCeleb: 'ゲームに勝ちました！🎉', goAutoNote: '勝敗が決まったので自動で地を数えました。', goZoom: '盤を大きく', goMoveUnit: '手'
    },
    zh: {
      exit: '✕ 離開', lobby: '← 大廳', selectTitle: '選擇等級', entry: '🎮 進入遊戲', picked: '已選等級',
      guideTitle: '模式說明', guideAiTitle: '🤖 單人 AI 對戰',
      guideAi: '輪到你就直接落子，贏了再一步步升到下一等級。全部 免費。',
      guideDuelTitle: '🤝 1:1 好友對戰', guideDuel: '邀請好友即時對戰 — 獲勝可獲得圖書券 +1 張（每天最多 2 張），輸了也不損失。大局：用「金幣」遊戲幣和高手對決的專用房。',
      guideBigTitle: '🔥 高手大局', guideBig: '用「金幣」遊戲幣和高手對決的專用房。免費圖書券 1 張 → 1,000 萬金幣（每日最多 3 張・不可逆兌換）。',
      guideFlow: '選好等級後按[🎮 進入遊戲]，就會打開遊戲彈窗。遊戲中按[← 返回]或[✕ 關閉]，不必按上方大分類，就能直接回到遊戲列表。',
      guideLock: "完成免費註冊後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。 邀請朋友 每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。 只分享或瀏覽不會獲得獎勵。訂閱期間可暢玩所有遊戲的全部難度。",
      curLevel: '等級', goWinCeleb: '遊戲獲勝！🎉', goAutoNote: '勝負已定，已自動數地結算。', goZoom: '放大棋盤', goMoveUnit: '手'
    },
    de: {
      exit: '✕ Beenden', lobby: '← Spielplatz', selectTitle: 'Stufe wählen', entry: '🎮 Spiel starten', picked: 'Gewählte Stufe',
      guideTitle: 'Spielmodi', guideAiTitle: '🤖 1 Spieler gegen KI',
      guideAi: 'Zieh gleich bei deinem Zug. Wenn du gewinnst, geht es Stufe für Stufe höher. Alles gratis.',
      guideDuelTitle: '🤝 1:1 Freundschaftsduell', guideDuel: 'Lade einen Freund zu einer Live-Partie ein – ein Sieg bringt +1 Buch-Pass (bis zu 2 pro Tag), eine Niederlage kostet nichts. Großer Tisch: nur für Meister mit Münzen-Spielgeld.',
      guideBigTitle: '🔥 Großer Meistertisch', guideBig: 'Ein Tisch nur für Meister mit Münzen-Spielgeld. 1 Gratis-Buch-Pass → 10 Mio. Münzen (max. 3 pro Tag · kein Rückumtausch).',
      guideFlow: 'Wähle eine Stufe und tippe auf [🎮 Spiel starten], um das Spiel-Popup zu öffnen. Mit [✕ Schließen] während des Spiels kommst du ohne Umweg über die oberen Tabs direkt zur Spieleliste zurück.',
      guideLock: "Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto. Freunde einladen Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen. Teilen oder Aufrufen allein bringt keine Belohnung. Im Abo sind alle Spielstufen freigeschaltet.",
      curLevel: 'Stufe', goWinCeleb: 'Du hast die Partie gewonnen! 🎉', goAutoNote: 'Das Ergebnis stand fest, daher wurde automatisch gezählt.', goZoom: 'Brett vergrößern', goMoveUnit: 'Züge'
    },
    fr: {
      exit: '✕ Quitter', lobby: '← Aire de jeux', selectTitle: 'Choisir le niveau', entry: '🎮 Lancer le jeu', picked: 'Niveau choisi',
      guideTitle: 'Modes de jeu', guideAiTitle: '🤖 1 joueur contre l’IA',
      guideAi: 'Jouez dès votre tour. Si vous gagnez, vous montez petit à petit au niveau suivant. Tout est gratuit.',
      guideDuelTitle: '🤝 Duel amical 1:1', guideDuel: 'Invitez un ami à une partie en direct — une victoire rapporte +1 Pass Livre (jusqu’à 2 par jour), une défaite ne coûte rien. Grande table : réservée aux maîtres, jouée avec la monnaie de jeu.',
      guideBigTitle: '🔥 Grande table des maîtres', guideBig: 'Une table réservée aux maîtres, jouée avec la monnaie de jeu. 1 Pass Livre gratuit → 10 M de pièces (3 par jour max. · échange inverse impossible).',
      guideFlow: 'Choisissez un niveau et touchez [🎮 Lancer le jeu] pour ouvrir la fenêtre de jeu. Pendant la partie, [✕ Fermer] vous ramène directement à la liste des jeux, sans passer par les onglets du haut.',
      guideLock: "Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte. Inviter des amis Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez. Un simple partage ou une visite ne suffit pas. Avec un abonnement, tous les niveaux sont débloqués.",
      curLevel: 'Niveau', goWinCeleb: 'Vous avez gagné la partie ! 🎉', goAutoNote: 'Le résultat était acquis, le score a été compté automatiquement.', goZoom: 'Agrandir le plateau', goMoveUnit: 'coups'
    },
    es: {
      exit: '✕ Salir', lobby: '← Plaza de juegos', selectTitle: 'Elegir nivel', entry: '🎮 Entrar al juego', picked: 'Nivel elegido',
      guideTitle: 'Modos de juego', guideAiTitle: '🤖 1 jugador contra la IA',
      guideAi: 'Juega en cuanto sea tu turno. Si ganas, subes poco a poco al siguiente nivel. Todo es gratis.',
      guideDuelTitle: '🤝 Duelo amistoso 1:1', guideDuel: 'Invita a un amigo a una partida en vivo — si ganas, +1 Pase de Libro (hasta 2 al día); si pierdes, no pierdes nada. Mesa grande: solo para maestros, con moneda de juego.',
      guideBigTitle: '🔥 Gran mesa de maestros', guideBig: 'Una mesa solo para maestros, con moneda de juego. 1 Pase de Libro gratis → 10 millones de monedas (máx. 3 al día · sin canje inverso).',
      guideFlow: 'Elige un nivel y toca [🎮 Entrar al juego] para abrir la ventana del juego. Durante la partida, [✕ Cerrar] te devuelve directamente a la lista de juegos, sin tocar las pestañas de arriba.',
      guideLock: "Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta. Invita a tus amigos Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras. Compartir o visitar el enlace no da premios. Con la suscripción tienes acceso a todos los niveles de juego.",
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
    zh: { desc: '從18級到業餘5段，採用真實級位・段位體系。從初級到最高難度全部在正式19×19棋盤上，與擅長讀棋、死活、官子的AI對弈。', meta: '18級 → 業餘5段 · 22關卡 · 19×19' },
    de: { desc: 'Echte Kyu- und Dan-Ränge vom 18. Kyu bis zum Amateur-5-Dan. Jede Stufe, auch für Einsteiger, wird auf einem vollen 19×19-Go-Brett gegen eine KI gespielt, die Lesen, Leben und Tod sowie das Endspiel beherrscht.', meta: '18 Kyu → Amateur 5 Dan · 22 Stufen · 19×19' },
    fr: { desc: 'De vrais rangs kyu et dan, du 18 kyu à amateur 5 dan. Tous les niveaux, débutants compris, se jouent sur un vrai plateau de go 19×19 contre une IA qui sait lire, gérer vie et mort et jouer la fin de partie.', meta: '18 kyu → Amateur 5 dan · 22 niveaux · 19×19' },
    es: { desc: 'Rangos reales de kyu y dan, del 18 kyu a amateur 5 dan. Todos los niveles, incluso el inicial, se juegan en un tablero de go completo de 19×19 contra una IA que lee, resuelve vida y muerte y juega el final.', meta: '18 kyu → Amateur 5 dan · 22 niveles · 19×19' }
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
    ko: { win: '축하합니다! 이겼어요!', lose: '아쉬워요. 다음에 다시 도전해요!', draw: '막상막하! 팽팽했어요!' },
    en: { win: 'Congratulations! You win!', lose: 'Too bad. Try again next time!', draw: 'Neck and neck! What a match!' },
    ja: { win: 'おめでとうございます！勝ちました！', lose: '残念でした。また挑戦しましょう！', draw: '互角！大接戦でした！' },
    zh: { win: '恭喜！你贏了！', lose: '真可惜，下次再挑戰吧！', draw: '旗鼓相當！真精彩！' },
    de: { win: 'Gratulation! Du hast gewonnen!', lose: 'Schade. Versuch es beim nächsten Mal wieder!', draw: 'Kopf an Kopf! Was für ein Match!' },
    fr: { win: 'Félicitations ! Vous avez gagné !', lose: 'Dommage. Réessayez la prochaine fois !', draw: 'Égalité parfaite ! Quel match !' },
    es: { win: '¡Felicidades! ¡Has ganado!', lose: 'Qué pena. ¡Inténtalo de nuevo la próxima vez!', draw: '¡Parejos! ¡Qué partidazo!' }
  };
  /* 2026-12-23 — 모든 게임 공통: 승리/패배/무승부 목소리형 축하·위로·박수 팝 배지 (7개국) */
  var RESULT_CHEER = {
    ko: { win: ['대단해요! 완승!', '최고예요!', '신기록!'], lose: ['아이고, 아까워요! 다시 한 판!', '거의 다 왔는데!'], draw: ['막상막하! 팽팽했어요!'] },
    en: { win: ['Awesome! What a win!', 'You are the best!', 'New record!'], lose: ['Oh no, so close! One more round!', 'Almost had it!'], draw: ['Neck and neck! What a match!'] },
    ja: { win: ['すごい！完勝！', '最高です！', '新記録！'], lose: ['あー、惜しい！もう一回！', 'あと少しだった！'], draw: ['互角！大接戦でした！'] },
    zh: { win: ['太棒了！大獲全勝！', '你最厲害！', '新紀錄！'], lose: ['哎呀，好可惜！再來一局！', '就差一點點！'], draw: ['旗鼓相當！真精彩！'] },
    de: { win: ['Wow, ein klarer Sieg!', 'Spitze!', 'Neuer Rekord!'], lose: ['Oje, so knapp! Noch eine Runde!', 'Fast geschafft!'], draw: ['Kopf an Kopf! Was für ein Match!'] },
    fr: { win: ['Génial ! Victoire éclatante !', 'C’est le top !', 'Nouveau record !'], lose: ['Oh non, si près ! Encore une manche !', 'Presque réussi !'], draw: ['Égalité parfaite ! Quel match !'] },
    es: { win: ['¡Genial! ¡Victoria clara!', '¡Eres el mejor!', '¡Nuevo récord!'], lose: ['¡Ay, qué pena! ¡Otra ronda!', '¡Casi lo logras!'], draw: ['¡Parejos! ¡Qué partidazo!'] }
  };
  function showResultCheer(kind) {
    try {
      var lang = String(KP.lang || 'ko').toLowerCase();
      var set = (RESULT_CHEER[lang] || RESULT_CHEER.ko);
      var arr = set[kind] || set.win;
      var line = arr[Math.floor(Math.random() * arr.length)];
      var old = document.getElementById('kp-cheer'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var emo = kind === 'win' ? '🎉' : (kind === 'lose' ? '💪' : '🤝');
      var el = KP.h('div', { id: 'kp-cheer', class: 'kp-cheer kp-cheer--' + kind, 'data-kp-cheer': kind, 'aria-live': 'polite' }, [
        KP.h('span', { class: 'kp-cheer__emo', text: emo }),
        KP.h('span', { class: 'kp-cheer__txt', text: line })
      ]);
      document.body.appendChild(el);
      setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, 2600);
      return line;
    } catch (e) { return ''; }
  }
  KP.showResultCheer = showResultCheer;
  function resultLine(kind) {
    var r = RESULT_VOICE[KP.lang] || RESULT_VOICE.ko;
    return r[kind] || r.win;
  }
  KP.praiseWin = function (opts) {
    opts = opts || {};
    showResultCheer('win');
    var voiced = false;
    try { if (KP.voice && KP.voice.callout) voiced = !!KP.voice.callout('win', 'me', { text: KP.t('calloutWin') }); } catch (eV) {}
    try {
      if (KP.sfx) {
        KP.sfx.play('win');
        /* 승리 축하음 뒤에 실제 박수 '짝짝짝짝' + 현지어 축하 안내 */
        setTimeout(function () { try { KP.sfx.play('clap'); } catch (e) {} }, 480);

      }
    } catch (e) {}
  };
  KP.praiseLose = function () {
    showResultCheer('lose');
    var voiced = false;
    try { if (KP.voice && KP.voice.callout) voiced = !!KP.voice.callout('lose', 'opp', { text: KP.t('calloutLose') }); } catch (eV) {}
    try {
      if (KP.sfx) {
        KP.sfx.play('lose');

      }
    } catch (e) {}
  };
  KP.praiseDraw = function () {
    showResultCheer('draw');
    try {
      if (KP.sfx) {
        KP.sfx.play('clap');
        try { if (KP.voice) KP.voice.callout('draw', 'me', {text:KP.voice.gtext('draw')}); } catch (e) {}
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
    set: function (id, v) { try { localStorage.setItem(this.key(id), String(v)); } catch (e) {} },
    wins: function (id) {
      try {
        var data = JSON.parse(localStorage.getItem(this.key(id) + '_wins_v1') || 'null');
        if (data && Number.isInteger(data.prior) && data.prior >= 0 && Array.isArray(data.stages)) return data;
      } catch (e) {}
      return { prior: this.get(id), stages: [] };
    },
    markWin: function (id, stage) {
      var data = this.wins(id);
      if (stage >= data.prior && data.stages.indexOf(stage) < 0) data.stages.push(stage);
      try { localStorage.setItem(this.key(id) + '_wins_v1', JSON.stringify(data)); } catch (e) {}
    }
  };

  /* ---------- 타임어택 카운트다운 타이머 바 (마지막 5초 째깍 SFX · 시간 초과 콜백) ---------- */
  KP.raceTimer = function (opts) {
    var total = Math.max(1, Number(opts && opts.seconds) || 30);
    var ended = false, lastTickSec = -1, iv = 0, t0 = Date.now(), paused = false, pausedAt = 0, modalAt = 0;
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
    /* 2026-12-23 UX audit — pause()/resume(): 제시·피드백처럼 입력이 잠긴 동안 제한시간이 흐르지 않는다 */
    function pause() {
      if (ended || paused) return;
      var now = Date.now();
      if (modalAt) { t0 += now - modalAt; modalAt = 0; }   /* KORENART-GAMEPAUSE-20261224 — 모달 정지분 먼저 반영 */
      paused = true; pausedAt = now;
    }
    function resume() { if (ended || !paused) return; paused = false; t0 += Date.now() - pausedAt; lastTickSec = -1; step(); }
    function step() {
      if (ended || paused) return;
      /* KORENART-GAMEPAUSE-20261224 — 올인·구독·교환·설정 등 모달이 열려 있는 동안 제한시간 정지.
         __kpKeepAlive 로 모달 중에도 호출되어 열린 시각을 기록하고, 닫히면 그만큼 t0 를 민다. */
      if (typeof KP.anyModalOpen === 'function' && KP.anyModalOpen()) { if (!modalAt) modalAt = Date.now(); return; }
      if (modalAt) { t0 += Date.now() - modalAt; modalAt = 0; lastTickSec = -1; }
      var remain = total - (Date.now() - t0) / 1000;
      if (remain <= 0) {
        paint(0); stop();
        if (KP.sfx) KP.sfx.play('timeup');
        if (opts && opts.onTimeout) { try { opts.onTimeout(); } catch (e) {} }
        return;
      }
      paint(remain);
      var sec = Math.ceil(remain);
      if (sec <= 5 && sec !== lastTickSec) { lastTickSec = sec; if (KP.sfx) KP.sfx.play('tick', sec); }
    }
    step.__kpKeepAlive = true;
    paint(total);
    iv = setInterval(step, 100);
    return { el: bar, stop: stop, pause: pause, resume: resume, isPaused: function () { return paused; },
      remaining: function () { if (ended) return 0; var now = Date.now(); var eff = paused ? pausedAt : (modalAt ? modalAt : now); return Math.max(0, total - (eff - t0) / 1000); }, total: total };
  };

  /* ---------- 🎫 무료 열람권 (2026-12-23 Ticket Loop v2) ----------
     · 무료 열람권 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 100% 여는 티켓.
       (무광고는 단권 구매 · 월/연 구독(VIP) 전용)
     · 게임 보상 규칙: '단계별 첫 클리어 1회 한정 +1장 · 하루 최대 2장 상한'
       - 이미 받은 단계: ✓ 수령 완료 · 오늘 상한 도달: 오늘 보상 완료
     · 패배 시 열람권은 절대 차감하지 않는다 (게임머니만 증감).
     · VIP(ad_free) 구독자는 적립·사용 없이 '👑 VIP 무제한'. */
  KP.tickets = (function () {
    var KEY = '';
    var DAILY_CAP = 2;        /* 하루 게임 보상 상한 2장 */
    var STAGE_REWARD = 1;     /* 단계별 첫 클리어 +1장 */
    var REWARD = [1, 1, 1, 1, 1];
    function load() {
      var status = window.KPTicketLedger && window.KPTicketLedger.gameStatus();
      var granted = Object.create(null);
      if (status && Array.isArray(status.game_stages)) status.game_stages.forEach(function (row) {
        granted[stageKey(row.game, row.stage - 1)] = {r:row.granted ? 1 : 0};
      });
      return {count:total(), granted:granted, daily:{d:todayKey(),n:status && status.game_daily_used || 0}};
    }
    function todayKey() {
      try { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
      catch (e) { return ''; }
    }
    function storeUrl() { return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/'; }
    function isVip() { return !!(window.KTlLoop && window.KTlLoop.isVip()); }
    function total() { return window.KPTicketLedger ? window.KPTicketLedger.total() : 0; }
    function sharedRemaining() { return 0; }
    function dailyUsed() { return Math.max(0, Number(load().daily.n) || 0); }
    function refreshHeader(bump) {
      if (APP_MODE) return;   /* 앱 모드: 책 열람권 배지 숨김 */
      try {
        var n = total(), vip = isVip();
        if (typeof window !== 'undefined' && window.KTlLoop && window.KTlLoop.refreshBadges) window.KTlLoop.refreshBadges(bump);
        var els = document.querySelectorAll('[data-ticket-count]');
        var txt = vip ? KP.t('tkVipBadge') : KP.t('tkHeader', { n: n });
        for (var i = 0; i < els.length; i++) {
          els[i].textContent = txt;
          els[i].classList.toggle('has-tickets', !vip && n >= 1); /* 1장 이상이면 반짝이는 하이라이트로 시선 끌기 */
          els[i].classList.toggle('is-vip', vip);
          if (els[i].tagName === 'A') els[i].setAttribute('href', storeUrl());
          if (bump) { els[i].classList.remove('is-bump'); void els[i].offsetWidth; els[i].classList.add('is-bump'); }
        }
      } catch (e) {}
    }
    function stageKey(gameId, idx) { return 's:' + gameId + ':' + idx; }
    /* 단계 상태: 'got'(수령 완료) · 'cap'(오늘 보상 완료) · 'open'(첫 클리어 +1장 받을 수 있음) */
    function stageState(gameId, idx) {
      var o = load();
      var g = o.granted[stageKey(gameId, idx)];
      if (g) return (Number(g.r) >= 1) ? 'got' : 'cap';
      if ((Number(o.daily.n) || 0) >= DAILY_CAP) return 'cap';
      return 'open';
    }
    function stageChipText(gameId, idx) {
      var st = stageState(gameId, idx);
      return st === 'got' ? KP.t('tkStageGot') : (st === 'cap' ? KP.t('tkStageCap') : KP.t('tkStageChip'));
    }
    function refreshStageChips(gameId) {
      try {
        if (typeof document === 'undefined') return;
        var els = document.querySelectorAll('.stcell__tk[data-tk-game="' + gameId + '"]');
        for (var i = 0; i < els.length; i++) {
          var idx = parseInt(els[i].getAttribute('data-tk-stage') || '0', 10);
          var st = stageState(gameId, idx);
          els[i].className = 'stcell__tk is-' + st;
          els[i].setAttribute('data-tk-state', st);
          els[i].textContent = stageChipText(gameId, idx);
        }
      } catch (e) {}
    }
    function stageChipEl(gameId, idx) {
      /* PR#103 — 승리 조건(첫 클리어) 티켓 보상 폐지: 단계별 티켓 칩 제거 */
      return null;
    }
    /* 단계 첫 클리어 보상 — 1회 한정 +1장, 하루 최대 2장 */
    async function checkStage(gameId, stageIdx, attempt) {
      if (APP_MODE || !attempt) return null;
      var finish = await attempt;
      if (!finish) return null;
      var reply = await finish();
      if (!reply) return null;
      window.KPTicketLedger.refresh();
      if (!reply.granted || reply.duplicate) return null;
      refreshHeader(true);
      return {gameId:gameId, reward:1, capped:false, total:total(), stage:stageIdx, groupLabel:'', bonus:false, type:'stage'};
    }
    function checkGroup() { return null; }
    document.addEventListener('kp:tickets-changed', function () {
      var seen = Object.create(null);
      document.querySelectorAll('[data-tk-game]').forEach(function (el) {
        var game = el.getAttribute('data-tk-game');
        if (!seen[game]) { seen[game] = true; refreshStageChips(game); }
      });
    });
    function isGranted(gameId, idx) { return stageState(gameId, idx) === 'got'; }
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
    function banner(grant) {
      if (APP_MODE || !grant) return null;
      if (grant.capped) {
        return KP.h('div', { class: 'ticketbox ticketbox--cap', 'data-ticket-cap': '1', 'data-ticket-game': grant.gameId, 'data-ticket-stage': String(grant.stage) }, [
          KP.h('b', { class: 'ticketbox__title', text: '⏳ ' + KP.t('tkStageCap') }),
          KP.h('small', { class: 'ticketbox__note', text: KP.t('tkStageCapNote') })
        ]);
      }
      if (!grant.reward) return null;
      var title = KP.t('tkStageGrantTitle', { n: grant.reward });
      return KP.h('div', { class: 'ticketbox', 'data-ticket-grant': '1', 'data-ticket-game': grant.gameId, 'data-ticket-stage': String(grant.stage) }, [
        KP.h('b', { class: 'ticketbox__title', text: title }),
        KP.h('span', { class: 'ticketbox__total', 'data-ticket-total': '1', text: '🎫 ' + KP.t('tkGrantTotal', { n: total() }) }),
        KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), rel: 'noopener', 'data-ticket-cta': '1',
          onclick: function () { try { if (KP.track) KP.track('ticket_cta_click', { game_id: grant.gameId, stage: grant.stage + 1 }); } catch (e) {} } }, KP.t('tkGrantCta')),
        KP.h('small', { class: 'ticketbox__note', text: KP.t('tkGrantNote') }),
        pwaBlock(grant.gameId)
      ].filter(Boolean));
    }
    function grantEmailSignup() { return null; }
    /* 이메일 등록 보상 플로팅 배너(자동 사라짐) */
    function flash(grant) {
      if (APP_MODE) return null;
      try {
        var old = document.getElementById('kp-ticket-flash');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var box = KP.h('div', { id: 'kp-ticket-flash', class: 'ticketbox ticketbox--flash', 'data-ticket-flash': '1', role: 'status' }, [
          KP.h('button', { class: 'ticketbox__x', type: 'button', 'aria-label': KP.t('tkClose'), onclick: function () { if (box.parentNode) box.parentNode.removeChild(box); } }, '✕'),
          KP.h('b', { class: 'ticketbox__title', text: KP.t('tkEmailGrant') }),
          KP.h('span', { class: 'ticketbox__total', text: '🎫 ' + KP.t('tkGrantTotal', { n: grant.total }) }),
          KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-ticket-cta': '1' }, KP.t('tkGrantCta'))
        ]);
        document.body.appendChild(box);
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 9000);
        return box;
      } catch (e) { return null; }
    }
    /* 난이도 그룹 머리칩은 더 이상 '열람권 3장' 같은 옛 보상을 쓰지 않는다 — 단계별 칩(stageChipEl)만 사용 */
    function groupChip(gameId, g) { return null; }
    function add() { return false; }
    function spend() { return false; }
    return { KEY: KEY, REWARD: REWARD, DAILY_CAP: DAILY_CAP, STAGE_REWARD: STAGE_REWARD, load: load, total: total, sharedRemaining: sharedRemaining, isGranted: isGranted,
      checkStage: checkStage, checkGroup: checkGroup, stageState: stageState, stageChipText: stageChipText, stageChipEl: stageChipEl, refreshStageChips: refreshStageChips, dailyUsed: dailyUsed,
      banner: banner, groupChip: groupChip, storeUrl: storeUrl, grantEmailSignup: grantEmailSignup, flash: flash, refreshHeader: refreshHeader, pwaInstalled: pwaInstalled, add: add, spend: spend, isVip: isVip };
  })();

  // Local records belong only to this signed-out browser. Never copy them to an account.
  KP.stats = (function () {
    var API = window.KORENART_PLAY_STATS_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/play';
    var key = ('knplay_mystats_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang)), cache = Object.create(null), owner, epoch=0, pending, status;
    function token(){try{return localStorage.getItem('korenart_member_token_v1')||''}catch(_){return ''}}
    function totals(w,l){
      var a=w+l;
      return {attempts:a,wins:w,losses:l,win_rate:a?Math.round(1000*w/a)/10:0};
    }
    function valid(r){return r&&Number.isSafeInteger(r.wins)&&Number.isSafeInteger(r.losses)&&r.wins>=0&&r.losses>=0}
    function local(){
      try {var v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))cache=v;}catch(_){}
    }
    function sync(){
      var next=token();
      if(owner===next)return false;
      if(owner&&!next){try{localStorage.removeItem(key)}catch(_){}} owner=next;epoch++;pending=null;cache=Object.create(null);status=owner?'statLoading':'';
      if(!owner)local();
      return true;
    }
    function put(g,n,v){
      if(!valid(v)||!/^\w[\w-]+$/.test(g)||!Number.isInteger(n)||n<1)return;
      var k=g+':'+n;
      if(!cache[k]||cache[k].attempts<=v.wins+v.losses)cache[k]=totals(v.wins,v.losses);
    }
    function get(g,s){
      if(sync()&&owner)load();
      var v=cache[g+':'+(s+1)];
      return valid(v)?totals(v.wins,v.losses):totals(0,0);
    }
    function request(path,body){
      var init={cache:'no-store',headers:{Authorization:'Bearer '+owner}};
      if(body){init.method='POST';init.keepalive=true;init.headers['Content-Type']='application/json';init.body=JSON.stringify(body)}
      return fetch(API+path+'?lang='+encodeURIComponent(KP.lang),init).then(function(r){if(!r.ok)throw Error();return r.json()}).then(function(j){
        if(!j.ok||j.scope!=='member'||!Array.isArray(j.rows))throw Error();
        return j.rows.filter(function(row){return !row.lang || row.lang===KP.lang;});
      });
    }
    function load(force){
      sync();
      if(!owner){local();refreshUI();return Promise.resolve(cache)}
      if(pending)return pending;
      var version=epoch;
      pending=request('/mystats').then(function(rows){
        if(version!==epoch||owner!==token())return;
        rows.forEach(function(v){put(v.game_id,v.stage,v)});
        status='';
      }).catch(function(){if(version===epoch)status='statUnavailable'}).finally(function(){
        if(version===epoch){pending=null;refreshUI()}
      });
      return pending;
    }
    function record(g,s,result){
      if(result!=='win'&&result!=='loss')return get(g,s);
      var v=get(g,s),n=s+1,body={game_id:g,stage:n,result:result,lang:KP.lang},version=epoch;
      if(owner){
        body.event_id=crypto.randomUUID();
        status='statLoading';
        request('/stat',body).then(function(rows){
          if(version!==epoch||owner!==token())return;
          var row=rows[0];if(!valid(row)||row.game_id!==g||row.stage!==n)throw Error();
          put(g,n,row);status='';refreshUI();
        }).catch(function(){if(version===epoch){status='statUnavailable';refreshUI()}});
      }else{
        local();v=get(g,s);
        put(g,n,totals(v.wins+(result==='win'?1:0),v.losses+(result==='loss'?1:0)));
        try{localStorage.setItem(key,JSON.stringify(cache))}catch(_){}
        fetch(API+'/stat?lang='+encodeURIComponent(KP.lang),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),keepalive:true}).catch(function(){});
      }
      refreshUI();
      if(KP.track)KP.track('stage_result',body);
      return get(g,s);
    }
    function changed(){if(sync()){refreshUI();if(owner)load()}}
    document.addEventListener('km:member',changed);
    window.addEventListener('km:member',changed);
    window.addEventListener('pageshow',changed);
    window.addEventListener('storage',function(e){changed();if(!owner&&(!e.key||e.key===key)){cache=Object.create(null);local();refreshUI()}});
    function fmtPct(p){return String(p)}

    function vars(r) { return { a: r.attempts, w: r.wins, l: r.losses, p: fmtPct(r.win_rate) }; }
    function text(g, s0) { var r = get(g, s0); if(status)return KP.t(status); if (!r.attempts) return KP.t('statNone'); return KP.t('statLine', vars(r)); }
    function shortText(g, s0) { var r = get(g, s0); if(status)return KP.t(status); return KP.t('statShort', { a: r.attempts, w: r.wins }); }
    function resultText(g, s0) { var v=get(g,s0); return status ? KP.t(status) : KP.t('statResultLine',vars(v)); }
    function setEl(el) {
      var g = el.getAttribute('data-kp-stat'), s0 = parseInt(el.getAttribute('data-kp-stat-stage') || '1', 10) - 1;
      var mode = el.getAttribute('data-kp-stat-mode') || 'line';
      el.textContent = (mode === 'short') ? shortText(g, s0) : ((mode === 'result') ? resultText(g, s0) : text(g, s0));
    }
    function refreshUI() { var els = document.querySelectorAll('[data-kp-stat]'); for (var i = 0; i < els.length; i++) setEl(els[i]); }
    function box(g, s0) {
      var b = KP.h('b', { class: 'resultstats__v', 'data-kp-stat': g, 'data-kp-stat-stage': String(s0 + 1), 'data-kp-stat-mode': 'result', text: resultText(g, s0) });
      var kids = [KP.h('small', { class: 'resultstats__t', text: KP.t('statResultTitle') }), b];
      try {
        var tg = KP.targetWin.tierOf(g, s0);
        kids.push(KP.h('small', { class: 'resultstats__target', 'data-result-target': String(KP.targetWin.pct(tg)), text: KP.targetWin.resultText(tg) }));
      } catch (eTW2) {}
      return KP.h('div', { class: 'resultstats', 'data-kp-statbox': '1' }, kids);
    }
    return { load: load, record: record, get: get, text: text, shortText: shortText, resultText: resultText, refresh: refreshUI, box: box };
  })();

  /* ---------- 무료 잠금해제 게이트 (초반 2스테이지 자유 플레이 → 이메일 / AI 제휴 2단계 선택) ----------
     ① 이메일 미등록: '이메일 1초 등록 → 이 게임 끝까지 무료' + '피클(KO)/피클 AI(EN·JA·ZH) 무료 가입 → 전 게임 평생 무료'
     ② 이메일 등록됨(다른 게임에 재진입): 이메일 칸 없이 AI 무료 가입 선택지만
     · 회원 DB는 korenart.kr 스토어와 같은 Worker(/api/member)·같은 토큰 키(korenart_member_token_v1)를 그대로 쓴다.
     · 애드센스와는 완전히 분리: 이 잠금 창 안에는 AdSense 슬롯을 두지 않는다(제휴 추천만). */
  KP.gate = (function () {
    var FREE = 2;
    var SUB_DEFAULT = 'https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH';
    var K_TOKEN = 'korenart_member_token_v1', K_EMAIL = 'knplay_member_email_v1', K_REF = 'korenart_ref_code_v1';
    var K_GAMES=('knplay_unlocked_games_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang)), K_MISSION=('knplay_mission_pending_v3' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
    var K_PASS = ('knplay_allgames_pass_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang));   /* 설치 보상: 전 게임 10판 프리패스 {left, at} */

    var K_BREF = ('knplay_bonus_ref_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
    var API = (window.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member');
    var activeMission = null;
    var modal = null, pending = null, aiBtn = null, msg2 = null, listenersOn = false;
    var FB = {};














    function t(k, v) { var x = KP.t(k, v); if (x === k && FB[k]) { x = FB[k]; if (v) for (var q in v) x = x.split('{' + q + '}').join(v[q]); } return x; }
    function g(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function s(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function token() { return g(K_TOKEN); }
    function email() { return g(K_EMAIL); }
    var accessLabel='',accessKey='',grantedUntil=0,deadline=0,missionUsed=false,refCode='',expiryTimer;
    function applyAccess(tk,j) {
      if(!tk || tk!==token() || !Number(j.server_ms) || (j.lang && j.lang!==KP.lang))return;
      if(accessKey!==tk){ missionUsed=false;refCode=''; }
      accessKey=tk;
      refCode=j.referral_code||refCode;
      if(j.pickle_bonus)missionUsed=!!j.pickle_bonus.granted;
      var left=Math.max(0,Math.max(Number(j.game_until_ms)||0,Number(j.vip_until_ms)||0)-j.server_ms);
      accessLabel=Number(j.vip_until_ms)>j.server_ms?'':' · '+new Date(Number(j.game_until_ms)||0).toLocaleString(KP.lang==='zh'?'zh-TW':KP.lang,{dateStyle:'medium',timeStyle:'short'});grantedUntil=performance.now()+left;deadline=Date.now()+left;
      clearTimeout(expiryTimer);
      function update(){
        if(isAi()) expiryTimer=setTimeout(update,Math.min(2147483646,Math.max(1,grantedUntil-performance.now()+1)));
        renderUnlockBar();
        if(typeof window.__kpOnUnlock==='function') window.__kpOnUnlock();
      }
      update();
    }
    function isAi(){return !!accessKey&&accessKey===token()&&performance.now()<grantedUntil&&Date.now()<deadline;}
    document.addEventListener('km:member',function(){if(accessKey!==token()){accessKey='';refCode='';missionUsed=false;if(token())syncMe();else renderUnlockBar();}});
    window.addEventListener('focus',function(){if(!activeMission&&token())syncMe();});
    function unlockedGames() { try { var a = JSON.parse(g(K_GAMES) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
    function isRegistered() { return !!token(); }
    function gameEmailUnlocked(id) { return unlockedGames().indexOf(id) >= 0; }
    function isGameUnlocked(){return isAi()}
    function passLeft() { try { var o = JSON.parse(g(K_PASS) || '{}'); return Math.max(0, Number(o.left) || 0); } catch (e) { return 0; } }
    function usePass() { var n = passLeft(); if (n <= 0) return 0; n--; s(K_PASS, JSON.stringify({ left: n, at: Date.now() })); return n; }
    function refShared(){return false} function aiDone(){return accessKey===token() && missionUsed} function stage2Done(){return isAi()}


    function adFree() { try { return (typeof adFreeOn === 'function') && adFreeOn(); } catch (e) { return false; } }
    function appMode() { try { return window.GAMEOK_APP_MODE === true; } catch (e) { return false; } }
    function subUrl() {
      try { if (window.GAMEOK_APP_MODE === true) return ''; if (typeof window.KORENART_SUBSCRIBE_URL === 'string' && window.KORENART_SUBSCRIBE_URL) return window.KORENART_SUBSCRIBE_URL; } catch (e) {}
      return SUB_DEFAULT;
    }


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
    function stageLockBase(id,idx){return stageGroup(id,idx)>=3} function isStageLocked(id,idx){return stageLockBase(id,idx)&&!isAi()}











    function stageUnlocked(id, idx) { return !isStageLocked(id, idx); }
    function consumePass() {}












    function maskEmail(e) { if (!e || e.indexOf('@') < 0) return e || ''; var p = e.split('@'); return p[0].slice(0, 2) + '***@' + p[1]; }
    function apiPost(action, payload) {
      var body = JSON.stringify(Object.assign({ action: action, lang: KP.lang }, payload || {}));
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
        .then(function (r) { return r.text(); })
        .then(function (t2) { var j = null; try { j = JSON.parse(t2); } catch (e) {} if (!j || typeof j !== 'object') throw { code: 'SERVER_ERROR' }; if (j.ok === true) return j.data || {}; throw (j.error || { code: 'SERVER_ERROR' }); });
    }

    function completeAll(gameId,n){ if(n>0)KP.toast(t("gateMissionDone",{n:n}));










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
        if (first) { first.classList.toggle('is-done', isRegistered()); first.hidden = isRegistered(); try { first.style.display = isRegistered() ? 'none' : ''; } catch (eD) {} }
        var rb = modal.querySelector('[data-gate-ref]');
        if (rb) { rb.disabled = refShared(); rb.textContent = refShared() ? t('gateM2Done') : t('gateRefBtn'); }
        var ab = modal.querySelector('[data-gate-ai]');
        if(ab){ab.textContent=offerBtnText(curOffer); ab.hidden=aiDone()}
        if (msg2 && aiDone() && isRegistered() && !isAi()) msg2.textContent = t('gateM3Done');
        var play = modal.querySelector('[data-gate-play]'); if (play) play.hidden = !isRegistered();
      } catch (e) {}




    }
    var refSharing = false;
    function shareRefDone() {
      refSharing = false;

      KP.track('ref_share', { from: 'gate' });
      if (!isRegistered() && msg2) msg2.textContent = t('gateStage2Missing');
      refreshMission();
    }
    

    function shareRef() {
      if(refSharing)return;if(!token()){askForLogin();return} if(!refCode){syncMe();missionNotice(missionRetry);return} var url='https://korenart.kr/play/'+KP.lang+'/?ref='+encodeURIComponent(refCode);

      var text = t('gateM2ShareText');
      var payload = text + ' ' + url;
      try {
        if (navigator.share) {
          refSharing = true;
          try {
            navigator.share({ title: 'GAMEOK', text: text, url: url }).then(function () {
              shareRefDone();
            }).catch(function () { refSharing = false; });
            return;
          } catch (eS) { refSharing = false; }
        }
        if (KP.copyText) {
          refSharing = true;
        KP.copyText(payload,function(){KP.toast(t('gateM2Done'));});shareRefDone();










          return;
        }
      } catch (e) { refSharing = false; }
    }
    var missionLogin = { ko: '로그인한 뒤 미션을 시작해 주세요.', en: 'Sign in to start the mission.', ja: 'ログインしてからミッションを始めてください。', zh: '請先登入再開始任務。', de: 'Melde dich an, um die Mission zu starten.', fr: 'Connectez-vous pour commencer la mission.', es: 'Inicia sesión para empezar la misión.' };
    var missionRetry = { ko: '잠시 후 다시 시도해 주세요.', en: 'Please try again later.', ja: 'しばらくしてからもう一度お試しください。', zh: '請稍後再試。', de: 'Bitte versuche es später erneut.', fr: 'Veuillez réessayer plus tard.', es: 'Vuelve a intentarlo más tarde.' };
    function missionNotice(dict) {
      var text = dict[KP.lang] || dict.en;
      if (msg2) msg2.textContent = text;
      KP.toast(text);
    }
    function askForLogin() {
      missionNotice(missionLogin);
      try {
        if (window.KorenartMember && typeof window.KorenartMember.openSignup === 'function') { window.KorenartMember.openSignup({ from: 'ticket_login_gate' }); return; }
        if (!modal) openEmailSignup();
      } catch (e) {}
    }
    window.addEventListener('click', function (e) {
      if (token() || !e.target || !e.target.closest || !e.target.closest('a[data-gate-ai],a[data-nyang-funnel-mission]')) return;
      e.preventDefault();
      e.stopPropagation();
      askForLogin();
    }, true);
    var MISSION_PENDING_KEY = ('korenart_ai_mission_pending_v2' + '_' + KP.lang);
    var MISSION_WAIT_MS = 21500;   /* 내부 대기 기준 — 화면에 숫자 노출 금지(G31) */
    var MISSION_RETRY_CAP = 5;
    var MISSION_EARLY_TXT = {"ko":"아직 무료 회원가입이 완료되지 않은 것 같아요 — 가입을 마친 뒤 이 페이지로 다시 돌아와 주세요.","en":"It looks like free sign-up isn’t finished yet — please complete sign-up and come back to this page.","ja":"まだ無料会員登録が完了していないようです — 登録を終えてからこのページに戻ってきてください。","zh":"看來尚未完成免費註冊 — 請完成註冊後再回到本頁。","de":"Die kostenlose Registrierung scheint noch nicht abgeschlossen zu sein — schließen Sie die Anmeldung ab und kehren Sie dann auf diese Seite zurück.","fr":"L’inscription gratuite ne semble pas encore terminée — terminez-la puis revenez sur cette page.","es":"Parece que aún no terminaste el registro gratuito — complétalo y vuelve a esta página."};
    var missionBusy = false, missionRetryN = 0, missionRetryTimer = 0, missionNotifyAt = 0;
    function missionPendingRead() {
      var raw = '';
      try { raw = sessionStorage.getItem(MISSION_PENDING_KEY) || localStorage.getItem(MISSION_PENDING_KEY) || ''; } catch (e) {}
      if (!raw) { try { raw = localStorage.getItem(MISSION_PENDING_KEY) || ''; } catch (e1) {} }
      if (!raw) return null;
      try { var o = JSON.parse(raw); return (o && typeof o === 'object') ? o : null; } catch (e2) { return null; }
    }
    function missionPendingSave(o) {
      var raw = JSON.stringify(o);
      try { localStorage.setItem(MISSION_PENDING_KEY, raw); } catch (e) {}
      try { sessionStorage.setItem(MISSION_PENDING_KEY, raw); } catch (e1) {}
    }
    function missionPendingClear() {
      try { localStorage.removeItem(MISSION_PENDING_KEY); } catch (e) {}
      try { sessionStorage.removeItem(MISSION_PENDING_KEY); } catch (e1) {}
      try { sessionStorage.removeItem(K_MISSION); } catch (e2) {}
    }
    function requestReward(tk, action) {
      var url = new URL(API, location.href);
      url.pathname = action ? '/api/reward/mission_event' : '/api/reward/status';
      url.search = ''; url.hash = '';
      try { if (KP.lang) url.searchParams.set('lang', KP.lang); } catch (e0) {}
      var options = { method: action ? 'POST' : 'GET', redirect: 'error', cache: 'no-store', headers: { Authorization: 'Bearer ' + tk } };
      if (action) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify({ token: tk, source: 'ai_mission', action: action, lang: KP.lang });
        options.keepalive = true;
      }
      return fetch(url.href, options).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          if (!j || typeof j !== 'object') j = {};
          j.__status = r.status;
          if (!tk || token() !== tk) throw new Error('request');
          return j;
        });
      });
    }
    function refreshReward(tk) {
      return requestReward(tk, null).then(function (j) {
        if (j.ok !== true) { if (token() === tk) missionNotice(missionRetry); return; }
        if (token() !== tk || !Number.isSafeInteger(j.free_credits) || j.free_credits < 0) return; applyAccess(tk,j);
        var m = memberCached() || {};
        m.free_credits = j.free_credits;
        s('korenart_member_v1', JSON.stringify(m));
        if(window.KPTicketLedger&&KPTicketLedger.refresh)KPTicketLedger.refresh();
      }).catch(function () { if (token() === tk) missionNotice(missionRetry); });
    }
    function missionEarlyNotice() {
      var txt = MISSION_EARLY_TXT[KP.lang] || MISSION_EARLY_TXT.en || MISSION_EARLY_TXT.ko;
      try { if (msg2) msg2.textContent = txt; } catch (e) {}
      try { KP.toast(txt); } catch (e1) {}
    }
    function missionDone(j, wasGranted, o) {
      missionPendingClear();
      clearTimeout(missionRetryTimer); missionRetryTimer = 0; missionRetryN = 0; missionBusy = false;
      activeMission = null;
      if (o && o.offerId) offerMarkDone(o.offerId);
      var tk = token();
      if (!tk) return;
      refreshReward(tk).then(function () {
        if (token() !== tk || !isAi()) return;
        try { if (wasGranted) completeAll(o && o.gameId, j && j.credits); } catch (e) {}
        try { refreshMission(); } catch (e1) {}
        try { if (pending && o && pending.id === o.gameId) finish(true); } catch (e2) {}
      });
    }
    function missionRearm(o) {
      if (missionRetryN >= MISSION_RETRY_CAP) return;
      missionRetryN++;
      var now = Date.now(), tk = token();
      o.startedAt = now; o.at = now; o.started = false;
      missionPendingSave(o);
      if (tk) requestReward(tk, 'start').then(function (j) {
        if (!j || j.ok !== true) return;
        if (j.already === true) { missionDone(j, false, o); return; }
        if (j.started === true) { var cur = missionPendingRead(); if (cur && Number(cur.startedAt) === now) { cur.started = true; missionPendingSave(cur); } }
      }).catch(function () {});
      clearTimeout(missionRetryTimer);
      missionRetryTimer = setTimeout(function () { try { missionSettle(true); } catch (e) {} }, MISSION_WAIT_MS);
    }
    function missionSettle(force) {
      if (document.visibilityState === 'hidden' || missionBusy) return;
      var o = missionPendingRead(), tk = token();
      if (!o || !tk) return;
      if (!o.lang) o.lang = KP.lang || 'ko';
      if (Date.now() - Number(o.at || o.startedAt || 0) > 24 * 60 * 60 * 1000) { missionPendingClear(); return; }
      if (force !== true && missionNotifyAt && Date.now() - missionNotifyAt < 1500) return;
      missionBusy = true;
      requestReward(tk, 'return').then(function (j) {
        missionBusy = false;
        if (!j) return;
        if (j.__status === 401) { missionPendingClear(); return; }
        if (j.ok === true && (j.granted === true || j.already === true)) { missionDone(j, j.granted === true, o); return; }
        if (j.__status === 410 || j.code === 'EXPIRED' || (j.error && j.error.code === 'EXPIRED')) { missionPendingClear(); return; }
        if (j.__status === 400) return;
        /* 425 EARLY · 활성 start 없음 — 서버가 activity 행을 지우므로 start 재장전 + 자동 재확인 (키 유지) */
        missionNotifyAt = Date.now();
        missionEarlyNotice();
        missionRearm(o);
      }).catch(function () { missionBusy = false; });
    }
    function bindListeners() {
      if (listenersOn) return; listenersOn = true;
      document.addEventListener('visibilitychange', function () { if (!document.hidden) missionSettle(); });
      window.addEventListener('focus', function () { missionSettle(); });
      window.addEventListener('pageshow', function () { missionSettle(); });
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
        form, msg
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
            if (data && data.token) { s(K_TOKEN, data.token); s('knplay_token_v1', data.token); if(window.KorenartMember?.setSession) window.KorenartMember.setSession(data.token,data.member); if(window.KorenartPin6?.promptSetPin) window.KorenartPin6.promptSetPin(data.token,KP.lang); }
            s(K_EMAIL, em);
            try { if (g(K_REF)) localStorage.removeItem(K_REF);localStorage.removeItem('korenart_ref_v1'); } catch (e0) {}
            var gid = pending ? pending.id : '';
            syncMe();

            try { if (KP.tickets) { var tg1 = KP.tickets.grantEmailSignup(em); if (tg1) { KP.toast(KP.t('tkEmailGrant')); KP.tickets.flash(tg1); try { if (window.KP_CELEBRATE) window.KP_CELEBRATE.show({ kind: 'ticket', amount: 1, source: 'email' }); } catch (eCelE) {} } } } catch (e1) {}
            KP.track('email_signup', { from: 'play-gate', game_id: gid });

            KP.toast(KP.t('gateEmailOk'));
            onOk();
          })
          .catch(function (e) {
            btn.disabled = false; btn.textContent = KP.t('gateEmailBtn');
            msg.className = 'gate__msg gate__msg--err';
            if (e && e.code === 'EMAIL_EXISTS') {
              msg.textContent = ''; if(window.KorenartPin6?.openPad) window.KorenartPin6.openPad({mode:'login',email:em,lang:KP.lang,onDone:function(data){if(data?.token){s(K_TOKEN,data.token);s('knplay_token_v1',data.token);s(K_EMAIL,em);onOk();}}}); else if(window.KORENART_MASTER_FRAME)window.KORENART_MASTER_FRAME.openAuth('login',{email:em}); else msg.textContent=KP.t('gateEmailErr');
            } else {
              msg.textContent = KP.t('gateEmailErr');
            }
          });
      });
      return opt;
    }


    var OFFER_DONE_KEY = ('korenart_offer_done_v1' + '_' + KP.lang);
    var OFFER_DONE_TTL = 60 * 24 * 60 * 60 * 1000;
    var OFFER_PID_FALLBACK = { korenart: '101966186' };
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
    function offerBtnText(o) { return aiDone() ? t('gateM3Done') : KP.t('gateAi2Btn', { partner: (o && o.partner) || (KP.data.aiGate||{}).partner || 'AI' }); }
    function open(gameId, stageIdx, cb) {
      var gate = KP.data.aiGate || { partner: 'AI', url: '#' };
      var isPickle = (KP.lang === 'ko') || gate.mode === 'pickle';
      curOffer = isPickle ? null : offerPick(KP.lang, false);
      var partner = curOffer ? curOffer.partner : (gate.partner || 'AI');
      var gg = stageGroup(gameId, stageIdx);
      if (gg < 3) gg = 3;                 /* 잠긴 첫 그룹 = 고급(3) */
      var isExpert=true;
      var registered = isRegistered();
      if (modal) finish(false);
      pending = { id: gameId, stage: stageIdx, cb: cb, g: gg };
      var box = KP.h('div', { class: 'gate__box gate__box--v9', role: 'dialog', 'aria-modal': 'true' });
      box.setAttribute('data-gate-group', String(gg));
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      var mode = isExpert ? 'mission' : (registered ? 'advreg' : 'adv');

      box.appendChild(KP.h('h2', { class: 'gate__h', text: isExpert ? (registered ? t('gateMissionTitle') : t('gateMissionNewTitle')) : (registered ? t('gateAdvRegTitle') : t('gateAdvTitle')) }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: isExpert ? (registered ? t('gateMissionSub') : t('gateMissionNewSub')) : t('gateAdvSub') }));

      /* ① 이메일 등록 — 비로그인 상태에서만 입력 폼, 등록 완료면 ✓ 표시 */
      var opt1 = KP.h('section', { class: 'gate__optv gate__optv--mail' + (registered ? ' is-done' : ''), 'data-gate-opt': 'email' }, [
        KP.h('b', { class: 'gate__optvtitle', text: t('gateOpt1Title') }),

        KP.h('div', { class: 'gate__already', 'data-gate-already': '1', hidden: registered ? null : '' }, t('gateAlready'))
      ]);
      var ehost = KP.h('div', { class: 'gate__emailhost', 'data-gate-emailhost': '1' });
      if (registered) ehost.hidden = true;
      else ehost.appendChild(emailOption(function () {
        if (pending && pending.g >= 3) { refreshMission(); }
        else { finish(true); }
      }));
      opt1.appendChild(ehost);
      box.appendChild(opt1);


      msg2 = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' }, aiDone() ? t('gateM3Done') : '');
      var refBtn = KP.h('button', { class: 'btn btn--ghost gate__refbtn gate__refbtn--aux', type: 'button', 'data-gate-ref': '1', onclick: shareRef }, refShared() ? t('gateM2Done') : t('gateRefBtn'));
      aiBtn = KP.h('a', { class: 'btn btn--gold gate__aibtn gate__aibtn--main', href: curOffer ? curOffer.url : gate.url, target: '_blank', rel: curOffer ? 'sponsored noopener noreferrer' : 'sponsored noopener', 'data-kn-gate-ai': '1', 'data-gate-ai': '1' }, offerBtnText(curOffer));
      if (curOffer) { aiBtn.setAttribute('data-kp-offer-id', curOffer.id || ''); } aiBtn.hidden=aiDone();
      aiBtn.addEventListener('click', function (e) {
        if(aiDone()||!noteMissionClick(curOffer)){e.preventDefault();return;}
        msg2.textContent = curOffer ? KP.t('gateAiWaitNote', { partner: curOffer.partner }) : KP.t('gateAiWaitNote');
        if (curOffer) {
          /* standalone PWA 앱에서 외부 링크가 앱 창을 바꾸지 않도록 window.open(..., '_blank', 'noopener,noreferrer')
             · master-frame.mf5.js 캡처 핸들러가 이미 처리(defaultPrevented)했으면 중복으로 열지 않는다 */
          if (!(e && e.defaultPrevented)) {
            try {
              if (e && e.preventDefault) e.preventDefault();
              window.open(curOffer.url, '_blank', 'noopener,noreferrer,popup=yes,location=no,menubar=no,toolbar=no,status=no,resizable=yes,scrollbars=yes,width=560,height=760');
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
      apiPost('me',{token:tk}).then(function(d){if(d.member&&tk===token()){applyAccess(tk,d.member);if(token()===tk)refreshReward(tk)}}).catch(function(){});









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
       · ref   → 추천 코드 기억 → 이메일 등록(signup) 때 referred_by 로 전달 (친구 등록 시 추천인 +3장)
       worker 의 claimLinkFor/memberMagicLink/referralLinkOf 가 de/fr/es 를 /play/<lang>/ 로 보내므로 여기서 받는다. */
    function consumeMailLink() {
      try {
        var q = new URLSearchParams(location.search);
        var magic = q.get('magic') || '';
        var claim = q.get('claim') || '';
        var ref = q.get('ref') || '';
        if (ref && !magic && !claim) {
          if (ref !== 'friend') { try { s(K_REF, String(ref).trim().toUpperCase());s('korenart_ref_v1',JSON.stringify({code:ref.toUpperCase(),at:Date.now()})); } catch (e) {} }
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
            syncMe();




          }
          try { KP.toast(KP.t('gateEmailOk')); } catch (e) {}
          try { renderKeepBar(); renderUnlockBar(); } catch (e) {}
        }).catch(function () {
          try { KP.toast(KP.t('gateEmailErr')); } catch (e) {}
        });
      } catch (e) {}
    }
    function checkReturn() {
      var tk = token();
      if (tk && missionPendingRead()) {
        bindListeners();
        missionSettle();
        return;
      }
      if (isAi() || adFree()) return;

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
      var logged=isRegistered(),mission=aiDone();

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

    function noteMissionClick(offer) {
      var tk = token();
      if (!tk) { askForLogin(); return false; }
      if (missionBusy) return false;
      var now = Date.now();
      var o = { lang: KP.lang || 'ko', startedAt: now, at: now, started: false, offerId: (offer && offer.id) || '', gameId: pending ? pending.id : '' };
      missionPendingSave(o);
      missionRetryN = 0; missionNotifyAt = 0; clearTimeout(missionRetryTimer); missionRetryTimer = 0;
      bindListeners();
      requestReward(tk, 'start').then(function (j) {
        if (token() !== tk || !j || j.ok !== true) { if (j && j.__status === 401) missionPendingClear(); return; }
        if (j.already === true) { missionDone(j, false, o); return; }
        if (j.started === true) { var cur = missionPendingRead(); if (cur && Number(cur.startedAt) === now) { cur.started = true; missionPendingSave(cur); } }
      }).catch(function () {});
      KP.track('offer_click', { partner: (offer && offer.partner) || '', id: o.offerId, from: 'funnel' });
      return true;
    }

    return { FREE: FREE, open: open, openEmailKeep: openEmailKeep, absorbToken: absorbToken, finish: finish, isAi: isAi, expiryLabel:function(){return accessLabel}, isRegistered: isRegistered, isStageLocked: isStageLocked, isGameUnlocked: isGameUnlocked, endingSoon: function(){ return isAi() && !adFree() && deadline > 0 && (deadline - Date.now()) <= 86400000; }, freeStages: function () { return FREE; }, stageGroup: stageGroup, stageUnlocked: stageUnlocked, isStageLockBase: stageLockBase, unlockGame: syncMe, unlockAll: syncMe, syncMe: syncMe, checkReturn: checkReturn, email: email, token: token, passLeft: passLeft, usePass: usePass, consumePass: consumePass, refShared: refShared, aiDone: aiDone, stage2Done: stage2Done, ticketFunnel: ticketFunnel, openEmailSignup: openEmailSignup, noteMissionClick: noteMissionClick };
  })();

  /* ---------- 광고 (AdSense, 타이머 새로고침 없음 · 사용자 동작으로 뷰 전환할 때만 새 슬롯) ---------- */
  var AD_CLIENT = 'ca-pub-5399070090279363';
  var AD_SLOT = '2322607975';
  /* ::KP_INSTALL_REWARD_20261223:: 24h 광고 없음 체험 — 광고·제휴 렌더 결정에만 사용. 유료 VIP(adFreeOn)와 분리 */
  function trialAdFreeOn() { try { return !!(window.KPAdTrial && window.KPAdTrial.active()); } catch (e) { return false; } }
  function adFreeOn() {
    try {
      if (window.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1') return true;
      if (localStorage.getItem('korenart_adfree_v1') === '1') return true;
      var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
      /* 2026-12-23 — korenart.kr 회원 객체(korenart_member_v1)의 무광고 구독도 같은 VIP 로 인정 */
      var mm = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
      if (mm) {
        if (mm.ad_free === true) return true;
        if (mm.ad_free !== false && mm.ad_free_until) { var tt = Date.parse(mm.ad_free_until); if (isFinite(tt) && tt > Date.now()) return true; }
      }
    } catch (e) {}
    return false;
  }
  KP.ads = { count: 0, isAdFree: adFreeOn, setAdFree: function (v) { try { localStorage.setItem('knplay_adfree_v1', v ? '1' : '0'); } catch (e) {} } };
  function skipGameAds() {
    try {
      return !!(APP_MODE || adFreeOn() || trialAdFreeOn() ||
        (window.KPInline && KPInline.hidden && KPInline.hidden()) ||
        (window.KPV15 && (KPV15.isPaid() || KPV15.isTrial())) ||
        document.documentElement.matches('.kn-adfree,.kp-adfree-trial,.mz-adfree,.kpv15-paid,.kpv15-trial'));
    } catch (_) { return true; }
  }
  KP.renderAd = function (host) {
    if(host&&host.id==='hub-ad-top')return;
    if (!host || !/^(hub-ad|hub-ad-top)$/.test(host.id) || !host.closest('#hub')) return;
    function retire() {
      if (host.__cancelAd) host.__cancelAd();
      host.removeAttribute('role');
      host.removeAttribute('aria-label');
      host.setAttribute('data-mz-state','collapsed');
      KP.clear(host);
    }
    function adFallback() {
      mounted.disconnect();
      if (skipGameAds() || !host.isConnected || document.body.matches('.playing,.detail-open')) { retire(); return; }
      KP.clear(host);
      host.removeAttribute('role');
      host.removeAttribute('aria-label');
      try { if (window.KPV15 && window.KPV15.partner) window.KPV15.partner(host,0); } catch (_) {}
      if (!host.firstElementChild && window.KPInline) window.KPInline.mount(host,null,'ai','hub-fallback-'+host.id);
      host.setAttribute('data-mz-state',host.firstElementChild?'fallback':'collapsed');
    }
    if (skipGameAds()) { retire(); return; }
    if (host.querySelector('[data-round-partner],[data-kp-inline]')) return;
    var provider=window.KPV15 || window.KPDisplay;
    if (!provider || !provider.request || !playBreaksReady || host.__kpQueued ||
        host.querySelector('ins.adsbygoogle') || host.closest('[hidden]') ||
        document.body.matches('.playing,.detail-open')) return;
    if (!affInVisibleArea(host)) return;
    var label=KP.t('adLabel');
    var ins=document.createElement('ins');
    ins.style.display='block';
    ins.dataset.adClient=AD_CLIENT;
    ins.dataset.adSlot=AD_SLOT;
    ins.dataset.adFormat='horizontal';
    ins.dataset.fullWidthResponsive='false';
    host.setAttribute('data-mz-state','pending');
    host.setAttribute('role','region');
    host.setAttribute('aria-label',label);
    host.appendChild(KP.h('span',{class:'adlbl',text:label,'aria-hidden':'true'}));
    var mounted=new MutationObserver(function () {
      if (ins.parentNode===host) host.setAttribute('data-ad-count',String(++KP.ads.count));
      mounted.disconnect();
    });
    mounted.observe(host,{childList:true});
    try {
      provider.request(host,ins,skipGameAds,function (ok) {
        if (!ok) { adFallback(); return; }
        host.setAttribute('data-mz-state','filled');
      });
    } catch (_) { mounted.disconnect(); adFallback(); }
  };

  var playBreaksReady = false, detailBreakKind = '';
  var adTurn=0;
  function rText(){
    return ({
      ko:'자주 찾는 게임|광고|AI 정밀 인생 리포트|반려친구 간식팩|멈춤|나가기|지금 바로|잔고에 맞는 방|방으로 이동|판돈이 부족해요',
      en:'Recent & popular|Ad|AI life guidance|Pet treats|Pause|Exit|Play now|Within your balance|Join table|Insufficient balance',
      ja:'よく遊ぶゲーム|広告|AI 自己分析レポート|ペットのおやつ|停止|退出|今すぐ|残高で遊べる部屋|部屋へ移動|残高が足りません',
      zh:'常玩與熱門遊戲|廣告|AI 深度自我探索報告|寵物點心包|暫停|離開|立即開始|餘額可玩的房間|進入房間|餘額不足',
      de:'Zuletzt gespielt & beliebt|Anzeige|KI-Reflexionsbericht|Tierleckerlis|Pause|Verlassen|Jetzt spielen|Verfügbarer Einsatz|Zum Tisch|Guthaben zu gering',
      fr:'Jeux récents et populaires|Publicité|Rapport IA de réflexion|Friandises pour animaux|Pause|Quitter|Jouer|Mise accessible|Changer de table|Solde insuffisant',
      es:'Recientes y populares|Anuncio|Informe de reflexión con IA|Premios para mascotas|Pausa|Salir|Jugar ya|Apuesta disponible|Ir a la mesa|Saldo insuficiente'
    }[KP.lang]).split('|');
  }
  // Rotating house links are inserted after the game opens. Keep
  // navigation in a separate tab without touching external ad frames.
  function separateAd(ev) {
    var a=ev.target.closest && ev.target.closest('#gv-ad-top a[href], #gameview .kp-r-ad a[href], #gameview a[data-kp-promo], #gameview .kp-inline a[href]');
    if(!a || !/^https?:$/.test(a.protocol))return;
    if(ev.defaultPrevented || (ev.type==='auxclick' && ev.button!==1))return;
    ev.preventDefault(); // The shared navigation handler rewrites internal _blank links.
    window.open(a.href,'_blank','noopener,noreferrer');
  }
  window.addEventListener('click',separateAd,true);
  window.addEventListener('auxclick',separateAd,true);
  function houseSlot(place){
    var t=rText(),pet=place==='round'&&adTurn++%2;
    return KP.h('aside',{class:'kp-r-ad kp-r-'+place},[
      KP.h('small',{text:t[1]}), KP.h('a',{href:pet?'/pet/'+KP.lang+'/':'/play/fortune/'+KP.lang+'/consult/',text:t[pet?3:2]})
    ]);
  }
  function quickGames(){
    var hub=document.getElementById('hub');
    if(!hub||!KP.nyang||!Object.keys(KP.games).length)return;
    var section=hub.querySelector('.kp-quick');
    if(!section){
      section=KP.h('section',{class:'kp-quick'});
      hub.prepend(section);
      ['.hero','#recent-favs'].forEach(function(q){var el=document.querySelector('body>'+q);if(el)hub.appendChild(el);});
    }
    var t=rText(), cards=KP.h('div',{class:'kp-six'});
    KP.clear(section);
    section.appendChild(KP.h('div',{class:'kp-quick-head'},[KP.h('strong',{text:t[0]}),KP.h('span',{text:'🪙 '+KP.nyang.fmt(KP.nyang.total())})]));
    if(!skipGameAds())section.appendChild(houseSlot('top'));
    var seen=new Set();
    favRead().concat(['hwatu','chess','gomoku','solitaire','mahjong','sudoku','g2048'],Object.keys(KP.games)).forEach(function(id){
      if(seen.size>=6||seen.has(id)||!KP.games[id])return;
      var card=hubCard(id);if(!card)return;
      var title=card.querySelector('.gcard__title');
      if(!title)return;
      seen.add(id);
      var ico=card.querySelector('.gcard__ico');
      cards.appendChild(KP.h('button',{type:'button',onclick:function(){card.click();}},[
        KP.h('span',{'aria-hidden':'true',text:ico&&ico.textContent.trim()||'🎮'}),KP.h('b',{text:title.textContent})
      ]));
    });
    section.appendChild(cards);
    /* F-10 2026-12-30: 효과음 토글(#sfxbtn)을 [자주 찾는 게임] 머리줄 오른쪽(🪙 칩 옆)에 다시 붙인다 (nyang 변경 때마다 머리줄이 다시 그려지므로) */
    try { if (KP.sfx && KP.sfx.mountQuickHead) KP.sfx.mountQuickHead(section); } catch (eSfx) {}
  }
  function startQuick(){
    quickGames();
    var cats=document.getElementById('hub-cats');
    if(cats && cats.querySelector('[data-hub-cat]')){
      var select=KP.h('select',{class:'kp-r-category','aria-label':cats.getAttribute('aria-label')});
      var tabs=Array.from(cats.querySelectorAll('[data-hub-cat]'));
      tabs.forEach(function(tab,i){select.appendChild(KP.h('option',{value:String(i),text:tab.textContent.trim()}));});
      function sync(){select.selectedIndex=Math.max(0,tabs.findIndex(function(tab){return tab.getAttribute('aria-selected')==='true';}));}
      select.onchange=function(){tabs[select.selectedIndex].click();};
      cats.after(select);sync();
      new MutationObserver(sync).observe(cats,{attributes:true,subtree:true,attributeFilter:['aria-selected']});
    }
    if(KP.nyang)KP.nyang.onChange(quickGames);
    new MutationObserver(function(){var s=document.querySelector('.kp-quick');if(s && !!s.querySelector('.kp-r-ad')===skipGameAds())quickGames();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startQuick,{once:true});else setTimeout(startQuick,0);
  window.addEventListener('load',quickGames,{once:true});
  // A result stays open until the player chooses what to do.
  var KP_ROUND_TXT = {
    ko: { next: '다음 판 시작', confirm: '정산 확인 후 나가기', exit: '✕ 나가기', poor: '잔고가 부족해요', move: '방으로 이동' },
    en: { next: 'Start next round', confirm: 'Confirm and exit', exit: '✕ Exit', poor: 'Not enough coins', move: 'Join table' },
    ja: { next: '次の局を始める', confirm: '結果を確認して退出', exit: '✕ やめる', poor: '残高が足りません', move: '部屋へ移動' },
    zh: { next: '開始下一局', confirm: '確認結算並離開', exit: '✕ 離開', poor: '餘額不足', move: '進入房間' },
    de: { next: 'Nächste Runde starten', confirm: 'Bestätigen und verlassen', exit: '✕ Beenden', poor: 'Guthaben zu gering', move: 'Zum Tisch' },
    fr: { next: 'Lancer la manche suivante', confirm: 'Confirmer et quitter', exit: '✕ Quitter', poor: 'Solde insuffisant', move: 'Changer de table' },
    es: { next: 'Empezar la siguiente ronda', confirm: 'Confirmar y salir', exit: '✕ Salir', poor: 'Saldo insuficiente', move: 'Ir a la mesa' }
  };
  function roundTxt() { return KP_ROUND_TXT[String(KP.lang || 'ko').toLowerCase()] || KP_ROUND_TXT.ko; }
  function roundPartner(box,ctx){
    if(!ctx || ctx.duel)return; // Live matches have their own rematch controls.
    var T=roundTxt(), owner=KP.cur, ctr=box.querySelector('.ctrls');
    if(!ctr)return;
    var group=KP.h('div',{class:'kp-r-actions','data-kp-roundnext':'1'});
    var btns=KP.h('div',{class:'kp-r-btns'});
    function current(){return owner && owner===KP.cur && owner.activeRound===ctx && box.isConnected;}
    function button(label,cls,action,fn){
      btns.appendChild(KP.h('button',{type:'button',class:'btn '+cls,'data-kp-round-btn':action,
        onclick:function(){if(current())fn();}},label));
    }
    function can(n){return APP_MODE||!KP.room||!KP.nyang||KP.nyang.bal()>=KP.room.minStake(ctx.id,n);}
    function go(n){if(can(n))kpNextChecked(ctx,n);else render();}
    var lastMode;
    function render(){
      var reserved=KP.room && KP.room.leaveAfter();
      var waiting=KP.duel && KP.duel.waitingNow && KP.duel.waitingNow();
      var retry=waiting || box.getAttribute('data-result-kind') || ctx.stage+1>=ctx.stageCount;
      var n=retry ? ctx.stage : ctx.stage+1;
      var mode=reserved?'exit':can(n)?'play':'poor';
      if(mode===lastMode && mode!=='poor')return;
      lastMode=mode;
      KP.clear(group);KP.clear(btns);
      if(!reserved && !can(n)){
        var alt=KP.room.highestAffordable(ctx.id);
        group.appendChild(KP.h('strong',{text:alt?T.poor+' · '+alt.label:T.poor}));
        if(alt)button(KP.nyang.fmt(alt.stake)+' · '+T.move,'kp-r-skip','go-alt',function(){go(alt.stage);});
        else button(KP.t('nyangExchangeShort'),'','exchange',function(){KP.nyang.openExchange(ctx.id);});
      }else if(!reserved){
        button(retry && KP.leaveGuard.kindOf(ctx.id)!=='reserve' ? KP.t('again') : T.next,'kp-r-skip','next',function(){go(n);});
      }
      button(reserved?T.confirm:T.exit,reserved?'kp-r-skip':'kp-r-exit','exit',function(){KP.exitGame(true);});
      group.appendChild(btns);
    }
    ctr.querySelectorAll('[data-kn-again],[data-kn-next],.result__close').forEach(function(e){e.remove();});
    if(!skipGameAds())box.insertBefore(houseSlot('round'),ctr);
    box.insertBefore(group,ctr);
    render();
    group.refreshFunds=function(){if(current())render();};
  }

  function placePlayBreak(parent, before, slot, kind) {
    if (!parent) return;
    if (before) {
      if (before.previousElementSibling && before.previousElementSibling.matches('[data-play-break],.kp-inline,[data-kp-inline]')) return;
    } else if (parent.querySelector('[data-play-break],.kp-inline,[data-kp-inline]')) return;
    if (parent.clientWidth < 240) kind = 'ai';
    var box = window.KPInline.mount(parent, before, kind, 'play-' + slot);
    if (box) box.setAttribute('data-play-break', slot);
  }
  function syncPlayBreaks() {
    if (!playBreaksReady) return;
    try {
      if (skipGameAds()) {
        document.querySelectorAll('[data-round-partner]').forEach(function(el){el.remove();});
        if (window.KPInline && window.KPInline.update) window.KPInline.update();
        document.querySelectorAll('[data-play-break]').forEach(function (box) { if (box.__cancelAd) box.__cancelAd(); box.remove(); });
        return;
      }
      if (!window.KPInline || typeof window.KPInline.mount !== 'function' || document.body.classList.contains('playing')) return;
      var hub = document.getElementById('hub');
      if (hub && !hub.hidden) {
        KP.renderAd(document.getElementById('hub-ad-top'));
        KP.renderAd(document.getElementById('hub-ad'));
      }
      if (hub && !hub.hidden && hub.getAttribute('data-hub-view') === 'summary') {
        var grid = document.getElementById('hub-games-grid');
        var groups = grid && grid.querySelectorAll('section.hcat:not([hidden])');
        if (groups) {
        for (var j = 1; j < groups.length; j++) {
          placePlayBreak(grid, groups[j], 'categories-' + j, j % 2 ? 'ai' : 'ad');
        }
      }
      }
      var info = document.getElementById('gamedetail');
      if (info && !info.hidden && document.body.classList.contains('detail-open') && info.querySelector('.gd-stages')) {
        var rules=info.querySelector('.gd-intro-toggle')||info.querySelector('.gd-stages');
        if(rules && detail && !info.querySelector('[data-play-break]')){
          placePlayBreak(rules.parentNode,rules,'rules-'+detail.id,'ad');
          var unit=info.querySelector('[data-play-break]');
          if(unit)unit.style.cssText='margin:26px auto 30px;min-height:104px;max-width:100%;width:100%;box-sizing:border-box';
        }
      }
    } catch (ignore) {}
  }
  function enablePlayBreaks() {
    playBreaksReady = true;
    syncPlayBreaks();
  }
  if (document.readyState === 'complete') enablePlayBreaks();
  else document.addEventListener('DOMContentLoaded', enablePlayBreaks, {once:true});
  window.addEventListener('load', enablePlayBreaks, {once:true});
  function refreshGameAds() {
    syncPlayBreaks();
    if (!skipGameAds()) return;
    KP.renderAff();
    ['hub-ad','hub-ad-top'].forEach(function (id) { KP.renderAd(document.getElementById(id)); });
  }
  document.addEventListener('km:member', refreshGameAds);
  document.addEventListener('kp:adfree', refreshGameAds);
  window.addEventListener('storage', refreshGameAds);
  window.addEventListener('pageshow', refreshGameAds);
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
      KP.h('span', { class: 'affbox__tag', text: (function () { var v = KP.t('partnerLabel'); if (v !== 'partnerLabel') return v; var D = { ko: '제휴 서비스', en: 'PARTNER SERVICE', ja: '提携サービス', zh: '合作服務', de: 'PARTNERSERVICE', fr: 'SERVICE PARTENAIRE', es: 'SERVICIO ASOCIADO' }; return D[KP.lang] || D.en; })() }),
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
    if (KP.lang === 'zh' || !list.length || skipGameAds()) {
      for (var z = 0; z < slots.length; z++) { KP.clear(slots[z]); slots[z].style.display = 'none'; }
      return;
    }
    /* 2026-12-22: 보이는 슬롯끼리 같은 제휴 카드가 중복되지 않도록 — 카드가 모자라면 남는 슬롯은 숨김 */
    var used = {};
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot.closest('#gameview')) continue;
      var vis = affInVisibleArea(slot);
      if (!vis) continue;
      var pick = -1;
      for (var k = 0; k < list.length; k++) {
        var cand = (affIdx + i + k) % list.length;
        if (vis && used[affKey(list[cand], cand)]) continue;
        pick = cand; break;
      }
      if (pick < 0) { KP.clear(slot); slot.style.display = 'none'; slot.removeAttribute('data-aff-idx'); slot.removeAttribute('data-aff-id'); continue; }
      var item = list[pick];
      if (vis) used[affKey(item, pick)] = 1;
      if (slot.getAttribute('data-aff-idx')===String(pick) && slot.firstElementChild) continue;
      KP.clear(slot);
      slot.style.display = '';
      slot.appendChild(affCard(item));
      slot.setAttribute('data-aff-idx', String(pick));
      slot.setAttribute('data-aff-id', item.id || '');
    }
  };
  KP.nextAff = function () {};
  function stopPlayAff() {
    var h=document.getElementById('gv-playaff');
    if (h) { h.hidden=true; KP.clear(h); }
  }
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
  KP.startPlayAff = stopPlayAff;
  KP.stopPlayAff = stopPlayAff;

  /* ---------- 토스트 ---------- */
  var toastTimer = 0, hubNoticeTimer = 0;
  function toastCloseLabel(opts) {
    return String((opts && opts.closeLabel) || (KP.T && (KP.T.gateClose || KP.T.tkClose)) || '×');
  }
  function hubNoticeAllowed() {
    try {
      if (document.body.classList.contains('playing') || document.body.classList.contains('detail-open')) return false;
      var hub = document.getElementById('hub');
      return !!(hub && !hub.hidden);
    } catch (e) { return false; }
  }
  /* F-08 2026-12-30: 허브에서 냥 지급 안내(첫 방문 선물·출석·복귀 보너스, tone:'nyang')는 화면 하단 고정 토스트로 띄우면
     게임 카드와 [이 분류 모두 보기] 버튼을 가린다. 허브 흐름 안에 끼워 넣는 안내 띠(#hub-notice)로 보여 겹침 0 — 닫기 X는 44×44 고정. */
  KP.hubNotice = function (msg, opts) {
    opts = opts || {};
    var hub = document.getElementById('hub');
    if (!hub) return null;
    var n = document.getElementById('hub-notice');
    if (!n) {
      n = KP.h('div', { id: 'hub-notice', class: 'hubnotice', role: 'status', 'aria-live': 'polite' });
      var nav = null;
      try { nav = hub.querySelector(':scope > nav.topnav'); } catch (eNav) {}
      hub.insertBefore(n, nav ? nav.nextSibling : hub.firstChild);
    }
    var ms = Math.max(1500, Math.min(15000, Number(opts.ms) || 4800));
    n.innerHTML = '';
    n.appendChild(KP.h('span', { class: 'hubnotice__msg', text: msg == null ? '' : String(msg) }));
    var xb = KP.h('button', { type: 'button', class: 'hubnotice__x', 'aria-label': toastCloseLabel(opts) }, '×');
    n.appendChild(xb);
    n.hidden = false;
    n.setAttribute('data-toast-ms', String(ms));
    clearTimeout(hubNoticeTimer);
    var hide = function () { n.hidden = true; };
    xb.addEventListener('click', hide);
    hubNoticeTimer = setTimeout(hide, ms);
    return n;
  };
  KP.toast = function (msg, opts) {

    opts = opts || {};
    var ms = Math.max(1500, Math.min(15000, Number(opts.ms) || 2600));
    if (opts.tone === 'nyang' && hubNoticeAllowed()) { KP.hubNotice(msg, { ms: ms, closeLabel: opts.closeLabel }); return; }
    var el = document.getElementById('toast');
    if (!el) { el = KP.h('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.appendChild(el); }
    el.innerHTML = '';
    el.appendChild(KP.h('span', { class: 'toast__msg', text: msg == null ? '' : String(msg) }));
    var xb = KP.h('button', { type: 'button', class: 'toast__x', 'aria-label': toastCloseLabel(opts) }, '×');
    el.appendChild(xb);
    el.setAttribute('data-toast-ms', String(ms));
    el.setAttribute('data-toast-tone', String(opts.tone || ''));
    /* 2026-12-30 PR #103AE addendum — 게임 중 '나가기' 안내(tone:'leave')는 상단 헤더(.gv-top) 바로 아래에 띄워 내 손패를 가리지 않는다.
       (게임을 막 나가면 body.detail-open 의 `#toast{bottom:...!important}` 규칙이 아래를 다시 잡으므로 bottom:auto 를 !important 로 고정) */
    try {
      if (opts.tone === 'leave') {
        var leaveTop = document.querySelector('#gameview:not([hidden]) .gv-top');
        if (leaveTop) {
          var leaveRect = leaveTop.getBoundingClientRect();
          el.style.setProperty('top', Math.max(8, Math.round(leaveRect.bottom + 6)) + 'px');
          el.style.setProperty('bottom', 'auto', 'important');
        } else { el.style.removeProperty('top'); el.style.removeProperty('bottom'); }
      } else { el.style.removeProperty('top'); el.style.removeProperty('bottom'); }
    } catch (eToastPos) {}
    el.hidden = false;
    clearTimeout(toastTimer);
    var hide = function () { el.hidden = true; };
    xb.addEventListener('click', hide);
    toastTimer = setTimeout(hide, ms);
  };

  /* ---------- 뷰 전환 ---------- */
  function hubEl() { return document.getElementById('hub'); }
  function gvEl() { return document.getElementById('gameview'); }
  function closeWinPop() { try { var o = document.getElementById('go-winpop'); if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) {} }
  KP.showHub = function () {
    var wasDetail = false; try { wasDetail = !!(document.body && document.body.classList && document.body.classList.contains('detail-open')); } catch (eWas) {}
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur) KP.cur.activeRound = null;
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff();
    closeWinPop();
    KP.cur = null;
    detail = null;
    document.body.classList.remove('playing');
    if(wasDetail && history.state && history.state.kpgd) history.back();
    document.body.classList.remove('detail-open');
    var de = document.getElementById('gamedetail'); if (de) de.hidden = true;
    gvEl().hidden = true;
    hubEl().hidden = false;
    syncPlayBreaks();
    try { if (window.KP.room && KP.room.renderHubVip) KP.room.renderHubVip(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    KP.renderAff();
    renderKeepBar(); renderUnlockBar();
    try { renderRecBar(); renderFavBar(); } catch (e) {}
    try { renderResumeBar(); } catch (e) {}
    if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
    /* 게임 중 보류된 서비스워커 새로고침이 있으면 게임을 나온 지금 반영한다(게임 중 튕김 방지) */
    try { if (KP.__kpSwFlushReload) KP.__kpSwFlushReload(wasDetail ? 'detail-close' : 'hub'); } catch (e) {}
  };
  /* 2026-12-24 Wave 9 #70777 — 게임 상세(급수·모드 선택) 화면 닫기 → 허브 복귀 전용. 상세를 완전히 벗어날 때만 보류된 SW 업데이트를 반영한다 */
  function pushDetail() {
    try { if (!(history.state && history.state.kpgd)) history.pushState({kpgd:1}, '', location.href); } catch(e) {}
  }
  window.addEventListener('popstate', function () {
    if (document.body.classList.contains('detail-open') && !document.body.classList.contains('playing')) KP.showHub();
    else if (rulesHost) closeRulesSheet();
  });
  KP.closeDetail = function () { KP.showHub(); };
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
    if (KP.cur) KP.cur.activeRound = null;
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
    /* 2026-12-23 UX 감사 — de·fr·es 현지 스토어(/store/{de,fr,es}/)가 있으므로 7개국 모두 현지 스토어로 연결 */
    var storeUrl = 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/';
    var libHint = '';
    var top = KP.h('div', { class: 'gd-top' });
    var back = KP.h('button', { class: 'btn btn--ghost gd-back', type: 'button', 'data-gd-back': '1', onclick: function () { KP.closeDetail(); } }, KP.u('lobby'));
    var title = KP.h('div', { class: 'gd-title', id: 'gd-title' });
    var lib = KP.h('a', { class: 'gd-link gd-link--lib', href: storeUrl, rel: 'noopener', hreflang: libHint ? 'en' : null, 'data-library-link': '1' }, '📚 ' + KP.t('navLibrary') + libHint);
    var tkt = KP.h('a', { class: 'gd-link gd-tickets', href: storeUrl, rel: 'noopener', 'data-ticket-count': '1', 'data-ticket-link': '1' }, KP.t('tkHeader', { n: 0 }));
    top.appendChild(back); top.appendChild(title);
    if (!APP_MODE) { top.appendChild(lib); top.appendChild(tkt); }   /* 2026-12-23 UX 감사 — de·fr·es 도 현지 스토어 링크 노출 */
    var sheet = KP.h('div', { class: 'gd-sheet' }, [
      top,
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
    /* PR#103E · #100318 — 잔고 부족이면 입장 전에 기존 잔고 부족 안내 패널(자동 난이도 매칭·다른 게임 하기)을 거친다 */
    try {
      if (!KP.appMode && KP.room && KP.room.minStake && KP.nyang) {
        var __mn0 = KP.room.minStake(detail.id, detail.stage) || 1;
        if (KP.nyang.bal() < __mn0) { KP.room.openAllIn(detail.id, detail.stage, (KP.room.bigFor && KP.room.bigFor(detail.id)) ? 'big' : 'all'); return; }
      }
    } catch (eEB) {}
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
    /* 2026-12-23 — 게임 상세 제목 바로 아래: 실제 D1 평점 배지 (⭐ 평점 (N건) · 리뷰 보기 → / 0건이면 첫 리뷰 남기기 →) */
    var revSlug0 = 'gameok-' + (GAME_SLUG[detail.id] || detail.id);
    var gdRevRow = KP.h('div', { class: 'gd-revrow', 'data-gd-revrow': '1' });
    try {
      if (KP.reviews && typeof KP.reviews.badge === 'function') {
        var gdBadge = KP.reviews.badge(revSlug0, { onGo: function (rl) {
          /* 2026-12-23 HOTFIX(#22) — 숨김(display:none) 대상에게 스크롤하지 않도록 reviews.js 의 공통 go() 에 위임 */
          try { if (KP.reviews && typeof KP.reviews.go === 'function' && KP.reviews.go(rl)) return; } catch (eGO1) {}
          try {
            var gdHost = document.getElementById('gd-reviews');
            if (gdHost) {
              if (KP.reviews && KP.reviews.set) KP.reviews.set(rl);
              try { gdHost.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (eSC) { gdHost.scrollIntoView(); }
            }
          } catch (eGO) {}
        } });
        if (gdBadge) gdRevRow.appendChild(gdBadge);
      }
    } catch (eRB) {}
    body.appendChild(gdRevRow);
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

    try { var __grb = KP.gameRuleBox ? KP.gameRuleBox(detail.id, detail.stage) : null; if (__grb) intro.appendChild(__grb); } catch (eGRB) {}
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
    var table = KP.stageTable(detail.id, detail.stage, function (idx) { pickDetailStage(idx); }, cleared - 1, { open: true, wins: KP.progress.wins(detail.id) });
    body.appendChild(KP.h('section', { class: 'gd-stages', 'aria-label': KP.u('selectTitle') }, [
      KP.h('h2', { class: 'gd-h2', text: '🏅 ' + KP.u('selectTitle') }),
      learnEasyButton(detail.id),
      table
    ]));
    /* 선택한 급수 + [게임 입장] */
    var picked = KP.stageName(detail.id, detail.stage) || KP.stageLabel(detail.id, detail.stage) || '';

    try {
      if (!APP_MODE && KP.nyang && KP.room && KP.room.minStake) {
        var __bE = KP.nyang.bal(), __mE = KP.room.minStake(detail.id, detail.stage) || 1, __okE = __bE >= __mE;
        var __affE = KP.room.highestAffordable ? KP.room.highestAffordable(detail.id) : null;
        var __bkE = [
          KP.h('span', { class: 'gd-stakebar__bal', 'data-gd-stake-bal': '1', text: KP.t('stakeBalNow', { bal: KP.nyang.fmt(__bE) }) }),
          KP.h('span', { class: 'gd-stakebar__req', 'data-gd-stake-req': '1', text: __okE ? KP.t('stakeOkForStage') : KP.t('stakeNeedMore', { min: KP.nyang.fmt(__mE), diff: KP.nyang.fmt(Math.max(0, __mE - __bE)) }) })
        ];
        if (!__okE && __affE) __bkE.push(KP.h('button', { class: 'btn btn--primary btn--sm gd-stakebar__go', type: 'button', 'data-short-play-lower': '1', onclick: function () { /* PR#103E · #100318 — 계산 없이 잔고에 맞는 판으로 즉시 자동 입장 */ try { KP.track && KP.track('short_stake_play_lower', { game_id: detail.id || '', stage: __affE.stage, g: __affE.g, from: 'detail_stakebar' }); } catch (eSl0) {} KP.openGame(detail.id, __affE.stage); } }, KP.t('shortStakePlayLower', { label: __affE.label, stake: KP.nyang.fmt(__affE.stake) })));
        if (!__okE) __bkE.push(KP.h('p', { class: 'gd-stakebar__hint', 'data-gd-stake-hint': '1', text: __affE ? KP.t('stakePickLowerHint', { label: __affE.label }) : KP.t('shortStakeNone') }));
        body.appendChild(KP.h('div', { class: 'gd-stakebar', 'data-gd-stakebar': '1', 'data-need': String(__mE), 'data-gd-stake-ok': __okE ? '1' : '0' }, __bkE));
      }
    } catch (eGSB3) {}
    body.appendChild(KP.h('div', { class: 'gd-enterbar', 'data-gd-enterbar': '1' }, [
      KP.h('div', { class: 'gd-picked' }, [KP.h('small', { text: KP.u('picked') }), KP.h('b', { id: 'gd-picked-label', 'data-gd-picked': '1', text: picked }), KP.h('span', { class: 'gd-picked__win', 'data-gd-targetwin': '1', 'data-target-win': String(KP.targetWin.pctForGame(detail.id, detail.stage)), text: KP.targetWin.shortText(KP.targetWin.tierOf(detail.id, detail.stage)), title: KP.targetWin.noteText() })]),
      KP.h('button', { class: 'btn btn--primary gd-enterbtn', type: 'button', 'data-gd-enter': '1', onclick: enterFromDetail }, KP.u('entry'))
    ]));
    try { if (KP.stats && KP.stats.refresh) KP.stats.refresh(); } catch (e) {}
    /* 2026-12-23 — 이 게임 전체 리뷰 목록(rvbox)을 상세 화면 아래에 함께 보여 준다 — [리뷰 보기 →] 가 여기로 이동 */
    try {
      var gdRevHost = KP.h('div', { id: 'gd-reviews', class: 'rvhost', 'data-gd-reviews': '1' });
      body.appendChild(gdRevHost);
      if (KP.reviews && typeof KP.reviews.set === 'function') KP.reviews.set(revSlug0);
    } catch (eRV2) {}
    syncPlayBreaks();
  }
  KP.openDetail = function (id, stageOpt) {
    if (appBlockedId(id) || (id === 'hwatu' && !KP.data.hwatu)) return;
    var def = KP.games[id]; if (!def) return;
    applyGoData();
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur) KP.cur.activeRound = null;
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff(); closeWinPop(); KP.cur = null;
    document.body.classList.remove('playing');
    var gv = gvEl(); if (gv) gv.hidden = true;
    var total = def.stages.length, saved = KP.progress.get(id);
    var __lgd = null; try { __lgd = lastGameGet(); } catch (eLGD) {}
    var st = (stageOpt != null) ? stageOpt : ((__lgd && __lgd.id === id && __lgd.stage != null) ? Number(__lgd.stage) : Math.min(saved, total - 1));
    if (st < 0 || st >= total) st = 0;
    if (KP.gate && KP.gate.isStageLocked(id, st)) st = 0;
    detail = { id: id, stage: st };
    pushDetail();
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
  var MOLE_TEXT = {
    ko: {
      levels: '{n}단계', last: '최종 도전', points: '{n}점', time: '{n}초', accuracy: '정확도 {p}%',
      whack: ['45초 안에 목표 점수를 채우세요.', '두더지는 1점, 황금 두더지는 3점이에요. 폭탄을 누르면 1점이 깎이지만 0점 아래로 내려가지는 않아요.'],
      rhythmwhack: ['20초 안에 두더지가 나타난 칸을 눌러 목표 점수를 채우세요.', '세 번 연속 맞힐 때마다 콤보 버튼으로 3점을 더 받을 수 있어요. 놓치거나 잘못 누르면 연속 기록이 끊겨요. 보너스는 정확도에 포함되지 않아요.']
    },
    en: {
      levels: '{n} stages', last: 'Final challenge', points: '{n} pts', time: '{n} s', accuracy: 'Accuracy {p}%',
      whack: ['Reach the target score in 45 seconds.', 'A mole earns 1 point and a golden mole earns 3. A bomb costs 1 point, down to a minimum of zero.'],
      rhythmwhack: ['Tap the square with the mole to reach the target score in 20 seconds.', 'Every 3 hits in a row let you tap Combo for 3 extra points. A miss or wrong tap breaks the streak. Bonus points do not count toward accuracy.']
    },
    ja: {
      levels: '全{n}ステージ', last: '最終チャレンジ', points: '{n}点', time: '{n}秒', accuracy: '命中率 {p}%',
      whack: ['45秒以内に目標点に達するとクリアです。', '普通のモグラは1点、金のモグラは3点です。爆弾をたたくと1点減りますが、0点未満にはなりません。'],
      rhythmwhack: ['モグラが出たマスをタップして、20秒以内に目標点を取りましょう。', '3回連続で当てるたびにコンボボタンで3点加算できます。見逃しや押し間違いで連続記録は途切れます。ボーナスは命中率に含まれません。']
    },
    zh: {
      levels: '共 {n} 關', last: '最終挑戰', points: '{n} 分', time: '{n} 秒', accuracy: '命中率 {p}%',
      whack: ['在 45 秒內達到目標分數。', '普通地鼠得 1 分，黃金地鼠得 3 分。點到炸彈扣 1 分，最低為 0 分。'],
      rhythmwhack: ['點選地鼠出現的格子，在 20 秒內達到目標分數。', '每連續命中 3 次，就可按連擊按鈕加 3 分。漏打或按錯會中斷連擊。加分不計入命中率。']
    },
    de: {
      levels: '{n} Stufen', last: 'Finale', points: '{n} Pkt.', time: '{n} s', accuracy: 'Trefferquote {p} %',
      whack: ['Erreiche in 45 Sekunden die Zielpunktzahl.', 'Ein Maulwurf bringt 1 Punkt, ein goldener 3. Eine Bombe kostet 1 Punkt. Der Punktestand fällt nie unter null.'],
      rhythmwhack: ['Tippe auf das Feld mit dem Maulwurf und erreiche in 20 Sekunden die Zielpunktzahl.', 'Für je 3 Treffer in Folge kannst du mit der Kombotaste 3 Zusatzpunkte holen. Ein Fehltipp oder ein verpasster Treffer beendet die Serie. Bonuspunkte zählen nicht zur Trefferquote.']
    },
    fr: {
      levels: '{n} niveaux', last: 'Défi final', points: '{n} pts', time: '{n} s', accuracy: 'Précision {p} %',
      whack: ['Atteignez le score cible en 45 secondes.', 'Une taupe rapporte 1 point et une taupe dorée en rapporte 3. Une bombe retire 1 point, sans descendre sous zéro.'],
      rhythmwhack: ['Touchez la case de la taupe pour atteindre le score cible en 20 secondes.', 'Après chaque série de 3 touches réussies, appuyez sur Combo pour gagner 3 points. Une taupe manquée ou une erreur interrompt la série. Le bonus ne compte pas dans la précision.']
    },
    es: {
      levels: '{n} niveles', last: 'Desafío final', points: '{n} pts', time: '{n} s', accuracy: 'Precisión {p} %',
      whack: ['Alcanza la puntuación objetivo en 45 segundos.', 'Un topo vale 1 punto y uno dorado vale 3. Una bomba resta 1 punto, sin bajar de cero.'],
      rhythmwhack: ['Toca la casilla del topo para alcanzar la puntuación objetivo en 20 segundos.', 'Por cada 3 aciertos seguidos puedes pulsar Combo para sumar 3 puntos. Un error o dejar escapar un topo rompe la racha. La precisión no incluye los puntos extra.']
    }
  };
  function syncMoleStages(id, def, meta) {
    var text = MOLE_TEXT[KP.lang] || MOLE_TEXT.en, rules = text[id];
    var arcade = id === 'whack', levels = def.stages, old = meta.stages;
    if (!levels || !levels.length || !old.length || !meta.groups.length) return;
    function target(row) { return arcade ? row.t : row.target; }
    function fmt(key, value) { return text[key].replace('{n}', String(value)); }
    var seconds = fmt('time', arcade ? levels[0].sec : 20);
    var score = fmt('points', '{h}/{t}');
    meta.stages = levels.map(function (row, index) {
      var stage = old[index] || {g:meta.groups.length - 1, label:text.last};
      var side = arcade ? row.s : 3;
      stage.sub = side + '×' + side + ' · ' + fmt('points', target(row)) + ' · ' + seconds;
      return stage;
    });
    meta.groups.forEach(function (group, index) {
      var rows = levels.filter(function (_, i) { return meta.stages[i].g === index; });
      if (rows.length) group.sub = fmt('points', target(rows[0]) + '–' + target(rows[rows.length - 1])) + ' · ' + seconds;
    });
    var translated = QUICK_RULES[KP.lang] || (QUICK_RULES[KP.lang] = {});
    translated[id] = rules.join(' ');
    KP.GAME_RULES[id] = { how:rules[0], tip:rules[1] };
    if (arcade) {
      KP.T.wk_status = '🐹 +1   🌟 +3   💣 −1';
      KP.T.wk_goal = score;
      KP.T.wk_winSub = score;
      KP.T.wk_timeSub = score;
    } else {
      KP.T.rw_prompt = rules[0];
      KP.T.rw_chip = text.accuracy + ' · ' + score;
      KP.T.rw_winSub = text.accuracy + ' · ' + fmt('points', '{h}');
      KP.T.rw_loseSub = text.accuracy;
    }
    var card = document.querySelector('#hub-games-grid [data-game="' + id + '"]');
    if (card) {
      var desc = card.querySelector('.gcard__desc'), summary = card.querySelector('.gcard__meta');
      if (desc) desc.textContent = rules[0];
      if (summary) summary.textContent = fmt('levels', levels.length) + ' · ' + fmt('points', target(levels[0]) + '–' + target(levels[levels.length - 1]));
    }
  }
  function fillStageDescriptions(id, def) {
    var meta = KP.data.stageMeta && KP.data.stageMeta[id];
    if (!meta || !Array.isArray(meta.stages)) return;
    if (id === 'whack' || id === 'rhythmwhack') return syncMoleStages(id, def, meta);
    meta.stages.forEach(function (stage, index) {
      if (!stage || typeof stage.sub !== 'string' || stage.sub.indexOf('%d') < 0) return;
      var cfg = (def.stages || [])[index] || {}, values = [];
      if (id === 'othello') values = [cfg.d];
      else if (id === 'connect2' || id === 'flow' || id === 'peg') values = [cfg.k];
      else if (id === 'memory') values = [cfg.c * cfg.r / 2, cfg.t];
      else if (id === 'eqmaker') {
        var data = KP.data.v6puz && KP.data.v6puz.eqmaker;
        var puzzles = data && data[index] && data[index].puzzles;
        if (Array.isArray(puzzles) && puzzles.length && puzzles.every(function (p) {
          return p && Array.isArray(p.nums) && p.nums.length === puzzles[0].nums.length;
        })) values = [puzzles[0].nums.length];
      }
      var pos = 0;
      var sub = stage.sub.replace(/%d/g, function () {
        var n = values[pos++];
        return Number.isInteger(n) && n > 0 ? String(n) : '%d';
      });
      stage.sub = sub.indexOf('%d') < 0 ? sub : sub.split(/\s*[·・]\s*/).filter(function (part) {
        return part.indexOf('%d') < 0;
      }).join(' · ');
    });
  }
  KP.register = function (id, def) {
    KP.games[id] = def;
    fillStageDescriptions(id, def);
  };
  KP.cur = null;

  KP.setStage = function (n) {
    var c = KP.cur; if (!c || !c.def) return;
    var total = c.def.stages.length;
    if (n < 0) n = 0; if (n > total - 1) n = total - 1;
    if (KP.gate && KP.gate.isStageLocked(c.id, n)) {
      /* 초반 자유 스테이지 이후 → 2단계 선택형 무료 잠금해제 관문 */
      var owner = c.activeRound;
      KP.gate.open(c.id, n, function () { if (c === KP.cur && owner === c.activeRound) KP.setStage(n); });
      return;
    }
    if (KP.gate) KP.gate.consumePass(c.id, n);
    c.stage = n;
    if (detail && detail.id === c.id) detail.stage = n;
    try { lastGameSet(c.id, n); } catch (eLast) {}
    try {
      if (window.innerWidth < 700) {
        var tb = document.querySelector('.stagetable__body'), tg = document.querySelector('[data-kn-table-toggle]');
        if (tb && !tb.hidden) { tb.hidden = true; if (tg) { tg.textContent = KP.t('stageTableShow'); tg.setAttribute('aria-expanded', 'false'); } }
      }
    } catch (e) {}
    KP.renderGame();
  };
  KP.openGame = function (id, stageOpt) {
    if (appBlockedId(id) || (id === 'hwatu' && !KP.data.hwatu)) return;
    try { KP._curGameEnded = false; document.body.removeAttribute('data-kp-game-ended'); } catch (eEnd1) {}
    var def = KP.games[id];
    if (!def) return;
    try { favAdd(id); } catch (eFav) {}
    applyGoData();
    var saved = KP.progress.get(id);
    var total = def.stages.length;
    var st = (stageOpt != null) ? stageOpt : Math.min(saved, total - 1);
    if (st < 0 || st >= total) st = 0;
    if (KP.gate && KP.gate.isStageLocked(id, st)) st = 0;
    try { lastGameSet(id, st); } catch (eLast) {}
    /* 팝업 뒤(배경)에 급수 선택 화면을 항상 깔아 둔다 — [✕ 나가기]로 닫으면 이 화면으로 복귀 */
    if (!detail || detail.id !== id) {
      detail = { id: id, stage: st };
      document.body.classList.add('detail-open');
      hubEl().hidden = true;
      renderDetail();
    } else {
      detail.stage = st;
    }
    if (KP.cur) {
      KP.cur.activeRound = null;
      if (KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} }
    }
    KP.cur = { id: id, def: def, stage: st, cleanup: null };
    enterGameView();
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

  /* ---------- 2026-12-23 AI 설계 목표 승률 (5단계 투명 표시) ----------
     실제 사용자 통계가 아닌 난이도 설계 목표치 — 입문 90% · 초급 70% · 중급 45% · 고급 20% · 최고 난이도 5%.
     실제 기록(도전/성공/실패)은 KP.stats 가 그대로 factual 하게 표시하고, 이 값은 「목표 승률」이라고 명시한다. */
  KP.targetWin = (function () {
    var PCT = [85, 52, 50, 32, 16];   /* 2026-12-28 PR#103 밸런스: 입문 85 · 초급 52(EV −0.012×판돈) · 중급 50 · 고급 32 · 초고수 16 — 실제 통계 아님(AI 설계 목표) */
    var TWIN = {
      ko: { pill: '🎯 목표 승률 ≈ {p}%', short: '🎯 목표 승률 ≈ {p}%', note: '※ 실제 사용자 통계가 아닌 AI 설계 목표 승률입니다', result: '🎯 AI 설계 목표 승률 ≈ {p}%' },
      en: { pill: '🎯 Target win rate ≈ {p}%', short: '🎯 Target win rate ≈ {p}%', note: '※ AI design-target win rate (not live user stats)', result: '🎯 AI design-target win rate ≈ {p}%' },
      ja: { pill: '🎯 目標勝率 約{p}%', short: '🎯 目標勝率 約{p}%', note: '※ 実際のユーザー統計ではなくAI設計の目標勝率です', result: '🎯 AI設計の目標勝率 約{p}%' },
      zh: { pill: '🎯 目標勝率 約 {p}%', short: '🎯 目標勝率 約 {p}%', note: '※ 非實際玩家統計，為 AI 難度設計的目標勝率', result: '🎯 AI 設計目標勝率 約 {p}%' },
      de: { pill: '🎯 Ziel-Siegquote ≈ {p} %', short: '🎯 Ziel-Siegquote ≈ {p} %', note: '※ KI-Design-Ziel-Siegquote – keine echte Spielerstatistik', result: '🎯 KI-Design-Ziel-Siegquote ≈ {p} %' },
      fr: { pill: '🎯 Taux cible ≈ {p} %', short: '🎯 Taux cible ≈ {p} %', note: '※ Taux de victoire cible conçu par l’IA – pas de statistiques réelles', result: '🎯 Taux de victoire cible IA ≈ {p} %' },
      es: { pill: '🎯 Tasa objetivo ≈ {p} %', short: '🎯 Tasa objetivo ≈ {p} %', note: '※ Tasa de victoria objetivo diseñada por la IA, no estadísticas reales', result: '🎯 Tasa de victoria objetivo IA ≈ {p} %' }
    };
    function d() { return TWIN[String(KP.lang || 'ko').toLowerCase()] || TWIN.ko; }
    function fill(s, p) { return String(s).split('{p}').join(String(p)); }
    function pct(g) { g = Number(g); return (g >= 0 && g <= 4) ? PCT[g] : PCT[0]; }
    function tierOf(gameId, idx) {
      try {
        var m = KP.stageMeta && KP.stageMeta(gameId);
        var st = m && m.stages && m.stages[idx];
        if (st && st.g != null) return Number(st.g) || 0;
      } catch (e) {}
      idx = Number(idx) || 0;
      return idx <= 2 ? 0 : (idx <= 4 ? 1 : (idx <= 6 ? 2 : (idx <= 8 ? 3 : 4)));
    }
    function pctForGame(gameId, idx) { return pct(tierOf(gameId, idx)); }
    return {
      PCT: PCT, pct: pct, tierOf: tierOf, pctForGame: pctForGame,
      pillText: function (g) { return fill(d().pill, pct(g)); },
      shortText: function (g) { return fill(d().short, pct(g)); },
      noteText: function () { return d().note; },
      resultText: function (g) { return fill(d().result, pct(g)); },
      pill: function (g, cls) { return KP.h('span', { class: 'twinpill' + (cls ? ' ' + cls : ''), 'data-target-win': String(pct(g)), text: fill(d().pill, pct(g)) }); },
      note: function () { return KP.h('p', { class: 'twinnote stagetable__note', 'data-target-note': '1', text: d().note }); }
    };
  })();


  KP.GAME_RULES = {
    "go": { how: "집(영역)을 더 많이 차지한 쪽이 이겨요.", tip: "패(자리 되돌리기)와 자충은 금지, 계가하기로 점수를 세요." },
    "crossword": { how: "가로·세로 힌트에 맞는 낱말을 모두 채우면 이겨요.", tip: "칸을 누르고 글자를 골라 채우며, 확인 버튼으로 맞힌 칸을 검사해요." },
    "gomoku": { how: "가로·세로·대각선으로 5개 이상 먼저 이으면 이겨요.", tip: "자유룰 적용(흑·백 모두 3·3 · 4·4 · 6목 이상 허용) — 6목 이상도 그대로 승리예요." },
    "janggi": { how: "상대 왕(장)을 잡거나 외통수로 가두면 이겨요.", tip: "포는 한 개를 건너뛰어 잡고, 궁은 궁성 안에서만 움직여요." },
    "shogi": { how: "상대 왕(옥장)을 외통수로 가두면 이겨요.", tip: "잡은 말은 손패에 두고 다시 놓을 수 있으며, 승격하면 금장이 돼요." },
    "chess": { how: "상대 왕을 체크메이트하면 이겨요.", tip: "캐슬링·앙파상·승격이 있고, 스테일메이트와 반복은 무승부예요." },
    "xiangqi": { how: "상대 장(將)을 외통수로 가두면 이겨요.", tip: "장은 강(궁)을 넘지 못하고, 포는 한 개를 건너뛰어 잡아요." },
    "checkers": { how: "상대 말을 모두 잡거나 움직이지 못하게 하면 이겨요.", tip: "잡을 수 있는 말은 반드시 잡아야 해요." },
    "sudoku": { how: "빈 칸에 1~9를 채워 모든 행·열·상자에 겹치지 않게 하면 이겨요.", tip: "먼저 빈 칸을 누르고 숫자를 골라요." },
    "wordle": { how: "뜻을 보고 3글자 낱말을 정해진 횟수 안에 맞히면 이겨요.", tip: "자리와 글자가 맞으면 초록, 글자만 맞으면 노랑으로 알려 줘요." },
    "mahjong": { how: "16장 손패에서 이기는 패(텐파이) 한 장을 고르면 이겨요.", tip: "5개 면자와 1개 대자를 완성하는 패가 정답이에요." },
    "twmahjong": { how: "묶음 다섯 개와 같은 패 한 쌍을 완성하고 화료를 누르세요.", tip: "처음 두 단계는 연습 판이에요. 패를 뽑은 뒤 바로 화료할 수 있는지 살펴보세요." },
    "hwatu": { how: "7점 이상이면 고로 계속하거나 스톱으로 이길 수 있어요. 손패가 모두 떨어질 때까지 스톱이 없으면 나가리예요.", tip: "고를 부른 뒤 1점 이상 올리면 다시 선택할 수 있어요. 흔들기는 1회마다 ×2, 첫 패 총통은 7점, 폭탄은 폭탄패 2장이에요." },
    "hanafuda": { how: "같은 달의 패를 모아 점수 조합을 완성하세요. 점수가 났을 때 먼저 정산하면 이겨요.", tip: "계속하기를 고르면 배수가 올라가지만 상대가 먼저 정산하면 져요." },
    "solitaire": { how: "카드 52장을 네 기초 더미에 모두 올리면 이겨요.", tip: "1장/3장 뒤집기, 되돌리기, 힌트를 쓸 수 있어요." },
    "g2048": { how: "같은 숫자 타일을 밀어 합쳐 목표 타일을 만들면 이겨요.", tip: "한 번 밀 때마다 새 타일이 생겨요." },
    "othello": { how: "돌을 뒤집어 마지막에 돌이 더 많은 쪽이 이겨요.", tip: "둘 곳이 없으면 차례를 넘겨요." },
    "connect2": { how: "같은 그림 두 장을 두 번 이하로 꺾어 이어 모두 맞추면 이겨요.", tip: "이을 수 있는 짝이 없으면 자동으로 다시 섞어요." },
    "memory": { how: "카드를 뒤집어 같은 그림을 모두 맞추면 이겨요.", tip: "정해진 턴 안에 모두 맞혀야 해요." },
    "minesweeper": { how: "지뢰가 아닌 모든 칸을 열면 이겨요.", tip: "첫 클릭은 항상 안전하고, 깃발 모드로 지뢰를 표시해요." },
    "blockpuzzle": { how: "조각을 놓아 줄을 지워 목표 점수를 넘기면 이겨요.", tip: "10×10 판에 조각을 고르고 놓을 칸을 눌러요." },
    "connect4": { how: "가로·세로·대각선으로 4개를 먼저 이으면 이겨요.", tip: "돌은 아래부터 쌓여요." },
    "slide15": { how: "1~15 숫자를 순서대로 맞추면 이겨요.", tip: "빈 칸 옆 타일을 눌러 움직여요." },
    "bulls": { how: "숫자를 불러 스트라이크·볼 힌트로 정답을 맞히면 이겨요.", tip: "같은 숫자는 두 번 넣을 수 없어요." },
    "pipes": { how: "새는 곳 없이 모든 파이프를 이으면 이겨요.", tip: "파이프를 눌러 돌려요." },
    "flow": { how: "모든 칸을 색깔별로 한 줄로 이으면 이겨요.", tip: "끝점을 누르고 이웃 칸을 이어요." },
    "hanoi": { how: "원판을 모두 다른 기둥으로 옮기면 이겨요.", tip: "큰 원판은 작은 원판 위에 놓을 수 없어요." },
    "nonogram": { how: "숫자 단서대로 칸을 칠해 그림을 완성하면 이겨요.", tip: "채움 모드와 ✕ 표시 모드를 바꿔 써요." },
    "peg": { how: "말을 하나만 남기면 이겨요.", tip: "말을 누르고 건너뛸 빈 곳을 눌러요." },
    "mathsprint": { how: "제한 시간 안에 암산 문제를 모두 맞히면 이겨요.", tip: "틀리면 목숨이 하나 줄어요." },
    "brick": { how: "벽돌을 모두 깨면 이겨요.", tip: "패들을 손가락으로 끌거나 ←→ 키로 움직여요." },
    "stroop": { how: "글자의 뜻이 아니라 글자의 잉크 색깔을 고르세요.", tip: "틀리는 횟수가 적을수록 좋아요." },
    "oddone": { how: "격자에서 다른 그림 하나를 찾아 누르면 이겨요.", tip: "틀리면 다시 찾을 수 있어요." },
    "flashmem": { how: "1.5초 동안 보여 준 숫자 패턴을 순서대로 누르면 이겨요.", tip: "틀리면 정답을 보여 줘요." },
    "wordmatch": { how: "짝이 되는 두 단어·속담을 차례로 눌러 모두 맞추면 이겨요.", tip: "제한 시간 안에 맞혀요." },
    "trivia": { how: "제한 시간 안에 상식·생활 퀴즈 문제를 모두 맞히면 이겨요.", tip: "문제마다 정답을 고르면 바로 넘어가요." },
    "tetris": { how: "블록을 옆으로 옮기고 돌려 줄을 지워 목표 줄을 채우면 이겨요.", tip: "줄이 쌓여 천장까지 닿으면 져요." },
    "snake": { how: "먹이를 먹고 벽과 내 몸을 피하면 이겨요.", tip: "먹이를 먹을수록 뱀이 길어져요." },
    "ballsort": { how: "공을 옮겨 통마다 같은 색으로 정리하면 이겨요.", tip: "옮길 통을 누르고 옮겨 담을 통을 눌러요." },
    "hex": { how: "빨강(나)이 왼쪽과 오른쪽을 먼저 이으면 이겨요.", tip: "무승부가 없는 게임이에요." },
    "freecell": { how: "카드 52장을 프리셀·기초 더미를 써서 모두 정리하면 이겨요.", tip: "카드를 누르고 옮길 곳을 눌러요." },
    "spider": { how: "카드 여덟 벌(K~A)을 모두 모으면 이겨요.", tip: "빈 열이 있으면 카드를 나눌 수 없어요." },
    "numrummy": { how: "손 타일을 같은 숫자 세트나 같은 색 연속으로 모두 내려놓으면 이겨요.", tip: "세트는 3~4장, 연속은 3장 이상이에요." },
    "yacht": { how: "12라운드 동안 족보 점수를 더 많이 모은 쪽이 이겨요.", tip: "야추(같은 눈 5개)가 50점으로 가장 커요." },
    "bingo": { how: "내 빙고판에서 한 줄을 먼저 완성하면 이겨요.", tip: "부른 번호는 상대 판에도 함께 표시돼요." },
    "sudokux": { how: "대각선 두 줄에도 1~9가 한 번씩 들어가게 채우면 이겨요.", tip: "두 대각선 모두 겹치지 않아야 해요." },
    "wordscramble": { how: "섞인 글자를 순서대로 눌러 낱말을 만들면 이겨요.", tip: "틀리면 다시 만들 수 있어요." },
    "maze": { how: "열쇠를 모두 모아 문을 열고 출구로 가면 이겨요.", tip: "화살표로 움직여요." },
    "seotda": { how: "두 장의 족보를 비교해 높은 쪽이 이겨요.", tip: "광땡·땡·알리·독사 순으로 세고, 같은 족보는 끗수로 가려요." },
    "poker5": { how: "5장 중 0~3장을 바꿔 더 높은 포커 족보가 이겨요.", tip: "로열 플러시가 최고, 그다음 스트레이트 플러시·포카드 순이에요." },
    "blackjack": { how: "21에 가깝게 카드를 모으는 쪽이 이겨요.", tip: "21을 넘으면 버스트로 바로 지고, 상대도 넘으면 내가 이겨요." },
    "baccarat": { how: "플레이어·뱅커·무승부 중 이길 쪽을 골라 카드를 뒤집어요.", tip: "9에 가까운 쪽이 이겨요." },
    "battleship": { how: "상대 함대를 먼저 모두 격침하면 이겨요.", tip: "탄약이 떨어지면 지고, 배는 2~5칸 크기예요." },
    "backgammon": { how: "내 말을 모두 홈으로 먼저 들여보내면 이겨요.", tip: "주사위 두 개를 굴려 말을 옮겨요." },
    "mancala": { how: "씨앗을 더 많이 모은 쪽이 이겨요.", tip: "한 바퀴를 돌아오면 한 번 더 둬요." },
    "morris9": { how: "삼삼을 만들어 상대 말을 2개 이하로 줄이면 이겨요.", tip: "배치→이동→날기 3단계로 진행해요." },
    "hearts": { how: "하트를 피해 점수가 가장 낮은 사람이 이겨요.", tip: "하트를 모두 담으면 달 쏘기로 판이 뒤집혀요." },
    "chinesecheckers": { how: "내 말을 모두 반대편 진영으로 먼저 옮기면 이겨요.", tip: "한 칸 이동 또는 점프로 건너뛰어요." },
    "reversix": { how: "6×6 판에서 돌을 뒤집어 마지막에 더 많은 쪽이 이겨요.", tip: "둘 곳이 없으면 차례를 넘겨요." },
    "kenken": { how: "케이지의 계산 힌트에 맞게 1~n을 채우면 이겨요.", tip: "같은 줄에 같은 숫자는 한 번씩만 들어가요." },
    "kakuro": { how: "빈 칸에 1~9를 채워 가로세로 합을 힌트와 같게 하면 이겨요.", tip: "한 조합 안에서 같은 숫자는 한 번씩만 써요." },
    "slitherlink": { how: "숫자만큼 변이 둘러싸이게 선을 그어 고리를 완성하면 이겨요.", tip: "점 사이를 눌러 선을 그어요." },
    "hitori": { how: "같은 숫자가 겹치지 않게 칸을 검게 칠하면 이겨요.", tip: "검은 칸은 이웃할 수 없어요." },
    "nurikabe": { how: "숫자만큼 섬을 만들고 나머지를 바다로 채우면 이겨요.", tip: "바다는 하나로 이어져야 해요." },
    "futoshiki": { how: "1~n을 한 번씩 넣고 부등호 방향을 맞히면 이겨요.", tip: "부등호는 두 칸의 크기 관계를 뜻해요." },
    "takuzu": { how: "0과 1을 세 개 연속 없이 가로세로 반반으로 채우면 이겨요.", tip: "한 줄에 0과 1이 같은 개수여야 해요." },
    "magicsq": { how: "모든 행·열·대각선의 합이 같아지게 채우면 이겨요.", tip: "4×4와 5×5가 있어요." },
    "game24": { how: "숫자 두 개와 연산을 골라 24를 만들면 이겨요.", tip: "남은 수를 모두 쓰면 완성돼요." },
    "eqmaker": { how: "빈칸에 연산을 넣어 목표 수를 만들면 이겨요.", tip: "합이 목표와 같아야 통과해요." },
    "primes": { how: "소수만 모두 누르면 이겨요.", tip: "합성수를 누르면 바로 실패예요." },
    "fracscale": { how: "저울이 평형이 되도록 알맞은 것을 고르면 이겨요.", tip: "분수의 크기를 비교해 골라요." },
    "dominoes": { how: "인접한 두 칸의 합이 목표가 되게 도미노를 모두 놓으면 이겨요.", tip: "놓은 도미노가 판을 다 덮어야 해요." },
    "tetravex": { how: "조각을 놓아 맞닿은 숫자가 같게 하면 이겨요.", tip: "조각을 누르고 칸에 놓아요." },
    "hangman": { how: "낱말을 맞히면 이겨요.", tip: "틀릴 때마다 기회가 하나씩 줄어요." },
    "wordsearch": { how: "격자에서 낱말을 모두 찾으면 이겨요.", tip: "첫 글자 힌트를 쓸 수 있어요." },
    "chosung": { how: "초성·첫 글자와 힌트를 보고 알맞은 낱말을 고르면 이겨요.", tip: "문제를 모두 맞히면 완성돼요." },
    "busu": { how: "부수·어원의 뜻을 맞히면 이겨요.", tip: "문제를 모두 맞히면 완성돼요." },
    "engquiz": { how: "영단어의 뜻을 맞히면 이겨요.", tip: "문제를 모두 맞히면 완성돼요." },
    "idiommatch": { how: "사자성어·고전어의 짝을 맞추면 이겨요.", tip: "짝이 되는 두 장을 차례로 눌러요." },
    "wordfill": { how: "문장의 빈칸에 알맞은 말을 넣으면 이겨요.", tip: "문맥에 맞는 낱말을 골라요." },
    "wordchain": { how: "끝말잇기 — 앞 낱말의 끝 글자로 시작하는 낱말을 대면 이어져요.", tip: "틀린 답이 3번이면 사슬이 끊겨 져요." },
    "typing": { how: "제시된 문장을 똑같이 입력하면 완료돼요. 시간제한은 없어요.", tip: "띄어쓰기와 문장 부호도 확인하세요." },
    "colorguide": { how: "색상 지시(청기백기)대로 맞는 색을 누르면 이겨요.", tip: "지시와 반대되는 함정 문구를 조심해요." },
    "simon": { how: "순서대로 보여 준 색·소리 패턴을 같은 순서로 누르면 이겨요.", tip: "단계가 올라갈수록 패턴이 길어져요." },
    "hex2048": { how: "같은 숫자를 밀어 합쳐 목표 타일을 만들면 이겨요.", tip: "육각 칸이라 여섯 방향으로 밀 수 있어요." },
    "bubbles": { how: "거품을 모두 터뜨리면 이겨요.", tip: "같은 색 거품 3개 이상이 붙으면 터져요." },
    "pacmaze": { how: "미로의 점을 다 먹고 탈출하면 이겨요.", tip: "유령에게 잡히면 목숨이 줄어요." },
    "spacedef": { how: "적을 막아내며 정해진 웨이브를 버티면 이겨요.", tip: "포수를 움직여 적을 격추해요." },
    "billiards": { how: "8번 공을 먼저 넣으면 이겨요.", tip: "파울(공이 안 맞음·쿠션 부족)은 공수 기회를 넘겨요." },
    "bowling": { how: "10프레임 합계 점수가 높은 쪽이 이겨요.", tip: "스페어·스트라이크에 보너스 점수가 붙어요." },
    "darts": { how: "501점에서 0으로 먼저 떨어뜨리면 이겨요.", tip: "정확히 0을 만들어야 해요." },
    "curling": { how: "하우스(동그라미) 안에 스톤이 더 가까운 쪽이 이겨요.", tip: "스핀·파워로 스톤을 밀어요." },
    "pentomino": { how: "다섯 칸 조각을 모두 채워 판을 채우면 이겨요.", tip: "조각을 눌러 돌리고 놓아요." },
    "rotmatch": { how: "패턴을 돌려 같은 모양을 맞추면 이겨요.", tip: "회전만으로 맞춰요(뒤집기 없음)." },
    "hexmines": { how: "육각 격자에서 지뢰가 아닌 모든 칸을 열면 이겨요.", tip: "첫 클릭은 항상 안전해요." },
    "pipesrot": { how: "파이프를 돌려 모두 이으면 이겨요.", tip: "새는 곳 없이 이어야 해요." },
    "towerdef": { how: "적이 기지에 닿기 전에 물리치면 이겨요.", tip: "타워를 지어 길목을 막아요." },
    "yutnori": { how: "말 4개를 모두 먼저 완주시키면 이겨요.", tip: "도에서 백도가 나오면 바로 완주해요. 상대 말을 잡으면 한 번 더 던져요." },
  };
  if (KP.lang === 'ko') {
    KP.GAME_RULES.go = {"how":"집과 잡은 돌을 합산한 점수가 높은 쪽이 이겨요. 백은 덤으로 6.5집을 받아요.","tip":"패를 바로 되따낼 수 없어요. 대국이 끝나면 계가하기로 점수를 확인하세요."};
    KP.GAME_RULES.gomoku = {"how":"가로·세로·대각선으로 내 돌을 다섯 개 이상 먼저 이으면 이겨요.","tip":"자유룰 적용(흑·백 모두 3·3 · 4·4 · 6목 이상 허용) — 상대 돌이 네 개 이어졌다면 다음 돌을 놓을 자리를 막아 보세요."};
    KP.GAME_RULES.shogi = {"how":"상대 왕이 공격을 피할 수 없게 하면 이겨요. 잡은 말은 내 차례에 다시 놓을 수 있어요.","tip":"말마다 승격한 뒤의 움직임이 달라요. 각행은 용마로, 비차는 용왕으로 바뀌어요."};
    KP.GAME_RULES.xiangqi = {"how":"상대 장을 공격해 피할 곳이 없게 하면 이겨요.","tip":"장은 궁성 안에서 움직여요. 포는 말 하나를 뛰어넘어 상대 말을 잡아요."};
    KP.GAME_RULES.mahjong = {"how":"16장에 어떤 패 한 장을 보태면 완성되는지 보기에서 고르세요.","tip":"같은 패 세 장이나 같은 무늬의 연속된 세 장으로 다섯 묶음을 만들고, 같은 패 한 쌍을 남겨요."};
    KP.GAME_RULES.hwatu = {"how":"같은 달의 패를 모아 7점 이상이 되면 스톱으로 이기거나 고로 계속할 수 있어요. 양쪽 손패가 모두 떨어질 때까지 스톱이 없으면 나가리(무승부)예요.","tip":"고를 부른 뒤 1점 이상 올리면 다시 선택할 수 있어요. 흔들기는 선언 1회마다 ×2(2회 ×4·3회 ×8), 첫 패 같은 달 4장은 총통으로 7점 승리 또는 계속 치기, 바닥 4장·양쪽 총통은 나가리, 폭탄은 폭탄패 2장으로 손패 없이 더미만 뒤집어요. 3뻑·3흔들은 총통으로 최소 30점이에요."};
    KP.GAME_RULES.slide15 = {"how":"빈칸 옆 숫자를 밀어 왼쪽 위부터 차례로 정리하고 마지막 칸을 비워 두세요.","tip":"단계에 따라 3×3, 4×4, 5×5 판이 나와요. 맨 윗줄부터 맞춰 보세요."};
    KP.GAME_RULES.hanoi = {"how":"이동 횟수 안에 모든 원판을 세 번째 기둥으로 옮기세요.","tip":"출발 기둥과 도착 기둥을 차례로 누르세요. 큰 원판은 작은 원판 위에 놓을 수 없어요."};
    KP.GAME_RULES.mathsprint = {"how":"시간과 기회가 남아 있을 때 마지막 계산 문제까지 풀면 이겨요.","tip":"틀릴 때마다 기회가 하나 줄어요. 세 번 틀리면 도전이 끝나요."};
    KP.GAME_RULES.flashmem = {"how":"잠깐 나타나는 숫자와 위치를 기억한 뒤 1부터 차례로 칸을 누르세요.","tip":"단계에 따라 숫자가 보이는 시간이 달라져요. 틀리면 정답을 보고 다시 도전하세요."};
    KP.GAME_RULES.trivia = {"how":"제한 시간 안에 마지막 문제까지 답하면 완주해요.","tip":"보기에서 답을 고르세요. 틀려도 정답을 확인하고 다음 문제로 넘어가요."};
    KP.GAME_RULES.blackjack = {"how":"내 카드 합계가 21을 넘지 않으면서 상대보다 높으면 이겨요.","tip":"내가 먼저 21을 넘으면 바로 져요. 21 이하에서 멈춘 뒤 상대가 21을 넘으면 내가 이겨요."};
    KP.GAME_RULES.backgammon = {"how":"다섯 말을 내 집으로 모은 뒤 판 밖으로 모두 먼저 빼내면 이겨요.","tip":"주사위를 굴린 뒤 움직일 말과 도착할 곳을 고르세요."};
    KP.GAME_RULES.mancala = {"how":"구덩이의 씨앗을 하나씩 나눠 놓고 내 창고에 상대보다 더 많이 모으세요.","tip":"마지막 씨앗이 내 창고에 들어가면 한 번 더 두어요."};
    KP.GAME_RULES.hearts = {"how":"벌점을 가장 적게 모아야 이겨요. 누군가 종료 점수에 도달하면 총점을 비교해요.","tip":"하트 한 장은 1점, 스페이드 퀸은 13점이에요. 한 사람이 벌점 26점을 전부 가져가면 다른 사람들에게 26점씩 더해져요."};
    KP.GAME_RULES.magicsq = {"how":"가로·세로·두 대각선의 합이 모두 같아지도록 빈칸을 채우세요.","tip":"3×3부터 5×5까지 있어요. 빈칸이 하나뿐인 줄부터 계산해 보세요."};
    KP.GAME_RULES.primes = {"how":"판에서 소수를 모두 찾아 누르세요. 소수는 약수가 1과 자기 자신뿐인 수예요.","tip":"소수가 아닌 수를 누르면 기회가 하나 줄어요. 세 번 틀리면 도전이 끝나요."};
    KP.GAME_RULES.pacmaze = {"how":"유령을 피해 미로의 점을 모두 먹으면 이겨요.","tip":"방향 버튼으로 움직이세요. 유령에게 잡힐 때마다 목숨이 하나 줄어요."};
    KP.GAME_RULES.billiards = {"how":"공이 모두 사라지면 상대와 득점을 비교해요. 더 많이 넣은 사람이 이기고 같은 점수면 비겨요.","tip":"방향 버튼으로 각도를 맞춘 뒤 샷을 누르세요. 경로에 있는 공을 맞히면 1점을 얻어요."};
    KP.GAME_RULES.bowling = {"how":"단계별로 3~6프레임을 진행해 상대보다 더 많은 핀을 쓰러뜨리세요.","tip":"방향과 스핀, 세기를 고르고 투구를 누르세요. 매번 쓰러진 핀 수가 점수에 더해져요."};
    KP.GAME_RULES.darts = {"how":"남은 다트로 점수를 정확히 0으로 만들면 이겨요. 단계에 따라 101~501점에서 시작해요.","tip":"숫자와 배수를 고른 뒤 던지세요. 남은 점수를 넘기거나 1점만 남기면 다트만 하나 줄어요."};
    KP.GAME_RULES.towerdef = {"how":"기지의 목숨이 남은 채 마지막 공격까지 막아 내면 이겨요.","tip":"적이 길 끝에 닿으면 목숨이 하나 줄어요. 길 주변에 타워를 세워 적을 막으세요."};
    KP.GAME_RULES.yutnori = {"how":"윷을 던져 내 말 네 개를 모두 먼저 완주시키세요.","tip":"윷이나 모가 나오거나 상대 말을 잡으면 한 번 더 던져요. 별표에 있는 말은 앞으로 움직이면 완주해요."};
    KP.GAME_RULES.wordle = {"how":"뜻을 보고 세 글자 낱말을 정해진 횟수 안에 맞히세요.","tip":"초록은 글자와 위치가 모두 맞았다는 뜻이에요. 노랑 글자는 다른 자리에 놓아 보세요."};
    KP.GAME_RULES.g2048 = {"how":"같은 숫자 타일을 밀어 합치고 화면에 표시된 목표 타일을 만드세요.","tip":"단계마다 목표가 달라요. 큰 숫자를 한쪽에 모아 움직일 자리를 남겨 두세요."};
    KP.GAME_RULES.battleship = {"how":"탄약이 떨어지기 전에 상대 함대를 모두 먼저 격침하면 이겨요.","tip":"바다의 칸을 눌러 발사하세요. 배는 크기에 따라 두 칸에서 다섯 칸까지 이어져 있어요."};
  }
  KP.gameRuleInfo = function (gameId, stageIdx) {
    try {
      var R = KP.lang === 'ko' || gameId === 'whack' || gameId === 'rhythmwhack' ? (KP.GAME_RULES || {})[gameId] : null;
      var localized = (QUICK_RULES && QUICK_RULES[KP.lang] || {})[gameId] || '';
      var si = null;
      try {
        var g = (KP.gate && KP.gate.stageGroup) ? KP.gate.stageGroup(gameId, Number(stageIdx) || 0) : 0;
        if (KP.room && KP.room.groupStakeInfo) si = KP.room.groupStakeInfo(gameId, g);
      } catch (e0) {}
      var type = (si && si.perPoint) ? 'perPoint' : 'fixed';
      var stakeLine = '';
      if (si && KP.nyang) stakeLine = si.perPoint
        ? KP.t('stakePerPointLine', { p: KP.nyang.fmt(si.perPointUnit), min: KP.nyang.fmt(si.minStake) })
        : KP.t('stakeFixedLine', { stake: KP.nyang.fmt(si.stake), min: KP.nyang.fmt(si.minStake) });
      return { type: type, how: (R && R.how) || localized || KP.t('ruleNoneTip'), tip: (R && R.tip) || '', stakeLine: stakeLine,
        winLine: KP.t('ruleWin90'), loseLine: KP.t('ruleLose100'),
        minLine: si ? KP.t('ruleMinBal', { min: KP.nyang.fmt(si.minStake) }) : '' };
    } catch (e) { return null; }
  };
  KP.gameRuleBox = function (gameId, stageIdx) {
    try {
      if (typeof APP_MODE !== 'undefined' && APP_MODE) return null;
      var ri = KP.gameRuleInfo(gameId, stageIdx); if (!ri) return null;
      var box = KP.h('div', { class: 'gd-rulebox', 'data-gd-rulebox': gameId, 'data-rule-type': ri.type });
      box.appendChild(KP.h('h3', { class: 'gd-rulebox__h', text: KP.t('ruleTitle') }));
      box.appendChild(KP.h('p', { class: 'gd-rulebox__line' }, [KP.h('b', { text: KP.t('ruleHowLabel') + ' · ' }), KP.h('span', { 'data-rule-how': '1', text: ri.how })]));
      if (ri.tip) box.appendChild(KP.h('p', { class: 'gd-rulebox__line' }, [KP.h('b', { text: KP.t('ruleTipLabel') + ' · ' }), KP.h('span', { 'data-rule-tip': '1', text: ri.tip || KP.t('ruleNoneTip') })]));
      if (ri.stakeLine) box.appendChild(KP.h('p', { class: 'gd-rulebox__stake', 'data-rule-stake': '1', text: ri.stakeLine }));
      box.appendChild(KP.h('p', { class: 'gd-rulebox__note', 'data-rule-wl': '1', text: ri.winLine + ' · ' + ri.loseLine + (ri.minLine ? ' · ' + ri.minLine : '') }));
      return box;
    } catch (e) { return null; }
  };

  /* 난이도 그룹 테이블(초급·중급·고급·최고난도) + 단계별 실시간 도전/성공/실패 카운터 */
  KP.stageTable = function (gameId, curStage, onPick, clearedMax, opts) {
    var meta = KP.stageMeta(gameId);
    var host = KP.h('div', { class: 'stagetable', 'data-stage-table': gameId });
    if (!meta) return host;
    var body = KP.h('div', { class: 'stagetable__body' });

    var __noStake = (typeof APP_MODE !== 'undefined' && APP_MODE);
    if (!__noStake && KP.nyang && KP.room && KP.room.groupStakeInfo) {
      try {
        host.appendChild(KP.h('p', { class: 'stagetable__bal', 'data-stage-bal': '1', text: KP.t('stakeBalNow', { bal: KP.nyang.fmt(KP.nyang.bal()) }) }));
        host.appendChild(KP.h('p', { class: 'stagetable__note stagetable__wl', 'data-stage-wl': '1', text: KP.t('stakeWinLoseNote') }));
      } catch (eSB0) {}
    }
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
    /* 2026-12-23 AI 설계 목표 승률 안내(실제 사용자 통계 아님) + 5개 난이도 라벨 옆 목표 승률 배지 */
    try { host.appendChild(KP.targetWin.note()); } catch (eTW) {}
    meta.groups.forEach(function (g, gi) {
      var grp = KP.h('div', { class: 'stgroup', 'data-group': String(gi) });
      var __gk = [KP.h('b', { text: g.label }), KP.targetWin.pill(gi), KP.h('small', { text: g.sub })].filter(Boolean);
      var __grpMin = 0, __grpOk = false;

      if (!__noStake && KP.nyang && KP.room && KP.room.groupStakeInfo) {
        try {
          var __si = KP.room.groupStakeInfo(gameId, gi);
          var __balG = KP.nyang.bal();
          var __okG = __balG >= __si.minStake;
          __grpMin = __si.minStake; __grpOk = __okG;
          kpOverCss();
          grp.setAttribute('data-stk-ok', __okG ? '1' : '0');
          __gk.push(KP.h('span', { class: 'stgroup__stake', 'data-stk-group': String(gi), 'data-stk-min': String(__si.minStake), 'data-stk-stake': String(__si.stake), 'data-stk-pp': __si.perPoint ? String(__si.perPointUnit) : '',
            text: __si.perPoint ? KP.t('stakePerPointLine', { p: KP.nyang.fmt(__si.perPointUnit), min: KP.nyang.fmt(__si.minStake) }) : KP.t('stakeFixedLine', { stake: KP.nyang.fmt(__si.stake), min: KP.nyang.fmt(__si.minStake) }) }));
          __gk.push(KP.h('span', { class: 'stk-badge ' + (__okG ? 'is-ok' : 'is-short'), 'data-stk-badge': String(gi), 'data-stk-min': String(__si.minStake),
            text: __okG ? ('✓ ' + KP.t('stakeCanEnter')) : KP.t('stakeShortBadge', { diff: KP.nyang.fmt(Math.max(0, __si.minStake - __balG)) }) }));
        } catch (eSG3) {}
      }
      grp.appendChild(KP.h('div', { class: 'stgroup__head' }, __gk));
      var cells = KP.h('div', { class: 'stgroup__cells' });
      meta.stages.forEach(function (st, idx) {
        if (st.g !== gi) return;
        var locked = !!(KP.gate && KP.gate.isStageLocked(gameId, idx));
        var wins = opts && opts.wins;
        var done = wins ? (idx < wins.prior || wins.stages.indexOf(idx) >= 0) : (clearedMax != null && idx <= clearedMax);
        /* PR#103E · #100318 — 잔고 ≥ 그 난이도 판돈(입장료) 인 칸만 밝게(is-afford), 부족한 칸은 흐리게(is-poor) */
        var __needStk = (typeof __grpMin !== 'undefined' && __grpMin) ? __grpMin : 0;
        var cls = 'stcell' + (idx === curStage ? ' is-on' : '') + (done ? ' is-done' : '') + (locked ? ' is-locked' : '') + (__needStk ? ((typeof __grpOk !== 'undefined' && __grpOk) ? ' is-afford' : ' is-poor') : '');
        var btn = KP.h('button', {
          class: cls, type: 'button', 'data-stage': String(idx + 1), 'data-locked': locked ? '1' : null, 'data-stk-need': __needStk ? String(__needStk) : null,
          'aria-label': KP.t('stageAria', { n: idx + 1 }) + ' · ' + st.label + (locked ? ' · ' + KP.t('lockedTag') : ''),
          onclick: function () { if (onPick) onPick(idx); }
        }, [
          KP.h('b', { class: 'stcell__label', text: st.label }),
          st.sub ? KP.h('small', { class: 'stcell__sub', text: st.sub }) : null,
          (KP.tickets && KP.tickets.stageChipEl ? KP.tickets.stageChipEl(gameId, idx) : null),
          KP.h('small', { class: 'stcell__stat', 'data-kp-stat': gameId, 'data-kp-stat-stage': String(idx + 1), 'data-kp-stat-mode': 'short', text: KP.stats ? KP.stats.shortText(gameId, idx) : '' }),
          locked ? KP.h('span', { class: 'stcell__lock', 'aria-hidden': 'true', text: '🔒' }) : null
        ].filter(Boolean));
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

  KP.refreshStageStakes = function () {
    try {
      if (!KP.nyang) return;
      var bal = KP.nyang.bal(), fmt = KP.nyang.fmt;
      var els = document.querySelectorAll('[data-stage-bal]');
      for (var i = 0; i < els.length; i++) els[i].textContent = KP.t('stakeBalNow', { bal: fmt(bal) });
      var bdg = document.querySelectorAll('[data-stk-badge]');
      for (var j = 0; j < bdg.length; j++) {
        var el = bdg[j], min = Number(el.getAttribute('data-stk-min')) || 0, ok = bal >= min;
        el.className = 'stk-badge ' + (ok ? 'is-ok' : 'is-short');
        el.textContent = ok ? ('✓ ' + KP.t('stakeCanEnter')) : KP.t('stakeShortBadge', { diff: fmt(Math.max(0, min - bal)) });
      }
      var gs = document.querySelectorAll('[data-stk-group]');
      for (var k = 0; k < gs.length; k++) {
        var gel = gs[k], gmin = Number(gel.getAttribute('data-stk-min')) || 0, gst = Number(gel.getAttribute('data-stk-stake')) || gmin, gpp = gel.getAttribute('data-stk-pp') || '';
        gel.textContent = gpp ? KP.t('stakePerPointLine', { p: fmt(Number(gpp)), min: fmt(gmin) }) : KP.t('stakeFixedLine', { stake: fmt(gst), min: fmt(gmin) });
      }
      var sb = document.querySelectorAll('[data-gd-stakebar]');
      for (var m = 0; m < sb.length; m++) {
        var bar = sb[m], need = Number(bar.getAttribute('data-need')) || 0, okb = bal >= need;
        bar.setAttribute('data-gd-stake-ok', okb ? '1' : '0');
        var bEl = bar.querySelector('[data-gd-stake-bal]'); if (bEl) bEl.textContent = KP.t('stakeBalNow', { bal: fmt(bal) });
        var rEl = bar.querySelector('[data-gd-stake-req]'); if (rEl) rEl.textContent = okb ? KP.t('stakeOkForStage') : KP.t('stakeNeedMore', { min: fmt(need), diff: fmt(Math.max(0, need - bal)) });
        var goEl = bar.querySelector('[data-short-play-lower]'); if (goEl) goEl.hidden = okb;
      }
      /* PR#103E · #100318 — 난이도 칸 실시간 점등/소등 (kp:nyang-changed·게임 종료·화면 복귀 때마다 재계산) */
      var cells0 = document.querySelectorAll('.stcell[data-stk-need]');
      for (var q0 = 0; q0 < cells0.length; q0++) {
        var c0 = cells0[q0], n0 = Number(c0.getAttribute('data-stk-need')) || 0, ok0 = bal >= n0;
        c0.classList.toggle('is-poor', !ok0); c0.classList.toggle('is-afford', ok0);
      }
      var ggs = document.querySelectorAll('.stgroup[data-stk-ok]');
      for (var q1 = 0; q1 < ggs.length; q1++) {
        var gg = ggs[q1], firstCell = gg.querySelector('.stcell[data-stk-need]');
        gg.setAttribute('data-stk-ok', (firstCell && !firstCell.classList.contains('is-poor')) ? '1' : '0');
      }
    } catch (eRS) {}
  };
  /* #100318 — 잔고·화면 복귀 시 난이도 칸 불빛 자동 재계산 */
  try {
    document.addEventListener('kp:nyang-changed', function () { try { KP.refreshStageStakes && KP.refreshStageStakes(); } catch (e0) {} });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { KP.refreshStageStakes && KP.refreshStageStakes(); } catch (e1) {} } });
  } catch (eLt) {}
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
  // A second tap on the winning tile must not activate the newly inserted offer.
  var offerGuard = new WeakMap();
  document.addEventListener('click', function (event) {
    if (!event.detail || !event.target.closest || !event.target.closest('[data-vip-link]')) return;
    var box = event.target.closest('.result--modal');
    if (box && performance.now() < offerGuard.get(box)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  /* ======================================================================
     2026-12-28 PR#103E · PART E — #100294 · #100306 · #100318 (전 게임 공용 · 7개국)
     결과 팝업을 ✕ 로 닫아도 game-over 보드에 아무 버튼이 없던 막막함 수리.
     · [🔄 다시 하기] → 반드시 기본 게임 규칙(판돈/입장료 잔고 검사)을 거쳐 새 판 시작. 잔고 부족이면 기존 잔고 부족
       안내 패널(KP.room.openAllIn — 입력 가능한 난이도 자동 매칭·다른 게임 하기)을 띄우고 현재 판은 시작하지 않는다.
     · [📊 결과 다시 보기] → 방금 닫은 결과 카드 다시 표시 · [✕ 나가기] → KP.exitGame()
     ====================================================================== */
  var KP_OVER_TXT = {
    ko: { again: '🔄 다시 하기', result: '📊 결과 다시 보기', exit: '✕ 나가기', aria: '게임 종료 — 다음 행동', poor: '잔고가 부족해요 — 입장할 수 있는 난이도로 안내할게요' },
    en: { again: '🔄 Play again', result: '📊 View result', exit: '✕ Exit', aria: 'Game over — what next', poor: 'Not enough coins — we will guide you to an affordable level' },
    ja: { again: '🔄 もう一回', result: '📊 結果を見る', exit: '✕ やめる', aria: 'ゲーム終了 — 次の操作', poor: '残高が足りません — 入れる難易度をご案内します' },
    zh: { again: '🔄 再玩一次', result: '📊 再看結果', exit: '✕ 離開', aria: '遊戲結束 — 下一步', poor: '餘額不足 — 帶您到可進入的難度' },
    de: { again: '🔄 Nochmal', result: '📊 Ergebnis ansehen', exit: '✕ Beenden', aria: 'Spiel beendet — weiter', poor: 'Zu wenig Münzen – wir empfehlen ein bezahlbares Level' },
    fr: { again: '🔄 Rejouer', result: '📊 Voir le résultat', exit: '✕ Quitter', aria: 'Partie terminée — suite', poor: 'Solde insuffisant — niveau abordable suggéré' },
    es: { again: '🔄 Jugar otra vez', result: '📊 Ver resultado', exit: '✕ Salir', aria: 'Partida terminada — siguiente', poor: 'Monedas insuficientes: te llevamos a un nivel asequible' }
  };
  function kpOverTxt() { return KP_OVER_TXT[KP.lang] || KP_OVER_TXT.ko; }
  function kpOverCss() {
    try {
      if (document.getElementById('kp-overbar-css')) return;
      var st = document.createElement('style'); st.id = 'kp-overbar-css';
      st.textContent =
        '#kp-overbar{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483500;width:min(96vw,560px);box-sizing:border-box;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px 12px;border-radius:16px;background:linear-gradient(180deg,#FFFDF5,#FFF3D6);border:2px solid #E0A526;box-shadow:0 12px 34px rgba(0,0,0,.35);font-family:inherit}' +
        '#kp-overbar .kp-overbar__again{flex:1 1 150px;min-height:48px;font-size:17px;font-weight:900}' +
        '#kp-overbar .kp-overbar__result,#kp-overbar .kp-overbar__exit{flex:1 1 120px;min-height:44px;font-size:14.5px}' +
        '#kp-overbar .kp-overbar__note{flex:1 1 100%;margin:0;text-align:center;font-size:13px;font-weight:800;color:#8A4B08;line-height:1.4}' +
        '.stcell.is-poor{opacity:.45;filter:grayscale(.85)}' +
        '.stcell.is-afford{box-shadow:inset 0 0 0 2px rgba(20,60,140,.22)}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function kpHideOverBar() { try { var b = document.getElementById('kp-overbar'); if (b && b.parentNode) b.parentNode.removeChild(b); } catch (e) {} }
  KP.hideOverBar = kpHideOverBar;
  /* #100318 — 현재 잔고로 실제 입장 가능한 가장 높은 난이도(판) 자동 매칭. 없으면 null */
  KP.pickAffordableTier = function (gameId, balance) {
    try {
      if (!gameId || !KP.room || !KP.room.highestAffordable) return null;
      return KP.room.highestAffordable(gameId);
    } catch (e) { return null; }
  };
  /* 다시 하기·다음 판 공용 잔고 관문 — 잔고 충분이면 stageFn(), 부족하면 기존 잔고 부족 안내 패널을 띄우고 막는다 */
  function kpGateStage(ctx, nextStage, stageFn) {
    try {
      var gid = ctx && ctx.id, room = KP.room;
      if (gid && room && room.minStake && KP.nyang && !KP.appMode) {
        var st = (nextStage == null) ? ctx.stage : nextStage;
        var min = room.minStake(gid, st) || 1;
        if (KP.nyang.bal() < min) {
          kpHideOverBar();
          if (room.openAllIn) { room.openAllIn(gid, st, (room.bigFor && room.bigFor(gid)) ? 'big' : 'all'); return false; }
        }
      }
    } catch (e) {}
    return stageFn();
  }
  function kpRestartChecked(ctx) { return kpGateStage(ctx, ctx.stage, function () { ctx.restart(); }); }
  function kpNextChecked(ctx, n) { return kpGateStage(ctx, n, function () { ctx.setStage(n); }); }
  function kpShowGameOverBar(box, ctx) {
    try {
      kpHideOverBar(); kpOverCss();
      var T = kpOverTxt();
      var bar = KP.h('div', { id: 'kp-overbar', class: 'kp-overbar', 'data-kp-overbar': '1', role: 'group', 'aria-label': T.aria });
      var againOnce = false;
      var again = KP.h('button', { class: 'btn btn--primary kp-overbar__again', type: 'button', 'data-kp-over-again': '1' }, T.again);
      again.addEventListener('click', function () {
        if (againOnce) return; againOnce = true; setTimeout(function () { againOnce = false; }, 800);
        if (!ctx || !(KP.cur && KP.cur.activeRound === ctx)) { kpHideOverBar(); return; }
        kpRestartChecked(ctx);
      });
      bar.appendChild(again);
      if (box) {
        var res = KP.h('button', { class: 'btn btn--ghost kp-overbar__result', type: 'button', 'data-kp-over-result': '1' }, T.result);
        res.addEventListener('click', function () {
          try {
            kpHideOverBar();
            box.hidden = false; box.removeAttribute('data-kp-res-hidden');
            if (!box.isConnected && box.__kpResParent && box.__kpResParent.isConnected) box.__kpResParent.appendChild(box);
          } catch (eR) {}
        });
        bar.appendChild(res);
      }
      var exit = KP.h('button', { class: 'btn btn--ghost kp-overbar__exit', type: 'button', 'data-kp-over-exit': '1' }, T.exit);
      exit.addEventListener('click', function () { kpHideOverBar(); KP.exitGame(true); });
      bar.appendChild(exit);
      try {
        var room = KP.room, gid = ctx && ctx.id;
        if (gid && room && room.minStake && KP.nyang && !KP.appMode) {
          var bal = KP.nyang.bal(), st = (KP.cur && KP.cur.id === gid) ? KP.cur.stage : 0;
          var min = room.minStake(gid, st) || 1;
          if (bal < min) {
            var aff = KP.pickAffordableTier(gid, bal);
            var note = KP.h('p', { class: 'kp-overbar__note', 'data-kp-over-poor': '1', text: T.poor + (aff && aff.label ? ' → ' + aff.label : '') });
            bar.appendChild(note);
          }
        }
      } catch (eN) {}
      document.body.appendChild(bar);
      return bar;
    } catch (e) { return null; }
  }
  function attachResultClose(box) {
    if (box) offerGuard.set(box, performance.now() + 420);

    try { KP._curGameEnded = true; document.body.setAttribute('data-kp-game-ended', '1'); } catch (eEnd) {}
    if (!box || box.__kpResClose) return box;
    box.__kpResClose = true;
    ensureResultCloseStyle();
    var label = (KP.t && (KP.t('gateClose') || '')) || '닫기';
    function close(ev) {
      try { if (ev && ev.stopPropagation) ev.stopPropagation(); } catch (e) {}
      try { if (box.__kpResBeforeClose) box.__kpResBeforeClose(); } catch (e2) {}
      /* PR#103E · PART E (#100294) — 결과 팝업을 ✕ 로 닫으면 box 를 지우지 않고 숨긴 뒤, game-over 보드 위에
         종료 액션 바([🔄 다시 하기]·[📊 결과 다시 보기]·[✕ 나가기])를 띄운다. box 는 [결과 다시 보기]로 즉시 되열. */
      if (KP.room && KP.room.leaveAfter() && KP.cur && box.isConnected) {
        KP.exitGame(true);
        return;
      }
      var wasResult = false;
      try { wasResult = !!(KP.cur && box.classList && box.classList.contains('result--modal')); } catch (eW) {}
      try { box.__kpResParent = box.parentNode; } catch (eP) {}
      try { box.hidden = true; box.setAttribute('data-kp-res-hidden', '1'); } catch (eH) {}
      if (wasResult) {
        try { kpShowGameOverBar(box, (KP.cur && KP.cur.activeRound) ? KP.cur.activeRound : null); } catch (eB) {}
        return;
      }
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
    /* 2026-12-23 실제 리뷰 수집 — 게임이 끝난 결과 모달 아래에 한 줄 리뷰 프롬프트(✕·하단 닫기·다시 하기 버튼은 그대로, 위에 겹치지 않게 맨 아래에 붙인다) */
    try {
      var rgid = (KP.cur && KP.cur.id) || (detail && detail.id);
      if (rgid && KP.reviews && typeof KP.reviews.quick === 'function' && !box.querySelector('[data-rvquick]')) {
        var rslug = 'gameok-' + (GAME_SLUG[rgid] || rgid);
        var rq = KP.reviews.quick({ slug: rslug, lang: KP.lang });
        if (rq && rq.nodeType) box.appendChild(rq);
      }
    } catch (eRQ) {}
    /* 3) 어두운 배경 클릭·Escape */
    setTimeout(function () {
      if (!box.isConnected) return;
      var onDocClick = function (ev) {
        if (!box.isConnected) { cleanup(); return; }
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
    // The new board must not inherit result overlays from the previous round.
    document.querySelectorAll('#kp-cheer,#kp-celebrate,#kp-overbar').forEach(function (el) { el.remove(); });
    if (KP.voice && KP.voice.clear) KP.voice.clear();
    if (window.korenPetBubble && window.korenPetBubble.clear &&
        document.querySelector('[data-kpb-event="game_win"],[data-kpb-event="game_lose"]')) {
      window.korenPetBubble.clear();
    }

    try { KP._curGameEnded = false; document.body.removeAttribute('data-kp-game-ended'); } catch (eEnd0) {}
    try { window.__kpPetBandAt = 0; } catch (ePb0) {}
    c.activeRound = null;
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
    // A stage can be replayed in the same view. Only its current render owns the result.
    var settled = false;
    function current() { return KP.cur === c && c.activeRound === ctx; }
    function takeResult() {
      if (settled || !current()) return false;
      settled = true;
      return true;
    }
    var ctx = {
      id: c.id, stage: c.stage, stageCount: c.def.stages.length,
      nextStage: function () { if (current()) KP.setStage(c.stage + 1); },
      restart: function () { if (current()) KP.setStage(c.stage); },
      setStage: function (n) { if (current()) KP.setStage(n); },
      clearStage: function (info) { return KP.clearStage(ctx, info); },
      track: KP.track,
      toast: KP.toast,
      onCleanup: function (fn) { if (current()) c.cleanup = fn; },
      takeResult: takeResult,
      duel: (window.KP.duel && KP.duel.ctx) ? KP.duel.ctx(c) : null,
      statsBox: function () { return (KP.stats && c.def) ? KP.stats.box(c.id, c.stage) : null; },
      recordResult: function (kind) {
        if (current() && !settled && KP.stats && (kind === 'win' || kind === 'loss')) KP.stats.record(ctx.id, ctx.stage, kind);
      },
      draw: function (info) { return ctx.finishWithoutWin(info || {}, true); },
      loseStage: function (info) {
        info = info || {};
        return ctx.finishWithoutWin(info, info.draw === true || !!(info.title && info.title === KP.t('drawTitle')));
      },
      finishWithoutWin: function (info, draw) {
        if (!takeResult()) return document.createElement('span');
        var outcome = draw ? 'draw' : 'loss';
        ctx.ticketAttempt = null;
        if (!draw) {
          if (KP.stats) KP.stats.record(ctx.id, ctx.stage, 'loss');
          try { if (window.korenPet) window.korenPet.react('game_lose'); } catch (e) {}
        }
        try { if (draw) KP.praiseDraw(); else KP.praiseLose(); } catch (ePR) {}
        var kids = [KP.h('h3', { text: info.title || KP.t(draw ? 'drawTitle' : 'loseTitle') })];
        if (info.sub) kids.push(KP.h('p', { text: info.sub }));
        if (info.extra) kids.push(info.extra);
        if (KP.stats) kids.push(KP.stats.box(c.id, c.stage));
        kids.push(KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { kpRestartChecked(ctx); } }, KP.t('again')),
          (ctx.stage < ctx.stageCount - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { kpNextChecked(ctx, ctx.stage + 1); } }, KP.t('nextRound')) : null
        ].filter(Boolean)));
        var resultBox = KP.h('div', { class: 'result result--modal', 'data-result-kind': outcome }, kids);
        attachResultClose(resultBox);
        roundPartner(resultBox,ctx);
        try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, outcome, info, resultBox); } catch (e1) {}
        try { if (!ctx.duel) KP.resultPetBand(resultBox, draw ? 'draw' : 'loss', info); } catch (ePB0) {}
        /* PR#103 — 스테이지 '플레이 완료' 참여 보상(승패 무관 · 냥 +300 · 하루 2회) */
        try { if (window.KP && KP.nyang && KP.nyang.stagePlayBonus) KP.nyang.stagePlayBonus(ctx.id, ctx.stage).then(function (nb) { if (!nb || !resultBox.isConnected) return; if(resultBox._kpBill){resultBox._kpBill(nb);return;} resultBox.insertBefore(KP.h('div', { class: 'ticketbox', 'data-nyang-play-grant': '1' }, [KP.h('b', { class: 'ticketbox__title', text: KP.t('stagePlayBonus', { n: KP.nyang.fmt(nb) }) }), KP.h('small', { class: 'ticketbox__note', text: KP.t('stagePlayBonusNote') })]), resultBox.querySelector('.ctrls')); }).catch(function () {}); } catch (eSP) {}
        return resultBox;
      }
    };
    c.activeRound = ctx;
    ctx.ticketAttempt = null;   /* PR#103 — 승리(첫 클리어) 티켓 보상 폐지: 스테이지 참여 완료 냥 보상으로 대체 */
    ctx.refreshAd = function () {
    };
    try { c.def.render(body, ctx); } catch (e) {
      body.appendChild(KP.h('p', { class: 'statusbar', text: String(e && e.message || e) }));
    }
    stopPlayAff();
    try { if (window.KP.room && KP.room.renderBar) KP.room.beginRound(c.id); } catch (e) {}
    KP.track('game_start', { game_id: c.id, stage: c.stage + 1 });
  };

  /* ══════════════ 2026-12-30 PR #103AB — 전 게임 공통 결과 반려친구 리액션 밴드 (7개국 정서 맞춤 · 이번 판 금액 포함) ══════════════
     · 이기면: 반려친구가 신나게 춤추며 "주인님, 이겼어요! 총 {금액} 땄어요!"
     · 지면: 시무룩하게 낑낑대며 "아쉽네요… 깽깽… {금액} 잃었어요. 다음 판에 도전하세요!"
     · 금액은 settleBig 이 남긴 box.__kpDelta / .kp-bill[data-nyang-delta] 에서 읽는다(없으면 금액 없는 문구 = 돈 없는 모드에서 거짓 금액 0) */
  var KP_PETBAND_TXT = {
    ko: { win: '주인님, 이겼어요! 총 {amt} 땄어요!', lose: '아쉽네요… 깽깽… {amt} 잃었어요. 다음 판에 도전하세요!', draw: '비겼어요! 한 판 더 해 볼까요?', win0: '주인님, 이겼어요! 정말 멋져요!', lose0: '아쉽네요… 깽깽… 다음 판에 도전하세요!' },
    en: { win: 'We won! You pocketed {amt}!', lose: 'Aww, tough break… You lost {amt}. Let’s get the next round!', draw: 'A draw! One more round?', win0: 'We won! That was awesome!', lose0: 'Aww, tough break… Let’s get the next round!' },
    ja: { win: 'ご主人様、やったね！{amt}も勝ったよ！', lose: '惜しかったですね… {amt}負けちゃいました。次の局もいっしょに頑張りましょう！', draw: '引き分け！もう一局いきますか？', win0: 'ご主人様、勝ちました！すごいです！', lose0: '惜しかったですね… 次の局もいっしょに頑張りましょう！' },
    zh: { win: '主人，我們贏了！總共贏了 {amt}！', lose: '好可惜喔… 輸了 {amt}。下一局再挑戰吧！', draw: '平手！再來一局吧？', win0: '主人，我們贏了！太棒了！', lose0: '好可惜喔… 下一局再挑戰吧！' },
    de: { win: 'Juhu, gewonnen! Wir haben {amt} erspielt!', lose: 'Schade… Wir haben {amt} verloren. Nächste Runde klappt es!', draw: 'Unentschieden! Noch eine Runde?', win0: 'Gewonnen! Das war stark!', lose0: 'Schade… Nächste Runde klappt es!' },
    fr: { win: 'On a gagné ! Vous avez remporté {amt} !', lose: 'Dommage… Vous perdez {amt}. On retente la manche suivante ?', draw: 'Match nul ! On en refait une ?', win0: 'On a gagné ! C’était super !', lose0: 'Dommage… On retente la manche suivante ?' },
    es: { win: '¡Ganamos! ¡Nos llevamos {amt}!', lose: '¡Qué pena…! Perdimos {amt}. ¡Vamos a por la siguiente ronda!', draw: '¡Empate! ¿Otra ronda?', win0: '¡Ganamos! ¡Qué grande!', lose0: '¡Qué pena…! ¡Vamos a por la siguiente ronda!' }
  };
  function petBandLine(key, amt) {
    var T = KP_PETBAND_TXT[String(KP.lang || 'ko').toLowerCase()] || KP_PETBAND_TXT.ko;
    var tpl = (key === 'draw') ? T.draw : (amt ? T[key] : T[key + '0']);
    return String(tpl || '').split('{amt}').join(amt || '');
  }
  KP.resultPetBand = function (box, outcome, info) {
    try {
      if (!box || box.querySelector('.kp-petres')) return null;
      var key = outcome === 'win' ? 'win' : (outcome === 'loss' ? 'lose' : 'draw');
      /* 2026-12-30 PR #103AB addendum: 문구 표 키는 lose 지만 CSS/QA 속성(data-kp-petres)은 win|loss|draw — 패배 밴드가 hungry 사진·kp-pet-sad 를 못 받던 키 불일치 수정 */
      var bandKey = key === 'lose' ? 'loss' : key;
      var delta = null, bal = null;
      if (box.__kpDelta != null) { delta = Number(box.__kpDelta) || 0; bal = (box.__kpBal != null) ? box.__kpBal : (KP.nyang ? KP.nyang.bal() : null); }
      else { var bill = box.querySelector('.kp-bill[data-nyang-delta]'); if (bill) { delta = Number(bill.getAttribute('data-nyang-delta')) || 0; bal = KP.nyang ? KP.nyang.bal() : null; } }
      var amt = (delta != null && KP.nyang && KP.nyang.fmt) ? KP.nyang.fmt(Math.abs(delta)) : '';
      var line = petBandLine(key, amt);
      var api = window.korenPetBubble || null, pet = null, anim = '';
      try { if (api && api.avatar) pet = api.avatar(key === 'win' ? 'happy' : (key === 'lose' ? 'hungry' : 'happy')); } catch (eA) {}
      try { if (pet && key === 'win' && api && api.animUrlFor) anim = api.animUrlFor(pet) || ''; } catch (eB) {}
      var src = (pet && (anim || pet.url)) || '';
      var band = KP.h('div', { class: 'kp-petres', 'data-kp-petres': bandKey, 'data-kpb-event': 'game_' + key, role: 'status', 'aria-live': 'polite' });
      var petBox = KP.h('div', { class: 'kp-petres__pet', 'aria-hidden': 'true' });
      if (src) petBox.appendChild(KP.h('img', { class: 'kp-petres__img', src: src, alt: '', decoding: 'async' }));
      else petBox.textContent = '🐶';
      band.appendChild(petBox);
      band.appendChild(KP.h('div', { class: 'kp-petres__bubble', 'data-kp-petres-text': key, text: line }));
      var hero = box.querySelector('.kp-billhero'), ref = null;
      if (hero) ref = hero.nextSibling;
      else { var h = box.querySelector('h3'); ref = h ? h.nextSibling : box.firstChild; if (ref && ref.nodeType === 1 && ref.tagName === 'P') ref = ref.nextSibling; }
      if (!ref) ref = box.querySelector('.ctrls') || null;
      box.insertBefore(band, ref);
      box.setAttribute('data-kp-petres', bandKey);
      /* 일반 게임_승패 토스트(금액 없는 42px 아바타)는 이 밴드로 대체 — 중복 말풍선 0 */
      try { window.__kpPetBandAt = Date.now(); if (window.korenPetBubble && window.korenPetBubble.clear) window.korenPetBubble.clear(); } catch (eC) {}
      /* 추억 도감(반려친구 기억)에 이번 판 금액도 남긴다 — korenpet:react 가 먼저 오늘 기록을 만들었으면 금액 칸만 채움 */
      try { if (delta != null && window.KPLife && window.KPLife.remember && (key === 'win' || key === 'lose')) window.KPLife.remember(key === 'win' ? 9 : 10, KP.nyang.fmtSigned(delta)); } catch (eM) {}
      /* 반려친구 소리: 승리=신난 소리 · 패배=시무룩한 낑낑 (밤·음소거는 pet-sound 가 스스로 차단) */
      try { if (window.kpPetVoice && (key === 'win' || key === 'lose')) setTimeout(function () { try { if (band.isConnected) window.kpPetVoice(key === 'win' ? 'game_win' : 'game_lose'); } catch (eV) {} }, 60); } catch (eS) {}
      return band;
    } catch (e) { return null; }
  };

  KP.clearStage = function (ctx, info) {
    if (ctx.takeResult && !ctx.takeResult()) return document.createElement('span');
    info = info || {};
    var c = KP.cur, total = ctx.stageCount;
    var cleared = Math.max(KP.progress.get(ctx.id), Math.min(total, ctx.stage + 1));
    KP.progress.markWin(ctx.id, ctx.stage);
    KP.progress.set(ctx.id, Math.min(total - 1, cleared));
    if (KP.stats) KP.stats.record(ctx.id, ctx.stage, 'win');
    try{window.korenPet&&window.korenPet.react('game_win');}catch(e){} /*W9PET:game_win*/
    ctx.ticketAttempt = null;   /* PR#103 — 승리 조건 티켓 보상 폐지 */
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
        (!last) ? KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-next': '1', onclick: function () { kpNextChecked(ctx, ctx.stage + 1); } }, KP.t('nextRound')) : null,
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-again': '1', onclick: function () { kpRestartChecked(ctx); } }, KP.t('again'))
      ].filter(Boolean))
    ]);
    if (last && info.lastSub) {
      box.insertBefore(KP.h('p', { html: info.lastSub }), box.querySelector('.ctrls'));
    }
    try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, 'win', info, box); } catch (e1) {}
    /* PR#103 — 첫 클리어(승리) 티켓 지급 폐지 → 플레이 완료 참여 보상(냥 +300 · 하루 2회) */
    try { if (window.KP && KP.nyang && KP.nyang.stagePlayBonus) KP.nyang.stagePlayBonus(ctx.id, ctx.stage).then(function (nb) {
      if (!nb || KP.cur !== c || !box.isConnected) return; if(box._kpBill){box._kpBill(nb);return;}
      box.insertBefore(KP.h('div', { class: 'ticketbox', 'data-nyang-play-grant': '1' }, [
        KP.h('b', { class: 'ticketbox__title', text: KP.t('stagePlayBonus', { n: KP.nyang.fmt(nb) }) }),
        KP.h('small', { class: 'ticketbox__note', text: KP.t('stagePlayBonusNote') })
      ]), box.querySelector('.resultstats') || box.querySelector('.ctrls'));
    }).catch(function () {}); } catch (eSPW) {}
    if (KP.stats) box.insertBefore(KP.stats.box(ctx.id, ctx.stage), box.querySelector('.ctrls'));
    try { if (!ctx.duel) KP.resultPetBand(box, 'win', info); } catch (ePB0) {}
    attachResultClose(box);
    roundPartner(box,ctx);
    return box;
  };

  /* ---------- 책 CTA (결과 화면 → 정식 교재·열람권 무료 보기) ---------- */
  KP.bookCta = function (book, opts) {
    if (APP_MODE || !book) return null;   /* 앱 모드: 교재·유료 스토어 CTA 숨김 */
    opts = opts || {};
    var memberUrl = book.memberUrl || ('https://korenart.kr/store/member/' + (KP.lang === 'ko' ? '' : KP.lang + '/'));
    return KP.h('div', { class: 'bookcta' }, [
      KP.h('div', { class: 'bookcta__kicker', text: opts.kicker || KP.t('bookKicker') }),
      KP.h('b', { text: book.title }),
      KP.h('p', { text: book.desc }),
      KP.h('div', { class: 'bookcta__btns' }, [
        KP.h('a', { class: 'btn btn--book', href: book.url, target: '_blank', rel: 'noopener', 'data-book-key': book.key || 'book', onclick: function () { KP.track('book_click', { book_id: book.key || 'book', from: opts.from || 'result' }); } }, KP.t('bookOpen')),
        KP.h('a', { class: 'btn btn--ghost', href: memberUrl, rel: 'noopener', 'data-book-key': (book.key || 'book') + '_ticket', onclick: function () { KP.track('book_click', { book_id: (book.key || 'book') + '_ticket', from: opts.from || 'result' }); } }, KP.t('bookTicket'))
      ])
    ]);
  };

  /* ---------- 게임 그림 공략서 직통 버튼 (실물 그림 1:1 공략서 — GAMEOK 1:1 직통) ----------
     2026-12-23 공략서 6종 라이브 연결: 체스(en/de/fr/es) · 쇼기(ja) · 대만마작(zh)은 언어별 URL(urls)을 갖는다.
     그 언어에 공략서가 없으면 버튼을 띄우지 않는다(단일언어 원칙 — 다른 언어 책으로 보내지 않음). */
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
      de: '📖 Illustrierter Leitfaden – gratis · echtes Brett & 32 Steine', fr: '📖 Guide illustré gratuit · plateau réel et 32 pièces', es: '📖 Guía ilustrada gratis · tablero real y 32 piezas' },
    go: { url: 'https://korenart.kr/read/baduk-guide-kr/',
      ko: '📖 그림 공략서 무료 보기 · 실물 바둑판 19×19·흑백 돌', en: '📖 Free illustrated guide · real 19×19 board & stones',
      ja: '📖 図解攻略本を無料で読む · 実物19路盤と黒白の石', zh: '📖 免費看圖解攻略書 · 實物19路棋盤與黑白棋子',
      de: '📖 Illustrierter Leitfaden – gratis · echtes 19×19-Brett & Steine', fr: '📖 Guide illustré gratuit · vrai plateau 19×19 et pierres', es: '📖 Guía ilustrada gratis · tablero real 19×19 y piedras' },
    chess: { urls: {
        en: 'https://korenart.kr/read/chess-guide-en/', de: 'https://korenart.kr/read/chess-guide-de/',
        fr: 'https://korenart.kr/read/chess-guide-fr/', es: 'https://korenart.kr/read/chess-guide-es/' },
      en: '📖 Free illustrated guide · real 8×8 board & Staunton pieces',
      de: '📖 Illustrierter Leitfaden – gratis · echtes 8×8-Brett & Staunton-Figuren',
      fr: '📖 Guide illustré gratuit · vrai plateau 8×8 et pièces Staunton',
      es: '📖 Guía ilustrada gratis · tablero real 8×8 y piezas Staunton' },
    shogi: { urls: { ja: 'https://korenart.kr/read/shogi-guide-ja/' },
      ja: '📖 図解攻略本を無料で読む · 実物9×9盤と木の駒' },
    twmahjong: { urls: { zh: 'https://korenart.kr/read/mahjong-guide-zh/' },
      zh: '📖 免費看圖解攻略書 · 實物144張台灣麻將牌' }
  };
  function guideBookUrl(g) {
    if (!g) return null;
    if (g.urls) return g.urls[KP.lang] || null;
    return g.url || null;
  }
  function guideBook(gameId) {
    var g = GUIDE_BOOKS[gameId]; if (!g) return null;
    var u = guideBookUrl(g); if (!u) return null;
    return { url: u, label: g[KP.lang] || g.ko || '' };
  }
  function guideBookLink(gameId, cls) {
    if (APP_MODE) return null;   /* 앱 모드(?app=store): 외부 스토어 CTA 숨김 */
    var g = guideBook(gameId); if (!g) return null;
    return KP.h('a', {
      class: 'gd-guidebook' + (cls ? ' ' + cls : ''), href: g.url, rel: 'noopener',
      'data-guide-book': gameId,
      onclick: function () { try { KP.track('guide_book_click', { game_id: gameId }); } catch (e) {} }
    }, g.label);
  }
  KP.guideBook = guideBook;
  KP.guideBookLink = guideBookLink;
  /* ---------- 2026-12-22 (EU전격3) 7개국 공통 UX — 게임 배우기 추천(일일 로테이션) · 찜 리스트(localStorage) · 게임 쉽게 배우기 (공략법) · 빠른 규칙 요약 ---------- */
  var UXF_TXT = {
    ko: { recTitle: '🎓 게임 배우기 추천', recSub: '오늘의 추천 게임 — 하루에 한 번 새로 바뀌어요', recRotate: '↻ 다른 게임 보기',
      recPlay: '▶ 게임 보기', recLearn: '📖 게임 쉽게 배우기 (공략법)', learnEasy: '게임 쉽게 배우기 (공략법)',
      favTitle: '⭐ 찜 리스트', favSub: '최근에 본·해 본 게임', favClear: '비우기',
      sheetTitle: '게임 쉽게 배우기 (공략법)', sheetRules: '한눈에 보는 기본 규칙', sheetLevels: '난이도 5단계',
      sheetNote: '이 게임의 그림 공략서는 준비 중이에요. 위 규칙 요약으로 바로 시작해 보세요.', sheetClose: '닫기', sheetPlay: '게임 보기 →' },
    en: { recTitle: '🎓 Learn to Play — Today’s Pick', recSub: 'Today’s pick — a new game each day', recRotate: '↻ Show another',
      recPlay: '▶ View game', recLearn: '📖 Learn Easy (Guide)', learnEasy: 'Learn Easy (Guide)',
      favTitle: '⭐ Saved Games', favSub: 'Games you looked at or played recently', favClear: 'Clear',
      sheetTitle: 'Learn Easy (Guide)', sheetRules: 'Quick rules', sheetLevels: '5 difficulty levels',
      sheetNote: 'The illustrated guide for this game is still on its way. Use the quick rules above to start right away.', sheetClose: 'Close', sheetPlay: 'View game →' },
    ja: { recTitle: '🎓 遊び方を学ぶおすすめ', recSub: '今日のおすすめ — 1日1回入れ替わります', recRotate: '↻ 別のゲームを見る',
      recPlay: '▶ ゲームを見る', recLearn: '📖 かんたん遊び方 (攻略)', learnEasy: 'かんたん遊び方 (攻略)',
      favTitle: '⭐ お気に入り', favSub: '最近見た・遊んだゲーム', favClear: 'クリア',
      sheetTitle: 'かんたん遊び方 (攻略)', sheetRules: 'ひと目でわかる基本ルール', sheetLevels: '5段階の難易度',
      sheetNote: 'このゲームの図解攻略本は準備中です。上のルール要点ですぐ始められます。', sheetClose: '閉じる', sheetPlay: 'ゲームを見る →' },
    zh: { recTitle: '🎓 學習玩法推薦', recSub: '今日推薦 — 每天自動更換一次', recRotate: '↻ 換一個遊戲',
      recPlay: '▶ 查看遊戲', recLearn: '📖 輕鬆學玩法 (攻略)', learnEasy: '輕鬆學玩法 (攻略)',
      favTitle: '⭐ 收藏清單', favSub: '最近看過・玩過的遊戲', favClear: '清空',
      sheetTitle: '輕鬆學玩法 (攻略)', sheetRules: '一目了然的基本規則', sheetLevels: '5級難度',
      sheetNote: '這款遊戲的圖解攻略書正在準備中，先用上面的規則摘要開始吧。', sheetClose: '關閉', sheetPlay: '查看遊戲 →' },
    de: { recTitle: '🎓 Spielempfehlung zum Lernen', recSub: 'Der Tipp des Tages — wechselt einmal am Tag', recRotate: '↻ Anderes Spiel',
      recPlay: '▶ Spiel ansehen', recLearn: '📖 Leicht lernen (Anleitung)', learnEasy: 'Leicht lernen (Anleitung)',
      favTitle: '⭐ Favoriten', favSub: 'Zuletzt angesehene und gespielte Spiele', favClear: 'Leeren',
      sheetTitle: 'Leicht lernen (Anleitung)', sheetRules: 'Kurzregeln auf einen Blick', sheetLevels: '5 Schwierigkeitsstufen',
      sheetNote: 'Die illustrierte Anleitung zu diesem Spiel ist noch in Arbeit. Starte gleich mit dieser kurzen Übersicht.', sheetClose: 'Schließen', sheetPlay: 'Spiel ansehen →' },
    fr: { recTitle: '🎓 Recommandé pour apprendre', recSub: 'Le choix du jour — change une fois par jour', recRotate: '↻ Un autre jeu',
      recPlay: '▶ Voir le jeu', recLearn: '📖 Apprendre facilement (Guide)', learnEasy: 'Apprendre facilement (Guide)',
      favTitle: '⭐ Favoris', favSub: 'Jeux consultés et joués récemment', favClear: 'Vider',
      sheetTitle: 'Apprendre facilement (Guide)', sheetRules: 'Règles essentielles en bref', sheetLevels: '5 niveaux de difficulté',
      sheetNote: 'Le guide illustré de ce jeu est encore en préparation. Commencez dès maintenant avec ce résumé.', sheetClose: 'Fermer', sheetPlay: 'Voir le jeu →' },
    es: { recTitle: '🎓 Recomendado para aprender', recSub: 'El juego del día — cambia una vez al día', recRotate: '↻ Otro juego',
      recPlay: '▶ Ver juego', recLearn: '📖 Aprender fácil (Guía)', learnEasy: 'Aprender fácil (Guía)',
      favTitle: '⭐ Favoritos', favSub: 'Juegos que viste o jugaste hace poco', favClear: 'Vaciar',
      sheetTitle: 'Aprender fácil (Guía)', sheetRules: 'Reglas básicas de un vistazo', sheetLevels: '5 niveles de dificultad',
      sheetNote: 'La guía ilustrada de este juego aún se está preparando. Empieza ya con este resumen.', sheetClose: 'Cerrar', sheetPlay: 'Ver juego →' }
  };
  function uxf() { return UXF_TXT[KP.lang] || UXF_TXT.ko; }
  /* 게임별 한 줄 규칙 요약 (일부 언어에 없으면 en→ko 순으로 대체) */
  var QUICK_RULES = {"ko":{"chess":"말을 규칙대로 움직여 상대 왕을 체크메이트하세요. 캐슬링·앙파상·승격이 모두 들어 있어요.","solitaire":"카드 52장을 네 개의 기초 더미에 A부터 K까지 차례로 정리하세요. 앞면 카드는 색을 번갈아 내림차순으로 쌓아요.","blackjack":"내 카드 합계가 21을 넘지 않으면서 상대보다 높으면 이겨요. 내가 먼저 21을 넘으면 바로 져요. 21 이하에서 멈춘 뒤 상대가 21을 넘으면 내가 이겨요.","yacht":"주사위 5개를 최대 3번 굴려 조합을 만들고 점수표 칸을 채우세요. 요트(같은 눈 5개)가 최고점이에요.","othello":"빈 칸에 돌을 놓아 가로·세로·대각선으로 상대 돌을 끼우고 뒤집으세요. 마지막에 돌이 더 많은 쪽이 이겨요.","connect4":"한 열에 원반을 떨어뜨려 가로·세로·대각선으로 4개를 먼저 잇는 쪽이 이겨요. AI의 3개 연결을 막으세요.","wordle":"뜻을 보고 세 글자 낱말을 정해진 횟수 안에 맞히세요. 초록은 글자와 위치가 모두 맞았다는 뜻이에요. 노랑 글자는 다른 자리에 놓아 보세요.","crossword":"가로·세로 힌트를 보고 칸을 눌러 글자를 채우세요. 5×5부터 13×13까지 20단계가 있어요.","sudoku":"각 행·열·3×3 상자에 1부터 9를 한 번씩 넣으세요. 빈 칸을 누르고 숫자를 고르면 돼요.","minesweeper":"주변 지뢰 수를 힌트 삼아 안전한 칸을 모두 여세요. 첫 번째 칸은 항상 안전하고, 깃발 모드로 지뢰를 표시할 수 있어요.","checkers":"대각선으로 한 칸씩 움직이거나 상대 말을 뛰어넘어 잡으세요. 잡을 수 있으면 반드시 잡아야 하고, 끝까지 가면 왕이 돼요.","freecell":"카드가 모두 보이는 상태에서 네 개의 기초 더미를 A부터 K까지 완성하세요. 빈칸(프리셀)과 빈 열을 임시 보관으로 써요.","spider":"같은 무늬 카드를 내림차순으로 쌓아 K부터 A까지 한 벌이 되면 치워요. 8벌을 모두 완성하면 승리예요.","g2048":"같은 숫자 타일을 밀어 합치고 화면에 표시된 목표 타일을 만드세요. 단계마다 목표가 달라요. 큰 숫자를 한쪽에 모아 움직일 자리를 남겨 두세요.","tetris":"떨어지는 블록을 회전·이동해 가로줄을 가득 채워 지우세요. 정해진 줄 수를 모두 지우면 클리어예요.","snake":"뱀을 움직여 먹이를 먹으면 몸이 길어져요. 벽과 자기 꼬리에 부딪히지 않게 목표만큼 먹이를 먹으세요.","poker5":"카드 5장 중 바꿀 카드를 고르고 새 카드로 교체한 뒤, 족보를 비교해 AI와 승부하세요. 원페어부터 로열 플러시까지 있어요.","trivia":"제한 시간 안에 마지막 문제까지 답하면 완주해요. 보기에서 답을 고르세요. 틀려도 정답을 확인하고 다음 문제로 넘어가요.","wordmatch":"뒤집힌 카드 두 장을 차례로 눌러 짝이 맞는 단어를 찾으세요. 짝을 모두 맞히면 클리어예요.","wordscramble":"섞인 글자를 순서대로 눌러 숨은 단어를 만드세요. 틀리면 처음부터 다시 만들면 돼요.","ballsort":"튜브를 눌러 공을 집어 다른 튜브에 부으세요. 모든 튜브가 한 가지 색만 담으면 클리어예요.","sudokux":"스도쿠와 같은 규칙에 두 대각선에도 1부터 9를 한 번씩 들어가야 해요. 빈 칸을 눌러 숫자를 고르세요.","bingo":"내 카드의 숫자를 불러 양쪽 카드에 모두 표시하세요. AI보다 먼저 한 줄을 완성하면 이겨요.","hex":"육각형 판에서 내 쪽 두 변을 서로 연결하면 이겨요. AI가 위아래를 잇기 전에 먼저 연결하세요.","memory":"카드를 뒤집어 같은 그림끼리 짝을 맞추세요. 짝을 맞히면 그대로 두고, 틀리면 다시 뒤집혀요.","blockpuzzle":"조각을 골라 10×10 판의 빈 칸에 끼워 넣고 가로·세로 줄을 가득 채워 지우세요. 목표 점수에 먼저 닿으면 이겨요.","brick":"패들을 좌우로 움직여 공을 튕겨 벽돌을 모두 깨세요. 공을 놓치면 목숨이 하나 줄어요.","slide15":"빈칸 옆 숫자를 밀어 왼쪽 위부터 차례로 정리하고 마지막 칸을 비워 두세요. 단계에 따라 3×3, 4×4, 5×5 판이 나와요. 맨 윗줄부터 맞춰 보세요.","connect2":"같은 그림 타일 두 개를 골라 두 번 이하로 꺾어 연결하세요. 길이 막히면 타일이 다시 섞여요.","pipes":"파이프를 눌러 돌리며 모든 끝을 이어 누수가 없게 만드세요. 틈 없이 다 연결되면 클리어예요.","flow":"같은 색 끝점을 눌러 시작하고 이웃한 칸을 칠해 판 전체를 채우세요. 선이 겹치지 않게 색마다 한 줄로 연결해요.","hanoi":"이동 횟수 안에 모든 원판을 세 번째 기둥으로 옮기세요. 출발 기둥과 도착 기둥을 차례로 누르세요. 큰 원판은 작은 원판 위에 놓을 수 없어요.","bulls":"겹치지 않는 숫자를 정해진 자릿수만큼 입력해 맞힌 횟수(스트라이크)와 숫자만 맞힌 횟수(볼)를 힌트로 정답을 찾으세요.","nonogram":"행과 열의 숫자 힌트를 읽고 칠할 칸(■)과 표시할 칸(✕)을 정해 그림을 완성하세요. 모든 줄의 힌트와 맞으면 클리어예요.","peg":"말을 눌러 빈 구멍 두 칸 건너로 뛰게 하여 하나만 남기세요. 건너뛴 말은 사라지고, 마지막 한 개가 남으면 클리어예요.","mathsprint":"시간과 기회가 남아 있을 때 마지막 계산 문제까지 풀면 이겨요. 틀릴 때마다 기회가 하나 줄어요. 세 번 틀리면 도전이 끝나요.","numrummy":"내 타일 중 같은 숫자 3~4장 또는 같은 색 연속 숫자 3장 이상을 골라 [내기]를 누르세요. 모든 타일을 내면 클리어예요.","maze":"화살표 버튼으로 미로를 걸어 다니며 열쇠를 모두 모으고, 문을 열고 출구로 탈출하세요.","stroop":"글자가 말하는 색은 무시하고 글자의 잉크 색을 고르세요. 시간 안에 맞힌 개수를 채우면 클리어예요.","oddone":"판 위에서 다른 칸들과 미묘하게 다른 모양 하나를 찾아 누르세요. 찾을수록 다음 문제가 나오고, 시간 안에 목표만큼 찾으면 클리어예요.","flashmem":"잠깐 나타나는 숫자와 위치를 기억한 뒤 1부터 차례로 칸을 누르세요. 단계에 따라 숫자가 보이는 시간이 달라져요. 틀리면 정답을 보고 다시 도전하세요.","backgammon":"다섯 말을 내 집으로 모은 뒤 판 밖으로 모두 먼저 빼내면 이겨요. 주사위를 굴린 뒤 움직일 말과 도착할 곳을 고르세요.","battleship":"탄약이 떨어지기 전에 상대 함대를 모두 먼저 격침하면 이겨요. 바다의 칸을 눌러 발사하세요. 배는 크기에 따라 두 칸에서 다섯 칸까지 이어져 있어요.","hearts":"벌점을 가장 적게 모아야 이겨요. 누군가 종료 점수에 도달하면 총점을 비교해요. 하트 한 장은 1점, 스페이드 퀸은 13점이에요. 한 사람이 벌점 26점을 전부 가져가면 다른 사람들에게 26점씩 더해져요.","baccarat":"플레이어와 뱅커 중 이길 쪽에 걸고 카드를 뒤집으세요. 합계의 끝자리가 9에 가까운 쪽이 이겨요.","mancala":"구덩이의 씨앗을 하나씩 나눠 놓고 내 창고에 상대보다 더 많이 모으세요. 마지막 씨앗이 내 창고에 들어가면 한 번 더 두어요.","morris9":"말을 놓아 가로·세로 3개를 나란히 만들면 상대 말을 하나 잡아요. 상대를 움직일 수 없게 하거나 말을 2개 이하로 줄이면 이겨요.","reversix":"6×6 작은 판에서 빈 칸에 돌을 놓아 상대 돌을 뒤집으세요. 낄 수 있는 자리가 없으면 차례를 넘기고, 마지막에 돌이 많은 쪽이 이겨요.","chinesecheckers":"말을 한 칸 옮기거나 다른 말을 뛰어넘어 건너편 별 모양 진영으로 모두 옮기세요. 가장 먼저 전부 옮기면 이겨요.","kenken":"각 행·열에 1부터 n까지 한 번씩 넣고, 굵은 선으로 묶인 칸의 합·곱·차·몫을 맞추세요. 모든 칸을 채우면 클리어예요.","kakuro":"칸의 합계 힌트를 보고 1부터 9까지의 숫자를 겹치지 않게 넣으세요. 한 줄 안에서 같은 숫자는 한 번만 쓸 수 있어요.","slitherlink":"한 줄로 이어진 닫힌 고리를 그리세요. 숫자가 적힌 칸은 그 수만큼 변이 고리로 둘러싸이고, 한 칸에 고리가 두 개 이상 돌지 않게 해요.","hitori":"칸을 검게 칠해 어떤 행·열에도 같은 숫자가 두 번 나오지 않게 하세요. 칠한 칸은 서로 붙어서도, 안 칠한 칸을 완전히 막아서도 안 돼요.","nurikabe":"숫자가 적힌 칸을 씨앗으로, 그 숫자만큼 칸이 이어진 섬을 만드세요. 나머지 칸은 끊기지 않는 하나의 바다가 되어야 해요.","futoshiki":"각 행·열에 1부터 n까지 한 번씩 넣되, 칸 사이의 부등호(<, >)가 가리키는 대소 관계를 지키세요.","takuzu":"0과 1을 반반씩 넣되, 같은 숫자가 세 번 연속으로 나오면 안 돼요. 어떤 두 행이나 두 열도 서로 똑같으면 안 돼요.","magicsq":"가로·세로·두 대각선의 합이 모두 같아지도록 빈칸을 채우세요. 3×3부터 5×5까지 있어요. 빈칸이 하나뿐인 줄부터 계산해 보세요.","game24":"주어진 숫자 네 개를 모두 한 번씩, 사칙연산만 써서 24를 만드세요. 괄호도 자유롭게 쓸 수 있어요.","eqmaker":"숫자 사이에 사칙연산 기호를 넣어 목표 결과가 나오는 식을 만드세요. 곱셈과 나눗셈을 먼저 계산해요.","primes":"판에서 소수를 모두 찾아 누르세요. 소수는 약수가 1과 자기 자신뿐인 수예요. 소수가 아닌 수를 누르면 기회가 하나 줄어요. 세 번 틀리면 도전이 끝나요.","fracscale":"두 분수의 크기를 비교하거나 빈칸에 들어갈 수를 골라, 저울 양쪽이 똑같아지게 만드세요.","dominoes":"판의 숫자들을 두 칸짜리 도미노로 빈틈없이 덮으세요. 도미노 두 칸의 숫자 합이 목표(또는 일치)에 맞아야 해요.","tetravex":"숫자가 적힌 사각 타일을 판 위에 옮겨, 서로 맞닿는 변의 숫자가 같도록 배열하세요.","pentomino":"다섯 칸짜리 조각들을 돌리고 뒤집어 판을 빈틈없이 채우세요. 회전과 반전이 모두 가능해요.","rotmatch":"2×2 블록을 눌러 돌려 가며 시작 모양을 목표 모양과 똑같이 만드세요. 적은 회전으로 맞출수록 좋아요.","hexmines":"숫자를 힌트로 삼아 안전한 육각형을 모두 여세요. 첫 번째로 누르는 칸은 항상 안전해요.","pipesrot":"타일을 눌러 돌리며 모든 파이프를 하나로 연결하세요. 시작 칸과 끝 칸이 바깥으로 이어져야 해요.","hex2048":"육각형 판을 여섯 방향으로 밀어 같은 숫자를 합치세요. 목표 타일(128~2048)을 만들면 클리어예요.","bubbles":"빈 칸을 눌러 공을 붙이고, 같은 색 세 개 이상을 터뜨리세요. 공이 맨 아래에 닿으면 게임이 끝나요.","pacmaze":"유령을 피해 미로의 점을 모두 먹으면 이겨요. 방향 버튼으로 움직이세요. 유령에게 잡힐 때마다 목숨이 하나 줄어요.","spacedef":"우주선을 좌우로 움직여 적의 공격을 피하고, 쏘아서 모든 적을 없애세요. 모든 웨이브를 막으면 클리어예요.","towerdef":"기지의 목숨이 남은 채 마지막 공격까지 막아 내면 이겨요. 적이 길 끝에 닿으면 목숨이 하나 줄어요. 길 주변에 타워를 세워 적을 막으세요.","curling":"각도와 힘을 조절해 스톤을 밀어, 상대보다 하우스(과녁)에 더 가까이 붙이면 점수를 얻어요. 마지막에 점수가 많은 쪽이 이겨요.","billiards":"공이 모두 사라지면 상대와 득점을 비교해요. 더 많이 넣은 사람이 이기고 같은 점수면 비겨요. 방향 버튼으로 각도를 맞춘 뒤 샷을 누르세요. 경로에 있는 공을 맞히면 1점을 얻어요.","bowling":"단계별로 3~6프레임을 진행해 상대보다 더 많은 핀을 쓰러뜨리세요. 방향과 스핀, 세기를 고르고 투구를 누르세요. 매번 쓰러진 핀 수가 점수에 더해져요.","darts":"남은 다트로 점수를 정확히 0으로 만들면 이겨요. 단계에 따라 101~501점에서 시작해요. 숫자와 배수를 고른 뒤 던지세요. 남은 점수를 넘기거나 1점만 남기면 다트만 하나 줄어요.","hangman":"틀린 횟수가 다 차기 전에 숨은 단어를 맞히세요. 글자를 하나씩 고르면 힌트도 함께 보여요.","wordsearch":"격자 속 숨은 단어를 찾아 처음부터 끝까지 드래그하세요. 모든 단어를 찾으면 클리어예요.","chosung":"첫 글자와 칸 수 힌트를 보고 숨은 단어를 고르세요. 힌트 문장이 뜻을 알려 줘요.","busu":"그리스어·라틴어 어원이 가진 뜻을 고르세요. 어원을 알면 낯선 단어의 뜻을 짐작할 수 있어요.","engquiz":"제시된 영어 단어의 뜻으로 알맞은 것을 고르세요. 어휘력을 차근차근 늘려 줘요.","idiommatch":"속담·관용어와 그 뜻을 짝으로 맞추세요. 왼쪽 항목을 누른 뒤 오른쪽에서 맞는 뜻을 누르면 돼요.","wordfill":"빈칸이 있는 문장을 읽고 알맞은 단어를 고르세요. 문맥에 맞는 말을 넣으면 클리어예요.","wordchain":"앞 단어의 마지막 글자로 시작하는 단어를 이어 가세요. AI보다 먼저 단어를 잇지 못하면 지는 거예요.","typing":"문장을 띄어쓰기와 문장 부호까지 똑같이 입력하세요. 시간제한 없이 걸린 시간을 재요.","simon":"색깔과 소리가 번쩍이는 순서를 기억했다가, 같은 순서로 눌러 보세요. 순서가 길어질수록 난도가 올라가요.","colorguide":"지시에 따라 맞는 색이나 방향을 누르세요. 규칙이 반대로 바뀌는 순간에는 반대로 해야 해요.","go":"집과 잡은 돌을 합산한 점수가 높은 쪽이 이겨요. 백은 덤으로 6.5집을 받아요. 패를 바로 되따낼 수 없어요. 대국이 끝나면 계가하기로 점수를 확인하세요.","gomoku":"가로·세로·대각선으로 내 돌을 다섯 개 이상 먼저 이으면 이겨요. 자유룰 적용(흑·백 모두 3·3 · 4·4 · 6목 이상 허용)이에요. 상대 돌이 네 개 이어졌다면 다음 돌을 놓을 자리를 막아 보세요.","janggi":"장기판 위에서 차·포·마 등을 움직여 상대 장을 잡거나, 상대가 둘 곳이 없게 만드세요. 궁성 안의 장은 궁성 안에서만 움직여요.","shogi":"상대 왕이 공격을 피할 수 없게 하면 이겨요. 잡은 말은 내 차례에 다시 놓을 수 있어요. 말마다 승격한 뒤의 움직임이 달라요. 각행은 용마로, 비차는 용왕으로 바뀌어요.","xiangqi":"상대 장을 공격해 피할 곳이 없게 하면 이겨요. 장은 궁성 안에서 움직여요. 포는 말 하나를 뛰어넘어 상대 말을 잡아요.","mahjong":"16장에 어떤 패 한 장을 보태면 완성되는지 보기에서 고르세요. 같은 패 세 장이나 같은 무늬의 연속된 세 장으로 다섯 묶음을 만들고, 같은 패 한 쌍을 남겨요.","hwatu":"같은 달의 패를 모아 7점 이상이 되면 스톱으로 이기거나 고로 계속할 수 있어요. 고를 부른 뒤 1점 이상 올리면 다시 선택할 수 있어요. 양쪽 손패가 모두 떨어질 때까지 스톱이 없으면 나가리(무승부)예요. 흔들기는 선언 1회마다 ×2(1회 ×2 · 2회 ×4 · 3회 ×8)이고, 첫 패에 같은 달 4장이면 총통으로 7점 승리하거나 계속 칠 수 있어요. 바닥 4장·양쪽 총통은 나가리예요. 폭탄을 쓰면 폭탄패 2장을 받아 손패 없이 더미만 뒤집어요. 3뻑·3흔들은 총통으로 최소 30점이에요.","yutnori":"윷을 던져 내 말 네 개를 모두 먼저 완주시키세요. 윷이나 모가 나오거나 상대 말을 잡으면 한 번 더 던져요. 별표에 있는 말은 앞으로 움직이면 완주해요.","seotda":"화투 두 장을 받아 족보를 비교하는 승부예요. 베팅·콜·다이를 고르고, 광땡·알리·독사 등 더 높은 족보를 가진 쪽이 이겨요.","twmahjong":"16장 마작으로 5개 조합과 1쌍을 완성해 후(胡)를 부르세요. 치·펑·깡을 활용하고, 화패를 받으면 보너스 점수를 얻어요.","hanafuda":"48장 하나후다로 같은 달 패를 맞춰 가져오고, 역할이 완성되면 승부(정산)를 부르거나 코이코이로 계속해 점수를 올리세요."},"en":{"chess":"Move your pieces by chess rules and checkmate the enemy king. Castling, en passant and promotion all work.","solitaire":"Sort all 52 cards onto the four foundations from A to K. Stack face-up cards in descending order, alternating colours.","blackjack":"Get as close to 21 as you can without going over. Choose hit or stand against the dealer AI.","yacht":"Roll five dice up to three times and fill a scorecard category. A yacht (five of a kind) scores highest.","othello":"Place a disc to sandwich and flip enemy discs in straight lines. The side with more discs at the end wins.","connect4":"Drop discs into a column and be the first to line up four in a row, column or diagonal. Block the AI’s threes.","wordle":"Guess the five-letter word within six tries. Green means right letter and spot, yellow means right letter only.","crossword":"Read the across and down clues, tap a square and pick letters. Twenty stages from 5×5 up to 13×13.","sudoku":"Fill every row, column and 3×3 box with the digits 1–9 once each. Tap an empty square and pick a number.","minesweeper":"Use the nearby numbers as clues and open every safe square. Your first tap is always safe — flag mines in flag mode.","checkers":"Move diagonally one square or jump over enemy pieces to capture. Captures are mandatory, and reaching the far row makes a king.","freecell":"With every card face-up, build the four foundations from A to K. Use the free cells and empty columns as temporary storage.","spider":"Stack same-suit cards in descending order and clear a full K-to-A run. Complete all eight runs to win.","g2048":"Slide tiles to merge matching numbers and reach 2048. A new tile appears after every move — no moves left ends the game.","tetris":"Rotate and slide the falling blocks to fill and clear complete rows. Clear the target number of lines to win.","snake":"Move the snake to eat food and grow longer. Avoid walls and your own tail while eating the target amount.","poker5":"Choose which of your five cards to hold or swap, then compare poker hands against the AI, from one pair to royal flush.","trivia":"Pick the right answer out of four before the timer runs out. More correct answers wins — a wrong guess still shows the explanation.","wordmatch":"Tap two cards in turn to find matching word pairs. Match every pair to clear the stage.","wordscramble":"Tap the mixed letters in order to build the hidden word. If it is wrong, just build it again from the start.","ballsort":"Tap a tube to pick up a ball, then tap another tube to pour. Clear the stage when every tube holds a single colour.","sudokux":"Same rules as Sudoku, plus both diagonals must also contain 1–9 once each. Tap a square and pick a number.","bingo":"Call a number on your card — it gets marked on both cards. Complete a line before the AI to win.","hex":"Connect your two opposite sides on the hex board to win. Do it before the AI joins its own sides.","memory":"Flip cards to match identical pictures. A match stays open; a miss turns both cards back over.","blockpuzzle":"Pick a piece and fit it on the 10×10 board, clearing full rows or columns. Reach the target score to win.","brick":"Move the paddle left and right to bounce the ball and break every brick. Miss the ball and you lose a life.","slide15":"Tap a tile beside the empty space to slide it, and put the numbers back in order from 1. Fewer moves is better.","connect2":"Pick two matching tiles and link them with at most two turns. If no pair is left, the tiles reshuffle.","pipes":"Tap the pipes to rotate them and connect every end with no leaks. Every pipe connected means the stage is clear.","flow":"Tap a colour’s end point, then neighbouring squares to fill the board. Lines must not cross — one path per colour.","hanoi":"Tap a peg to move a disc and move the whole stack to another peg. A larger disc can never go on a smaller one.","bulls":"Enter digits with no repeats and use the strikes (right digit and place) and balls (right digit, wrong place) as clues.","nonogram":"Read the number clues for each row and column, then fill (■) or mark (✕) squares to reveal the picture.","peg":"Tap a peg and jump it two spaces into an empty hole, removing the peg you jumped. Leave just one peg to clear the board.","mathsprint":"Answer as many sums as you can within the time and lives given. Addition, subtraction, multiplication and comparison questions appear.","numrummy":"Pick a set of 3–4 same numbers or a run of 3+ consecutive numbers in one colour from your rack, then play it. Empty your rack to win.","maze":"Walk through the maze with the arrow buttons, collect every key, open the door and reach the exit.","stroop":"Ignore what the word says and pick the colour of its ink. Hit the target number of correct picks before time runs out.","oddone":"Find and tap the one shape that differs slightly from the rest. Each find brings the next grid — reach the target before time runs out.","flashmem":"Remember where the numbers flash, then tap the cells in number order. A miss reveals the answer and moves to the next pattern.","backgammon":"Roll two dice and move your checkers; first to bear off every checker wins. Landing on a lone enemy checker sends it to the bar.","battleship":"Tap squares to find and sink the enemy fleet. A hit lets you fire again; a miss passes the turn.","hearts":"Play cards to avoid hearts and the queen of spades. Each heart adds 1 point and the queen 13; the lowest total wins.","baccarat":"Bet on player or banker, then reveal the cards. Whichever total ends closer to 9 wins.","mancala":"Pick a pit and sow its stones one by one around the board. If your last stone lands in your store, play again — most stones in your store wins.","morris9":"Form a row of three to remove an enemy piece. Win by leaving your rival fewer than three pieces or with no legal move.","reversix":"On a compact 6×6 board, place a disc to flip enemy discs. With no legal move you pass; most discs at the end wins.","chinesecheckers":"Move a marble one step or jump over others to bring all of them to the opposite star point. First to arrive with all marbles wins.","kenken":"Put 1 to n once in every row and column, and match the sum, product, difference or quotient shown for each caged group.","kakuro":"Use the clue sums to fill digits 1–9 without repeating a digit in any run. Every clue total must be met.","slitherlink":"Draw one single closed loop. Each number tells how many of that square’s sides are part of the loop — and the loop never splits.","hitori":"Shade cells so no number repeats in a row or column. Shaded cells may not touch each other or cut off the unshaded ones.","nurikabe":"Grow islands from the numbered cells, each with exactly that many squares. All remaining cells must form one connected sea.","futoshiki":"Fill 1 to n once in every row and column while respecting the inequality signs between neighbouring cells.","takuzu":"Fill half 0s and half 1s, never three equal in a row, and no two rows or columns may be identical.","magicsq":"Place the numbers 1 to n² once each so every row, column and diagonal adds up to the same total.","game24":"Use all four numbers once each with + − × ÷ (and brackets) to make exactly 24.","eqmaker":"Put operations between the numbers to build an equation that hits the target. Multiplication and division come first.","primes":"Tap every prime number on the grid and avoid the composites. Find them all before time runs out.","fracscale":"Compare two fractions or pick the missing number so that both sides of the scale balance.","dominoes":"Cover the grid with dominoes so every pair of neighbours is used once and each domino’s total matches the rule.","tetravex":"Arrange the numbered square tiles on the board so that the numbers on touching edges match.","pentomino":"Rotate and flip the five-square pieces to fill the board with no gaps. Both rotation and flipping are allowed.","rotmatch":"Tap 2×2 blocks to rotate them until the pattern matches the target. Fewer turns is better.","hexmines":"Use the numbers as clues and open every safe hexagon. Your first tap is always safe.","pipesrot":"Tap tiles to rotate them until every pipe is connected, with the start and end open to the outside.","hex2048":"Slide the hex board in six directions to merge equal numbers. Reach the target tile (128–2048) to clear the stage.","bubbles":"Tap an empty cell to attach a bubble and pop three or more of the same colour. If the bubbles reach the bottom, it is over.","pacmaze":"Eat every dot in the maze while dodging the ghosts. Three catches and the game is over.","spacedef":"Move your ship left and right, dodge enemy fire and shoot them down. Clear every wave to win.","towerdef":"Build towers on empty plots to guard the path, and spend your coins to add or upgrade towers. Survive every wave to win.","curling":"Set angle and power to slide your stone closer to the house than your rival’s. Most points after the ends wins.","billiards":"Aim the cue and set the power to pot the balls. Clear your group first, then sink the 8-ball to win the rack.","bowling":"Set power and spin, roll the ball and knock down as many pins as you can. Highest total over ten frames wins.","darts":"Set angle and power to score as high as you can within the rounds given. The closer to the bullseye, the more points.","hangman":"Guess the hidden word before you run out of wrong tries. Pick letters one by one — a hint is shown too.","wordsearch":"Drag across the grid to find the hidden words. Find every word on the list to clear the stage.","chosung":"Guess the word from its first letter and the length clue. The hint sentence tells you what it means.","busu":"Pick the meaning of the Greek or Latin root shown. Knowing roots lets you guess the meaning of unfamiliar words.","engquiz":"Choose the right meaning for each English word shown. Build your everyday vocabulary step by step.","idiommatch":"Match each proverb or idiom with its meaning. Tap an item on the left, then the meaning on the right.","wordfill":"Read the sentence with a gap and pick the word that fits. Choose what makes sense in the sentence to clear it.","wordchain":"Chain a word that starts with the last letter of the previous one. If you cannot continue before the AI does, you lose.","typing":"Copy the sentence exactly, including spaces and punctuation. Your time is recorded, but there is no time limit.","simon":"Watch and listen to the colour sequence, then tap the same order back. The sequence grows longer each round.","colorguide":"Tap the colour or direction the instruction asks for — but do the opposite when the rule flips.","go":"Place black stones on the intersections to surround territory and stones. More territory at the end wins — no immediate ko recapture.","gomoku":"Place five of your stones in a row — across, down or diagonally — before the AI does. Freestyle rules: for both black and white, 3·3, 4·4 and rows of 6 or more are all allowed. Block open fours at once.","janggi":"Move chariots, cannons and horses to capture the enemy general or leave it no legal move. The general stays inside the palace.","shogi":"Move your shogi pieces on the 5×5 mini board to capture the enemy king. Captured pieces can be dropped back on your turn.","xiangqi":"Move your xiangqi pieces on the 9×10 board to capture the enemy general. Mind the river limits and the general trapped in its palace.","mahjong":"From a 16-tile hand, choose what to discard and complete a waiting hand. Pick the tile that would finish the hand.","hwatu":"Match cards of the same month to take both. Count gwang, yeol, ttang and pi points, then call go to continue or stop to win from 7 points. If both hands run out with no stop, the round is a draw. Each hundeul declaration doubles the score (1×: ×2, 2×: ×4, 3×: ×8). Four cards of one month in your first hand is a chongtong — win with 7 points or keep playing; four on the field or chongtong for both players is a draw. After a bomb you get two bomb cards that flip one deck card without playing a hand card. Three ppeok or three hundeul is a chongtong worth at least 30 points.","yutnori":"Throw the four yut sticks and move by do, gae, geol, yut or mo. Bring all four pieces home first — stack on the same space and capture enemies to throw again.","seotda":"Compare two-card hwatu hands: bet, call or fold, and the higher hand wins — gwang-ttang, ali, doksa and more.","twmahjong":"Build five melds and a pair from 16 tiles to call hu. Use chow, pong and kong, and collect flower tiles for bonus points.","hanafuda":"Match cards of the same month from 48 hanafuda cards. When a yaku is complete, call shobu to take the points or koi-koi to continue and raise them."},"ja":{"chess":"駒をルール通りに動かし、相手の王をチェックメイトします。キャスリング・アンパッサン・昇格も正式対応。","solitaire":"52枚の札を4つの組札にAからKまで順にそろえます。表向きの札は色を交互に、大きい順から重ねます。","blackjack":"合計が21を超えないように、できるだけ21に近づけます。ヒット（引く）かスタンド（止める）でディーラーAIと勝負。","yacht":"サイコロ5個を最大3回振って役を作り、得点表のマスを埋めます。ヨット（同じ目5個）が最高得点。","othello":"石を置いて相手の石を一直線に挟み、裏返します。最後に石が多い方が勝ち。","connect4":"列に円盤を落とし、縦・横・斜めに4つ先につなげた方が勝ち。AIの3つ並びを止めましょう。","wordle":"6回以内に5文字の単語を当てます。緑は文字と位置が正解、黄は文字だけが正解のヒント。","crossword":"ヨコ・タテのヒントを見てマスを押し、文字を入れます。5×5から13×13まで20ステージ。","sudoku":"各行・各列・3×3ブロックに1から9を1回ずつ入れます。空きマスを押して数字を選びます。","minesweeper":"周りの数字をヒントに安全なマスをすべて開きます。最初の一押しは必ず安全。旗モードで地雷に印を付けられます。","checkers":"斜めに1マス進むか、相手の駒を飛び越えて取ります。取れるときは必ず取り、最奥段に着くと王になります。","freecell":"すべての札が表向きのまま、4つの組札をAからKまで完成させます。フリーセルと空き列を一時置き場に。","spider":"同じスートの札を大きい順に重ね、KからAまでの一組ができると消えます。8組すべて完成で勝利。","g2048":"同じ数字のタイルをスライドで合体させ、2048を作ります。動かすたびに新しいタイルが増え、動けなくなったら終了。","tetris":"落ちてくるブロックを回転・移動させ、横一列を埋めて消します。決められた行数を消せばクリア。","snake":"ヘビを動かしてエサを食べると体が伸びます。壁と自分のしっぽに当たらないように目標数まで食べましょう。","poker5":"5枚のうち残す札を選んで交換し、役を比べてAIと勝負します。ワンペアからロイヤルフラッシュまで。","trivia":"制限時間内に4つの選択肢から正解を選びます。正解数が多いほど高得点。間違えても解説が出ます。","wordmatch":"裏向きのカードを2枚ずつめくって、意味が合う言葉のペアを見つけます。全部のペアをそろえればクリア。","wordscramble":"混ざった文字を順に押して、隠れた単語を完成させます。間違えたら最初から作り直します。","ballsort":"チューブを押してボールを持ち上げ、別のチューブに移します。すべてのチューブが1色だけになればクリア。","sudokux":"数独と同じルールに加え、2本の対角線にも1から9を1回ずつ入れます。空きマスを押して数字を選びましょう。","bingo":"自分のカードの数字を選ぶと、両方のカードに印が付きます。AIより先に一列そろえれば勝ち。","hex":"六角形の盤で、自分の向かい合う2辺をつなげば勝ち。AIがつなぐ前に先につなぎましょう。","memory":"カードをめくって同じ絵をそろえます。当たればそのまま、外れたら裏返しに戻ります。","blockpuzzle":"ピースを選んで10×10の盤に置き、縦か横の列を埋めて消します。目標点に届けば勝ち。","brick":"パドルを左右に動かしてボールを弾き、レンガを全部壊します。ボールを落とすと残機が1つ減ります。","slide15":"空きマスの隣のタイルを押して動かし、数字を1から順に並べ直します。少ない手数で解くほど高評価。","connect2":"同じ絵のタイルを2枚選び、曲がり2回以内でつなぎます。つなげる組がなくなるとシャッフルされます。","pipes":"パイプを押して回転させ、すべての端をつないで漏れのないようにします。全部つながればクリア。","flow":"同じ色の端を押してから隣のマスをなぞり、盤全体を埋めます。線が交わらないよう、色ごとに1本の道でつなぎます。","hanoi":"柱を押して円盤を移し、すべての円盤を別の柱へ移します。大きい円盤を小さい円盤の上には置けません。","bulls":"重複しない数字を決められた桁数だけ入力し、ストライク（桁も位置も正解）とボール（数字だけ正解）をヒントに当てます。","nonogram":"行と列の数字ヒントを読み、塗るマス（■）と印のマス（✕）を決めて絵を完成させます。","peg":"駒を押し、隣の駒を飛び越えて2つ先の空き穴へ移します。飛び越えた駒は消え、最後に1つだけ残ればクリア。","mathsprint":"制限時間と残機のうちに、計算問題をできるだけ多く解きます。たし算・ひき算・かけ算・大小比較が出ます。","numrummy":"同じ数字3〜4枚、または同じ色の連続した数字3枚以上を選んで出します。手元のタイルをすべて出せばクリア。","maze":"矢印ボタンで迷路を歩き、カギをすべて集めて扉を開け、出口へ逃げます。","stroop":"言葉の意味は無視して、文字のインクの色を選びます。時間内に目標数だけ正解すればクリア。","oddone":"盤の中でほかと少しだけ違う形を1つ見つけて押します。見つけるたびに次の問題へ進み、時間内に目標数だけ見つければクリア。","flashmem":"一瞬表示される数字の位置を覚え、数字の順にマスを押します。間違えると答えが表示されて次のパターンへ進みます。","backgammon":"サイコロ2個を振って駒を動かし、すべての駒を自分の陣地に集めて上がれば勝ち。相手の1個だけの駒に止まるとバーへ送ります。","battleship":"座標を押して相手の艦隊を見つけ、全部沈めます。命中すると続けて撃て、外れると相手の番になります。","hearts":"ハートとスペードのクイーンを避けるように札を出します。ハート1枚で1点、クイーンは13点。合計が一番少ない人が勝ち。","baccarat":"プレイヤーかバンカーに賭けて札をめくります。合計の一の位が9に近い方が勝ち。","mancala":"穴を1つ選び、石を1個ずつ時計と逆回りにまきます。最後の石が自分の倉に入ればもう一度、倉の石が多い方が勝ち。","morris9":"自分の駒を3つ並べると相手の駒を1つ取れます。相手の駒を2つ以下にするか、動けなくすれば勝ち。","reversix":"6×6の小さな盤で石を置き、相手の石を挟んで裏返します。置ける場所がなければパス。最後に石が多い方が勝ち。","chinesecheckers":"駒を1マス動かすか飛び越えて、向かいの星形の陣地へ全部移します。最初に全駒を移した方が勝ち。","kenken":"各行・各列に1からnを1回ずつ入れ、太線で囲まれたブロックの和・積・差・商を合わせます。","kakuro":"合計のヒントを見て、1から9の数字を重ならないように入れます。同じ列や行の中で同じ数字は1回だけ。","slitherlink":"つながった1本の閉じたループを描きます。数字のマスはその数だけ辺がループに使われます。","hitori":"マスを黒く塗り、どの行・列にも同じ数字が2回出ないようにします。黒マスは隣り合ってはいけません。","nurikabe":"数字のマスから、その数だけの広さの島を作ります。残りのマスはつながった1つの海になります。","futoshiki":"各行・各列に1からnを1回ずつ入れ、隣り合うマスの不等号（<, >）の関係を守ります。","takuzu":"0と1を半分ずつ入れます。同じ数字が3つ続いてはいけず、同じ行や列が2つあってもいけません。","magicsq":"1からn²までの数字を1回ずつ入れ、すべての行・列・対角線の合計を同じにします。","game24":"4つの数字をすべて1回ずつ、＋−×÷とカッコを使って24を作ります。","eqmaker":"数字の間に演算子を入れて、目標の結果になる式を作ります。かけ算とわり算が先です。","primes":"盤の中の素数をすべて押し、合成数は避けます。時間内に全部見つければクリア。","fracscale":"2つの分数の大小を比べるか、空欄に入る数を選んで、はかりの両側を釣り合わせます。","dominoes":"盤の数字を2マスのドミノで隙間なく覆います。ドミノの2マスの合計が条件に合うようにします。","tetravex":"数字の書かれた四角いタイルを盤に並べ、接する辺の数字を一致させます。","pentomino":"5マスのピースを回転・反転させて、盤を隙間なく埋めます。回転も裏返しもできます。","rotmatch":"2×2のブロックを押して回し、最初の模様を目標の模様と同じにします。少ない回転でそろうほど高評価。","hexmines":"数字をヒントに安全な六角形をすべて開けます。最初の一押しは必ず安全。","pipesrot":"タイルを押して回転させ、すべてのパイプをつなぎます。始点と終点は盤の外へ向けて開きます。","hex2048":"六角形の盤を6方向にスライドさせ、同じ数字を合体させます。目標タイル（128〜2048）を作ればクリア。","bubbles":"空きマスを押して泡をくっつけ、同じ色を3つ以上消します。泡が一番下に届くと終了。","pacmaze":"迷路の点をすべて食べ、ゴーストを避けます。3回つかまると終了。","spacedef":"宇宙船を左右に動かして敵の攻撃をよけ、撃ち落とします。すべてのウェーブを防げばクリア。","towerdef":"空き地にタワーを建てて敵の通り道をふさぎ、稼いだコインでタワーを増やし強化します。すべてのウェーブを防げば勝ち。","curling":"角度と力を調整してストーンを滑らせ、相手よりハウス（的）に近づけると得点。最後に点が多い方が勝ち。","billiards":"キューの向きと力を決めて球を打ち、8番以外の球を先に全部入れ、最後に8番球を入れれば勝ち。","bowling":"力とスピンを調整して球を転がし、ピンをできるだけ多く倒します。10フレームの合計が相手より多ければ勝ち。","darts":"角度と力を合わせて、決められたラウンド内でできるだけ高い得点を集めます。ブルに近いほど高得点。","hangman":"間違い回数を使い切る前に、隠れた単語を当てます。文字を1つずつ選び、ヒントも表示されます。","wordsearch":"マスの中から隠れた単語を見つけ、始めから終わりまでなぞります。すべての単語を見つければクリア。","chosung":"最初の文字とマス数のヒントから単語を選びます。ヒントの文が意味を教えてくれます。","busu":"ギリシャ語・ラテン語の語源の意味を選びます。語源を知ると知らない単語の意味も推測できます。","engquiz":"示された英単語の意味として正しいものを選びます。語彙を少しずつ増やしましょう。","idiommatch":"ことわざ・慣用句とその意味をペアにします。左を押してから、右の正しい意味を押します。","wordfill":"空欄のある文を読んで、入る単語を選びます。文脈に合う言葉を入れればクリア。","wordchain":"前の単語の最後の文字から始まる単語をつなげます。AIより先に続けられなくなると負け。","typing":"空白や句読点も含めて、表示された文をそのまま入力します。所要時間を計りますが、制限時間はありません。","simon":"色と音が光る順番を覚えて、同じ順に押します。順番が長くなるほど難しくなります。","colorguide":"指示に従って正しい色や方向を押します。ルールが逆になる瞬間は、逆のことをします。","go":"碁盤の交点に黒石を置き、相手の地と石を囲みます。最終的に地が多い方が勝ち。コウの即取り返しは禁じ手です。","gomoku":"縦・横・斜めに自分の石を5つ以上先に並べれば勝ち。フリールール適用（黒・白とも3・3、4・4、6連以上すべて許可）。AIの4つ並びはすぐ止めましょう。","janggi":"車・炮・馬などを動かし、相手の将を取るか動けなくします。将は宮の中だけを動けます。","shogi":"5×5の小盤で将棋の駒を動かし、相手の玉を取ります。取った駒は自分の番に盤へ打ち直せます。","xiangqi":"9×10の盤で駒を動かし、相手の将を取ります。川を渡れない駒と宮に閉じ込められた将のルールに注意。","mahjong":"16枚の手牌から捨て牌を選び、テンパイ（あと1枚で上がれる形）を作ります。何が来れば完成するかを当てます。","hwatu":"同じ月の札を合わせると2枚とも取れます。光・種・短・カスの点数を数え、7点から「こいこい（続ける）」か「勝負」を選びます。手札が尽きるまで勝負がなければ流局（引き分け）です。흔들기（フンドゥルギ）は宣言1回ごとに×2（1回×2・2回×4・3回×8）。最初の手札に同じ月4枚があれば総統（총통）で、7点で勝つか続けて打てます。場の4枚・両者の総統は流局です。爆弾を使うと爆弾札2枚を受け取り、手札を出さずに山札だけ1枚めくります。3뻑（ポク）・3흔들は総統で最低30点です。","yutnori":"ユッ棒4本を投げ、ド・ゲ・ゴル・ユッ・モの数だけ駒を進めます。4つの駒を先に全部ゴールさせれば勝ち。同じマスの味方は重なり、相手を取るともう一度投げられます。","seotda":"花札2枚の組み合わせで勝負します。ベット・コール・降りを選び、光ドン・アリ・毒蛇など強い手札の方が勝ち。","twmahjong":"16張麻雀で5面子と1雀頭を作り、胡（フー）を宣言します。チー・ポン・カンを使い、花牌はボーナス点になります。","hanafuda":"48枚の花札で同じ月の札を合わせて取り、役ができたら「勝負」で上がるか「こいこい」で続けて点数を伸ばします。"},"zh":{"chess":"按西洋棋規則移動棋子，將死對方的王。入堡、吃過路兵與升變都完整支援。","solitaire":"把52張紙牌從A到K排到四個花色堆。正面牌依顏色交錯、由大到小疊放。","blackjack":"讓牌面總和最接近21點但不能爆牌。用「要牌」和「停牌」與莊家AI對決。","yacht":"擲五顆骰子最多三次，填入計分表的格子。五顆同點的快艇最高分。","othello":"落子夾住直線上對方的棋子並翻面。最後棋子較多的一方獲勝。","connect4":"把圓片落入直行，先連成橫、直或斜的四個就獲勝。要擋住AI的三連。","wordle":"在六次內猜出五個字母的單字。綠色代表字母與位置都對，黃色代表只有字母對。","crossword":"看橫向與直向提示，點格子填入字母。從5×5到13×13共20關。","sudoku":"每列、每行與每個3×3宮格都要填入1到9各一次。點空格選擇數字。","minesweeper":"用周圍的數字當線索，打開所有安全格。第一次點擊一定安全，可用旗子模式標記地雷。","checkers":"斜走一格，或跳過對方棋子吃掉它。能吃時必須吃，走到最後一排就升為王棋。","freecell":"所有紙牌都亮著，把四個花色堆從A到K排好。用空格（自由格）和空列當暫存。","spider":"把同花色的牌由大到小疊放，K到A完整一組就會收走。完成八組即獲勝。","g2048":"滑動方塊合併相同數字，做出2048。每次滑動後會出現新方塊，無法移動時結束。","tetris":"旋轉、移動落下的方塊，把整排填滿消除。消除指定行數就過關。","snake":"移動蛇吃食物，身體會變長。別撞到牆和自己的尾巴，吃到目標數量即可。","poker5":"從五張牌中選要保留或交換的牌，再比牌型與AI對決。從一對到同花順都有。","trivia":"在限時內從四個選項中選出正確答案。答對越多越好，答錯也會顯示解說。","wordmatch":"翻開兩張卡，找出意思相配的詞語對。配對全部完成就過關。","wordscramble":"依序點選打亂的字母拼出單字。拼錯就從頭再拼一次。","ballsort":"點管子拿起球，再點另一根管子倒入。每根管子只剩一種顏色就過關。","sudokux":"規則和數獨相同，兩條對角線也要各填入1到9一次。點空格選擇數字。","bingo":"喊出你卡片上的數字，兩張卡都會標記。比AI先連成一直線就獲勝。","hex":"在六角格棋盤上把自己的兩條對邊連起來就獲勝。要趕在AI連起來之前完成。","memory":"翻牌找出相同的圖案。配對成功就留著，失敗就翻回去。","blockpuzzle":"選方塊放到10×10棋盤上，填滿橫排或直行就消除。先達到目標分數就獲勝。","brick":"左右移動擋板反彈球，打掉所有磚塊。漏接球會少一條命。","slide15":"點空格旁的方塊滑動，把數字從1開始排回順序。步數越少越好。","connect2":"選兩張相同的圖案，用最多轉兩次的線連起來。沒有可連的對就重新洗牌。","pipes":"點擊水管旋轉，把所有接頭連起來不漏水。全部接通就過關。","flow":"點同色的端點開始，再塗相鄰格子填滿棋盤。線不能交叉，每種顏色連成一條路。","hanoi":"點柱子移動圓盤，把所有圓盤移到另一根柱子。大圓盤不能放在小圓盤上。","bulls":"輸入不重複的數字，用「幾A幾B」的提示找出答案。","nonogram":"閱讀每行每列的數字提示，決定塗黑（■）或標記（✕）的格子，完成圖畫。","peg":"點棋子，跳過旁邊的棋子到兩格外的空格，被跳過的棋子會消失。只剩一顆棋子就過關。","mathsprint":"在時間和生命用完前盡量答對計算題。會有加、減、乘與比大小的題目。","numrummy":"從手牌中選出同數字3～4張，或同色連續數字3張以上打出。把牌全部打完就過關。","maze":"用方向按鈕在迷宮中移動，收集所有鑰匙、打開門，從出口逃出去。","stroop":"不要管文字的意思，選出文字的墨水顏色。在時間內答對目標數就過關。","oddone":"在棋盤上找出並點擊那個和其他略有不同的形狀。每找到一個就進下一題，在時間內找到目標數就過關。","flashmem":"記住短暫出現的數字位置，再依數字順序點擊格子。錯了會顯示答案並進入下一個圖案。","backgammon":"擲兩顆骰子移動棋子，先把所有棋子收進自家並移出者獲勝。停在對方孤棋上會把它打回中央。","battleship":"點擊座標找出並擊沉對方艦隊。命中可再射一發，沒中就換對方。","hearts":"出牌時避開紅心與黑桃Q。每張紅心1分，黑桃Q 13分，總分最少的人獲勝。","baccarat":"下注在閒家或莊家後翻牌，點數個位數最接近9的一方獲勝。","mancala":"選一個坑，把石頭一顆顆逆時針分到各坑。最後一顆落在自己的倉可再走一次，倉裡石頭多者獲勝。","morris9":"把自己的三顆棋子連成一直線就能吃掉對方一顆。把對方吃到兩顆以下或讓對方無法移動就獲勝。","reversix":"在6×6小棋盤上落子夾住並翻轉對方棋子。無處可下就跳過，最後棋子多者獲勝。","chinesecheckers":"把棋子移一格或跳過其他棋子，全部移到對面的星形陣地。最先全部到達者獲勝。","kenken":"每行每列填入1到n各一次，並符合粗框內各格的加、乘、減、除結果。","kakuro":"依提示總和填入1到9的數字，同一直線內數字不可重複。","slitherlink":"畫出單一閉合的迴路。數字格周圍剛好有該數量的邊屬於迴路。","hitori":"塗黑格子，讓每行每列都不出現重複數字。塗黑的格子不能相鄰，也不能把白格完全隔斷。","nurikabe":"從數字格長出島嶼，每個島剛好有該數量的格子。剩下的格子要連成一整片海。","futoshiki":"每行每列填入1到n各一次，並遵守鄰格間的不等號（<、>）。","takuzu":"0和1各佔一半，不可三個相同連續出現，也不能有兩列或兩行完全相同。","magicsq":"把1到n²各填一次，讓每行、每列與對角線的總和都相同。","game24":"把四個數字各用一次，只用加減乘除與括號湊出24。","eqmaker":"在數字之間放入運算符號，組成結果等於目標的算式。先乘除後加減。","primes":"點選棋盤上所有質數，避開合數。在時間內找完就過關。","fracscale":"比較兩個分數的大小，或選出空格中的數字讓天秤兩邊相等。","dominoes":"用兩格的多米諾骨牌蓋滿棋盤，相鄰兩格的數字和要符合條件。","tetravex":"把有數字的方形板塊排在棋盤上，讓相鄰邊的數字相同。","pentomino":"旋轉或翻轉五格方塊，把棋盤填滿不留空隙。旋轉和翻面都可以。","rotmatch":"點擊2×2區塊旋轉，把起始圖案轉成目標圖案。轉越少次越好。","hexmines":"用數字當線索，打開所有安全的六角格。第一次點擊一定安全。","pipesrot":"點擊板塊旋轉，把所有水管接成一條路，起點與終點要朝外。","hex2048":"往六個方向滑動六角棋盤，合併相同數字。做出目標方塊（128～2048）就過關。","bubbles":"點空格附上泡泡，讓三個以上同色泡泡爆掉。泡泡碰到最底下就結束。","pacmaze":"吃掉迷宮裡的所有豆子，同時躲開幽靈。被抓到三次就結束。","spacedef":"左右移動太空船，躲開敵人攻擊並擊落它們。擋下所有波次就過關。","towerdef":"在空地上建造塔樓擋住敵人路線，用賺來的金幣增建或升級塔樓。擋下所有波次就獲勝。","curling":"調整角度與力量推出石壺，比對手更靠近圓心（大本營）就得點。最後得分多者獲勝。","billiards":"調整球桿方向與力度擊球，先把自己的球全部打進，最後打進8號球就獲勝。","bowling":"調整力量與旋轉滾球，盡量擊倒球瓶。十局總分比對手高就獲勝。","darts":"調整角度與力量，在規定回合內取得最高分。越靠近紅心分數越高。","hangman":"在猜錯次數用完前猜出單字。一次選一個字母，也會顯示提示。","wordsearch":"在方格中找出隱藏單字，從頭到尾劃過。找到所有單字就過關。","chosung":"看首字母與字數提示選出單字。提示句子會說明它的意思。","busu":"選出希臘文、拉丁文字根的意思。懂字根就能猜出陌生單字的意思。","engquiz":"選出所給英文單字的正確意思。一步一步累積字彙。","idiommatch":"把諺語、成語和它的意思配對。先點左邊，再點右邊正確的意思。","wordfill":"閱讀有缺字的句子，選出合適的單字。選出符合句意的字就過關。","wordchain":"接上以前一個詞最後一個字母開頭的單字。若接不下去就輸給AI。","typing":"請照著畫面輸入句子，空格和標點符號也要一致。遊戲會記錄用時，不限時。","simon":"記住顏色與聲音閃爍的順序，再依相同順序點擊。順序越長難度越高。","colorguide":"依指示點選正確的顏色或方向。規則反轉時要反著做。","go":"在棋盤交叉點放黑子，圍住對方的地與棋子。終局時地多者勝，劫不能馬上回提。","gomoku":"橫、直或斜向先連成五顆以上者獲勝。採自由規則（黑、白雙方都允許3·3、4·4與6連以上）。要及時擋住AI的四連。","janggi":"移動車、包、馬等棋子吃掉對方將，或讓對方無子可動。將只能在九宮內移動。","shogi":"在5×5小棋盤上移動將棋棋子吃掉對方的王。吃到的棋子可在自己的回合放回棋盤。","xiangqi":"在9×10棋盤上移動象棋棋子吃掉對方將。注意不能過河的棋子與被困在九宮的將。","mahjong":"從16張手牌中選出要打出的牌，做出聽牌（只差一張就胡）。選出能讓牌型完成的牌。","hwatu":"配對同月份的牌可拿兩張。計算光、種、短、皮的點數，7點起可選「繼續」或「停止」取勝。雙方手牌用完前若無人喊停，本局流局（平手）。흔들기 每宣告一次 ×2（1次 ×2、2次 ×4、3次 ×8）。起手有同月份4張即為 총통，可以7點直接取勝或繼續打；場上4張或雙方都 총통 則流局。使用炸彈後得到2張炸彈牌，可以不出手牌只翻一張牌堆。3뻑、3흔들 為 총통，至少30點。","yutnori":"擲四根柶棒，依「豬、狗、雞、柶、馬」的步數移動棋子，先把四顆棋子全部送回家就獲勝。同格己方可疊起，抓到對方可再擲一次。","seotda":"用兩張花牌比牌型：可下注、跟注或棄牌，牌型較大者獲勝（例如光對、一二牌和一四牌）。","twmahjong":"用16張麻將湊成五組面子加一對將即可胡牌。善用吃、碰、槓，花牌可加台。","hanafuda":"用48張花札配對同月份的牌，湊成役後選「結算」拿分，或「再來」繼續提高分數。"},"de":{"chess":"Ziehe deine Figuren nach den Schachregeln und setze den gegnerischen König matt. Rochade, en passant und Umwandlung funktionieren.","solitaire":"Sortiere alle 52 Karten auf die vier Grundstapel von A bis K. Offene Karten legst du absteigend in wechselnden Farben.","blackjack":"Komm so nah wie möglich an 21 heran, ohne darüber zu gehen. Wähle Ziehen oder Halten gegen die Geber-KI.","yacht":"Würfle fünf Würfel bis zu dreimal und trage das Ergebnis in eine Kategorie ein. Ein Yacht (fünf Gleiche) bringt am meisten.","othello":"Setze einen Stein, um gegnerische Steine in gerader Linie einzuklammern und umzudrehen. Wer am Ende mehr Steine hat, gewinnt.","connect4":"Lass Scheiben in eine Spalte fallen und verbinde zuerst vier in einer Reihe, Spalte oder Diagonale. Blockiere die Dreier der KI.","wordle":"Errate das fünfstellige Wort in sechs Versuchen. Grün heißt Buchstabe und Platz richtig, Gelb nur der Buchstabe.","crossword":"Lies die Waagerecht- und Senkrecht-Hinweise, tippe ein Feld an und wähle Buchstaben. 20 Stufen von 5×5 bis 13×13.","sudoku":"Fülle jede Zeile, Spalte und jeden 3×3-Block mit 1–9 je einmal. Tippe ein leeres Feld an und wähle eine Zahl.","minesweeper":"Nutze die Nachbarzahlen als Hinweis und öffne jedes sichere Feld. Der erste Tipp ist immer sicher – im Flaggenmodus markierst du Minen.","checkers":"Ziehe diagonal ein Feld oder springe über gegnerische Steine, um sie zu schlagen. Schlagen ist Pflicht; auf der letzten Reihe wird der Stein zur Dame.","freecell":"Alle Karten liegen offen – baue die vier Grundstapel von A bis K auf. Freizellen und leere Spalten dienen als Ablage.","spider":"Lege Karten gleicher Farbe absteigend aufeinander und räume eine komplette K-bis-A-Reihe ab. Alle acht Reihen ergeben den Sieg.","g2048":"Schiebe Steine, verschmelze gleiche Zahlen und erreiche 2048. Nach jedem Zug kommt ein neuer Stein dazu; steckst du fest, ist Schluss.","tetris":"Drehe und verschiebe die fallenden Blöcke und fülle ganze Reihen zum Löschen. Erreiche die vorgegebene Reihenzahl.","snake":"Steuere die Schlange zu Futter, um länger zu werden. Weiche Wänden und dem eigenen Schwanz aus und friss die Zielmenge.","poker5":"Wähle, welche deiner fünf Karten du behältst oder tauschst, und vergleiche dann die Pokerblätter mit der KI – vom Paar bis zum Royal Flush.","trivia":"Wähle vor Ablauf der Zeit die richtige Antwort aus vier. Mehr richtige Antworten sind besser – auch bei einem Fehler wird die Erklärung gezeigt.","wordmatch":"Tippe zwei Karten nacheinander an und finde die passenden Wortpaare. Alle Paare gefunden heißt Stufe geschafft.","wordscramble":"Tippe die gemischten Buchstaben der Reihe nach an und bilde das gesuchte Wort. War es falsch, baust du es einfach neu auf.","ballsort":"Tippe ein Röhrchen an, um eine Kugel aufzunehmen, und tippe dann auf ein anderes zum Umfüllen. Geschafft, wenn jedes Röhrchen nur eine Farbe hat.","sudokux":"Wie Sudoku – zusätzlich dürfen beide Diagonalen 1–9 je einmal enthalten. Tippe ein Feld an und wähle eine Zahl.","bingo":"Rufe eine Zahl auf deiner Karte auf – sie wird auf beiden Karten markiert. Wer zuerst eine Reihe voll hat, gewinnt gegen die KI.","hex":"Verbinde auf dem Hex-Brett deine beiden gegenüberliegenden Seiten, bevor die KI ihre eigenen verbindet.","memory":"Decke Karten auf und finde gleiche Bilder. Ein Paar bleibt offen, ein Fehlgriff dreht beide Karten zurück.","blockpuzzle":"Wähle ein Teil, setze es auf dem 10×10-Feld ein und lösche volle Reihen oder Spalten. Erreiche die Zielpunktzahl, um zu gewinnen.","brick":"Bewege den Schläger nach links und rechts, lenke den Ball um und räume alle Ziegel ab. Lässt du den Ball fallen, verlierst du ein Leben.","slide15":"Tippe einen Stein neben dem leeren Feld an und schiebe ihn – bringe die Zahlen wieder von 1 an in Reihenfolge. Weniger Züge sind besser.","connect2":"Wähle zwei gleiche Steine und verbinde sie mit höchstens zwei Knicken. Geht nichts mehr, werden die Steine neu gemischt.","pipes":"Tippe die Rohre an, um sie zu drehen, und verbinde alle Enden ohne Lecks. Sind alle Rohre verbunden, ist die Stufe geschafft.","flow":"Tippe einen Farbendpunkt an und dann die Nachbarfelder, um das Brett zu füllen. Linien dürfen sich nicht kreuzen – ein Weg pro Farbe.","hanoi":"Tippe einen Stab an, um eine Scheibe zu bewegen, und bringe den ganzen Stapel auf einen anderen Stab. Eine größere Scheibe darf nie auf eine kleinere.","bulls":"Gib Ziffern ohne Wiederholung ein und nutze Treffer (Ziffer und Platz richtig) und Fehltreffer (nur die Ziffer richtig) als Hinweis.","nonogram":"Lies die Zahlenhinweise jeder Zeile und Spalte und fülle (■) oder markiere (✕) Felder, um das Bild zu zeigen.","peg":"Tippe einen Stein an und springe zwei Felder in ein leeres Loch – der übersprungene Stein verschwindet. Bleibt nur ein Stein übrig, ist das Brett gelöst.","mathsprint":"Löse so viele Rechenaufgaben wie möglich, bevor Zeit oder Leben aufgebraucht sind. Es kommen Plus, Minus, Mal und Vergleiche.","numrummy":"Wähle aus deinem Ständer 3–4 gleiche Zahlen oder eine Reihe von 3+ aufeinanderfolgenden Zahlen einer Farbe und lege sie ab. Leer geräumt heißt gewonnen.","maze":"Laufe mit den Pfeiltasten durch das Labyrinth, sammle alle Schlüssel, öffne die Tür und erreiche den Ausgang.","stroop":"Ignoriere, was das Wort bedeutet, und wähle die Farbe seiner Tinte. Erreiche vor Ablauf der Zeit die Zielzahl an Treffern.","oddone":"Finde die eine Form, die sich minimal von den anderen unterscheidet, und tippe sie an. Jeder Treffer bringt das nächste Raster – erreiche das Ziel in der Zeit.","flashmem":"Merke dir, wo die Zahlen kurz aufleuchten, und tippe die Felder dann in Zahlenreihenfolge an. Ein Fehler zeigt die Lösung und führt zum nächsten Muster.","backgammon":"Würfle zwei Würfel und ziehe deine Steine; wer zuerst alle Steine ausspielt, gewinnt. Landest du auf einem einzelnen gegnerischen Stein, wandert er auf die Bar.","battleship":"Tippe Felder an, um die gegnerische Flotte zu finden und zu versenken. Ein Treffer erlaubt einen weiteren Schuss, ein Fehlschuss gibt den Zug ab.","hearts":"Spiele Karten und meide Herzen sowie die Pik-Dame. Jedes Herz zählt 1 Punkt, die Dame 13 – die niedrigste Summe gewinnt.","baccarat":"Setze auf Spieler oder Bank und decke dann die Karten auf. Wer mit der Einerstelle seiner Summe näher an 9 liegt, gewinnt.","mancala":"Wähle eine Mulde und verteile ihre Steine einzeln gegen den Uhrzeigersinn. Landet der letzte Stein in deinem Lager, bist du noch einmal dran – die meisten Steine im Lager gewinnen.","morris9":"Bilde eine Reihe aus drei Steinen, um einen gegnerischen Stein zu entfernen. Gewinne, indem du deinen Gegner auf unter drei Steine bringst oder bewegungsunfähig machst.","reversix":"Setze auf dem kompakten 6×6-Brett Steine, um gegnerische Steine einzuklammern und umzudrehen. Ohne legalen Zug setzt du aus; die meisten Steine am Ende gewinnen.","chinesecheckers":"Ziehe eine Kugel einen Schritt oder springe über andere, um alle auf den gegenüberliegenden Stern zu bringen. Wer zuerst alle dort hat, gewinnt.","kenken":"Trage in jede Zeile und Spalte 1 bis n je einmal ein und erfülle Summe, Produkt, Differenz oder Quotient jeder Käfiggruppe.","kakuro":"Nutze die Hinweissummen und trage die Ziffern 1–9 ein, ohne eine Ziffer in einer Reihe zu wiederholen. Jede Hinweissumme muss stimmen.","slitherlink":"Zeichne eine einzige geschlossene Schleife. Jede Zahl gibt an, wie viele Seiten ihres Feldes zur Schleife gehören – die Schleife teilt sich nie.","hitori":"Schwärze Felder, sodass sich in keiner Zeile oder Spalte eine Zahl wiederholt. Geschwärzte Felder dürfen nicht aneinander liegen oder die übrigen abschneiden.","nurikabe":"Bilde aus den Zahlfeldern Inseln mit genau so vielen Feldern. Alle übrigen Felder müssen ein zusammenhängendes Meer ergeben.","futoshiki":"Trage 1 bis n je einmal in jede Zeile und Spalte ein und beachte die Ungleichheitszeichen zwischen benachbarten Feldern.","takuzu":"Trage halb 0, halb 1 ein – nie drei gleiche in Folge und keine zwei gleichen Zeilen oder Spalten.","magicsq":"Setze die Zahlen 1 bis n² je einmal ein, sodass jede Zeile, Spalte und Diagonale dieselbe Summe ergibt.","game24":"Nutze alle vier Zahlen je einmal mit + − × ÷ und Klammern, um genau 24 zu erhalten.","eqmaker":"Setze Rechenzeichen zwischen die Zahlen und baue eine Gleichung, die das Ziel trifft. Punkt vor Strich gilt.","primes":"Tippe alle Primzahlen im Raster an und meide die zusammengesetzten Zahlen. Finde alle in der Zeit.","fracscale":"Vergleiche zwei Brüche oder wähle die fehlende Zahl, sodass beide Seiten der Waage gleich sind.","dominoes":"Bedecke das Raster lückenlos mit Dominosteinen – jedes Paar aus zwei Nachbarfeldern genau einmal, und die Summe muss stimmen.","tetravex":"Ordne die nummerierten Kacheln auf dem Brett so an, dass die Zahlen an den Berührungskanten übereinstimmen.","pentomino":"Drehe und wende die Fünf-Felder-Teile, um das Brett lückenlos zu füllen. Drehen und Spiegeln sind erlaubt.","rotmatch":"Tippe 2×2-Blöcke an und drehe sie, bis das Muster dem Ziel entspricht. Weniger Drehungen sind besser.","hexmines":"Nutze die Zahlen als Hinweis und öffne jedes sichere Sechseck. Der erste Tipp ist immer sicher.","pipesrot":"Tippe die Plättchen an und drehe sie, bis alle Rohre verbunden sind – Anfang und Ende müssen nach außen offen sein.","hex2048":"Schiebe das Hex-Feld in sechs Richtungen und verschmelze gleiche Zahlen. Erreiche den Zielstein (128–2048).","bubbles":"Tippe ein leeres Feld an, um eine Blase anzuhängen, und lass drei oder mehr gleicher Farbe platzen. Erreichen sie den Boden, ist es vorbei.","pacmaze":"Friss alle Punkte im Labyrinth und weiche den Geistern aus. Dreimal erwischt und es ist vorbei.","spacedef":"Bewege dein Schiff nach links und rechts, weiche dem Feuer aus und schieße die Gegner ab. Alle Wellen abgewehrt heißt gewonnen.","towerdef":"Baue Türme auf freie Felder, um den Weg zu sichern, und nutze deine Münzen für mehr oder stärkere Türme. Überstehe jede Welle.","curling":"Stelle Winkel und Kraft ein, um deinen Stein näher ans Haus zu schieben als den des Gegners. Wer am Ende mehr Punkte hat, gewinnt.","billiards":"Richte das Queue aus und wähle die Kraft, um die Kugeln zu lochen. Räume zuerst deine Gruppe ab und versenke dann die Acht, um zu gewinnen.","bowling":"Stelle Kraft und Drall ein, rolle den Ball und räume so viele Kegel wie möglich ab. Höhere Summe über zehn Frames gewinnt.","darts":"Stelle Winkel und Kraft ein und hole in den vorgegebenen Runden so viele Punkte wie möglich. Je näher am Bullseye, desto mehr Punkte.","hangman":"Errate das gesuchte Wort, bevor deine Fehlversuche aufgebraucht sind. Wähle Buchstaben einzeln – ein Hinweis wird auch gezeigt.","wordsearch":"Ziehe über das Raster, um die versteckten Wörter zu finden. Hast du alle Wörter der Liste, ist die Stufe geschafft.","chosung":"Errate das Wort aus dem Anfangsbuchstaben und der Längenangabe. Der Hinweissatz verrät die Bedeutung.","busu":"Wähle die Bedeutung der gezeigten griechischen oder lateinischen Wortwurzel. Wer Wurzeln kennt, kann unbekannte Wörter erschließen.","engquiz":"Wähle die richtige Bedeutung für jedes englische Wort. Baue deinen Alltagswortschatz Schritt für Schritt aus.","idiommatch":"Ordne jedes Sprichwort und jede Redewendung ihrer Bedeutung zu. Tippe links ein Wort an, dann rechts die passende Bedeutung.","wordfill":"Lies den Satz mit der Lücke und wähle das passende Wort. Passt es in den Sinn, ist die Stufe geschafft.","wordchain":"Hänge ein Wort an, das mit dem letzten Buchstaben des vorigen beginnt. Kannst du nicht weiter, bevor die KI es tut, verlierst du.","typing":"Tippe den Satz mit allen Leer- und Satzzeichen ab. Die Zeit wird gemessen, es gibt aber kein Zeitlimit.","simon":"Merke dir die Reihenfolge der Farben und Töne und tippe sie dann nach. Die Reihenfolge wird jede Runde länger.","colorguide":"Tippe die Farbe oder Richtung, die die Anweisung verlangt – aber mach das Gegenteil, sobald die Regel kippt.","go":"Setze schwarze Steine auf die Schnittpunkte, um Gebiet und Steine zu umschließen. Mehr Gebiet am Ende gewinnt – kein sofortiges Ko-Wiederschlagen.","gomoku":"Setze zuerst fünf oder mehr deiner Steine in eine Reihe – waagerecht, senkrecht oder diagonal. Freie Regeln: Für Schwarz und Weiß sind 3·3, 4·4 und Reihen ab 6 alle erlaubt. Blockiere offene Vierer der KI sofort.","janggi":"Ziehe Wagen, Kanonen und Pferde, um den gegnerischen General zu schlagen oder bewegungsunfähig zu machen. Der General bleibt im Palast.","shogi":"Ziehe deine Shogi-Steine auf dem kleinen 5×5-Brett und schlage den gegnerischen König. Geschlagene Steine darfst du in deinem Zug wieder einsetzen.","xiangqi":"Ziehe deine Xiangqi-Steine auf dem 9×10-Brett und schlage den gegnerischen General. Beachte die Grenzen des Flusses und den General im Palast.","mahjong":"Wähle aus der 16-Steine-Hand, was du abwirfst, und bringe sie in Wartehand (Tenpai). Bestimme den Stein, der die Hand vollendet.","hwatu":"Bilde Paare aus Karten desselben Monats und nimm beide. Zähle Gwang-, Yeol-, Ttang- und Pi-Punkte und rufe ab 7 Punkten Go (weiter) oder Stop (gewonnen). Sind beide Hände leer, ohne dass jemand Stop rief, endet die Runde als Remis (Nagari). Jede Hundeul-Ansage verdoppelt den Wert (1×: ×2, 2×: ×4, 3×: ×8). Vier Karten eines Monats in der ersten Hand sind ein Chongtong – mit 7 Punkten gewinnen oder weiterspielen; vier auf dem Feld oder Chongtong auf beiden Seiten ergibt Remis. Nach einer Bombe erhältst du zwei Bombenkarten, die eine Deckkarte umdrehen, ohne eine Handkarte zu spielen. Drei Ppeok oder drei Hundeul sind ein Chongtong mit mindestens 30 Punkten.","yutnori":"Wirf die vier Yut-Stäbe und ziehe nach Do, Gae, Geol, Yut oder Mo. Bring zuerst alle vier Figuren ins Ziel – gleiche Felder reiten zusammen, und ein Schlag erlaubt einen weiteren Wurf.","seotda":"Vergleiche zwei Hwatu-Karten: Setze, halte mit oder gib auf – die höhere Kombination gewinnt, etwa Gwang-ttang, Ali oder Doksa.","twmahjong":"Bilde aus 16 Steinen fünf Melds und ein Paar und rufe Hu. Nutze Chow, Pong und Kong; Blütensteine bringen Bonuspunkte.","hanafuda":"Bilde mit 48 Hanafuda-Karten Paare desselben Monats. Ist ein Yaku voll, rufe Shobu zum Kassieren oder Koi-Koi, um weiter Punkte zu sammeln."},"fr":{"chess":"Déplacez vos pièces selon les règles des échecs et matez le roi adverse. Roque, prise en passant et promotion fonctionnent.","solitaire":"Rangez les 52 cartes sur les quatre fondations de l’as au roi. Les cartes visibles se posent en ordre décroissant, en alternant les couleurs.","blackjack":"Approchez-vous de 21 sans dépasser. Choisissez tirer ou rester face au croupier IA.","yacht":"Lancez cinq dés jusqu’à trois fois et remplissez une case de la feuille de score. Un yacht (cinq identiques) rapporte le plus.","othello":"Posez un pion pour encadrer et retourner les pions adverses en ligne droite. Le camp avec le plus de pions à la fin gagne.","connect4":"Faites tomber des jetons dans une colonne et alignez-en quatre avant l’IA, en ligne, colonne ou diagonale. Bloquez ses trios.","wordle":"Devinez le mot de cinq lettres en six essais. Vert : lettre et place justes ; jaune : lettre juste seulement.","crossword":"Lisez les indices horizontaux et verticaux, touchez une case et choisissez les lettres. 20 niveaux de 5×5 à 13×13.","sudoku":"Remplissez chaque ligne, colonne et bloc 3×3 avec les chiffres 1–9 une seule fois. Touchez une case vide et choisissez un chiffre.","minesweeper":"Servez-vous des nombres voisins pour ouvrir toutes les cases sûres. Le premier clic est toujours sûr – marquez les mines en mode drapeau.","checkers":"Avancez en diagonale d’une case ou sautez par-dessus un pion adverse pour le capturer. La capture est obligatoire et la dernière rangée transforme le pion en dame.","freecell":"Toutes les cartes sont visibles : construisez les quatre fondations de l’as au roi. Utilisez les cases libres et les colonnes vides comme réserve.","spider":"Empilez les cartes de même couleur en ordre décroissant et retirez une suite complète du roi à l’as. Complétez les huit suites pour gagner.","g2048":"Glissez les tuiles pour fusionner les nombres identiques et atteindre 2048. Une tuile apparaît à chaque coup ; si vous ne pouvez plus bouger, la partie s’arrête.","tetris":"Faites pivoter et glissez les blocs qui tombent pour compléter et effacer des lignes. Effacez le nombre de lignes demandé pour gagner.","snake":"Dirigez le serpent vers la nourriture pour l’allonger. Évitez les murs et votre propre queue jusqu’à atteindre le nombre demandé.","poker5":"Choisissez les cartes à garder ou à échanger parmi vos cinq, puis comparez les mains face à l’IA, de la paire à la quinte royale.","trivia":"Choisissez la bonne réponse parmi quatre avant la fin du chrono. Plus vous avez de bonnes réponses, mieux c’est – une erreur affiche quand même l’explication.","wordmatch":"Touchez deux cartes l’une après l’autre pour trouver les paires de mots. Toutes les paires trouvées valident le niveau.","wordscramble":"Touchez les lettres mélangées dans l’ordre pour former le mot caché. En cas d’erreur, recommencez simplement.","ballsort":"Touchez un tube pour prendre une boule, puis un autre tube pour la verser. Réussi quand chaque tube n’a qu’une seule couleur.","sudokux":"Mêmes règles que le sudoku, mais les deux diagonales doivent aussi contenir 1–9 une seule fois. Touchez une case et choisissez un chiffre.","bingo":"Annoncez un numéro de votre carte : il est coché sur les deux cartes. Complétez une ligne avant l’IA pour gagner.","hex":"Reliez vos deux côtés opposés sur le plateau hexagonal avant que l’IA ne relie les siens.","memory":"Retournez des cartes pour réunir les images identiques. Une paire reste ouverte, une erreur retourne les deux cartes.","blockpuzzle":"Choisissez une pièce, placez-la sur la grille 10×10 et effacez les lignes ou colonnes pleines. Atteignez le score cible pour gagner.","brick":"Déplacez la raquette à gauche et à droite pour renvoyer la balle et casser toutes les briques. Si la balle tombe, vous perdez une vie.","slide15":"Touchez une tuile voisine de la case vide pour la glisser et remettez les nombres dans l’ordre à partir de 1. Moins de coups, c’est mieux.","connect2":"Choisissez deux tuiles identiques et reliez-les avec au plus deux angles. S’il n’y a plus de paire, les tuiles sont mélangées à nouveau.","pipes":"Touchez les tuyaux pour les faire pivoter et raccordez toutes les extrémités sans fuite. Tout raccordé = niveau réussi.","flow":"Touchez l’extrémité d’une couleur puis les cases voisines pour remplir le plateau. Les traits ne doivent pas se croiser : un chemin par couleur.","hanoi":"Touchez un piquet pour déplacer un disque et amenez toute la pile sur un autre piquet. Un grand disque ne va jamais sur un plus petit.","bulls":"Saisissez des chiffres sans répétition et servez-vous des « strikes » (chiffre et place justes) et « balls » (chiffre juste, mauvaise place) comme indices.","nonogram":"Lisez les indices numériques de chaque ligne et colonne, puis remplissez (■) ou marquez (✕) les cases pour révéler le dessin.","peg":"Touchez un pion et sautez deux cases jusqu’au trou vide : le pion sauté disparaît. S’il ne reste qu’un pion, le plateau est réussi.","mathsprint":"Résolvez un maximum de calculs avant la fin du temps ou des vies. Additions, soustractions, multiplications et comparaisons s’enchaînent.","numrummy":"Choisissez 3 à 4 chiffres identiques ou une suite de 3 chiffres consécutifs ou plus d’une même couleur, puis posez-les. Videz votre chevalet pour gagner.","maze":"Parcourez le labyrinthe avec les flèches, ramassez toutes les clés, ouvrez la porte et atteignez la sortie.","stroop":"Ignorez le sens du mot et choisissez la couleur de son encre. Atteignez le nombre de bonnes réponses demandé avant la fin du temps.","oddone":"Trouvez et touchez la seule forme qui diffère légèrement des autres. Chaque trouvaille amène la grille suivante – atteignez l’objectif avant la fin du temps.","flashmem":"Mémorisez où les nombres apparaissent brièvement, puis touchez les cases dans l’ordre des nombres. Une erreur révèle la réponse et passe au motif suivant.","backgammon":"Lancez deux dés et déplacez vos pions ; le premier à sortir tous ses pions gagne. Tomber sur un pion adverse isolé l’envoie sur la barre.","battleship":"Touchez des cases pour trouver et couler la flotte adverse. Un touché permet de tirer à nouveau ; un raté passe le tour.","hearts":"Jouez des cartes en évitant les cœurs et la dame de pique. Chaque cœur vaut 1 point, la dame 13 ; le total le plus bas gagne.","baccarat":"Misez sur le joueur ou la banque puis retournez les cartes. Le total dont le chiffre des unités est le plus proche de 9 gagne.","mancala":"Choisissez une fosse et semez ses cailloux un à un dans le sens inverse des aiguilles. Si le dernier tombe dans votre grenier, rejouez – le plus de cailloux dans le grenier gagne.","morris9":"Alignez trois pions pour retirer un pion adverse. Gagnez en laissant votre rival sous trois pions ou sans coup possible.","reversix":"Sur un petit plateau 6×6, posez un pion pour encadrer et retourner les pions adverses. Sans coup possible, vous passez ; le plus de pions à la fin gagne.","chinesecheckers":"Déplacez une bille d’une case ou sautez par-dessus d’autres pour amener toutes vos billes dans l’étoile opposée. Le premier arrivé avec toutes gagne.","kenken":"Placez 1 à n une fois dans chaque ligne et colonne, en respectant la somme, le produit, la différence ou le quotient de chaque cage.","kakuro":"Servez-vous des sommes indiquées pour placer les chiffres 1–9 sans répétition dans une même suite. Chaque total doit être respecté.","slitherlink":"Tracez une seule boucle fermée. Chaque chiffre indique combien de côtés de sa case appartiennent à la boucle, qui ne se sépare jamais.","hitori":"Noircissez des cases pour qu’aucun chiffre ne se répète dans une ligne ou une colonne. Les cases noires ne se touchent pas et ne coupent pas les autres.","nurikabe":"Formez des îles à partir des cases numérotées, chacune avec exactement ce nombre de cases. Toutes les cases restantes forment une seule mer continue.","futoshiki":"Remplissez chaque ligne et chaque colonne de 1 à n en respectant les signes d’inégalité entre cases voisines.","takuzu":"Remplissez moitié de 0 et moitié de 1, jamais trois identiques à la suite, sans deux lignes ou colonnes identiques.","magicsq":"Placez les nombres de 1 à n² une seule fois pour que chaque ligne, colonne et diagonale donne le même total.","game24":"Utilisez les quatre nombres une fois chacun avec + − × ÷ et des parenthèses pour obtenir exactement 24.","eqmaker":"Placez des opérations entre les nombres pour former une équation qui atteint la cible. Multiplications et divisions d’abord.","primes":"Tapez tous les nombres premiers de la grille et évitez les composés. Trouvez-les tous dans le temps.","fracscale":"Comparez deux fractions ou trouvez le nombre manquant pour que les deux côtés de la balance s’équilibrent.","dominoes":"Recouvrez la grille de dominos sans vide : chaque paire de cases voisines servira une fois, et le total de chaque domino doit convenir.","tetravex":"Disposez les tuiles numérotées sur le plateau de façon que les chiffres des bords qui se touchent correspondent.","pentomino":"Faites pivoter et retournez les pièces de cinq cases pour remplir le plateau sans espace. Rotation et retournement sont permis.","rotmatch":"Touchez des blocs 2×2 pour les faire pivoter jusqu’à reproduire le motif cible. Moins de rotations, c’est mieux.","hexmines":"Servez-vous des chiffres comme indices et ouvrez tous les hexagones sûrs. Le premier clic est toujours sûr.","pipesrot":"Touchez les tuiles pour les faire pivoter jusqu’à raccorder tous les tuyaux, l’entrée et la sortie ouvertes vers l’extérieur.","hex2048":"Glissez le plateau hexagonal dans six directions pour fusionner les nombres égaux. Atteignez la tuile cible (128–2048).","bubbles":"Touchez une case vide pour accrocher une bulle et faites éclater trois bulles ou plus de la même couleur. Si elles atteignent le bas, c’est fini.","pacmaze":"Mangez tous les points du labyrinthe en évitant les fantômes. Trois captures et c’est fini.","spacedef":"Déplacez votre vaisseau à gauche et à droite, esquivez les tirs et abattez les ennemis. Toutes les vagues repoussées = victoire.","towerdef":"Construisez des tours sur les emplacements libres pour garder le chemin, et dépensez vos pièces pour en ajouter ou les améliorer. Survivez à toutes les vagues.","curling":"Réglez l’angle et la force pour glisser votre pierre plus près de la maison que celle de l’adversaire. Le plus de points à la fin gagne.","billiards":"Visez avec la queue et réglez la puissance pour empocher les boules. Éliminez d’abord votre groupe, puis la boule n°8 pour gagner.","bowling":"Réglez la puissance et l’effet, lancez la boule et renversez le plus de quilles possible. Le meilleur total sur dix manches gagne.","darts":"Réglez l’angle et la force pour marquer le maximum en un nombre donné de manches. Plusprès du centre, plus de points.","hangman":"Devinez le mot caché avant d’épuiser vos erreurs. Choisissez les lettres une à une – un indice est affiché.","wordsearch":"Glissez sur la grille pour trouver les mots cachés. Trouvez tous les mots de la liste pour réussir le niveau.","chosung":"Devinez le mot d’après sa première lettre et sa longueur. La phrase indice en donne le sens.","busu":"Choisissez le sens de la racine grecque ou latine affichée. Connaître les racines aide à deviner les mots inconnus.","engquiz":"Choisissez le bon sens de chaque mot anglais affiché. Enrichissez votre vocabulaire pas à pas.","idiommatch":"Associez chaque proverbe ou expression à sa signification. Touchez un élément à gauche, puis le sens à droite.","wordfill":"Lisez la phrase à trou et choisissez le mot qui convient. Le bon mot selon le contexte valide le niveau.","wordchain":"Enchaînez un mot commençant par la dernière lettre du précédent. Si vous ne trouvez plus avant l’IA, vous perdez.","typing":"Recopiez la phrase en respectant les espaces et la ponctuation. Le temps est chronométré sans limite de durée.","simon":"Observez et écoutez l’ordre des couleurs, puis reproduisez-le. La séquence s’allonge à chaque tour.","colorguide":"Touchez la couleur ou la direction demandée – mais faites l’inverse quand la règle s’inverse.","go":"Posez des pierres noires sur les intersections pour entourer territoire et pierres. Le plus de territoire à la fin gagne – pas de reprise immédiate de ko.","gomoku":"Alignez cinq de vos pierres ou plus – en ligne, colonne ou diagonale – avant l’IA. Règle libre : pour les noirs comme pour les blancs, 3·3, 4·4 et les suites de 6 ou plus sont toutes autorisées. Bloquez immédiatement ses quatre ouverts.","janggi":"Déplacez chars, canons et chevaux pour capturer le général adverse ou le priver de coup. Le général reste dans le palais.","shogi":"Déplacez vos pièces de shogi sur le petit plateau 5×5 pour capturer le roi adverse. Les pièces prises peuvent être reposées à votre tour.","xiangqi":"Déplacez vos pièces de xiangqi sur le plateau 9×10 pour capturer le général adverse. Attention aux pièces bloquées par le fleuve et au général dans son palais.","mahjong":"Sur une main de 16 tuiles, choisissez quoi défausser et mettez la main en attente (tenpai). Désignez la tuile qui la complète.","hwatu":"Assortissez les cartes du même mois pour prendre les deux. Comptez les points gwang, yeol, ttang et pi, puis dites go (continuer) ou stop (gagner) à partir de 7 points. Si les deux mains s’épuisent sans stop, la manche est nulle (nagari). Chaque annonce de hundeul double le score (1× : ×2, 2× : ×4, 3× : ×8). Quatre cartes d’un même mois dans la main de départ forment un chongtong : gagner avec 7 points ou continuer ; quatre au tapis ou chongtong des deux côtés donnent une manche nulle. Après une bombe, vous recevez deux cartes bombe qui retournent une carte du paquet sans jouer de carte de main. Trois ppeok ou trois hundeul forment un chongtong à au moins 30 points.","yutnori":"Lancez les quatre bâtons de yut et avancez selon do, gae, geol, yut ou mo. Amenez les quatre pions au but les premiers – les pions sur la même case se portent, et une capture donne un lancer de plus.","seotda":"Comparez deux cartes de hwatu : misez, suivez ou couchez, la main la plus forte l’emporte – gwang-ttang, ali, doksa, etc.","twmahjong":"Composez cinq combinaisons et une paire avec 16 tuiles pour annoncer hu. Utilisez chow, pong et kong ; les fleurs rapportent des points bonus.","hanafuda":"Assortissez les cartes du même mois parmi 48 cartes hanafuda. Quand un yaku est complet, dites shobu pour encaisser ou koi-koi pour continuer et augmenter les points."},"es":{"chess":"Mueve tus piezas según las reglas del ajedrez y da jaque mate al rey rival. Enroque, al paso y coronación funcionan.","solitaire":"Ordena las 52 cartas en las cuatro fundaciones del as al rey. Las cartas boca arriba se apilan en orden descendente alternando colores.","blackjack":"Acércate a 21 sin pasarte. Elige pedir o plantarte contra el crupier IA.","yacht":"Lanza cinco dados hasta tres veces y marca una casilla del cartón. Un yate (cinco iguales) es la jugada más alta.","othello":"Coloca una ficha para atrapar y girar fichas rivales en línea recta. Gana quien tenga más fichas al final.","connect4":"Deja caer fichas en una columna y alinea cuatro antes que la IA en fila, columna o diagonal. Bloquea sus tríos.","wordle":"Adivina la palabra de cinco letras en seis intentos. Verde: letra y posición correctas; amarillo: solo la letra.","crossword":"Lee las pistas horizontales y verticales, toca una casilla y elige letras. 20 niveles de 5×5 a 13×13.","sudoku":"Completa cada fila, columna y caja 3×3 con los números 1–9 una sola vez. Toca una casilla vacía y elige un número.","minesweeper":"Usa los números vecinos como pista y abre todas las casillas seguras. El primer toque siempre es seguro; marca minas en modo bandera.","checkers":"Avanza en diagonal una casilla o salta sobre fichas rivales para comerlas. Comer es obligatorio y llegar a la última fila corona la ficha.","freecell":"Con todas las cartas boca arriba, completa las cuatro fundaciones del as al rey. Usa las casillas libres y las columnas vacías como depósito temporal.","spider":"Apila cartas del mismo palo en orden descendente y retira la serie completa del rey al as. Completa las ocho series para ganar.","g2048":"Desliza fichas para fusionar números iguales y llegar a 2048. Aparece una ficha nueva tras cada movimiento; si no puedes mover, se acaba.","tetris":"Gira y desliza los bloques que caen para completar y borrar filas. Borra la cantidad de líneas indicada para ganar.","snake":"Mueve la serpiente para comer y crecer. Evita las paredes y tu propia cola hasta comer la cantidad objetivo.","poker5":"Elige qué cartas de las cinco guardas o cambias y compara las jugadas contra la IA, desde pareja hasta escalera real.","trivia":"Elige la respuesta correcta entre cuatro antes de que acabe el tiempo. Más aciertos es mejor; un fallo también muestra la explicación.","wordmatch":"Toca dos cartas por turno para encontrar parejas de palabras. Encuentra todas las parejas para superar el nivel.","wordscramble":"Toca las letras mezcladas en orden para formar la palabra oculta. Si fallas, vuelve a construirla desde el principio.","ballsort":"Toca un tubo para coger una bola y luego otro tubo para verterla. Superas el nivel cuando cada tubo tiene un solo color.","sudokux":"Mismas reglas que el sudoku, pero las dos diagonales también deben tener 1–9 una vez cada una. Toca una casilla y elige un número.","bingo":"Canta un número de tu carta y se marcará en ambas. Completa una línea antes que la IA para ganar.","hex":"Conecta tus dos lados opuestos en el tablero hexagonal antes de que la IA conecte los suyos.","memory":"Voltea cartas para emparejar imágenes iguales. Si aciertas se quedan destapadas; si fallas, se vuelven a girar.","blockpuzzle":"Elige una pieza, colócala en el tablero 10×10 y borra filas o columnas llenas. Llega a la puntuación objetivo para ganar.","brick":"Mueve la pala a izquierda y derecha para devolver la bola y romper todos los ladrillos. Si se te escapa, pierdes una vida.","slide15":"Toca una ficha junto al hueco para deslizarla y ordena los números desde el 1. Menos movimientos es mejor.","connect2":"Elige dos fichas iguales y únelas con un máximo de dos giros. Si no quedan parejas, las fichas se mezclan de nuevo.","pipes":"Toca las tuberías para girarlas y conecta todos los extremos sin fugas. Si todo queda conectado, superas el nivel.","flow":"Toca un extremo de color y luego las casillas vecinas para llenar el tablero. Las líneas no se cruzan: un camino por color.","hanoi":"Toca un poste para mover un disco y lleva toda la pila a otro poste. Un disco grande nunca va sobre uno pequeño.","bulls":"Escribe dígitos sin repetir y usa como pista las fichas (número y sitio correctos) y los toques (solo el número).","nonogram":"Lee las pistas numéricas de cada fila y columna y rellena (■) o marca (✕) casillas para revelar el dibujo.","peg":"Toca una ficha y salta dos casillas hasta un hueco vacío: la ficha saltada desaparece. Deja solo una ficha para superar el tablero.","mathsprint":"Resuelve todos los cálculos que puedas antes de que se acaben el tiempo o las vidas. Aparecen sumas, restas, multiplicaciones y comparaciones.","numrummy":"Elige 3–4 números iguales o una escalera de 3 o más números consecutivos de un color y juega el grupo. Vacía tu atril para ganar.","maze":"Recorre el laberinto con las flechas, recoge todas las llaves, abre la puerta y llega a la salida.","stroop":"Ignora lo que dice la palabra y elige el color de su tinta. Consigue el número de aciertos pedido antes de que acabe el tiempo.","oddone":"Encuentra y toca la única figura que difiere ligeramente de las demás. Cada acierto trae otra cuadrícula; llega al objetivo antes de que acabe el tiempo.","flashmem":"Memoriza dónde aparecen los números un instante y luego toca las casillas en orden numérico. Si fallas, se muestra la respuesta y pasas al siguiente patrón.","backgammon":"Tira dos dados y mueve tus fichas; gana quien saque todas primero. Si caes sobre una ficha rival sola, va a la barra.","battleship":"Toca casillas para encontrar y hundir la flota rival. Un acierto te deja disparar otra vez; un fallo pasa el turno.","hearts":"Juega cartas esquivando los corazones y la reina de picas. Cada corazón suma 1 punto y la reina 13; gana el total más bajo.","baccarat":"Apuesta al jugador o a la banca y descubre las cartas. Gana el total cuya última cifra queda más cerca de 9.","mancala":"Elige un hoyo y siembra sus piedras una a una en sentido contrario a las agujas. Si la última cae en tu granero, vuelves a jugar; gana quien más piedras tenga en su granero.","morris9":"Alinea tres fichas para quitar una ficha rival. Gana dejando al rival con menos de tres fichas o sin movimiento legal.","reversix":"En un tablero compacto de 6×6, coloca una ficha para atrapar y girar fichas rivales. Si no tienes jugada, pasas; gana quien tenga más fichas al final.","chinesecheckers":"Mueve una canica un paso o salta sobre otras para llevar todas a la estrella opuesta. Gana quien llegue primero con todas.","kenken":"Coloca 1 a n una vez por fila y columna y cumple la suma, producto, diferencia o cociente de cada caja.","kakuro":"Usa las sumas indicadas para colocar los números 1–9 sin repetir ninguno en una misma serie. Cada suma debe cumplirse.","slitherlink":"Dibuja un único bucle cerrado. Cada número indica cuántos lados de su casilla pertenecen al bucle, que nunca se divide.","hitori":"Sombrea casillas para que ningún número se repita en una fila o columna. Las casillas sombreadas no pueden tocarse ni aislar a las demás.","nurikabe":"Forma islas desde las casillas numeradas, cada una con exactamente ese número de casillas. Todo lo demás debe ser un único mar conectado.","futoshiki":"Completa cada fila y columna con 1 a n respetando los signos de desigualdad entre casillas vecinas.","takuzu":"Rellena mitad 0 y mitad 1, nunca tres iguales seguidos y sin dos filas ni columnas iguales.","magicsq":"Coloca los números del 1 a n² una vez cada uno para que cada fila, columna y diagonal sume lo mismo.","game24":"Usa los cuatro números una vez cada uno con + − × ÷ y paréntesis para lograr exactamente 24.","eqmaker":"Coloca operaciones entre los números para formar una ecuación que alcance el objetivo. Primero multiplicación y división.","primes":"Toca todos los números primos de la cuadrícula y evita los compuestos. Encuéntralos todos a tiempo.","fracscale":"Compara dos fracciones o elige el número que falta para que los dos lados de la balanza queden iguales.","dominoes":"Cubre la cuadrícula con fichas de dominó sin dejar huecos: cada pareja de casillas vecinas se usa una vez y la suma debe cumplir la regla.","tetravex":"Coloca las fichas numeradas en el tablero para que los números de los bordes que se tocan coincidan.","pentomino":"Gira y voltea las piezas de cinco casillas para llenar el tablero sin huecos. Se permite girar y reflejar.","rotmatch":"Toca bloques de 2×2 para girarlos hasta igualar el patrón objetivo. Menos giros es mejor.","hexmines":"Usa los números como pista y abre todos los hexágonos seguros. El primer toque siempre es seguro.","pipesrot":"Toca las piezas para girarlas hasta conectar todas las tuberías, con el inicio y el final abiertos al exterior.","hex2048":"Desliza el tablero hexagonal en seis direcciones para fusionar números iguales. Llega a la ficha objetivo (128–2048).","bubbles":"Toca una casilla vacía para colgar una burbuja y revienta tres o más del mismo color. Si llegan al fondo, se acaba.","pacmaze":"Cómete todos los puntos del laberinto esquivando a los fantasmas. A la tercera captura, se acaba.","spacedef":"Mueve tu nave a izquierda y derecha, esquiva los disparos y derriba a los enemigos. Repeler todas las oleadas es ganar.","towerdef":"Construye torres en las parcelas vacías para vigilar el camino y gasta tus monedas en añadir o mejorar torres. Sobrevive a todas las oleadas.","curling":"Ajusta ángulo y fuerza para deslizar tu piedra más cerca de la casa que la del rival. Gana quien tenga más puntos al final.","billiards":"Apunta con el taco y ajusta la fuerza para meter las bolas. Elimina primero tu grupo y después la bola 8 para ganar.","bowling":"Ajusta potencia y efecto, lanza la bola y derriba todos los pinos que puedas. El total más alto en diez tiradas gana.","darts":"Ajusta ángulo y fuerza para sumar los máximos puntos en las rondas dadas. Cuanto más cerca del centro, más puntos.","hangman":"Adivina la palabra oculta antes de agotar los fallos. Elige las letras una a una; también se muestra una pista.","wordsearch":"Arrastra sobre la cuadrícula para encontrar las palabras ocultas. Encuentra todas las de la lista para superar el nivel.","chosung":"Adivina la palabra por su primera letra y su longitud. La frase de pista explica su significado.","busu":"Elige el significado de la raíz griega o latina que se muestra. Conocer raíces ayuda a deducir palabras desconocidas.","engquiz":"Elige el significado correcto de cada palabra en inglés. Amplía tu vocabulario paso a paso.","idiommatch":"Empareja cada refrán o expresión con su significado. Toca un elemento de la izquierda y luego su significado a la derecha.","wordfill":"Lee la frase con un hueco y elige la palabra que encaja. Si tiene sentido en la frase, superas el nivel.","wordchain":"Encadena una palabra que empiece por la última letra de la anterior. Si te quedas sin palabra antes que la IA, pierdes.","typing":"Copia la frase con los mismos espacios y signos de puntuación. Se mide cuánto tardas, sin límite de tiempo.","simon":"Observa y escucha el orden de colores y sonidos, y repítelo en el mismo orden. La secuencia se alarga cada ronda.","colorguide":"Toca el color o la dirección que pide la orden, pero haz lo contrario cuando la regla se invierte.","go":"Coloca piedras negras en las intersecciones para rodear territorio y piedras. Gana quien tenga más territorio al final; no se recaptura el ko al instante.","gomoku":"Coloca cinco o más piedras en línea (horizontal, vertical o diagonal) antes que la IA. Regla libre: tanto negras como blancas permiten 3·3, 4·4 y líneas de 6 o más. Bloquea sus cuatros abiertos al momento.","janggi":"Mueve carros, cañones y caballos para capturar al general rival o dejarlo sin jugada. El general solo se mueve dentro del palacio.","shogi":"Mueve tus piezas de shogi en el tablero pequeño de 5×5 para capturar al rey rival. Las piezas capturadas pueden volver a colocarse en tu turno.","xiangqi":"Mueve tus piezas de xiangqi en el tablero 9×10 para capturar al general rival. Cuidado con las piezas que no cruzan el río y el general en su palacio.","mahjong":"De una mano de 16 fichas, elige qué descartar y deja la mano en espera (tenpai). Señala la ficha que la completa.","hwatu":"Empareja cartas del mismo mes y llévate las dos. Cuenta los puntos de gwang, yeol, ttang y pi y, desde 7 puntos, di go (seguir) o stop (ganar). Si se acaban ambas manos sin stop, la ronda es nula (nagari). Cada anuncio de hundeul duplica la puntuación (1×: ×2, 2×: ×4, 3×: ×8). Cuatro cartas del mismo mes en la mano inicial son un chongtong: gana con 7 puntos o sigue jugando; cuatro en el campo o chongtong de ambos jugadores es ronda nula. Tras una bomba recibes dos cartas bomba que voltean una carta del mazo sin jugar una carta de la mano. Tres ppeok o tres hundeul son un chongtong de al menos 30 puntos.","yutnori":"Lanza los cuatro palos de yut y avanza según do, gae, geol, yut o mo. Lleva tus cuatro fichas a la meta primero; las de la misma casilla cabalgan juntas y una captura da otro lanzamiento.","seotda":"Compara dos cartas de hwatu: apuesta, iguala o retírate; gana la combinación más alta, como gwang-ttang, ali o doksa.","twmahjong":"Forma cinco combinaciones y una pareja con 16 fichas para cantar hu. Usa chow, pong y kong; las flores dan puntos extra.","hanafuda":"Empareja cartas del mismo mes entre 48 cartas hanafuda. Cuando completas un yaku, di shobu para cobrar o koi-koi para seguir sumando puntos."}};
  function quickRule(id) {
    var r = QUICK_RULES[KP.lang] || {};
    return r[id] || '';
  }
  function hubCard(id) { try { return document.querySelector('#hub-games-grid [data-game="' + id + '"]'); } catch (e) { return null; } }
  function cardInfo(id) {
    var c = hubCard(id), ico = '🎮', title = id, desc = '', meta = '';
    try { if (KP.games[id] && KP.games[id].titleKey) title = KP.t(KP.games[id].titleKey); } catch (e) {}
    if (c) {
      var ie = c.querySelector('.gcard__ico'); if (ie && (ie.textContent || '').trim()) ico = ie.textContent.trim();
      var te = c.querySelector('.gcard__title'); if (te && (te.textContent || '').trim()) title = te.textContent.trim();
      var de = c.querySelector('.gcard__desc'); if (de) desc = (de.textContent || '').trim();
      var me = c.querySelector('.gcard__meta'); if (me) meta = (me.textContent || '').trim();
    }
    return { ico: ico, title: title, desc: desc, meta: meta };
  }

  /* --- 찜 리스트 (localStorage 유지) --- */
  var FAV_KEY = ('kn_fav_games_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang)), FAV_MAX = 12;
  function favRead() {
    try {
      var raw = localStorage.getItem(FAV_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      var out = [];
      for (var i = 0; i < arr.length; i++) {
        var x = arr[i];
        if (typeof x === 'string' && KP.games[x] && out.indexOf(x) < 0) out.push(x);
      }
      return out.slice(0, FAV_MAX);
    } catch (e) { return []; }
  }
  function favWrite(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, FAV_MAX))); } catch (e) {} }
  function favAdd(id) {
    if (!id || !KP.games[id]) return;
    var arr = favRead();
    var i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1);
    arr.unshift(id);
    favWrite(arr);
    renderFavBar();quickGames();
  }
  KP.favAdd = favAdd;
  KP.favList = favRead;
  function renderFavBar() {
    try {
      var host = document.getElementById('favbar'); if (!host) return;
      var L = uxf();
      var arr = favRead().filter(function (id) { return !!hubCard(id); });
      KP.clear(host);
      if (!arr.length) { host.hidden = true; return; }
      host.hidden = false;
      host.appendChild(KP.h('div', { class: 'favbar__head' }, [
        KP.h('b', { class: 'favbar__title', text: L.favTitle }),
        KP.h('span', { class: 'favbar__sub', text: L.favSub }),
        KP.h('button', { class: 'favbar__clear', type: 'button', 'data-fav-clear': '1',
          onclick: function () { favWrite([]); renderFavBar(); try { KP.track('fav_clear', {}); } catch (e) {} } }, L.favClear)
      ]));
      var row = KP.h('div', { class: 'favbar__list' });
      arr.forEach(function (id) {
        var info = cardInfo(id);
        row.appendChild(KP.h('button', { class: 'favchip', type: 'button', 'data-fav-open': id,
          onclick: function () { KP.openDetail(id); } }, [
          KP.h('span', { class: 'favchip__ico', 'aria-hidden': 'true', text: info.ico }),
          KP.h('span', { class: 'favchip__t', text: info.title })
        ]));
      });
      host.appendChild(row);
    } catch (e) {}
  }

  /* --- 게임 배우기 추천: 하루 1개(자정 기준 일일 시드) + ↻ 다른 게임 보기 --- */
  var recOff = 0, recDay = '';
  function recPool() {
    var guides = [], others = [], seen = {};
    var cards = document.querySelectorAll('#hub-games-grid .gcard[data-game]');
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].getAttribute('data-game');
      if (!id || seen[id] || !KP.games[id]) continue;
      seen[id] = 1;
      if (!APP_MODE && guideBook(id)) guides.push(id); else others.push(id);
    }
    return guides.concat(others);
  }
  function recDayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function recDailyIndex(len) {
    if (!len) return 0;
    var d = new Date();
    var n = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    var h = (Math.imul(n, 2654435761) >>> 0);
    return h % len;
  }
  function renderRecBar() {
    try {
      var host = document.getElementById('recbar'); if (!host) return;
      var L = uxf();
      var pool = recPool(); if (!pool.length) { host.hidden = true; return; }
      if (recDay !== recDayKey()) { recDay = recDayKey(); recOff = 0; }
      var idx = (recDailyIndex(pool.length) + recOff) % pool.length;
      var id = pool[idx];
      var info = cardInfo(id);
      var g = (!APP_MODE) ? guideBook(id) : null;
      KP.clear(host); host.hidden = false;
      host.appendChild(KP.h('div', { class: 'recbar__head' }, [
        KP.h('b', { class: 'recbar__title', text: L.recTitle }),
        KP.h('span', { class: 'recbar__sub', text: L.recSub }),
        KP.h('button', { class: 'recbar__rotate', id: 'rec-rotate', type: 'button', 'data-rec-rotate': '1',
          onclick: function () { var sy = (window.pageYOffset || document.documentElement.scrollTop || 0); recOff = (recOff + 1) % pool.length; renderRecBar(); try { window.scrollTo(0, sy); } catch (eS0) {} try { KP.track('rec_rotate', {}); } catch (e) {} } }, L.recRotate)
      ]));
      var learnEl;
      if (g) {
        learnEl = KP.h('a', { class: 'recbar__learn', href: g.url, rel: 'noopener', 'data-rec-learn': id, 'data-guide-live': '1',
          onclick: function () { favAdd(id); try { KP.track('guide_book_click', { game_id: id }); } catch (e) {} } }, L.recLearn);
      } else {
        learnEl = KP.h('button', { class: 'recbar__learn', type: 'button', 'data-rec-learn': id,
          onclick: function () { favAdd(id); openRulesSheet(id); } }, L.recLearn);
      }
      host.appendChild(KP.h('div', { class: 'recbar__card', 'data-rec-id': id }, [
        KP.h('span', { class: 'recbar__ico', 'aria-hidden': 'true', text: info.ico }),
        KP.h('div', { class: 'recbar__txt' }, [
          KP.h('b', { class: 'recbar__name', text: info.title }),
          info.desc ? KP.h('span', { class: 'recbar__desc', text: info.desc }) : null,
          info.meta ? KP.h('span', { class: 'recbar__meta', text: info.meta }) : null
        ]),
        KP.h('div', { class: 'recbar__actions' }, [
          learnEl,
          KP.h('button', { class: 'recbar__play', type: 'button', 'data-rec-open': id,
            onclick: function () { KP.openDetail(id); } }, L.recPlay)
        ])
      ]));
    } catch (e) {}
  }

  /* --- 게임 쉽게 배우기 (공략법): 실물 공략서 있으면 직통, 없으면 빠른 규칙 요약 시트 --- */
  var rulesHost = null;
  function closeRulesSheet(next) {
    if(rulesHost && history.state && history.state.kprules) { if(next===true) history.replaceState({kpgd:1},'',location.href); else history.back(); }
    try { if (rulesHost && rulesHost.parentNode) rulesHost.parentNode.removeChild(rulesHost); } catch (e) {}
    rulesHost = null;
    try { document.body.classList.remove('rules-open'); } catch (e) {}
  }
  function openRulesSheet(id) {
    try {
      if (!KP.games[id]) return;
      var L = uxf(), info = cardInfo(id), R = quickRule(id);
      closeRulesSheet();
      var overlay = KP.h('div', { class: 'rulesheet', id: 'rulesheet', 'data-rulesheet': id, role: 'dialog', 'aria-modal': 'true', 'aria-label': L.sheetTitle,
        onclick: function (ev) { if (ev.target === overlay) closeRulesSheet(); } });
      var box = KP.h('div', { class: 'rulesheet__box' });
      box.appendChild(KP.h('div', { class: 'rulesheet__head' }, [
        KP.h('b', { class: 'rulesheet__kicker', text: '📖 ' + L.sheetTitle }),
        KP.h('button', { class: 'rulesheet__x', type: 'button', 'data-rules-close': '1', 'aria-label': L.sheetClose, onclick: closeRulesSheet }, '✕')
      ]));
      box.appendChild(KP.h('h3', { class: 'rulesheet__name', text: info.title }));
      if (info.desc) box.appendChild(KP.h('p', { class: 'rulesheet__desc', text: info.desc }));
      if (R) box.appendChild(KP.h('div', { class: 'rulesheet__rules', 'data-rules-text': '1' }, [
        KP.h('b', { text: '📏 ' + L.sheetRules }),
        KP.h('p', { text: R })
      ]));
      var sm = KP.stageMeta(id);
      if (sm && sm.groups && sm.groups.length) {
        var gl = KP.h('div', { class: 'rulesheet__levels' });
        sm.groups.forEach(function (gr, gi) {
          gl.appendChild(KP.h('span', { class: 'rulesheet__lvl' }, [
            KP.h('b', { text: gr.label }),
            gr.sub ? KP.h('small', { text: gr.sub }) : null,
            KP.h('small', { class: 'rulesheet__lvlwin', 'data-target-win': String(KP.targetWin.pct(gi)), text: KP.targetWin.shortText(gi) })
          ]));
        });
        box.appendChild(KP.h('div', { class: 'rulesheet__lvwrap' }, [
          KP.h('b', { text: '🏅 ' + L.sheetLevels }),
          gl,
          KP.targetWin.note()
        ]));
      }
      box.appendChild(KP.h('p', { class: 'rulesheet__note', text: L.sheetNote }));
      box.appendChild(KP.h('div', { class: 'rulesheet__foot' }, [
        KP.h('button', { class: 'btn btn--primary rulesheet__play', type: 'button', 'data-rules-play': id,
          onclick: function () { closeRulesSheet(true); KP.openDetail(id); } }, L.sheetPlay),
        KP.h('button', { class: 'btn btn--ghost rulesheet__close', type: 'button', 'data-rules-close': '1', onclick: closeRulesSheet }, L.sheetClose)
      ]));
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      document.body.classList.add('rules-open');
      try { if (!history.state || !history.state.kprules) history.pushState({kprules:1}, '', location.href); } catch(e) {}
      rulesHost = overlay;
    } catch (e) {}
  }
  KP.openRulesSheet = openRulesSheet;
  KP.closeRulesSheet = closeRulesSheet;
  function learnEasyButton(gameId) {
    var L = uxf();
    var g = (!APP_MODE) ? guideBook(gameId) : null;
    if (g) {
      return KP.h('a', { class: 'gd-learneasy', 'data-learn-easy': gameId, 'data-guide-live': '1', href: g.url, rel: 'noopener',
        onclick: function () { favAdd(gameId); try { KP.track('guide_book_click', { game_id: gameId }); } catch (e) {} } }, '📖 ' + L.learnEasy);
    }
    return KP.h('button', { class: 'gd-learneasy', type: 'button', 'data-learn-easy': gameId,
      onclick: function () { favAdd(gameId); openRulesSheet(gameId); try { KP.track('learn_easy_open', { game_id: gameId }); } catch (e) {} } }, '📖 ' + L.learnEasy);
  }
  KP.learnEasyButton = learnEasyButton;
  KP.renderRecBar = renderRecBar;
  KP.renderFavBar = renderFavBar;

  /* ---------- 2026-12-23 UX 감사 ②-4 — 최근 플레이한 게임 '이어서 하기' 1탭 직통 ---------- */
  var LAST_GAME_KEY = ('knplay_last_game_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
  function lastGameGet() {
    try {
      var o = JSON.parse(localStorage.getItem(LAST_GAME_KEY) || 'null');
      if (o && o.id && KP.games[o.id]) return { id: o.id, stage: Math.max(0, Number(o.stage) || 0), at: Number(o.at) || 0 };
    } catch (e) {}
    return null;
  }
  function lastGameSet(id, stage) {
    try { if (id && KP.games[id]) localStorage.setItem(LAST_GAME_KEY, JSON.stringify({ id: id, stage: Math.max(0, Number(stage) || 0), at: Date.now() })); } catch (e) {}
  }
  KP.lastGame = { get: lastGameGet, set: lastGameSet };
  var RESUME_TXT = {
    ko: { tag: '▶ 이어서 하기', go: '계속 →' },
    en: { tag: '▶ Continue playing', go: 'Resume →' },
    ja: { tag: '▶ 続きから', go: '続ける →' },
    zh: { tag: '▶ 繼續玩', go: '繼續 →' },
    de: { tag: '▶ Weiterspielen', go: 'Weiter →' },
    fr: { tag: '▶ Continuer', go: 'Reprendre →' },
    es: { tag: '▶ Continuar', go: 'Seguir →' }
  };
  function resumeTxt() { return RESUME_TXT[KP.lang] || RESUME_TXT.ko; }
  function renderResumeBar() {
    try {
      var hub = hubEl(); if (!hub) return;
      var host = document.getElementById('resumebar');
      if (!host) {
        host = KP.h('div', { id: 'resumebar', class: 'resumebar', 'data-resumebar': '1' });
        var favbar = document.getElementById('favbar');
        if (favbar && favbar.parentNode) favbar.parentNode.insertBefore(host, favbar);
        else { var sec = hub.querySelector('section.sec'); if (sec && sec.parentNode) sec.parentNode.insertBefore(host, sec); else hub.appendChild(host); }
      }
      var lg = lastGameGet();
      var card = lg ? hubCard(lg.id) : null;
      if (!lg || !card || appBlockedId(lg.id)) { host.hidden = true; host.innerHTML = ''; return; }
      var info = cardInfo(lg.id);
      var def = KP.games[lg.id];
      var title = KP.t(def.titleKey) || info.title;
      var stName = KP.stageName(lg.id, lg.stage) || KP.stageLabel(lg.id, lg.stage) || '';
      var L = resumeTxt();
      host.hidden = false;
      KP.clear(host);
      host.appendChild(KP.h('button', { type: 'button', class: 'resumebtn', 'data-resume-last': '1',
        onclick: function () { resumeLast(); } }, [
        KP.h('span', { class: 'resumebtn__tag', text: L.tag }),
        KP.h('span', { class: 'resumebtn__main' }, [
          KP.h('b', { class: 'resumebtn__t', text: title }),
          KP.h('span', { class: 'resumebtn__s', text: stName })
        ]),
        KP.h('span', { class: 'resumebtn__go', text: L.go })
      ]));
      /* 최근 플레이한 카드 표시 + CTA 문구를 '이어서 하기'로 */
      Array.prototype.forEach.call(document.querySelectorAll('#hub-games-grid .gcard'), function (c) {
        var isLast = (c.getAttribute('data-game') === lg.id);
        var cta = c.querySelector('.gcard__cta');
        if (cta) {
          if (!cta.getAttribute('data-orig-cta')) cta.setAttribute('data-orig-cta', cta.textContent || '');
          cta.textContent = isLast ? (L.tag + ' →') : cta.getAttribute('data-orig-cta');
        }
        if (isLast) c.classList.add('gcard--last'); else c.classList.remove('gcard--last');
      });
    } catch (e) {}
  }
  function resumeLast() {
    var lg = lastGameGet(); if (!lg) return;
    try { KP.track('game_resume', { game_id: lg.id, stage: lg.stage }); } catch (e) {}
    KP.openGame(lg.id, lg.stage);
  }
  KP.renderResumeBar = renderResumeBar;
  KP.resumeLast = resumeLast;

  /* ---------- 보드 그리드 공용 헬퍼 ---------- */
  KP.board = function (opts) {
    var cols = opts.cols, rows = opts.rows || opts.cols;
    var el = KP.h('div', { class: 'board ' + (opts.cls || ''), role: 'grid' });
    el.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    el.style.gridTemplateRows = 'repeat(' + rows + ', 1fr)';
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
    /* 2026-12-23 — 19×19 바둑 좁은 폰: 바깥 여백(pad)을 줄여 실제 격자가 화면 폭을 거의 다 쓰게 한다 */
    var pad = (opts && opts.pad != null) ? opts.pad : 6.5, span = 100 - pad * 2, step = span / (n - 1);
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
    var size = (100 / n) * ((opts && opts.cellScale) ? opts.cellScale : 0.95);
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
    if (KP.cur) KP.cur.activeRound = null;
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} }
    KP.cur = { id: options.id || 'view', def: null, stage: 0, cleanup: null };
    document.getElementById('gv-title').textContent = title;
    KP.clear(document.getElementById('gv-stagebar'));
    var body = KP.clear(document.getElementById('gv-body'));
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
      /* 2026-12-22 — korenart.kr 과 똑같은 빨간 캡슐(더보기 ▼ / 접기 ▴) 7개국 라벨 */
      var TGL = {
        ko: ['게임 종류 더보기 ▾', '접기 ▴', '게임 종류 더 보기', '게임 종류 접기'],
        en: ['More game types ▾', 'Less ▴', 'More game types', 'Collapse game types'],
        ja: ['ゲーム種類一覧 ▾', '閉じる ▴', 'ゲーム種類一覧を開く', 'ゲーム種類を閉じる'],
        zh: ['更多遊戲類型 ▾', '收合 ▴', '更多遊戲類型', '收合遊戲類型'],
        de: ['Mehr Spielarten ▾', 'Weniger ▴', 'Mehr Spielarten', 'Spielarten einklappen'],
        fr: ['Plus de types de jeux ▾', 'Moins ▴', 'Plus de types de jeux', 'Réduire les types de jeux'],
        es: ['Más tipos de juegos ▾', 'Menos ▴', 'Más tipos de juegos', 'Menos tipos de juegos']
      }[KP.lang] || ['More game types ▾', 'Less ▴', 'More game types', 'Collapse game types'];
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
        try { layoutCats(); } catch (eLC) {}
      }
      tg.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        setOpen(!catsEl.classList.contains('is-open'));
        if (!catsEl.classList.contains('is-open')) refreshToggle();
      });
      catsEl.appendChild(tg);
      setOpen(false);
      /* 2026-12-23 #62918 — sticky 토글이 마지막 칩 위에 겹치던 문제: Store(catnav.js)처럼
         한 줄에 들어갈 만큼만 칩을 보여 주고(.hubcat--off 로 숨김) 나머지는 '더보기'로 펼친다. */
      function layoutCats() {
        var chips = Array.prototype.slice.call(catsEl.querySelectorAll('.hubcat'));
        chips.forEach(function (c) { c.classList.remove('hubcat--off'); });
        tg.hidden = false;
        if (catsEl.classList.contains('is-open')) return;
        if (!catsEl.clientWidth) return;
        var cs = window.getComputedStyle(catsEl);
        var gap = parseFloat(cs.columnGap || cs.gap) || 0;
        var padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
        var avail = catsEl.clientWidth - padL - padR - tg.offsetWidth - gap - 2;
        var used = 0, fits = 0;
        for (var i = 0; i < chips.length; i++) {
          var w = chips[i].getBoundingClientRect().width;
          var add = w + (fits ? gap : 0);
          if (used + add > avail) break;
          used += add; fits++;
        }
        if (fits >= chips.length) { tg.hidden = true; return; }
        if (fits < 1) fits = 1;
        chips.forEach(function (c, i) { if (i >= fits) c.classList.add('hubcat--off'); });
      }
      function refreshToggle() { layoutCats(); }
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
    function groupCardGames(grid) {
      var names = {
        ko:['화투·하나후다','카드·숫자','마작','주사위'],
        en:['Flower cards','Card and number games','Mahjong','Dice'],
        ja:['花札','カード・数字','麻雀','サイコロ'],
        zh:['花札','紙牌與數字','麻將','骰子'],
        de:['Blumenkarten','Karten- und Zahlenspiele','Mahjong','Würfelspiele'],
        fr:['Cartes à fleurs','Cartes et nombres','Mah-jong','Jeux de dés'],
        es:['Cartas de flores','Cartas y números','Mahjong','Dados']
      };
      var labels = names[KP.lang] || names.en, bins = [[],[],[],[]];
      grid.querySelectorAll('.gcard[data-game]').forEach(function (card) {
        var id = card.getAttribute('data-game');
        var group = /^(hwatu|hanafuda|seotda)$/.test(id) ? 0 : /^(twmahjong|mahjong)$/.test(id) ? 2 : id === 'yacht' ? 3 : 1;
        bins[group].push(card);
      });
      if (bins.filter(function (bin) { return bin.length; }).length < 2) return;
      bins.forEach(function (bin, i) {
        if (!bin.length) return;
        grid.appendChild(KP.h('h4', { class:'hcat__subtitle', text:labels[i] }));
        bin.forEach(function (card) { grid.appendChild(card); });
      });
    }
    function apply() {
      var q = state.q.trim().toLowerCase();
      var searching = !!q;
      var isAll = state.cat === 'all';
      if (sections.card) sections.card.grid.querySelectorAll('.hcat__subtitle').forEach(function (el) { el.remove(); });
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
      if (!searching && state.cat === 'card' && sections.card) groupCardGames(sections.card.grid);
      tools.setAttribute('data-hub-view', view);
      tools.setAttribute('data-hub-cat-active', state.cat);
      if (hubEl) { hubEl.setAttribute('data-hub-view', view); hubEl.setAttribute('data-hub-cat-active', state.cat); }
      if (view === 'summary') syncPlayBreaks();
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
    try { window.__kpHubApply = function () { try { sortAll(); apply(); } catch (e) {} }; } catch (e) {}
  }

  /* ---------- 서비스 워커 구버전 캐시 고착 방지: updateViaCache none · reg.update() · controllerchange 자동 새로고침
     · 2026-12-22: 게임 플레이 중(body.playing)에 SW가 교체돼도 절대 새로고침(튕김)하지 않는다!
       → window.__kpSwReloadPending = true 로 보류하고, 게임을 나가 허브로 돌아올 때(KP.showHub) 또는 다음 방문에 반영.
     · 2026-12-24 Wave 9 #70777: 급수·모드 선택 상세 화면(body.detail-open)에서도 보류 — 바둑 등 상세 화면을 보다가 새 SW 로 새로고침되어 허브로 튕기던 문제 수정. 상세를 닫아 허브로 나올 때(KP.closeDetail→KP.showHub)만 flush. ---------- */
  function initSWUpdate() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    /* Wave 15.4 (#75113) — 스크롤 중/열람 중 강제 새로고침 전면 금지 + 2중 새로고침 제거:
       · sessionStorage 단일 키 kp_sw_reload_pending (pet-house-floating.js 와 공용)
       · controllerchange 시 scrollY>40 · 로드 3초 경과 · playing/detail-open · 모달 열림 이면 location.reload() 금지 → 보류 플래그만 저장
       · 보류분은 허브 복귀(KP.showHub → __kpSwFlushReload) 또는 다음 페이지 이동/새로 열기에서만 반영 */
    var K_RL = 'knplay_sw_reload_at', K_PEND = 'kp_sw_reload_pending';
    var NAV_T = Date.now();
    function isPlaying() { try { var cl = document.body && document.body.classList; return !!(cl && (cl.contains('playing') || cl.contains('detail-open'))); } catch (e) { return false; } }
    function modalOpen() {
      try {
        var ns = document.querySelectorAll('.result.result--modal,.roommodal-back,.mz-gate.on,[role="dialog"][aria-modal="true"],.kp-spot-ov');
        for (var i = 0; i < ns.length; i++) {
          if (ns[i].closest && ns[i].closest('#mphf, #kphFloat, #mpf')) continue;
          if (ns[i].getClientRects && ns[i].getClientRects().length) return true;
        }
      } catch (e) {}
      return false;
    }
    function blockForController() {
      try {
        if (isPlaying()) return 'playing';
        if ((window.scrollY || document.documentElement.scrollTop || 0) > 40) return 'scroll';
        if (Date.now() - NAV_T > 3000) return 'elapsed';
        if (modalOpen()) return 'modal';
      } catch (e) { return 'guard'; }
      return '';
    }
    function blockForFlush() {
      try {
        if (isPlaying()) return 'playing';
        if (modalOpen()) return 'modal';
        if ((window.scrollY || document.documentElement.scrollTop || 0) > 40) return 'scroll';
      } catch (e) { return 'guard'; }
      return '';
    }
    function setPending() { try { window.__kpSwReloadPending = true; sessionStorage.setItem(K_PEND, '1'); } catch (e) {} }
    function clearPending() { try { window.__kpSwReloadPending = false; } catch (e) {} try { sessionStorage.removeItem(K_PEND); } catch (e2) {} }
    function canReload() {
      try { var t = Number(sessionStorage.getItem(K_RL) || 0); if (t && (Date.now() - t) < 20000) return false; sessionStorage.setItem(K_RL, String(Date.now())); return true; } catch (e) { return true; }
    }
    KP.__kpSwFlushReload = function (reason) {
      var pending = false;
      try { pending = !!(window.__kpSwReloadPending || sessionStorage.getItem(K_PEND) === '1'); } catch (e) { pending = !!window.__kpSwReloadPending; }
      if (!pending) return false;
      if (blockForFlush()) return false;   /* 게임·모달·스크롤 중에는 절대 새로고침하지 않는다 */
      clearPending();
      if (!canReload()) return false;
      try { if (window.KP && KP.track) KP.track('sw_controllerchange_reload', { reason: reason || 'deferred' }); } catch (e3) {}
      try { location.reload(); } catch (e4) {}
      return true;
    };
    try {
      navigator.serviceWorker.register('../sw.js?v=20261225w6', { scope: '../', updateViaCache: 'none' }).then(function (reg) {
        try { reg.update().catch(function () { /* A cached page can remain available while offline. */ }); } catch (e) {}
        try { if (reg.waiting && reg.waiting.postMessage) reg.waiting.postMessage('SKIP_WAITING'); } catch (e) {}
        try {
          setInterval(function () { if (document.visibilityState === 'visible') { try { reg.update().catch(function () { /* A cached page can remain available while offline. */ }); } catch (e) {} } }, 30 * 60 * 1000);
        } catch (e) {}
      }).catch(function () {});
      try {
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          var why = blockForController();
          /* 어느 경우든 자동 location.reload() 는 하지 않는다 — 보류 플래그만 저장 (스크롤 중 화면 번쩍임 0) */
          setPending();
          try { if (window.KP && KP.track) KP.track('sw_controllerchange_deferred', { reason: why || 'pending_only' }); } catch (e) {}
        });
      } catch (e) {}
  
      /* 다음 새로 열기: 새 SW가 이미 이 페이지를 제어하므로 이전 보류 플래그만 정리한다 */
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

  var TURN_CARD = ['hwatu', 'hanafuda', 'seotda', 'poker5', 'blackjack', 'baccarat', 'mahjong', 'twmahjong', 'hearts', 'yacht', 'yutnori'];
  var TURN_BOARD = ['janggi', 'go', 'gomoku', 'chess', 'shogi', 'xiangqi', 'othello', 'connect4', 'checkers', 'reversix', 'backgammon', 'chinesecheckers', 'morris9', 'hex', 'mancala'];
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

    try { if (KP._curGameEnded === true || document.body.getAttribute('data-kp-game-ended') === '1') return true; } catch (eL0) {}
    try { if (root.querySelector('[data-over="1"], [data-mtg-over="1"], [data-tmj-over="1"], [data-game-over="1"]')) return true; } catch (eL1) {}
    var r = root.querySelector('.result');
    if (!r) return false;
    try { if (r.hidden || getComputedStyle(r).display === 'none' || getComputedStyle(r).visibility === 'hidden') return true; return r.getClientRects().length > 0; } catch (e) { return false; }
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
        if (t === 'p') { var b = firstEnabled(w, '.mtg__hand .mtgcard'); if (b) { b.click(); return true; } /* 2026-12-24 P0 #72141·#72159 — 빈 손패면 15초 초읽기 만료 시 즉시 턴을 넘긴다(hwatu.js wrap.__hwSkipEmpty) */ if (typeof w.__hwSkipEmpty === 'function' && w.__hwSkipEmpty()) return true; }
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
    twmahjong: {
      /* 2026-12-25 RB-P3-03 — 台灣16張麻將 초읽기 어댑터: 胡/自摸 → 跳過 → 손패 1장 버리기 */
      detect: function (root) {
        var w = root.querySelector('.tmj'); if (!w || w.getAttribute('data-tmj-over') === '1') return false;
        if (w.querySelector('[data-tmj-hu]')) return true;
        var ph = w.getAttribute('data-tmj-phase');
        if (ph === 'claim') return !!w.querySelector('[data-tmj-skip], [data-tmj-peng], [data-tmj-gang], [data-tmj-chi]');
        if (ph === 'discard' && w.getAttribute('data-tmj-turn') === 'human') return !!firstEnabled(w, '[data-tmj-tile]');
        return false;
      },
      act: function (root) {
        var w = root.querySelector('.tmj'); if (!w) return false;
        var hu = w.querySelector('[data-tmj-hu]'); if (hu && !hu.disabled) { hu.click(); return true; }
        var ph = w.getAttribute('data-tmj-phase');
        if (ph === 'claim') {
          var sk = w.querySelector('[data-tmj-skip]'); if (sk && !sk.disabled) { sk.click(); return true; }
          var cb = firstEnabled(w, '[data-tmj-peng], [data-tmj-gang], [data-tmj-chi]'); if (cb) { cb.click(); return true; }
          return false;
        }
        if (ph === 'discard' && w.getAttribute('data-tmj-turn') === 'human') {
          var t = firstEnabled(w, '[data-tmj-tile]'); if (t) { t.click(); return true; }
        }
        return false;
      }
    },
    hearts: {
      detect: function (root) { return !!firstEnabled(root, '.v6hand .v6card--art'); },
      act: function (root) {
        var pass = root.querySelector('[data-ht-passbtn]');
        if (pass && pass.style.visibility !== 'hidden' && pass.getClientRects().length) {
          var submit = pass.disabled ? firstEnabled(root, '[data-ht-hint]') : pass;
          if (!submit) return false;
          submit.click(); return true;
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


  var GRACE_CFG = { card: 11000, board: 22000 };
  var COUNT_CFG = { card: 10000, board: 15000 };
  var LOW_CFG = { card: 5000, board: 5000 };
  var SOFT_CFG = { card: 5000, board: 3000 };
  var IDLE_CFG = { card: GRACE_CFG.card + COUNT_CFG.card, board: GRACE_CFG.board + COUNT_CFG.board };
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
    if (idle.overlay) { idle.overlay.hidden = true; idle.overlay.classList.remove('is-low', 'is-soft', 'is-tick'); }
    try { document.body.classList.remove('kp-cd-on'); } catch (eCB) {}
  }
  /* 2026-12-24 #67193 — 화투(맞고·고스톱): 내 차례에 손패를 아직 고르지 않고
     바닥(하이라이트된 패 포함)을 먼저 누른 '무효 클릭'은 초읽기를 15초로 되돌리지 않는다. */
  function idleTouch(ev) {
    try {
      var t = ev && ev.target;
      if (t && t.closest) {
        var mtg = t.closest('.mtg');
        if (mtg && mtg.getAttribute('data-mtg-turn') === 'p') {
          if (t.closest('.mtg__field, .mtg__tabletop, .mtg__got, .mtg__scorebar')) return;
        }
      }
    } catch (e0) {}
    /* KORENART-GAME-BUGFIX-20261224 P0 — pointerdown 에서 hideCountdown()(kp-cd-on 제거) 금지: 그 순간 패딩이 사라지며
       보드·버튼이 17~44px 튀어 click 이 gv-body 로 빗나갔다(바둑·장기·윷놀이 탭 먹통).
       마지막 입력 시각만 갱신하고 표시 갱신·숨김은 200ms 주기 idleStep 이 맡는다. */
    idle.last = Date.now();
  }
  /* 2026-12-24 #67278 — 게임 밖(문서 직속) 오버레이 모달 감지: 올인·구독(sub-modal)·교환·공유·설정·도움말·규칙
     · 화면 전체를 덮는 fixed(z>=100) 오버레이만 모달로 본다.
     · 게임 화면(#gameview) 안쪽 다이얼로그는 idleStep 의 root 검사가 처리하고,
       상세 시트(#detail/.gd-sheet)처럼 게임 뒤에 늘 깔려 있는 화면은 절대 모달이 아니다. (2026-12-24 P0 hotfix) */
  function anyModalOpen() {
    if (document.hidden && !(KP.duel && KP.duel.active())) return true;
    try {
      var sels = '.roommodal-back,.ksm-overlay,.kp-irguide-back,.pmodal,.rulesheet,.gate[role="dialog"],[role="dialog"][aria-modal="true"]';
      var els = document.querySelectorAll(sels);
      var gv = document.getElementById('gameview');
      var vw = window.innerWidth || 0, vh = window.innerHeight || 0;
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (!e || e.hidden) continue;
        try { if (e.getAttribute('aria-hidden') === 'true') continue; } catch (eAH) {}
        if (gv && gv.contains(e)) continue;
        /* KORENART-GAMEPAUSE-20261224 회귀 재발 방지 가드 — 상세 시트(#gamedetail/#detail/.gd-sheet/#hub)는 게임 뒤에 늘 깔려 있어 모달이 아니다 */
        try { if (e.closest && e.closest('#detail, #gamedetail, .gd-sheet, #hub')) continue; } catch (eCl) {}
        var cs = null;
        try { cs = window.getComputedStyle(e); } catch (eC) { cs = null; }
        if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0' || cs.pointerEvents === 'none') continue;
        if (cs.position !== 'fixed') continue;
        if (cs.zIndex && cs.zIndex !== 'auto' && Number(cs.zIndex) < 100) continue;
        var r = e.getBoundingClientRect();
        if (r.width < vw * 0.5 || r.height < vh * 0.25) continue;
        return true;
      }
    } catch (e0) {}
    return false;
  }
  /* KORENART-GAMEPAUSE-20261224 — 모달 열림 구간 누적(ms). idleStep(200ms)이 샘플링하고,
     벽시계 기반 게임 타이머(raceTimer · typing)가 보정한다. */
  var __mp = { total: 0, since: 0 };
  function sampleModalPause() {
    try {
      var open = anyModalOpen(), now = Date.now();
      if (open) { if (!__mp.since) __mp.since = now; }
      else if (__mp.since) { __mp.total += now - __mp.since; __mp.since = 0; }
      try { document.body.classList.toggle('kp-modal-open', open); } catch (eB) {}
      return open;
    } catch (e) { return false; }
  }
  function modalPausedMs() { return __mp.total + (__mp.since ? (Date.now() - __mp.since) : 0); }
  KP.anyModalOpen = anyModalOpen;
  KP.modalPausedMs = modalPausedMs;
  KP.sampleModalPause = sampleModalPause;
  document.addEventListener('visibilitychange', function () {
    if (!KP.cur || (KP.duel && KP.duel.active())) return;
    sampleModalPause();
    idle.last = Date.now();
  });

  function idleStep() {
    try {

      if (KP._curGameEnded === true || document.body.getAttribute('data-kp-game-ended') === '1') { hideCountdown(); idle.last = Date.now(); idle.fails = 0; return; }
      sampleModalPause();   /* KORENART-GAMEPAUSE-20261224 — 모달 열림 구간 누적(벽시계 타이머 보정용) */
      var gv = document.getElementById('gameview');
      var root = document.getElementById('gv-body');
      var id = (KP.cur && KP.cur.id) || '';
      var kind = turnKind(id);
      if (!gv || gv.hidden || !root || !kind || appBlockedId(id)) { hideCountdown(); idle.last = Date.now(); return; }
      if (idle.busy) return;
      var ad = TURN_ADAPTERS[id]; if (!ad) { hideCountdown(); return; }
      /* 2026-12-23 UX audit: AI 차례('상대가 생각하는 중…') · 승격 선택 · 모달이 열려 있는 동안에는 초읽기를 멈추고
         마지막 입력 시각을 갱신한다 (AI 턴/팝업 중에도 타이머가 흐르는 것처럼 보이던 문제) */
      try {
        var stEl0 = root.querySelector('.statusbar');
        var thinkTxt0 = (KP.t && KP.t('aiThinking')) || '';
        var stTxt0 = (stEl0 && stEl0.textContent || '').trim();
        if (stTxt0 && (stTxt0 === thinkTxt0 || stTxt0 === KP.t('rx_aiTurn') || stTxt0 === KP.t('duelOppTurn'))) { hideCountdown(); idle.last = Date.now(); return; }
        if (root.querySelector('[data-chess-promo-box] button, [data-kn-promo]')) { hideCountdown(); idle.last = Date.now(); return; }
        var dlgEl0 = root.querySelector('[role="dialog"]');
        if (dlgEl0 && dlgEl0.getClientRects && dlgEl0.getClientRects().length) { hideCountdown(); idle.last = Date.now(); return; }
        /* 2026-12-24 #67278 — 문서 직속 오버레이 모달(올인·구독·교환·공유·설정·도움말)이 열려 있으면 초읽기·자동 진행을 멈춘다 */
        if (anyModalOpen()) { hideCountdown(); idle.last = Date.now(); return; }
      } catch (eG0) {}
      var active = false;
      try { active = !gameOverEl(root) && !!ad.detect(root); } catch (e) { active = false; }
      if (!active) { hideCountdown(); idle.last = Date.now(); return; }
      var limit = IDLE_CFG[kind] || 15000;
      var elapsed = Date.now() - idle.last;
      var remain = limit - elapsed;

      var graceMs = GRACE_CFG[kind] || 0;
      if (remain > limit - graceMs) {
        hideCountdown();
        idle.shown = -1;
        return;
      }
      if (remain <= 0) {
        hideCountdown();
        var __acted = false;
        try { __acted = ad.act(root) === true; } catch (eAct) { __acted = false; }
        if (!__acted) { idle.fails = (idle.fails || 0) + 1; if (idle.fails >= 2) { idle.last = Date.now(); idle.shown = -1; idle.fails = 0; return; } } else { idle.fails = 0; }
        idle.busy = true;
        idle.last = Date.now(); idle.shown = -1;
        setTimeout(function () { idle.busy = false; idle.last = Date.now(); }, 500);
        return;
      }
      /* 2026-12-23 — 초재기(턴 타이머)를 게임 화면(플레이판) 안쪽 우측 상단 구석에 항상 표시.
         · 남은 시간 전체(15s/30s) → 5s 이하부터 주황/빨강(.is-low) 강조 + 초읽기 소리
         · 헤더(✕ 버튼) 바깥이 아니라 gv-sheet(게임 화면) 안쪽 구석으로 좌표 실측 배치 */
      var num = Math.max(1, Math.ceil(remain / 1000));
      var el = countdownEl();
      var lbl = COUNT_L10N[KP.lang] || COUNT_L10N.ko;
      if (el.querySelector('.kpc__label').textContent !== '⏱') el.querySelector('.kpc__label').textContent = '⏱';
      el.setAttribute('aria-label', '⏱ ' + lbl + ' ' + num + 's');
      var numEl = el.querySelector('.kpc__num');
      var low = remain <= (LOW_CFG[kind] || 5000);
      var softWarning = remain <= (SOFT_CFG[kind] || 3000);
      try { el.hidden = false; } catch (eH0) {}
      try {
        var sheet = document.querySelector('#gameview .gv-sheet');
        var topBar = document.querySelector('#gameview .gv-top');
        if (sheet && topBar) {
          var sr = sheet.getBoundingClientRect(), tr = topBar.getBoundingClientRect(), br = root.getBoundingClientRect();
          /* 헤더·룸바 아래 = 실제 플레이판(gv-body) 안쪽 우측 구석에 배치 (버튼·룸바를 가리지 않는다) */
          /* PR#103G — 상단 하우스 배너(#gv-ad-top)가 보이는 동안에는 배너와 같은 줄 오른쪽 빈칸(배너 우측 예약 70px)에 둔다.
             → 윷놀이의 초읽기용 42px 여백을 없애도 배지가 버튼·글자를 덮지 않는다 */
          var bandEl = document.getElementById('gv-ad-top');
          var bandOn = !!(bandEl && bandEl.getAttribute('data-kp-band') === '1' && bandEl.getClientRects().length && bandEl.getBoundingClientRect().height >= 20);
          var anchorTop = bandOn ? tr.bottom : ((br.top > tr.bottom + 8) ? br.top : tr.bottom);
          el.style.top = Math.round(Math.max(tr.bottom, anchorTop) + (bandOn ? 2 : 4)) + 'px';
          el.style.right = Math.round(Math.max(0, window.innerWidth - sr.right) + (bandOn ? 2 : 8)) + 'px';
          el.style.left = 'auto';
        }
        /* 2026-12-24 #67193 — 화투(맞고·고스톱): ⏱ 알약이 상대 먹은 패(피) 위에 겹치지 않도록
           초록 매트 머리줄(「🎴 바닥 N장」 … 「뒤집기 N장」)의 가운데 빈 곳에 둔다 */
        var mtt = root.querySelector('.mtg__tabletop');
        if (mtt) {
          var mr = mtt.getBoundingClientRect();
          var mh = mtt.querySelector('.mtg__fieldhead');
          var mhr = mh ? mh.getBoundingClientRect() : null;
          var mhs = mh ? mh.querySelector('span') : null;   /* 「🎴 바닥 N장」 글자 영역 */
          var mhsr = mhs ? mhs.getBoundingClientRect() : null;
          var stk = mtt.querySelector('.mtg__stock');
          var stkr = stk ? stk.getBoundingClientRect() : null;
          var pw = el.offsetWidth || 62, ph = el.offsetHeight || 34;
          if (mr.width > 80) {
            /* KORENART-GAME-BUGFIX-20261224 P1 — fieldhead 는 flex:1 이라 mhr.right 가 곧 stock 왼쪽(「뒤집기 N장」 시작) → 276px 겹침.
               → 「바닥 N장」 라벨 span 오른쪽 빈 곳에 둔다(스톡 왼쪽 - pw - 8 로 상한). */
            var mL = mhsr ? Math.round(mhsr.right + 10) : Math.round(mr.left + 10);
            var mMin = mhsr ? Math.round(mhsr.right + 8) : Math.round(mr.left + 8);
            var mMax = stkr ? Math.round(stkr.left - pw - 8) : Math.round(mr.right - pw - 8);
            if (mMax < mMin) mMax = mMin;
            if (mL > mMax) mL = mMax;
            if (mL < mMin) mL = mMin;
            el.style.left = mL + 'px';
            el.style.right = 'auto';
            el.style.top = Math.round(mr.top + (mr.height - ph) / 2) + 'px';
          }
        }
      } catch (ePos) {}
      if (idle.shown !== num) {
        numEl.textContent = String(num);
        el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick');
        if (softWarning) { try { if (KP.sfx) KP.sfx.play('tick', num); } catch (e) {} }
      }
      el.classList.toggle('is-low', low);
      el.classList.toggle('is-soft', softWarning);
      el.hidden = false;
      try { document.body.classList.add('kp-cd-on'); } catch (eCB2) {}
      el.setAttribute('data-kp-cd', String(num));
      el.setAttribute('data-kp-cd-low', low ? '1' : '0');
      el.setAttribute('data-kp-cd-soft', softWarning ? '1' : '0');
      idle.shown = num;
    } catch (e) {}
  }
  /* 2026-12-24 #67278 — 전역 모달 일시정지 가드: 모달이 열려 있는 동안 게임의 setTimeout(AI 차례·연출·자동수, 200ms 이상)을
     미뤄 두고, 모달이 닫히면 이어서 실행한다. (짧은 UI 딜레이는 그대로) */
  (function () {
    try {
      if (window.__kpPauseWrap || typeof window.setTimeout !== 'function') return;
      window.__kpPauseWrap = 2;   /* v2 = setTimeout + setInterval + requestAnimationFrame 통합 모달 일시정지 가드 */
      var _st = window.setTimeout, _ct = window.clearTimeout;
      var _si = window.setInterval, _ci = window.clearInterval;
      var _raf = window.requestAnimationFrame, _caf = window.cancelAnimationFrame;
      var stMap = {}, rafMap = {};
      /* setTimeout(≥200ms) — 모달 중 재연기 + clearTimeout 이 미뤄진 타이머도 정확히 취소(id→레코드 맵) */
      window.setTimeout = function (fn, ms) {
        var args = Array.prototype.slice.call(arguments, 2);
        var delay = Number(ms) || 0;
        if (typeof fn !== 'function' || delay < 200 || fn.__kpKeepAlive) return _st.apply(window, arguments);
        var rec = { fn: fn, args: args, cancelled: false, native: 0, pub: 0 };
        function arm(d) {
          rec.native = _st.call(window, function () {
            if (rec.cancelled) return;
            if (anyModalOpen()) { arm(240); return; }
            rec.cancelled = true; delete stMap[rec.pub];
            rec.fn.apply(null, rec.args);
          }, d);
        }
        arm(delay);
        rec.pub = rec.native; stMap[rec.pub] = rec;
        return rec.pub;
      };
      window.clearTimeout = function (id) {
        var rec = stMap[id];
        if (rec) { rec.cancelled = true; try { _ct.call(window, rec.native); } catch (e) {} delete stMap[id]; return; }
        return _ct.call(window, id);
      };
      /* setInterval — 모달 중에는 틱을 건너뛴다(실시간 게임 tick·제한시간·워치독 일시정지) */
      if (typeof _si === 'function') {
        window.setInterval = function (fn, ms) {
          var args = Array.prototype.slice.call(arguments, 2);
          if (typeof fn !== 'function') return _si.apply(window, arguments);
          var wrapped = function () {
            if (!fn.__kpKeepAlive && anyModalOpen()) return;
            return fn.apply(null, args);
          };
          wrapped.__kpKeepAlive = !!fn.__kpKeepAlive;
          return _si.call(window, wrapped, ms);
        };
        window.clearInterval = function (id) { return _ci.call(window, id); };
      }
      /* requestAnimationFrame — 모달 중에는 프레임을 건너뛰고, cancelAnimationFrame 이 재예약분까지 취소 */
      if (typeof _raf === 'function') {
        window.requestAnimationFrame = function (cb) {
          if (typeof cb !== 'function') return _raf.call(window, cb);
          var rec = { cb: cb, cancelled: false, native: 0, pub: 0 };
          function arm() {
            rec.native = _raf.call(window, function (ts) {
              if (rec.cancelled) return;
              if (anyModalOpen()) { arm(); return; }
              rec.cancelled = true; delete rafMap[rec.pub];
              rec.cb(ts);
            });
          }
          arm();
          rec.pub = rec.native; rafMap[rec.pub] = rec;
          return rec.pub;
        };
        if (typeof _caf === 'function') {
          window.cancelAnimationFrame = function (id) {
            var rec = rafMap[id];
            if (rec) { rec.cancelled = true; try { _caf.call(window, rec.native); } catch (e) {} delete rafMap[id]; return; }
            return _caf.call(window, id);
          };
        }
      }
    } catch (e) {}
  })();

  function idleStart() {
    idle.last = Date.now(); idle.shown = -1;
    if (idle.iv) return;
    ['pointerdown', 'touchstart', 'keydown', 'wheel', 'mousedown'].forEach(function (ev) {
      try { document.addEventListener(ev, idleTouch, { passive: true, capture: true }); } catch (e) { try { document.addEventListener(ev, idleTouch); } catch (e2) {} }
    });
    idleStep.__kpKeepAlive = true;   /* KORENART-GAMEPAUSE-20261224 — 모달 중에도 초읽기 숨김·모달 시간 샘플링을 위해 계속 실행 */
    idle.iv = setInterval(idleStep, 200);
  }
  KP.idleTurn = { touch: idleTouch, cfg: IDLE_CFG, grace: GRACE_CFG, count: COUNT_CFG, low: LOW_CFG, soft: SOFT_CFG, has: function (id) { return !!turnKind(id); } };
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
      b.addEventListener('click', function () {
        var gid = b.getAttribute('data-game');

        KP.openDetail(gid);
      });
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

    var closeBtn = document.getElementById('gv-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { KP.exitGame(); });
    KP.renderAff();
    if (KP.stats) KP.stats.load();
    /* 무료 잠금해제 상태 표시 · 서버(회원 DB) 동기화 · 새 탭 복귀 감지 */
    if (KP.gate) {
      KP.gate.absorbToken();
      KP.gate.checkReturn();
      KP.gate.syncMe();
      renderUnlockBar(); renderKeepBar();
      if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
      window.__kpOnUnlock = function () {
        renderUnlockBar();
        if (KP.cur && KP.cur.def) { stageBar(); }
      };
    }
    try { initHubTools(); } catch (e) {}
    try { renderRecBar(); renderFavBar(); } catch (e) {}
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
    if (KP.gate.isAi()) {
      host.appendChild(KP.h('div', { class: 'unlockbar unlockbar--all', text: KP.t('unlockedAllBadge')+KP.gate.expiryLabel() }));
      /* PR#103 — 잠금 해제 종료 D-1 안내 → 구독 (전원 노출 · 1회 클릭) */
      if (KP.gate.endingSoon && KP.gate.endingSoon()) {
        host.appendChild(KP.h('button', { class: 'btn btn--vip btn--sm', type: 'button', 'data-unlock-d1-sub': '1', onclick: function () {
          try { if (KP.track) KP.track('sub_cta_click', { from: 'unlock_d1', lang: KP.lang }); } catch (e) {}
          if (window.KPSub && window.KPSub.open && window.KPSub.open()) return;
          location.href = (KP.nyang && KP.nyang.subUrl) ? KP.nyang.subUrl() : ('https://korenart.kr/store/' + (KP.lang || 'ko') + '/?subscribe=1');
        } }, KP.t('unlockEndingD1')));
      }
      host.hidden = false;
    }
    else host.hidden=true;

  }
})();

/* 2026-12-24 v3 (#66549) — 깨진 제휴 배너 이미지는 카드째 숨김 */
(function () {
  try {
    document.addEventListener('error', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'IMG' || !t.closest) return;
      var box = t.closest('[data-mz-aff],.mz-aff,.mz-affwrap,.affbox,.mz-partner,.affcard,.mz-affcard,[data-kn-aff-box]');
      if (box) { box.style.display = 'none'; box.setAttribute('data-mz-state', 'broken'); return; }
      var ad = t.closest('[data-mz-ad],.mz-ad');
      if (ad) { ad.style.display = 'none'; ad.setAttribute('data-mz-state', 'broken'); }
    }, true);
  } catch (e) {}
})();


/* ══════════════════════════════════════════════════════════════════════════════
   첫 조작 전에는 바로 퇴장. 진행 중에는 닫기로 예약하거나 취소한다.
   정산 후에는 자동 이동 없이 결과를 확인하고 퇴장한다.
   예치형 대전만 첫 조작에 판돈을 맡기며, 퍼즐·아케이드에는 예치금이 없다.
   · 판돈 선예치(에스크로 · 대전·판돈 28종만): '첫 조작' 순간 기본 판돈(minStake)을 잔고에서 미리 떼어 localStorage 에
     기록한다. 정상 종료 시 settleBig 직전에 환급하고 평소처럼 정산(승리 +0.9×판돈 · 패배 −판돈 · 무승부 0).
     강제 탭 종료/새로고침으로 판이 중단되면 예치분은 이미 잔고에서 빠져 있어 그대로 몰수된다.
     (완전 차단은 서버 D1 에스크로가 필요 — 아래 REPORT 참고)
   · 금액은 모두 게임 안에서만 쓰는 냥(가상 포인트) · 7개국 현지어 문구.
   ══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var KP = window.KP; if (!KP || KP.__kpLeaveGuardInstalled) return; KP.__kpLeaveGuardInstalled = true;
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function jget(k) { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } }
  var K_ESC = 'kp_round_escrow_v1';
  var TXT = {
    ko: { btn: '⏳ 나가기 예약', armed: '이번 판이 끝나면 정산을 확인하고 나갈 수 있어요. 다시 누르면 예약이 취소돼요.', cancel: '나가기 예약을 취소했어요', tip: '다시 누르면 예약 취소',
          exit: '게임을 종료했어요 · 이번 판 기록은 저장되지 않아요', forfeit: '끝나지 않은 판이 있어 예치한 판돈 {n}은 돌려받지 못했어요' },
    en: { btn: '⏳ Leave after round', armed: 'Review the result before leaving. Tap again to cancel.', cancel: 'Leave reservation cancelled', tip: 'Tap again to cancel',
          exit: 'Game closed · this round is not saved', forfeit: 'A round was left unfinished — escrowed stake {n} was forfeited' },
    ja: { btn: '⏳ この局の後に出る', armed: 'この局の結果を確認してから退出できます。もう一度押すと取り消します。', cancel: '退出予約を取り消しました', tip: 'もう一度押すと取消',
          exit: 'ゲームを終了しました · この局の記録は保存されません', forfeit: '終わらない局があり、預けた賭け金 {n} は返還されませんでした' },
    zh: { btn: '⏳ 本局後離開', armed: '本局結束後，確認結算再離開。再按一次即可取消。', cancel: '已取消本局後離開', tip: '再按一次可取消',
          exit: '遊戲已結束 · 本局紀錄不會保存', forfeit: '有未完成的局，預付賭注 {n} 未退還' },
    de: { btn: '⏳ Nach Runde raus', armed: 'Prüfen Sie das Ergebnis vor dem Verlassen. Erneut tippen zum Abbrechen.', cancel: 'Verlassen-Reservierung aufgehoben', tip: 'Erneut tippen zum Abbrechen',
          exit: 'Spiel beendet · diese Runde wird nicht gespeichert', forfeit: 'Eine Runde blieb offen — der Einsatz {n} wurde einbehalten' },
    fr: { btn: '⏳ Quitter après', armed: 'Vérifiez le résultat avant de quitter. Appuyez à nouveau pour annuler.', cancel: 'Réservation de sortie annulée', tip: 'Touchez encore pour annuler',
          exit: 'Partie fermée · cette manche ne sera pas enregistrée', forfeit: 'Une manche inachevée : la mise {n} n’a pas été remboursée' },
    es: { btn: '⏳ Salir al terminar', armed: 'Revisa el resultado antes de salir. Vuelve a pulsar para cancelar.', cancel: 'Reserva de salida cancelada', tip: 'Toca otra vez para cancelar',
          exit: 'Juego cerrado · esta ronda no se guardará', forfeit: 'Quedó una ronda sin terminar: la apuesta {n} no se devolvió' }
  };
  function T() { return TXT[String(KP.lang || 'ko').toLowerCase()] || TXT.ko; }
  function fmt(n) { try { if (KP.nyang && KP.nyang.fmt) return KP.nyang.fmt(n); } catch (e) {} return String(n); }
  function toast(msg) { try { if (KP.toast) KP.toast(msg, { ms: 2600, tone: 'leave' }); } catch (e) {} }

  /* 4유형 분류 — 실제 KP.register 게임 목록(95종) 기준 */
  var RESERVE = ('hwatu hanafuda seotda poker5 blackjack baccarat twmahjong go janggi shogi xiangqi chess checkers gomoku ' +
    'othello connect4 reversix hex yacht bingo battleship backgammon mancala morris9 hearts chinesecheckers yutnori numrummy').split(' ');
  var ARCADE = ('tetris snake brick whack rhythmwhack stroop oddone flashmem mathsprint trivia wordmatch colorguide simon ' +
    'bubbles pacmaze spacedef billiards bowling darts curling towerdef blockpuzzle g2048 hex2048 idiommatch').split(' ');
  var RES = {}, ARC = {};
  for (var i = 0; i < RESERVE.length; i++) RES[RESERVE[i]] = 1;
  for (var j = 0; j < ARCADE.length; j++) ARC[ARCADE[j]] = 1;
  function kindOf(id) { return RES[id] ? 'reserve' : (ARC[id] ? 'arcade' : 'puzzle'); }

  var G = { id: null, stage: 0, touched: false, ended: false, armed: false, escrow: null, origClose: '' };
  function readEsc() { var o = jget(K_ESC); return (o && o.id) ? o : null; }
  function writeEsc(o) { lsSet(K_ESC, o ? JSON.stringify(o) : null); }

  function gvVisible() { try { var gv = document.getElementById('gameview'); return !!(gv && !gv.hidden); } catch (e) { return false; } }
  function closeBtn() { try { return document.getElementById('gv-close'); } catch (e) { return null; } }
  function restoreClose() {
    var b = closeBtn(); if (!b) return;
    b.classList.remove('is-kp-leave-armed');
    b.removeAttribute('data-kp-leave-reserved');
    b.setAttribute('aria-pressed', 'false');
    if (G.origClose) { b.textContent = G.origClose; }
    b.removeAttribute('title'); b.removeAttribute('aria-label');
  }

  function startEscrow() {
    if (G.escrow || G.ended || !G.id || appMode()) return;
    /* 2026-12-30 addendum (#109338 확정) — 아케이드·퍼즐 72종은 판돈 부담 0: 첫 조작에도 예치(차감)하지 않는다 */
    if (kindOf(G.id) !== 'reserve') return;
    var stake = 0;
    try { stake = (KP.room && KP.room.minStake) ? Number(KP.room.minStake(G.id, G.stage)) || 0 : 0; } catch (e) {}
    var bal = 0; try { bal = KP.nyang && KP.nyang.bal ? Number(KP.nyang.bal()) || 0 : 0; } catch (e2) {}
    var amt = Math.max(0, Math.min(Math.round(bal), Math.round(stake)));
    G.escrow = { id: G.id, stage: G.stage, stake: amt, at: Date.now() };
    writeEsc(G.escrow);
    if (amt > 0) { try { KP.nyang.sub(amt, true); } catch (e3) {} }
    try { if (KP.track) KP.track('round_escrow_deposit', { game_id: G.id, stage: G.stage, stake: amt }); } catch (e4) {}
  }
  /* 2026-12-30 P0 (#111979) — 환급은 **정확히 1회**만: G.escrow 를 비운 뒤에만 원복하므로 어떤 경로(승리·패배·무승부·
     다음 판·재시작·방 나가기·다른 판 전환·에러)에서 다시 불려도 이중 환급이 0 이다. */
  function refundEscrow(tag) {
    if (!G.escrow) return 0;
    var amt = Number(G.escrow.stake) || 0;
    var gid = G.escrow.id, gst = G.escrow.stage;
    G.escrow = null; writeEsc(null);
    if (amt > 0) { try { KP.nyang.add(amt, true); } catch (e) {} }
    try { if (KP.track) KP.track('round_escrow_refund', { game_id: gid || '', stage: gst || 0, stake: amt, via: tag || 'settle' }); } catch (e1) {}
    return amt;
  }
  function forfeitEscrow() {
    if (!G.escrow) return 0;
    var amt = Number(G.escrow.stake) || 0;
    G.escrow = null; writeEsc(null);   /* 잔고에서 이미 빠진 상태 → 몰수 */
    try { if (KP.track) KP.track('round_escrow_forfeit', { game_id: G.id, stage: G.stage, stake: amt }); } catch (e) {}
    return amt;
  }

  function arm() {
    G.armed = true;
    var b = closeBtn();
    if (b) {
      if (!G.origClose) G.origClose = b.textContent;
      b.classList.add('is-kp-leave-armed');
      b.setAttribute('data-kp-leave-reserved', '1');
      b.setAttribute('aria-pressed', 'true');
      b.textContent = T().btn;
      b.title = T().tip; b.setAttribute('aria-label', T().btn + ' — ' + T().tip);
    }
    // Keep the settlement visible even when exit was requested.
    try { if (KP.room && KP.room.setLeaveAfter) { var ot = KP.toast; KP.toast = function () {}; try { KP.room.setLeaveAfter(true); } finally { KP.toast = ot; } } } catch (e) {}
    toast(T().armed);
    try { if (KP.track) KP.track('leave_reserve_on', { game_id: G.id, stage: G.stage }); } catch (e2) {}
    return true;
  }
  function disarm(silent) {
    G.armed = false;
    restoreClose();
    try { if (KP.room && KP.room.setLeaveAfter) { var ot = KP.toast; KP.toast = function () {}; try { KP.room.setLeaveAfter(false); } finally { KP.toast = ot; } } } catch (e) {}
    if (!silent) toast(T().cancel);
    try { if (KP.track) KP.track('leave_reserve_off', { game_id: G.id, stage: G.stage }); } catch (e2) {}
  }

  /* ✕ 닫기 → 진행 중이면 가로채기. true 를 반환하면 실제 종료를 막는다 */
  function interceptExit() {
    if (!G.id || !gvVisible() || G.ended || !G.touched) return false;
    if (appMode()) return false;
    var kind = kindOf(G.id);
    if (kind === 'reserve') { if (G.armed) disarm(false); else arm(); return true; }
    toast(T().exit); return false;
  }

  function beginRound(id, stage) {
    if (G.armed) { try { if (KP.room && KP.room.setLeaveAfter) { var ot = KP.toast; KP.toast = function () {}; try { KP.room.setLeaveAfter(false); } finally { KP.toast = ot; } } } catch (e0) {} }
    /* 2026-12-30 P0 (#111979) — 새 판을 그리기 전에 아직 살아 있는 예치분(정산 없이 남은 판: '하던 게임으로 돌아가기'·
       난이도 이동·재시작·다른 판 전환 등으로 KP.renderGame 이 다시 불린 경우)은 **몰수로 버리지 않고 1회 원복**한다.
       구버전은 아래 `G.escrow = null` 로 기록만 지워 판마다 minStake(70만 냥)가 영구 증발했다. */
    try { if (G.escrow) refundEscrow('beginRound'); } catch (eRef) {}
    G.id = id || null; G.stage = stage || 0; G.touched = false; G.ended = false; G.armed = false; G.escrow = null;
    var b = closeBtn(); if (b) { G.origClose = b.getAttribute('data-kp-orig-close') || b.textContent; b.setAttribute('data-kp-orig-close', G.origClose); }
    restoreClose();
    /* 지난 세션에서 강제 종료된 미정산 판 → 예치분은 이미 잔고에서 빠졌다(몰수) · 기록만 정리 */
    var pend = readEsc();
    if (pend) {
      writeEsc(null);
      var amt = Number(pend.stake) || 0;
      if (amt > 0) setTimeout(function () { toast(T().forfeit.split('{n}').join(fmt(amt))); }, 450);
    }
  }

  function onFirstTouch(ev) {
    try {
      if (!G.id || G.touched || G.ended || !gvVisible()) return;
      var t = ev && ev.target;
      if (!t || !t.closest || !t.closest('#gv-body') || t.closest('a[href],.result,[data-kn-restart]')) return;
      if (ev.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(ev.key)) return;
      G.touched = true;
      startEscrow();
    } catch (e) {}
  }
  try {
    document.addEventListener('pointerdown', onFirstTouch, true);
    document.addEventListener('keydown', onFirstTouch, true);
  } catch (e) {}

  /* ---- hooks ---- */
  if (typeof KP.exitGame === 'function') {
    var origExit = KP.exitGame;
    KP.exitGame = function (force) {
      try { if (force !== true && interceptExit()) return; } catch (e) {}
      /* 2026-12-30 P0 (#111979) — 어떤 사유로든 퇴장이 실제로 성사되면 살아 있는 예치분은 1회 원복하고 기록도 지운다 */
      if (G.armed) disarm(true);
      try { if (G.escrow) { refundEscrow('exitGame'); } writeEsc(null); G.id = null; G.touched = false; G.ended = false; G.escrow = null; G.armed = false; restoreClose(); } catch (e0) {}
      return origExit.apply(this, arguments);
    };
  }
  if (typeof KP.renderGame === 'function') {
    var origRender = KP.renderGame;
    KP.renderGame = function () {
      hookRoom();
      var r = origRender.apply(this, arguments);
      try { beginRound(KP.cur && KP.cur.id, KP.cur && KP.cur.stage); } catch (e) {}
      return r;
    };
  }
  function hookRoom() {
    var room = KP.room; if (!room || room.__kpLeaveHooked) return;
    room.__kpLeaveHooked = true;
    if (typeof room.settleBig === 'function') {
      var oSettle = room.settleBig;
      room.settleBig = function (ctx, outcome, info, box) {
        /* 2026-12-30 P0 (#111979) — 예치분 환급은 ctx.id 비교만으로 놓치지 않는다: 예치 기록의 id 와 정산 대상이
           같으면(또는 ctx.id 가 비어 있으면) 반드시 1회 원복, 그리고 이번 판의 정산 완료(ended)를 표시한다. */
        try {
          var cid = ctx && ctx.id;
          var escMatched = !!(G.escrow && (!cid || G.escrow.id === cid));
          if (escMatched) { refundEscrow('settleBig'); }
          if ((cid && G.id && cid === G.id) || escMatched) { G.ended = true; }
        } catch (e) {}
        return oSettle.apply(this, arguments);
      };
    }
  }
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookRoom, { once: true });
    else setTimeout(hookRoom, 0);
    window.addEventListener('load', hookRoom, { once: true });
  } catch (e1) {}

  /* 페이지 로드 시 남은 에스크로 기록 = 강제 종료된 판 → 몰수 안내 1회 */
  try {
    var bootPend = readEsc();
    if (bootPend) {
      writeEsc(null);
      var bAmt = Number(bootPend.stake) || 0;
      if (bAmt > 0) setTimeout(function () { toast(T().forfeit.split('{n}').join(fmt(bAmt))); }, 900);
    }
  } catch (e2) {}

  KP.leaveGuard = {
    kindOf: kindOf, RESERVE: RESERVE, ARCADE: ARCADE,
    state: function () { return { id: G.id, stage: G.stage, touched: G.touched, ended: G.ended, armed: G.armed, escrow: G.escrow, kind: G.id ? kindOf(G.id) : null }; },
    escrow: function () { return G.escrow; },
    finishPeer: function (id) {
      if (G.id !== id || G.ended) return;
      G.ended = true;
      refundEscrow('duel');
    },
    beginRound: beginRound, arm: arm, disarm: disarm, interceptExit: interceptExit
  };
})();
