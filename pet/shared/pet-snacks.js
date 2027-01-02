(function (w, d) {
  'use strict';
  if (w.KPPetSnacks || w.GAMEOK_APP_MODE || d.documentElement.getAttribute('data-app-mode')==='store') return;
  const api = 'https://korenart-reviews-api.korenart2030.workers.dev/api/pet/snacks';
  /* r18 — 대폭발 시청각 리액션 모듈 (유료/개근 간식 공통 · source 대사 분리) */
  const celebrateSrc = '/pet/shared/pet-snack-celebrate.js?v=ka20-0ab41a3307598ee0';
  const tk = 'korenart_member_token_v1';
  const copy = {
    ko: ["반려친구 간식", "같은 2,900원 · VIP는 간식 2배", "구독과 별도인 1회 결제입니다.", "간식을 주면 우리 펫이 기분 좋아져서 똑똑해지고 일도 열심히 해요!", "남은 간식 {n}개", "🦴 간식 1개 주기", "혜택 받기", "보상을 준비하고 있어요.", "간식 10개 구매 · 2,900원", "로그인", "다시 확인", "닫기", "간식을 줬어요! 우리 펫이 기분 좋아졌어요!", "지금은 받을 수 없어요. 잠시 후 다시 확인해 주세요.", "처리 상태를 확인해 주세요.", "처리 상태를 확인해 주세요.", "간식을 줬어요!", "이메일 로그인 후 간식을 구매하거나 줄 수 있어요.", ""],
    en: ["Pet treats", "", "One-time purchase, separate from your subscription.", "Give your pet a treat and it feels happier, gets smarter, and works harder!", "{n} treats left", "🦴 Give one treat", "Claim reward", "Your rewards are being prepared.", "", "Sign in", "Check again", "Close", "Treat given! Your pet feels happier!", "This reward is not available right now. Please check again shortly.", "Check the current status before trying again.", "Check the current status before trying again.", "Treat given!", "Sign in to use your treats.", ""],
    ja: ["ペットのおやつ", "", "定期購読とは別の一回払いです。", "おやつをあげるとペットがうれしくなって、賢くなりお仕事もがんばります！", "おやつは残り{n}個", "🦴 おやつを1個あげる", "特典を受け取る", "特典を準備中です。", "", "ログイン", "再確認", "閉じる", "おやつをあげました！ペットが喜んでいます！", "いまは受け取れません。しばらくしてから再度ご確認ください。", "処理状況をもう一度確認してください。", "処理状況をもう一度確認してください。", "おやつをあげました！", "ログインしてお持ちのおやつを使えます。", ""],
    zh: ["寵物點心", "", "單次付款，訂閱費另計。", "餵點心會讓我們的寵物心情變好，變得更聰明，也更努力做事！", "剩餘 {n} 份點心", "🦴 餵 1 份點心", "領取特典", "正在準備獎勵。", "", "登入", "重新確認", "關閉", "已餵點心！我們的寵物心情變好了！", "目前無法領取，請稍後再確認。", "請重新確認處理狀態。", "請重新確認處理狀態。", "已餵食點心！", "登入後即可使用已有的點心。", ""],
    de: ["Leckerlis", "", "Einmalzahlung, unabhängig vom Abo.", "Gib deinem Haustier ein Leckerli: Es wird fröhlicher, schlauer und arbeitet fleißiger!", "Verbleibende Leckerlis: {n}", "🦴 Ein Leckerli geben", "Vorteil abholen", "Die Belohnungen werden vorbereitet.", "", "Anmelden", "Erneut prüfen", "Schließen", "Leckerli gegeben! Dein Haustier ist glücklicher!", "Belohnung derzeit nicht verfügbar. Bitte später erneut prüfen.", "Bitte prüfe den aktuellen Stand.", "Bitte prüfe den aktuellen Stand.", "Leckerli gegeben!", "Melde dich an, um deine Leckerlis zu verwenden.", ""],
    fr: ["Friandises", "", "Achat unique, en plus de l’abonnement.", "Donne une friandise : ton compagnon devient plus joyeux, plus malin et travaille avec ardeur !", "Friandises restantes : {n}", "🦴 Donner une friandise", "Recevoir l’avantage", "Préparation des récompenses en cours.", "", "Se connecter", "Vérifier à nouveau", "Fermer", "Friandise donnée ! Ton compagnon est plus heureux !", "Récompense indisponible pour le moment. Réessayez dans un instant.", "Vérifiez le résultat de votre demande.", "Vérifiez le résultat de votre demande.", "Friandise donnée !", "Connectez-vous pour utiliser vos friandises.", ""],
    es: ["Premios para mascotas", "", "Pago único aparte de la suscripción.", "¡Dale una golosina a tu mascota y se pondrá más feliz, más lista y trabajará con más ganas!", "Golosinas disponibles: {n}", "🦴 Dar una golosina", "Recibir beneficio", "Estamos preparando tus recompensas.", "", "Iniciar sesión", "Volver a comprobar", "Cerrar", "¡Golosina dada! ¡Tu mascota está más feliz!", "La recompensa no está disponible ahora. Vuelve a comprobarlo en unos instantes.", "Comprueba el estado de la operación.", "Comprueba el estado de la operación.", "¡Le has dado una golosina!", "Inicia sesión para usar tus golosinas.", ""],
  };
  const OPEN_TXT = {"ko":"간식 주기","en":"Give a treat","ja":"おやつをあげる","zh":"餵點心","de":"Leckerli geben","fr":"Donner une friandise","es":"Dar una golosina"};
  const BUY_HEAD = {"ko":"간식 추가 구매","en":"Buy more treats","ja":"おやつを追加購入","zh":"加購點心","de":"Mehr Leckerlis kaufen","fr":"Acheter plus de friandises","es":"Comprar más golosinas"};
  const BUY_OPT = {"ko":"선택 사항","en":"optional","ja":"任意","zh":"選購","de":"optional","fr":"facultatif","es":"opcional"};
  const locale = (d.documentElement.lang || '').toLowerCase().split('-')[0];
  const lang = Object.prototype.hasOwnProperty.call(copy,locale) ? locale : 'ko';
  const domestic = locale === 'ko' || locale === 'kr';
  const t = copy[lang];
  const expiryNote=({"ko":"유효기간: 구매일로부터 90일 유효 (D-90부터 카운트 · 미사용분 자동 소멸 · 만료 7일/1일 전 안내 · 환불/연장 불가)","en":"Valid for 90 days from purchase (counts down from D-90 · unused treats expire automatically · reminder 7 days and 1 day before expiry · no refund or extension)","ja":"有効期限：購入日から90日間有効（D-90からカウントダウン・未使用分は自動失効・期限7日前と1日前にお知らせ・返金・延長不可）","zh":"有效期限：自購買日起 90 天有效（D-90 開始倒數 · 未使用點心自動失效 · 到期前 7 天／1 天提醒 · 不可退款或延期）","de":"Gültig 90 Tage ab Kaufdatum (Countdown ab D-90 · ungenutzte Leckerlis verfallen automatisch · Hinweis 7 Tage und 1 Tag vor Ablauf · keine Erstattung oder Verlängerung)","fr":"Valable 90 jours à compter de l’achat (compte à rebours dès D-90 · friandises non utilisées expirées automatiquement · rappel 7 jours et 1 jour avant l’expiration · ni remboursement ni prolongation)","es":"Válido 90 días desde la compra (cuenta atrás desde D-90 · premios no usados caducan automáticamente · aviso 7 días y 1 día antes del vencimiento · sin reembolso ni prórroga)"})[lang]||'';
  const expiryWarn=({"ko":["⏳ 유료 간식 {n}개가 7일 안에 만료돼요 — 구매일로부터 90일 유효, 미사용분은 자동 소멸해요.","⏳ 유료 간식 {n}개가 내일 만료돼요 — 오늘 쓰지 않으면 자동으로 사라져요."],"en":["⏳ {n} paid treats expire within 7 days — valid 90 days from purchase; unused treats expire automatically.","⏳ {n} paid treats expire tomorrow — they disappear automatically if unused."],"ja":["⏳ 有料おやつ {n}個が7日以内に期限切れになります — 有効期限は購入日から90日、未使用分は自動失効します。","⏳ 有料おやつ {n}個が明日で期限切れになります — 今日使わないと自動的に消えます。"],"zh":["⏳ 付費點心 {n} 份將在 7 天內到期 — 自購買日起 90 天有效，未使用部分自動失效。","⏳ 付費點心 {n} 份明天到期 — 若未使用將自動消失。"],"de":["⏳ {n} bezahlte Leckerlis laufen innerhalb von 7 Tagen ab — 90 Tage ab Kauf gültig, ungenutzte verfallen automatisch.","⏳ {n} bezahlte Leckerlis laufen morgen ab — ungenutzt verschwinden sie automatisch."],"fr":["⏳ {n} friandises payantes expirent dans 7 jours — valables 90 jours à compter de l’achat, les non utilisées expirent automatiquement.","⏳ {n} friandises payantes expirent demain — elles disparaissent automatiquement si elles ne sont pas utilisées."],"es":["⏳ {n} premios de pago caducan en 7 días — válidos 90 días desde la compra; los no usados caducan automáticamente.","⏳ {n} premios de pago caducan mañana — desaparecen automáticamente si no se usan."]})[lang]||['',''];
  const expiryBuy=({"ko":"구매일로부터 90일 유효 (D-90부터 카운트)","en":"Valid for 90 days from purchase (counts down from D-90)","ja":"購入日から90日間有効（D-90からカウントダウン）","zh":"自購買日起 90 天有效（D-90 開始倒數）","de":"90 Tage ab Kauf gültig (Countdown ab D-90)","fr":"Valable 90 jours à compter de l’achat (compte à rebours dès D-90)","es":"Válido 90 días desde la compra (cuenta atrás desde D-90)"})[lang]||'';
  const expiryDday=({"ko":{"label":"유효기간","left":"{n}일 남음","soon":"만료 임박","urgent":"만료 임박 · 미사용분 자동 소멸","first":"먼저 만료되는 간식부터 자동 사용"},"en":{"label":"Valid until","left":"{n} days left","soon":"Expiring soon","urgent":"Expiring soon · unused treats expire automatically","first":"Earliest-expiring treats are used first automatically"},"ja":{"label":"有効期限","left":"残り{n}日","soon":"期限間近","urgent":"期限間近・未使用分は自動失効","first":"期限が早いおやつから自動で使用"},"zh":{"label":"有效期限","left":"剩餘 {n} 天","soon":"即將到期","urgent":"即將到期・未使用自動失效","first":"將優先自動使用最早到期的點心"},"de":{"label":"Gültig bis","left":"noch {n} Tage","soon":"Läuft bald ab","urgent":"Läuft bald ab · ungenutzte Leckerlis verfallen automatisch","first":"Zuerst ablaufende Leckerlis werden automatisch verwendet"},"fr":{"label":"Valable jusqu’au","left":"{n} jours restants","soon":"Expire bientôt","urgent":"Expire bientôt · les friandises non utilisées expirent automatiquement","first":"Les friandises qui expirent le plus tôt sont utilisées en premier automatiquement"},"es":{"label":"Válido hasta","left":"{n} días restantes","soon":"Caduca pronto","urgent":"Caduca pronto · las golosinas sin usar caducan automáticamente","first":"Se usan primero automáticamente las golosinas que caducan antes"}})[lang]||null;
  const ui={"ko":["₩2,900","선택됨","선택하기","구매하기","구독하고 2배 받기","결제 이메일은 로그인 주소와 같아야 합니다. 결제 시점의 구독 여부가 적용됩니다.","이메일 로그인 후 구매할 수 있어요.","구독과 별도인 1회 결제입니다.","구매 후 7일 이내에 모두 미사용한 경우 전액 환불을 요청할 수 있어요."],"en":["$2.20","Selected","Choose","Buy","Subscribe for twice the treats","Pay with your sign-in email. Your subscription at payment determines the quantity.","Sign in to buy treats.","One-time purchase, separate from your subscription.","Check the refund terms at checkout before paying."],"ja":["¥360","選択中","選択する","購入する","定期購読でおやつが2倍","ログインと同じメールアドレスでお支払いください。決済時の購読状況で個数が決まります。","購入にはログインが必要です。","定期購読とは別の一回払いです。","お支払い前に返金条件をご確認ください。"],"zh":["NT$80","已選取","選擇","購買","訂閱享雙倍點心","請使用登入時的電子信箱付款。數量依付款時的訂閱狀態決定。","請先登入再購買。","單次付款，訂閱費另計。","付款前請先確認退款條件。"],"de":["2,10 €","Ausgewählt","Auswählen","Kaufen","Mit Abo doppelt so viele Leckerlis","Bezahle mit deiner Anmeldeadresse. Dein Abo zum Zahlungszeitpunkt bestimmt die Menge.","Melde dich zum Kauf an.","Einmalzahlung, unabhängig vom Abo.","Prüfe vor dem Kauf die Erstattungsbedingungen."],"fr":["2,10 €","Sélectionné","Choisir","Acheter","S’abonner pour doubler les friandises","Utilisez votre adresse de connexion. La quantité dépend de votre abonnement au moment du paiement.","Connectez-vous pour acheter.","Achat unique, en plus de l’abonnement.","Vérifiez les conditions de remboursement avant de payer."],"es":["2,10 €","Seleccionado","Elegir","Comprar","Suscríbete para recibir el doble","Paga con el correo de tu cuenta. La cantidad depende de tu suscripción al pagar.","Inicia sesión para comprar.","Pago único aparte de la suscripción.","Consulta las condiciones de reembolso antes de pagar."]}[lang], destination={"en":"https://buy.polar.sh/polar_cl_iB2kgCYVO4QtqQWQaeJFzXq6hXXInKm5sIiqs2BCPA5?locale=en&c=usd","ja":"https://buy.polar.sh/polar_cl_mTBOmsZYqIXbMpWzylmP4OQQ4rORgHaHcEmoJ1CEN8C?locale=ja&c=jpy","zh":"https://buy.polar.sh/polar_cl_UAmM7qZKCR7p6sNS996thDu8iNQMpuF6kktDT3L0Fds?locale=zh-TW&c=twd","de":"https://buy.polar.sh/polar_cl_w31zrYuQM4KeRcEZb5ZAS6rr1xH0Xj7Li2lO10gWLf8?locale=de&c=eur","fr":"https://buy.polar.sh/polar_cl_5546FbwNrEj3B4g5w9wO1QnuBPVBNZYGDBCmF1AZvHm?locale=fr&c=eur","es":"https://buy.polar.sh/polar_cl_IPVSr1CXsJdNAjvnW1bKawvYLyLoxwt2ByRCT0JcDNj?locale=es&c=eur","ko":""}[lang];
  let state = null, owner = '', generation = 0, active = false, busy = false;
  let dialog, body, opener, note = '', panel, loaded = false;
  let choice=10, resume=false, restoreTimer=0;
  let resumeUntil=0, waitingForPin=false;
  const backKey=('kp_snack_return_v1' + '_' + lang);
  const help = {
    ko:["","","","로그인 세션이 만료됐어요. 다시 로그인해 주세요.","회원 정보를 확인하지 못했어요. 잠시 후 다시 확인해 주세요."],
    en:["","","","Your session expired. Please sign in again.","We couldn’t check your account. Please try again shortly."],
    ja:["","","","ログインの有効期限が切れました。もう一度ログインしてください。","会員情報を確認できませんでした。しばらくしてからお試しください。"],
    zh:["","","","登入已逾時，請重新登入。","無法確認會員資料，請稍後再試。"],
    de:["","","","Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.","Dein Konto konnte nicht geprüft werden. Bitte versuche es später erneut."],
    fr:["","","","Votre session a expiré. Reconnectez-vous.","Impossible de vérifier votre compte. Réessayez dans un instant."],
    es:["","","","Tu sesión ha caducado. Vuelve a iniciar sesión.","No se pudo comprobar tu cuenta. Inténtalo de nuevo en unos instantes."],
  }[lang];
  let access='';


























































  function remember(flag) {
    if(!flag)waitingForPin=false;
    resume=flag;resumeUntil=flag?Date.now()+600000:0;
    try {
      if(flag)w.sessionStorage.setItem(backKey,JSON.stringify({pack:choice,until:Date.now()+600000}));
      else w.sessionStorage.removeItem(backKey);
    }catch(_){}
  }
  function saved() {
    try {
      const r=JSON.parse(w.sessionStorage.getItem(backKey)||'null');
      if(r && r.until>Date.now() && (r.pack===10 || r.pack===20))return r.pack;
    } catch(_){}
    return resumeUntil>Date.now()?choice:0;
  }
  function login(pack,signup,email) {
    choice=pack===20?20:10;
    remember(true);
    if(dialog && dialog.open)dialog.close();
    const frame=w.KORENART_MASTER_FRAME;
    if(!frame || !frame.openAuth){
      if(location.pathname.replace(/\/$/,'')!=='/store/'+lang){
        location.assign('/store/'+lang+'/#snack-login');return;
      }
      if(w.KorenartMember){signup?w.KorenartMember.openSignup():w.KorenartMember.openFind();return;}
      location.assign('/store/member/?open='+(signup?'signup':'find'));return;
    }
    waitingForPin=!!signup;
    frame.openAuth(signup?'signup':'login',{opener:opener,email:email||''});
    if(!domestic)return;
    const ov=d.getElementById('mpf-auth-ov');
    if(!ov)return;
    const title=ov.querySelector('#mpf-auth-title'), submit=ov.querySelector('#mpf-auth-submit');
    const line=signup?'이메일을 등록하고 이 기기에서 사용할 숫자 6자리를 정해 주세요.':choice===20?'먼저 로그인해 주세요. 구독 회원은 같은 가격에 간식 20개를 받아요.':'먼저 로그인해 주세요. 간식 10개를 살 수 있어요.';
    ov.dataset.snackGuide=line;
    if(title)title.textContent=signup?'무료 이메일 등록':'간식 구매 · 이메일 로그인';
    const cue=ov.querySelector('.kpb-text');
    if(cue)cue.textContent=line;
    else if(w.korenPetBubble && w.korenPetBubble.inline){
      const host=ov.querySelector('[data-kpb-host]');
      if(host)w.korenPetBubble.inline(host,'login_guide',line);
    }
    if(submit && !signup)submit.textContent='이메일 로그인 · 다음은 6자리 PIN';
    const form=ov.querySelector('#mpf-auth-form');
    if(!form)return;
    const hint=node('p',signup?'이미 등록한 이메일이 있으신가요?':'처음이시면 이메일을 등록해 주세요.');
    hint.style.cssText='margin:12px 0 6px;color:#334155;font-size:16px;line-height:1.45;word-break:keep-all';
    const alt=node('button',signup?'로그인으로 돌아가기':'이메일 등록하기');
    alt.type='button';alt.dataset.snackAction=signup?'login':'signup';
    alt.style.cssText='display:block;width:100%;min-height:48px;padding:8px;font-size:17px;font-weight:800;border:1.5px solid #10368b;background:white;color:#10368b;border-radius:12px';
    alt.onclick=()=>login(choice,!signup,ov.querySelector('#mpf-auth-email')?.value||'');
    form.append(hint,alt);
    const explain=title&&title.nextElementSibling;
    if(!signup && explain && explain.tagName==='P')explain.textContent='이메일을 입력한 뒤 6자리 PIN으로 로그인해 주세요.';
  }
  function closePanel(sender) {
    opener=sender && sender.isConnected?sender:d.querySelector('#kphFloat .kphf-house');
    if(panel&&!panel.hidden) {
      opener=d.querySelector('#kphFloat .kphf-house')||opener;
      const x=panel.querySelector('.kphf-x');if(x)x.click();
    }
  }
  function show() {
    ensureDialog();
    if(!dialog.open)dialog.showModal();
    render();dialog.scrollTop=0; if(signed()&&owner===token()&&state.growth&&!countEl.nextElementSibling?.matches(".pg-stats"))countEl.after(growthCard(state.growth));
  }
  function start(pack,sender) {

    closePanel(sender);
    choice=pack===20?20:10;
    if(!token()){login(choice);return;}
    if(!signed() || !active || owner!==token()){
      if (busy && owner===token()) { remember(false);show();return; }
      remember(true);
      if(!busy)refresh();
      return;
    }
    remember(false);show();refreshIfStale();
  }
  function resumeIfReady(){
    if(!resume||busy||waitingForPin)return;
    if(!saved()){remember(false);return;}
    if(!token())return;
    if(Array.from(d.querySelectorAll('#mpf-auth-ov,#km-overlay:not([hidden]),#kpin6-ov,.kpin6-overlay,[data-kpin6-ov]')).some(e=>!e.hidden&&e.getClientRects().length))return;
    if(owner!==token()||!loaded){refresh();return;}
    remember(false);show();
  }
  function token() { try { return w.localStorage.getItem(tk) || ''; } catch (_) { return ''; } }
  function amount(x) { return Number.isSafeInteger(x) && x >= 0; }
  function key(x) { return typeof x === 'string' && x.trim().length > 0; }
  function kpCheckout(container,url,label){
    var dest=new URL(url,location.href);
    if(dest.protocol!=='https:'||dest.username||dest.password||dest.port)return false;
    var frame=document.createElement('iframe');
    if(!/^(?:buy[.]polar[.]sh|polar[.]sh|(?:[a-z0-9-]+[.])*pocketsflow[.]com)$/i.test(dest.hostname)){
      var message=document.createElement('p');message.className='ksm-note';message.setAttribute('role','status');
      message.textContent=label+' · '+dest.hostname;
      container.replaceChildren(message);message.scrollIntoView({block:'nearest'});
      setTimeout(function(){if(message.isConnected&&!message.closest('[hidden],dialog:not([open])'))location.assign(dest.href);},650);
      return true;
    }
    frame.setAttribute('allow','payment');frame.title=label||dest.hostname;
    frame.style.cssText='display:block;border:0;width:100%;height:min(68dvh,660px);background:white';frame.src=dest.href;
    frame.className='kp-payment-frame';container.replaceChildren(frame);
    frame.scrollIntoView({block:'nearest'});return frame;
  }
  function checkout(s) {
    try {
      const u = new URL(s);
      if(u.hostname==='buy.polar.sh'&&!u.searchParams.has('c'))u.searchParams.set('c',new URL(destination).searchParams.get('c'));
      return u.href===destination ? u.href : '';
    } catch (_) { return ''; }
  }
  function node(tag, text, name) {
    const e = d.createElement(tag);
    if (name) e.className = name;
    if (text) e.textContent = text;
    return e;
  }
  function button(text, action, kind) {
    const b = node('button', text, kind);
    b.type = 'button';
    b.dataset.snackAction = action;
    b.addEventListener('click', () => act(action, b));
    return b;
  }
  function style() {
    const pg=node('style',`
    .pg-stats,.pg-room,.pg-assist{box-sizing:border-box;max-width:100%;overflow-wrap:anywhere}
    .pg-room{margin:10px 0 16px;text-align:center;padding:12px;background:#fff;border-radius:20px;border:1px solid #c6d9e9}
    .pg-stats{display:grid;grid-template-columns:auto 1fr;align-items:center;text-align:left;gap:6px 12px;padding:12px;border-radius:16px;background:#eaf6ff;color:#173758;font:bold 16px/1.35 system-ui;margin:8px 0}
    .pg-stats strong{grid-row:span 2;background:#173758;color:white;border-radius:14px;padding:8px}
    .pg-track{height:10px;border-radius:8px;background:#cfdeeb;overflow:hidden}
    .pg-track i{display:block;height:100%;background:#008679;border-radius:8px;transition:width .65s}
    .pg-stats div:last-child>.pg-track i{background:#7350bc}
    .pg-assist{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;padding:8px;justify-content:center}
    .pg-room button,.pg-assist a{font:bold 16px/1.4 system-ui;min-height:44px;box-sizing:border-box;border-radius:14px;padding:11px 13px;cursor:pointer;text-decoration:none}
    .pg-room button{width:100%;color:white;background:#115384;border:0;margin-bottom:6px}
    .pg-assist a{background:#eff5fc;color:#133d68;flex:1 1 125px}
    .pg-assist p{width:100%;margin:6px 0;color:#304560}
    .pg-gold{background:#fff3c6;border:2px solid #d89621;border-radius:18px 18px 18px 0}
    @media(prefers-reduced-motion:reduce){.pg-track i{transition:none}}
    `);d.head.append(pg);
    const css = node('style');
    css.id = 'kp-snacks-style';
    css.textContent = [ 'html body dialog#kp-snacks[open]{display:flex!important;flex-direction:column;max-height:min(82dvh,720px)!important;box-sizing:border-box;overflow:hidden!important}',
      'html body #kphFloat .kphf-panel .kp-snacks-open,html body .kp-snacks-open{display:block;box-sizing:border-box;margin:10px auto 0;width:100%;min-height:46px;padding:9px 12px;border:1.5px solid #a45b27;border-radius:14px;color:#63340e;background:#fff5de;font-family:inherit;font-weight:bold;font-size:16px;line-height:1.45;cursor:pointer;overflow-wrap:anywhere}',
      'body #kp-snacks{box-sizing:border-box;width:min(94vw,420px);max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;border:2px solid #203b57;border-radius:20px;padding:18px;background:white;color:#18344e;box-shadow:0 20px 80px #0b243955;font:inherit;font-size:16px;line-height:1.55;margin:auto;text-align:left;color-scheme:light}',
      '#kp-snacks::backdrop{background:rgba(12,24,40,.55)!important}html body #kp-snacks{background:#FFFDF7!important;border-radius:18px!important}html body #kp-snacks header{background:transparent}html body #kp-snacks header button{display:grid!important;place-items:center;box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;flex-basis:44px}html body #kp-snacks header h2{color:#112e59}',
      '#kp-snacks .kp-snacks-meter{position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;background:#eceff3;border-radius:20px;height:32px;margin:12px 0;border:1px solid #9aafbc}',
      '#kp-snacks [hidden]{display:none!important}',
      '#kp-snacks .kp-snacks-meter span{position:absolute;inset:0 auto 0 0;width:100%;transform:scaleX(0);transform-origin:left center;background:linear-gradient(100deg,#fbb249,#fbd273,#a5e7cb);transition:transform .85s ease;overflow:hidden}',
      '#kp-snacks .kp-snacks-meter span:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,#ffffff99,transparent 70%);animation:kp-snack-light 2.1s ease-in-out infinite}',
      '#kp-snacks .kp-snacks-meter b{z-index:1;color:#162f47;font-size:15px;font-variant-numeric:tabular-nums}',
      '.kp-snack-receipt{box-sizing:border-box;width:min(90vw,360px);border:2px solid #214662;border-radius:24px;margin:auto;background:#fff;color:#18344e;font:inherit;text-align:center;padding:22px;line-height:1.55;overflow-wrap:anywhere}',
      '.kp-snack-receipt img{width:112px;height:112px;object-fit:cover;border-radius:50%;animation:kp-snack-hop .55s ease 3}',
      '.kp-snack-receipt button{padding:8px 24px;min-height:44px;color:#fff;background:#193e58;border-radius:12px;font:inherit;cursor:pointer}',
      '@keyframes kp-snack-hop{50%{transform:translateY(-6px) rotate(4deg)}}@keyframes kp-snack-light{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}',
      '@media(prefers-reduced-motion:reduce){#kp-snacks .kp-snacks-meter span{transition:none}#kp-snacks .kp-snacks-meter span:after,.kp-snack-receipt img{animation:none}}',
      '#kp-snacks h2{margin:0;font-size:21px;font-weight:800;line-height:1.4;color:#17334e}',
      '#kp-snacks header{display:flex;align-items:center;justify-content:space-between;gap:8px;background:white;color:#17334e;padding:0;position:static}',
      '#kp-snacks p{font-size:16px;color:#314960;line-height:1.55;margin:10px 0}',
      '#kp-snacks .kp-snacks-summary{background:#fff5df;border-radius:14px;padding:12px;margin-top:12px}',
      '#kp-snacks .kp-snack-buynote{display:block;margin:6px 0 2px;padding:7px 10px;border-radius:10px;border:1px solid #e0b25e;background:#fff7e0;color:#5f3a00;font-size:14.5px;font-weight:800;line-height:1.45;text-align:center;word-break:keep-all;overflow-wrap:anywhere}',
      '#kp-snacks .kp-snack-dday{display:block;margin:10px 0 4px;padding:9px 12px;border-radius:12px;border:1.5px solid #7fb0c9;background:#eaf5fb;color:#0f3850;font-size:16px;font-weight:800;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere}',
      '#kp-snacks .kp-snack-dday b{display:inline;font-size:17.5px;font-weight:900;letter-spacing:0;color:inherit}',
      '#kp-snacks .kp-snack-dday span{display:inline-block;margin-left:6px;font-size:15px;font-weight:800;color:inherit}',
      '#kp-snacks .kp-snack-dday small{display:block;margin-top:3px;font-size:14px;font-weight:700;color:inherit;opacity:.85}',
      '#kp-snacks .kp-snack-dday.is-soon{border-color:#d97b00;background:#fff1d2;color:#7a3a00}',
      '#kp-snacks .kp-snack-dday.is-urgent{border-color:#c62828;background:#ffe1e1;color:#8c1010}',
      '#kp-snacks .kp-snacks-summary p{margin:4px 0 0;font-size:15px;color:#6a4121}',
      '#kp-snacks button,#kp-snacks a{border:1.5px solid #33536d;border-radius:12px;display:block;box-sizing:border-box;width:100%;min-height:46px;padding:9px 12px;margin:8px 0 0;background:#fff;color:#17334e;text-align:center;cursor:pointer;font:inherit;font-weight:700;white-space:normal;text-decoration:none;overflow-wrap:anywhere}',
      '#kp-snacks .primary{background:#163b5a;color:white}#kp-snacks a{color:#663e0a;background:#ffedc3;border-color:#a96820}',
      '#kp-snacks button:disabled{opacity:.6;cursor:default}#kp-snacks header button{flex:0 0 46px;margin:0;font-size:20px;padding:5px}',
      '#kp-snacks :focus-visible,.kp-snacks-open:focus-visible{outline:3px solid #157091;outline-offset:2px}',
      '#kp-snacks [role=status]{color:#82410d;font-weight:700}#kp-snacks .pet-ok{display:block;margin:12px auto;width:110px;aspect-ratio:1;object-fit:cover;border-radius:50%}',
      '#kp-snacks .kp-snack-top{display:block}'+
      '#kp-snacks .kp-snack-count{display:block;margin:4px 0 2px;font-size:19px;font-weight:900;color:#17334e;text-align:center;line-height:1.35}'+
      '#kp-snacks .kp-snack-feed{display:block}'+
      '#kp-snacks .kp-snack-effect{margin:8px 0 0!important;padding:10px 12px;border-radius:12px;background:#eef6ff;border:1px solid #c4d8ee;color:#17334e!important;font-size:15.5px!important;font-weight:700;line-height:1.5;text-align:center;word-break:keep-all;overflow-wrap:anywhere}'+
      '#kp-snacks .kp-snack-extra{display:block}'+
      '#kp-snacks .kp-snack-extra p{font-size:14px;color:#52687a}'+
      '#kp-snacks .kp-snack-buy{display:block;margin-top:14px;padding-top:10px;border-top:1px dashed #c4d2dd}'+
      '#kp-snacks .kp-buy-head{margin:0 0 4px!important;font-size:13.5px!important;font-weight:800;color:#6b7d8c!important;text-align:center;letter-spacing:.01em}'
    ].join('\n');
    css.textContent+=
      'html body #kp-snacks .kp-snacks-summary [data-sale] .kps-heading,html body #kp-snacks .kp-snacks-summary [data-sale] .kps-note,html body #kp-snacks .kp-snacks-summary .kps-current{display:none!important}'+
      'html body #kp-snacks .kps-options{margin:0!important}html body #kp-snacks .kps-offer[data-sale] .kps-tier[data-pack]{padding:8px 4px;gap:3px}'+
      'html body #kp-snacks .kps-tier button.kps-buy{min-height:44px;margin:0}html body #kp-snacks .kp-checkout{padding-block:6px}'+
      'html body #kp-snacks .kp-snacks-summary{margin:8px 0;padding:0;background:transparent}'+
      'html body #kp-snacks .kp-snacks-summary .kps-offer{margin:0;padding:9px}'+
      'html body #kp-snacks .kp-checkout{display:grid;gap:6px;text-align:center;word-break:keep-all;color:#10368b;font-size:17px;line-height:1.35}'+
      'html body #kp-snacks .kp-checkout p{margin:0;text-align:left;font-size:15px}'+
      'html body #kp-snacks .kp-checkout [data-snack-action=checkout]{background:#10368b!important;color:#fff!important;border-color:#10368b!important;font-size:18px;min-height:52px}';
    css.textContent+='html body #kp-snacks{overflow-wrap:anywhere;max-width:calc(100vw - 16px);padding:clamp(10px,4vw,18px)}html body #kp-snacks button,html body #kp-snacks a{white-space:normal!important;max-width:100%;min-width:0;min-height:44px;overflow-wrap:anywhere;height:auto;box-sizing:border-box}html body #kp-snacks header{position:sticky;top:0;z-index:3;background:#fff}html body #kp-snacks header h2{min-width:0}';
    d.head.append(css);
  }
  // A pending reward has its own server id. Never retry a debit to recover it.
  let claim = null;
  const claimText = ({
    ko:'간식 보상을 확인하고 있어요.|보상 다시 확인|보상이 아직 확인되지 않았어요. 간식을 다시 주지 말고 보상만 확인해 주세요.|게임머니 보유 한도에 도달했어요. 잔액을 줄인 뒤 다시 확인해 주세요.|요청이 많아요. 잠시 후 보상을 다시 확인해 주세요.',
    en:'Checking the reward…|Check reward again|Reward not confirmed. Check again without giving another treat.|Your game balance is at its limit. Spend some coins, then check again.|Too many requests. Check again shortly.',
    ja:'ごほうびを確認中です。|ごほうびを再確認|まだ確認できません。おやつをもう一度あげずに、ごほうびだけ確認してください。|ゲーム残高が上限です。少し使ってから再確認してください。|しばらく待ってから再確認してください。',
    zh:'正在確認獎勵。|重新確認獎勵|尚未確認獎勵。請勿重複餵食，只需重新確認獎勵。|遊戲幣已達上限，請先使用一些再確認。|請稍候再確認獎勵。',
    de:'Deine Belohnung wird geprüft…|Erneut prüfen|Noch nicht bestätigt. Prüfe die Belohnung, ohne erneut zu füttern.|Dein Spielkonto ist voll. Gib ein paar Münzen aus und prüfe erneut.|Zu viele Anfragen. Versuche es gleich noch einmal.',
    fr:'Vérification de ta récompense…|Vérifier à nouveau|Récompense non confirmée. Vérifie à nouveau sans redonner de friandise.|Ton solde de jeu est au maximum. Dépense quelques pièces puis réessaie.|Trop de demandes. Réessaie dans un instant.',
    es:'Comprobando tu recompensa…|Volver a comprobar|Recompensa sin confirmar. Vuelve a comprobarla sin dar otra golosina.|Has alcanzado el límite de monedas. Gasta algunas y vuelve a comprobarlo.|Demasiadas solicitudes. Inténtalo en un momento.'
  })[lang].split('|');
  function claimMessage(){
    if(!key(state.grant_id))return claimText[2]+' (ID)';
    if(!stalled())return claimText[0];
    const status=claim.status;
    const diagnostic=claim.reason || (status ? 'PENDING' : 'NETWORK');
    return claimText[claim.stop || 2]+' ('+(status ? 'HTTP '+status+' / ' : '')+diagnostic+')';
  }
  function stalled(){
    return claim && claim.id===state?.grant_id && (claim.stop || claim.sent);
  }
  function checkReward(){
    if(busy || !signed() || !dialog.open)return;
    if(claim?.until>Date.now()){
      notice.textContent=claimText[4]+' ('+Math.ceil((claim.until-Date.now())/1000)+'s)';
      return;
    }
    // Explicit retry starts with a fresh GET, never a new feed.
    if(!key(state.grant_id)){refresh();return;}
    claim=null;
    // One explicit retry. Hide the action until a fresh snapshot is available.
    feedSlot.replaceChildren();
    notice.textContent=claimText[0];
    refresh();
  }
  const shown = new Set();
  let meter, fill, number, notice, timer = 0, mounted = false, retryOnly = false;
  let countEl, feedSlot, effectEl, extraEl, buyBox, buyHead;
  function signed() {
    return !!owner && owner === token() && state && amount(state.remaining) &&
      typeof state.pending === 'boolean' && typeof state.ready === 'boolean';
  }
  function ensureDialog() {
    if (dialog) return;
    dialog = node('dialog');
    dialog.setAttribute('role','dialog'); dialog.setAttribute('aria-modal','true');
    dialog.id = 'kp-snacks';
    dialog.lang = lang;
    dialog.setAttribute('aria-labelledby', 'kp-snacks-title');
    const header = node('header'), title = node('h2', t[0]);
    title.id = 'kp-snacks-title';
    const close = button('×', 'close');
    close.setAttribute('aria-label', t[11]);
    header.append(title, close);
    /* 2027-01-02 규칙 ㉕ — 위(1순위): 남은 간식 + meter + 🦴 간식 1개 주기 + 효과 설명 / 아래(선택): 간식 추가 구매 */
    const top = node('section', '', 'kp-snack-top');
    countEl = node('strong', '', 'kp-snack-count');
    meter = node('div', '', 'kp-snacks-meter');
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', t[7]);
    meter.setAttribute('aria-valuemin', '0');
    meter.setAttribute('aria-valuemax', '100');
    fill = node('span');
    number = node('b');
    meter.append(fill, number);
    feedSlot = node('div', '', 'kp-snack-feed');
    effectEl = node('p', t[3], 'kp-snack-effect');
    top.append(countEl, meter, feedSlot, effectEl);
    notice = node('p');
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    extraEl = node('div', '', 'kp-snack-extra');
    body = extraEl;
    const summary = node('div', '', 'kp-snacks-summary');
    if (domestic) summary.append(node('strong', t[1]));
    summary.append(node('p',t[2]));
    if (expiryNote) summary.append(node('p', expiryNote));
    const cart=node('section','','kp-checkout');
    buyBox = node('section', '', 'kp-snack-buy');
    buyHead = node('p', (BUY_HEAD[lang] || BUY_HEAD.ko) + ' · ' + (BUY_OPT[lang] || BUY_OPT.ko), 'kp-buy-head');
    buyBox.append(buyHead, summary, cart);
    const scroll=node('div','','kp-snack-scroll');scroll.style.cssText='min-height:0;overflow-y:auto;overscroll-behavior:contain';header.style.flex='0 0 auto';scroll.append(top,notice,extraEl,buyBox);dialog.append(header,scroll);
    dialog.addEventListener('close', () => {
      dialog.querySelectorAll('.kp-payment-frame').forEach(frame=>frame.remove());syncSnacks();
      clearTimeout(timer);
      if (!d.getElementById('kpsx-card') && opener && opener.isConnected && !dialog.open) opener.focus({preventScroll:true});
    });
    d.body.append(dialog);
  }
  function place() {
    const room = d.getElementById('mealTimer');
    if (panel && !panel.querySelector('.kp-snacks-open') && active) {
      const entry = button(OPEN_TXT[lang] || t[0], 'open', 'kp-snacks-open');
      panel.insertBefore(entry, panel.querySelector(':scope > .kps-offer'));
    }
    if (panel && active && domestic && !destination) {
      let hold = panel.querySelector(':scope > .kp-pg-hold');
      if (!hold) {
        hold = node('p', '결제창(PG) 심사 준비 중 · help@korenart.kr', 'kp-pg-hold');
        hold.setAttribute('role', 'status');
        hold.style.cssText = 'margin:8px 0 0;padding:8px 10px;border:1px solid #e2c48e;border-radius:12px;background:#fff5de;color:#63340e;font-size:14px;font-weight:700;line-height:1.45;text-align:center;overflow-wrap:anywhere';
        const entry = panel.querySelector('.kp-snacks-open');
        if (entry) entry.after(hold); else panel.append(hold);
      }
    }
    if (room && !room.parentElement.querySelector('.kp-snacks-open') && active) {
      room.after(button(OPEN_TXT[lang] || t[0], 'open', 'kp-snacks-open'));
    }
    if (!active) {
      d.querySelectorAll('.kp-snacks-open,.kp-pg-hold').forEach(e => e.remove());
      if (dialog && dialog.open) {
        dialog.querySelector('.kp-checkout').replaceChildren();
        dialog.removeAttribute('data-left');
      }
    }
  }
  function render() {
    place();
    if (!dialog || !dialog.open) return;
    const cart=dialog.querySelector('.kp-checkout');
    if(cart.querySelector('.kp-payment-frame')&&signed()&&snackReturn&&token()===snackReturn.owner&&state.remaining<=snackReturn.remaining)return;
    cart.replaceChildren();
    const summary=dialog.querySelector('.kp-snacks-summary');
    function resetTop(){ if(countEl)countEl.hidden=true; if(meter)meter.hidden=true; if(feedSlot)feedSlot.replaceChildren(); if(effectEl)effectEl.hidden=true; if(extraEl)extraEl.replaceChildren(); if(buyBox)buyBox.hidden=true; }
    if(token() && !signed() && !access && (busy||!loaded||owner!==token())){
      resetTop(); summary.replaceChildren();
      notice.hidden=false;notice.textContent='…';
      return;
    }
    if(access && !signed()){
      resetTop(); summary.replaceChildren();
      notice.hidden=false;
      notice.textContent=access==='expired'?help[3]:help[4];
      if(access==='expired')extraEl.append(button(t[9],'login','primary'));
      extraEl.append(button(t[10],'refresh'));
      return;
    }
    if(!active){
      resetTop(); summary.replaceChildren();
      notice.hidden=false;notice.textContent=retryOnly?t[14]:t[15];
      extraEl.append(button(t[10], 'refresh'));return;
    }
    const last = d.activeElement && d.activeElement.dataset.snackAction;
    const member = signed(), waiting = member && (state.pending || state.ready);
    const pct = !waiting ? 0 : state.ready ? 100 : amount(state.progress) ? Math.min(100, state.progress) : 0;
    const price=summary;
    effectEl.hidden=false;
    effectEl.textContent=state?.growth?labels[18]:t[3];
    buyBox.hidden=false;
    /* 아래(선택 사항): 간식 추가 구매 카드 */
    if (typeof w.KPSnackCard==='function') {
      const plan=!!(member && state.pack_units===20);
      if(plan)choice=20;
      const existing=price.querySelector('.kps-offer');
      if (!existing || existing.dataset.plan!==(plan?'vip':'standard') || existing.dataset.choice!==String(choice)) {
        const card=w.KPSnackCard(lang,{vip:plan,available:true,selected:choice,onChoose:function(n){
          choice=plan?20:n;
          render();
          const selected=price.querySelector('[data-pack="'+choice+'"] button');
          if(selected)selected.focus({preventScroll:true});
        },onSubscribe:subscribe});
        card.dataset.choice=String(choice);
        price.replaceChildren(card);
      }
      /* 구매 버튼(간식 카드) 바로 아래에 90일 유효·D-90 카운트 1줄 (data-sale CSS 가 카드 내부 .kps-note 를 숨기므로 별도 노출) */
      if (expiryBuy && !price.querySelector('.kp-snack-buynote')) {
        const bn=node('p', expiryBuy, 'kp-snack-buynote');
        bn.setAttribute('data-snack-buynote', '1');
        price.append(bn);
      }
    }
    {
      const units=member&&state.pack_units;
      const url=member && [10,20].includes(units) && checkout(state.checkout);
      const upgrade=!!url && !retryOnly && choice===20 && units===10;
      if(upgrade)cart.append(node('strong',ui[4]));else if(!member)cart.append(node('strong',ui[6]));
      if(!member){
        cart.append(button(t[9],'login','primary'));
      } else if(upgrade) {
        const b=button(ui[4],'checkout','primary');
        b.disabled=busy||retryOnly;cart.append(b);
      } else if(url&&!busy&&!retryOnly){
        const link=node('a',ui[3]+' · '+price.querySelector('[data-pack=\"'+units+'\"] .kps-amount')?.textContent+' · '+ui[0]);
        link.dataset.snackAction='checkout';link.href=url;
        link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
        link.addEventListener('click',e=>{
          if(busy||retryOnly||!signed()||!active||state.pack_units!==units||url!==checkout(state.checkout)||!link.isConnected){
            e.preventDefault();if(!token())login(choice);else refresh();
            return;
          }
          if(e.defaultPrevented)return;
          snackReturn = {owner:token(),remaining:state.remaining,until:Date.now()+1800000};
          e.preventDefault();
          const frame=kpCheckout(cart,url,ui[3]);
          if(frame && frame!==true)frame.addEventListener('load',syncSnacks);
        });
        cart.append(link);
      } else if(!url && !busy && !retryOnly && lang==='ko'){
        cart.append(node('strong','결제창 심사 준비 중'));
        cart.append(node('p','한국 결제창(PG) 심사를 준비 중입니다. 문의: help@korenart.kr'));
      } else {
        const b=button(t[10],'refresh');
        b.disabled=busy;cart.append(b);
      }
      if(member&&!upgrade){
        cart.append(node('p',ui[5]));
        cart.append(node('p',ui[8]));
      }
    }
    /* 위(1순위): 남은 간식 개수 + meter + 🦴 간식 1개 주기 버튼 + 효과 설명 */
    meter.hidden = !waiting || state.ready;
    meter.setAttribute('aria-valuenow', String(pct));
    fill.style.transform = 'scaleX(' + (pct / 100) + ')';
    number.textContent = pct + '%';
    if (waiting && !state.ready && dialog.open && d.activeElement?.dataset.snackAction==='feed') meter.scrollIntoView({block:'nearest'});
    if (member) dialog.setAttribute('data-left',String(state.remaining));
    else dialog.removeAttribute('data-left');
    const message = state?.ready && member
      ? claimMessage()
      : note || (waiting ? t[7] : member ? '' : t[17]);
    if (message !== notice.textContent) notice.textContent = message;
    notice.hidden = !message;
    feedSlot.replaceChildren();
    extraEl.replaceChildren();
    countEl.hidden = !member;
    if (member) countEl.textContent = t[4].replace('{n}', String(state.remaining));
    if (member) {
      if (!waiting) {
        const feed = button(busy && (!checking || queuedFeed) ? processing : t[5], 'feed', 'primary');
        feed.disabled = retryOnly || busy || !state.remaining || !key(state.feed_id);
        feedSlot.append(feed);
      } else if (state.ready && !busy && (stalled() || retryOnly || !key(state.grant_id))) {
        feedSlot.append(button(claimText[1], 'check-reward', 'primary'));
      }
      var __w1=Number(state.paid_expiring_1d||0), __w7=Number(state.paid_expiring_7d||0);
      var __expMs=Date.parse(state.paid_expires_at||'');
      if (expiryDday && Number(state.remaining_paid)>0 && Number.isFinite(__expMs)) {
        /* D-day: 구매 시점(paid_at)+90일 만료 시각 기준. Worker 가 가장 먼저 만료되는 유료 간식의 expires_at 을 paid_expires_at 으로 내려준다. */
        var __days=Math.max(0, Math.ceil((__expMs - Date.now()) / 86400000));
        var __dday=node('div', '', 'kp-snack-dday' + (__days<=1 ? ' is-urgent' : (__days<=7 ? ' is-soon' : '')));
        __dday.setAttribute('data-snack-dday', 'D-' + __days);
        __dday.setAttribute('data-snack-dday-state', __days<=1 ? 'urgent' : (__days<=7 ? 'soon' : 'normal'));
        __dday.append(node('b', expiryDday.label + ' D-' + __days + ' · ' + expiryDday.left.replace('{n}', String(__days))));
        if (__days<=1) __dday.append(node('span', expiryDday.urgent));
        else if (__days<=7) __dday.append(node('span', expiryDday.soon));
        __dday.append(node('small', expiryDday.first));
        extraEl.append(__dday);
      }
      if (expiryNote) extraEl.append(node('p', expiryNote));
      if (__w1>0) extraEl.append(node('p', String(expiryWarn[1]||'').replace('{n}', String(__w1))));
      else if (__w7>0) extraEl.append(node('p', String(expiryWarn[0]||'').replace('{n}', String(__w7))));
      if(domestic)extraEl.append(node('p','총 보상은 간식을 모두 사용했을 때 기준이에요. 구독을 해지해도 받은 간식은 남고 다음 구매부터는 10개예요.'));
    }
    const check = button(t[10], 'refresh');
    check.disabled = busy;
    if(!state?.ready)extraEl.append(check);
    if (last) {
      const focus = Array.from(dialog.querySelectorAll('button')).find(b => b.dataset.snackAction === last && !b.disabled);
      if (focus) focus.focus({preventScroll:true});
    }
  }
  function balances(s) {
    try {
      if (w.KPTicketLedger && w.KPTicketLedger.refresh) Promise.resolve(w.KPTicketLedger.refresh()).catch(() => {});
      w.localStorage.setItem('kp_pass_refresh', String(Date.now()));
    } catch (_) {}
    try {
      const cash = w.KP && w.KP.nyang;
      if (cash && cash.afterExchange) cash.afterExchange(cash.bal(), s.balance_man, s);
      else d.dispatchEvent(new CustomEvent('kp:nyang-changed', {detail:{after:s.balance_man,silent:true,noSync:true}}));
    } catch (_) {}
  }
// Only authenticated server snapshots can award progress.
  const labels = {
    ko:'체력|간식 주기|오늘의 5칸|출석 간식 +1 · 개근 +3|영상 코드 +2|내 보관함|이어보기|오늘의 추천|맞춤 추천|한정 카드|다음 목표|간식 고마워요! 정말 행복해요!|레벨 업!|보드 게임|퍼즐|수험서|운세|모두 모았어요!|간식 하나로 체력 최대 +25 · XP +20|다음 카드',
    en:'Stamina|Give a treat|Daily five|Check-in +1 · full week +3|Video code +2|My library|Resume|Today’s pick|For you|Limited cards|Next goal|Thanks for the treat! I’m so happy!|Level up!|Board games|Puzzles|Exam prep|Fortune|Collection complete!|Each treat restores up to 25 stamina and adds 20 XP|Next card',
    ja:'体力|おやつをあげる|今日の5マス|出席 +1・皆勤 +3|動画コード +2|マイ本棚|続きから|今日のおすすめ|あなたにおすすめ|限定カード|次の目標|おやつありがとう！とってもうれしい！|レベルアップ！|ボードゲーム|パズル|試験対策|運勢|コンプリート！|おやつ1個で体力最大 +25・XP +20|次のカード',
    zh:'體力|餵點心|今日五格|簽到 +1・全勤 +3|影片代碼 +2|我的收藏|繼續|今日推薦|專屬推薦|限定卡片|下一個目標|謝謝你的點心！好開心！|升級了！|棋盤遊戲|益智遊戲|考試用書|運勢|全部集滿了！|每份點心最多恢復 25 點體力，增加 20 XP|下一張卡片',
    de:'Energie|Leckerli geben|Deine fünf Felder|Täglich +1 · volle Woche +3|Videocode +2|Deine Sammlung|Weitermachen|Tipp des Tages|Für dich|Sonderkarten|Nächstes Ziel|Danke fürs Leckerli! Ich freue mich so!|Level geschafft!|Brettspiele|Rätsel|Prüfungshilfe|Horoskop|Sammlung komplett!|Pro Leckerli bis zu 25 Energie und 20 XP|Nächste Karte',
    fr:'Énergie|Donner une friandise|Tes cinq cases|Présence +1 · semaine complète +3|Code vidéo +2|Ta bibliothèque|Reprendre|Conseil du jour|Pour toi|Cartes limitées|Prochain objectif|Merci pour la friandise ! Quel bonheur !|Niveau supérieur !|Jeux de plateau|Puzzles|Examens|Horoscope|Collection complète !|Une friandise donne jusqu’à 25 points d’énergie et 20 XP|Prochaine carte',
    es:'Energía|Dar una golosina|Tus cinco casillas|Asistencia +1 · semana completa +3|Código del vídeo +2|Tu biblioteca|Continuar|Sugerencia de hoy|Para ti|Cartas limitadas|Próximo objetivo|¡Gracias por la golosina! ¡Qué alegría!|¡Subes de nivel!|Juegos de mesa|Puzles|Exámenes|Horóscopo|¡Colección completa!|Cada golosina da hasta 25 de energía y 20 XP|Siguiente carta'
  }[lang].split('|');
  const skills = [labels[2],labels[5],labels[7],labels[8],labels[9]];
  function growthCard(g, before) {
    const card=node('section','','pg-stats');
    card.append(node('strong','Lv.'+g.level+(g.level>=5?' 🏅':'')));
    for(const [title,value,max,prior] of [[labels[0],g.stamina,100,before?.stamina],['XP',g.xp,g.xp_next,before?.xp]]) {
      const row=node('div',title+'  '+value+' / '+max);
      const track=node('div','','pg-track'), bar=node('i');
      track.append(bar); row.append(track); card.append(row);
      bar.style.width=(prior==null?value:(title==='XP'&&g.level!==before.level?0:prior))*100/max+'%';
      w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>{bar.style.width=value*100/max+'%';}));
    }
    return card;
  }
  function local(key,fallback) {
    try {return JSON.parse(localStorage.getItem(key))||fallback;}catch(_){return fallback;}
  }
  function assistant(g) {
    const box=node('section','','pg-assist'+(g.level>=5?' pg-gold':''));
    const play='/play/'+lang+'/', code='/play/code/'+lang+'/', store='/store/'+lang+'/';
    const actions=[[labels[2],'/play/daily/'+lang+'/'],[labels[3],store+'#g5-stamp'],[labels[4],code]];
    const link=(name,href)=>{const a=node('a',name);a.href=href;box.append(a);return a;};
    actions.forEach(pair=>link(...pair));
    const suffix=lang==='ko'?'':'_'+lang;
    const list=local('kn_vault_items_v1_'+lang,[]);
    const valid=id=>typeof id==='string'&&/^[a-z0-9_-]{1,120}$/i.test(id);
    const saved=(Array.isArray(list)?list:[]).filter(it=>it&&(!it.lang||it.lang===lang)&&valid(it.slug));
    const last=local('knplay_last_game_v1'+suffix,{});
    if(g.level>=2){
      link('⭐ '+labels[5],'/store/member/'+lang+'/');
      saved.slice(0,3).forEach(it=>link(it.title||it.slug,it.kind==='game'?play+'?game='+it.slug:'/read/'+it.slug+'/'));
    }
    if(g.level>=3){
      const [name,url]=actions[({daily:0,stamp:1,code:2})[g.daily_tip]||0];
      link(labels[7]+' · '+name,url);
      const recent=local('kp_pet_recent_'+lang,{});
      if(valid(recent.slug)&&recent.at>(last.at||0))link('▶ '+labels[6]+' · '+recent.title,'/read/'+recent.slug+'/');
      else if(valid(last.id))link('▶ '+labels[6],play+'?game='+last.id);
    }
    if(g.level>=4){
      const games=local('kn_fav_games_v1'+suffix,[]);
      const ids=saved.map(it=>it.slug).concat(Array.isArray(games)?games:[]).filter(valid);
      const groups=[/gomoku|chess|baduk|janggi|^go$/, /sudoku|2048|puzzle|maze/, /exam|cert-|toeic|boki|sqld/, /fortune|tarot|horoscope/];
      const scores=groups.map(re=>ids.filter(id=>re.test(id)).length);
      const pick=scores.some(Boolean)?scores.indexOf(Math.max(...scores)):1;
      const exam=ids.find(id=>groups[2].test(id));
      link(labels[8]+' · '+labels[13+pick],[play+'?game=chess',play+'?game=sudoku','/read/'+exam+'/','/play/fortune/'+lang+'/'][pick]);
    }
    if(g.level>=5){
      const album=link('🏅 '+labels[9],code);
      const session=token();
      fetch(api.replace('/pet/snacks','/code/collection')+'?lang='+lang,{headers:{Authorization:'Bearer '+session},cache:'no-store',credentials:'omit',redirect:'error'})
        .then(r=>r.ok?r.json():null).then(j=>{
          const a=j?.data||j,n=a?.collected;
          if(session===token()&&a?.authed&&amount(n)&&n<=14)album.textContent+=' '+n+'/14 · '+(n===14?labels[17]:labels[19]+' '+(n+1));
        }).catch(()=>{});
    }else box.append(node('p',labels[10]+' · Lv.'+(g.level+1)+' '+skills[g.level]));
    return box;
  }
  function updateGrowth(g,before) {
    d.querySelectorAll('#kp-snacks .pg-stats,.pg-room').forEach(el=>el.remove());
    w.dispatchEvent(new CustomEvent('kp:pet-level',{detail:g?.level||null}));
    if(!g)return;
    if(countEl)countEl.after(growthCard(g,before));
    const room=d.getElementById('roomView');
    if(!room)return;
    const host=node('div','','pg-room');
    const give=node('button','🦴 '+labels[1]);give.type='button';
    give.onclick=()=>start(10,give);
    host.append(growthCard(g,before),give,node('small',labels[18]),assistant(g));
    room.prepend(host);
  }

  function celebrate(before) {
    if (dialog?.open) dialog.close();
    const g=state.growth;
    const gain=g?'+'+(state.stamina_gain??25)+' '+labels[0]+' · +'+(state.xp_gain??20)+' XP':'';
    const perk=g&&state.leveled_up?['🎉 '+labels[12]+' Lv.'+g.level,skills[g.level-1]].filter(Boolean).join(' · '):'';
    const opts={state,thanks:labels[11],gain,perk,stats:g?growthCard(g,before):null};
    try { if (w.KPSnackCelebrate?.celebrateSnack(opts)) return; } catch (_) {}
    {
      const receipt=node('dialog','','kp-snack-receipt');
      const close=button(t[11],'close');close.onclick=()=>receipt.close();
      receipt.append(node('p',[labels[11],gain,perk].join(' ')),close);
      receipt.onclose=()=>receipt.remove();d.body.append(receipt);receipt.showModal();
    }
  }
  // A tap during the opening status GET belongs to that exact snack only.
  // Never replay a debit, including after a timeout.
  let checkedAt = -Infinity, readFailures=0, readTimer=0;
  function retryRead(wait) {
    if (readFailures>=2 || !owner || d.hidden)return;
    const session=owner;
    const delay=Math.max(wait||0,++readFailures===1?1200:5000);
    readTimer=setTimeout(()=>{
      if(!busy && session===token() && !d.hidden && retryOnly)refresh();
    },delay);
  }
  let queuedFeed = null, checking = false, reconcile = null;
  const processing = {ko:'간식을 주고 있어요…',en:'Giving a treat…',ja:'おやつをあげています…',zh:'正在餵點心…',de:'Leckerli wird gegeben…',fr:'Ton animal reçoit sa friandise…',es:'Dando la golosina…'}[lang];
  function schedule() {
    clearTimeout(timer);
    if (!active || !signed() || !dialog || !dialog.open || d.hidden || busy) return;
    if (state.ready) {
      const id=state.grant_id;
      if(!key(id) || retryOnly || shown.has(id))return;
      if(!claim || claim.id!==id)claim={id,sent:false};
      if(stalled())return;
      timer=setTimeout(()=>{
        if(dialog.open && !d.hidden && !busy && signed() && state.ready && state.grant_id===id)act('claim');
      },0);
    } else if (state.pending) timer = setTimeout(() => {
      if (dialog.open && !d.hidden && signed() && !busy) refresh();
    }, intentDelay());
  }
  function intentDelay(){
    // One fast follow-up for a pending receipt, then back off for legacy servers.
    if (!reconcile) return 6000;
    reconcile.polls=(reconcile.polls||0)+1;
    return [0,350,1000,2500][reconcile.polls] || 6000;
  }
  async function run(payload) {
    if(busy && owner===token())return;
    const now = token();
    clearTimeout(readTimer);
    if (now !== owner) {
      readFailures=0;
      generation++;
      state = null;
      active = false;
      const hadDialog=!!dialog?.open;
      queuedFeed = reconcile = null;
      owner=now; updateGrowth(null);
      loaded=false;access='';
      if(hadDialog){dialog.close();if(now)remember(true);}
      if(!now&&hadDialog)remember(false);
      claim=null;
      shown.clear();
      busy = false;
      note = '';
      retryOnly = false;
      place();
      payload = null;
    }
    if (busy) return;
    clearTimeout(timer);
    const version = ++generation;
    const ctrl = new AbortController();
    const expire = setTimeout(() => ctrl.abort(), 12000);
    const opts = {method:payload?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,headers:{}};
    if (now) opts.headers.Authorization = 'Bearer ' + now;
    opts.priority='high';
    if (payload) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    checking = !payload;
    busy = true;
    if (payload) {
      note = payload.action==='claim' ? claimText[0] : processing;
      // Leave the purchase panel alone while the one authoritative POST is in flight.
      if(dialog?.open){
        const send=feedSlot.querySelector('button');
        if(send){send.disabled=true;send.textContent=note;}
        notice.textContent=note;
        notice.hidden=false;
        dialog.setAttribute('aria-busy','true');
      }
    }
    let receipt = false, accepted = false, recheck = false, wait=0;
    const before=state?.growth;
    const intent=payload?.action==='feed' ? {remaining:state.remaining, feed:payload.feed_id,
      buff:state.pet_full_until, count:before?.fed_count} : reconcile ||
      (payload?.action==='claim' ? {feed:payload.grant_id,claimOnly:true,buff:state.pet_full_until,count:before?.fed_count} : null);
    try {
      const response = await fetch(api+'?lang='+lang, opts);
      if(response.status===429)wait=Math.max(1000,Number(response.headers.get('retry-after'))*1000||15000);
      if(payload?.action==='claim' && version===generation && now===token())claim.status=response.status;
      const result = await response.json();
      if (version !== generation || now !== token()) return;
      const error = result?.error?.code || result?.error || result?.code || result?.data?.error?.code || result?.data?.error;
      if(payload?.action==='claim'){
        // Never echo arbitrary server text, grant IDs or member details.
        const reason=typeof error==='string'?error.toLowerCase():'';
        if(['balance_cap','retry','too_early','unavailable','storage_unavailable','bad_request',
            'not_found','pending','rate_limited','invalid_grant','expired'].includes(reason))claim.reason=reason;
        else if(!response.ok || result?.ok!==true)claim.reason='REJECTED';
      }
      if(payload?.action==='claim' && (response.status===429 || claim.reason==='balance_cap')){
        claim.stop=claim.reason==='balance_cap'?3:4;
        if(claim.stop===4)claim.until=Date.now()+wait;
        return;
      }
      if (error === 'balance_cap') {
        note = t[13];
        return;
      }
      if ((response.status===401||response.status===403)&&now){
        state=null;updateGrowth(null);active=true;note='';retryOnly=false;
        access=response.status===401?'expired':'retry';
        return;
      }
      access='';
      if (response.status === 503 && error === 'disabled') {
        state = null;
        active = false;
        return;
      }
      if (!response.ok || !result || result.ok !== true) throw Error();
      const s = result.data || result;
      // Some immediate grants return a receipt only. Read the new balance once.
      if(payload && s.granted===true && (!amount(s.remaining)||s.enabled!==true)){
        reconcile={...intent,confirmed:true,feed:intent?.feed||payload.grant_id};
        retryOnly=true; recheck=true; return;
      }
      if(payload && s.granted===true){
        s.pending ??= false; s.ready ??= false;
      }
      if (s.enabled !== true) {
        state = null;
        active = false;
        return;
      }
      if(now&&(!amount(s.remaining)||typeof s.pending!=='boolean'||typeof s.ready!=='boolean')){
        throw Error('invalid snack snapshot');
      }

      readFailures=0;
      checkedAt = performance.now();
      accepted = true;
      const settled = state && state.pending && !s.pending && !s.granted;
      state = s;
      try { updateGrowth(now?s.growth:null,before); } catch (_) { /* optional dashboard */ }
      /* r18 — 서버 pet_full_until(24h 행복 유지 버프)을 로컬 게이지에 반영 */
      if (s.pet_full_until && w.korenPetCore && typeof w.korenPetCore.applyFullBuff === 'function') {
        try { w.korenPetCore.applyFullBuff(s.pet_full_until); } catch (_) {}
      }
      w.dispatchEvent(new CustomEvent('kplife:snack',{detail:{pending:!!s.pending,granted:!!s.granted}}));
      if((settled || s.duplicate) && signed() && amount(s.balance_man) && amount(s.free_credits))balances(s);
      active = true;
      note = '';
      retryOnly = false;
      if (payload && payload.action === 'feed') {
        if (s.pending || s.ready) note = t[16] + ' ' + t[7];
      }
      const finished = !s.pending && !s.ready;
      if(finished)claim=null;
      // Some servers return the pre-settlement snapshot together with granted.
      // Re-read once before allowing any further claim on the same id.
      if(payload?.action==='claim' && !finished && s.granted===true && s.grant_id===payload.grant_id){
        claim.stop=2;
        reconcile={...intent,confirmed:true};
        recheck=true;
        return;
      }
      // A successful feed can contain only the new state (without claim/granted).
      // For a lost response require a server-side effect too, never just a lower balance.
      const consumed = intent && s.remaining===intent.remaining-1 && s.feed_id!==intent.feed;
      const effect = intent && ((amount(intent.count) && s.growth?.fed_count===intent.count+1) ||
        (s.pet_full_until && s.pet_full_until!==intent.buff));
      const direct = payload?.action==='feed' && s.granted!==false && consumed;
      const confirmed = (payload && s.granted===true) || direct ||
        (intent && (intent.confirmed || ((consumed || intent.claimOnly) && effect)));
      const receiptId = intent?.feed || payload?.grant_id;
      if (finished && confirmed && !s.duplicate && signed() && key(receiptId) && !shown.has(receiptId)) {
        shown.add(receiptId);
        if(amount(s.balance_man)&&amount(s.free_credits))balances(s);
        receipt=true;
      }
      reconcile = !finished && intent ? intent : null;
    } catch (err) {
      if(version===generation && token()===now && payload?.action==='claim' && !claim?.reason && claim){
        claim.reason=err.name==='AbortError'?'TIMEOUT':claim.status?'RESPONSE':'NETWORK';
        if(wait){claim.stop=4;claim.until=Date.now()+wait;}
      }
      if (version === generation && token()===now && payload && intent) {
        reconcile=intent; recheck=!wait;
      }
      if (version === generation && token()===now) { note=t[14];retryOnly=true;if(now&&!signed()){active=true;access='retry';}
        if(now && !recheck && !stalled())retryRead(wait);
      }
    } finally {
      clearTimeout(expire);
      if (version === generation) {
        busy = checking = false;
        dialog?.removeAttribute('aria-busy');
        const queued=queuedFeed;
        queuedFeed=null;
        loaded = true;
        if (token() !== owner) refresh();
        else {
          // Keep a single stable pending view while reconciling a lost receipt.
          if(recheck && payload?.action==='claim'){
            if(dialog?.open)notice.textContent=claimText[0];
            refresh();return;
          }
          if (receipt) celebrate(before);
          else render();
          d.dispatchEvent(new CustomEvent('kp:snack-plan'));
          try { w.dispatchEvent(new CustomEvent('kp:snack-state',{detail:{lang,verified:accepted,clear:access==='expired'||(!state&&!retryOnly),remaining:(signed()&&active&&state&&typeof state.remaining==='number')?state.remaining:null}})); } catch(_){}
          if (receipt) return;
          if (recheck) { refresh(); return; }
          else if (queued && accepted && signed() && dialog?.open && !state.pending && !state.ready &&
                   state.remaining && state.feed_id===queued) run({action:'feed',feed_id:queued});
          else resumeIfReady();
          schedule();
        }
      }
    }
  }
  function refresh() { return run(null); }
  function refreshIfStale() {
    if (signed() && active && !retryOnly && !reconcile && !state.pending && !state.ready &&
        performance.now()-checkedAt<15000) return;
    return refresh();
  }
  function act(action, sender) {
    if (action === 'close') { dialog.close(); return; }

    if(action==='check-reward'){checkReward();return;}
    if(action==='refresh'){readFailures=0;refresh();return;}
    if (!active || token() !== owner) { refresh(); return; }
    if (action==='checkout' && !busy && !retryOnly && signed() && checkout(state.checkout) && choice===20 && state.pack_units===10) {subscribe();return;}
    if (action === 'open') {
      choice=signed()&&state.pack_units===20?20:10;
      opener = sender;
      if (panel && !panel.hidden) {
        opener = d.querySelector('#kphFloat .kphf-house') || sender;
        const x = panel.querySelector('.kphf-x');
        if (x) x.click();
      }
      ensureDialog();
      if (!dialog.open) dialog.showModal();
      render();
      refreshIfStale();
      return;
    }
    if(action==='login'&&token()&&access!=='expired'){refresh();return;}
    if (action === 'login' && domestic) {login(choice);return;}
    if (action === 'login') {
      remember(true);dialog.close();
      const frame = w.KORENART_MASTER_FRAME;
      if (frame && frame.openAuth) frame.openAuth('login');
      else if (w.KPTicketLedger && w.KPTicketLedger.login) w.KPTicketLedger.login();
      else location.assign('/store/'+lang+'/#snack-login');
      return;
    }
    if (busy && checking && action==='feed' && signed() && dialog.open && !retryOnly &&
        !queuedFeed && state.remaining && key(state.feed_id) && !state.pending && !state.ready) {
      queuedFeed=state.feed_id;
      w.KPSnackCelebrate?.prime?.();
      note=processing;
      render();
      return;
    }
    if (busy) return;

    if (!signed() || !dialog.open) return;
    if (action === 'feed' && !retryOnly && !state.pending && !state.ready && state.remaining && key(state.feed_id)) {
      w.KPSnackCelebrate?.prime?.();
      run({action:'feed',feed_id:state.feed_id});
    } else if (action === 'claim' && state.ready && key(state.grant_id) && !shown.has(state.grant_id)) {
      if(claim?.id!==state.grant_id || stalled())return;
      claim.sent=true;
      run({action:'claim',grant_id:state.grant_id});
    }
  }
  let snackReturn = null;
  async function syncSnacks() {
    const job=snackReturn;
    if(!job || d.hidden || job.running)return;
    job.running=true;
    try {
      for(const delay of [0,2000,5000,9000]){
        if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
        if(job!==snackReturn||d.hidden||token()!==job.owner||Date.now()>job.until)return;
        if(!busy)await refresh();
        if(signed()&&token()===job.owner&&state.remaining>job.remaining){snackReturn=null;return;}
      }
    }finally{job.running=false;}
  }
  w.addEventListener('focus',syncSnacks);
  d.addEventListener('visibilitychange',syncSnacks);
  function subscribe() {
    if(dialog&&dialog.open)dialog.close();
    if(w.KORENART_SUB_MODAL && w.KORENART_SUB_MODAL.open) w.KORENART_SUB_MODAL.open();
    else location.assign('/store/'+lang+'/#adfree-sub');
  }
  function watch() {
    const found = d.querySelector('#kphFloat .kphf-panel');
    if (found && panel !== found) {
      panel = found;
      new MutationObserver(() => { if (!panel.hidden) refreshIfStale(); }).observe(panel,{attributes:true,attributeFilter:['hidden']});
      if (!panel.hidden) refreshIfStale();
    }
    if (d.getElementById('mealTimer') && !loaded) refresh();
    place();
  }
  function boot() {
    if (mounted) return;
    mounted = true;
    style();
    try {
      if (!w.KPSnackCelebrate && !d.getElementById('kp-snack-celebrate-src')) {
        const sc = d.createElement('script');
        sc.id = 'kp-snack-celebrate-src';
        sc.src = celebrateSrc;
        (d.head || d.documentElement).appendChild(sc);
      }
    } catch (_) {}
    if(saved()){choice=saved();resume=true;}
    watch();
    if(location.hash==='#snack-login'){
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch(_){}
      if(token()){remember(true);refresh();}else login(choice);
    } else if(resume && token())refresh();
    else if(token())refresh();
    if (!panel) {
      const observer = new MutationObserver(() => {
        const host = d.getElementById('kphFloat');
        if (host) { watch(); if (panel) observer.disconnect(); }
      });
      observer.observe(d.body,{childList:true});
    }
    const visible = () => !!(dialog && dialog.open || panel && !panel.hidden || d.getElementById('mealTimer'));
    function change() { if (!busy && (visible() || owner !== token() || (retryOnly && !d.hidden && !!owner))) refresh(); }
    d.addEventListener('km:member',change);
    w.addEventListener('kpin6:session',()=>{if(resume||visible())refresh();});
    d.addEventListener('kp:pin-login-complete',()=>{if(resume)refresh();});
    d.addEventListener('click',e=>{
      if(!resume || !e.target.closest)return;
      if(e.target.closest('[data-mpf-auth="close"],#kpin6-ov [data-kpin6-close],#kpin6-ov [data-k=close]')||e.target.id==='mpf-auth-ov')remember(false);
    },true);
    d.addEventListener('keydown',e=>{
      if(resume && e.key==='Escape' && d.querySelector('#mpf-auth-ov,#kpin6-ov'))remember(false);
    },true);
    new MutationObserver(()=>{
      if(resume && !busy && token()){clearTimeout(restoreTimer);restoreTimer=setTimeout(resumeIfReady,80);}
    }).observe(d.body,{childList:true});
    w.addEventListener('storage',e => { if (!e.key || e.key === tk) change(); });
    d.addEventListener('visibilitychange',() => { if (d.hidden) clearTimeout(timer); else change(); });
    w.addEventListener('pageshow',e => { if (e.persisted) change(); });
    w.addEventListener('focus',() => { if (!busy && !d.hidden && dialog && dialog.open && !state?.pending) refreshIfStale(); });
    w.addEventListener('online',change);
  }
  w.KPPetSnacks = Object.freeze({refresh,open:start,units:()=>signed()&&active&&!retryOnly?state.pack_units:0,remaining:()=>signed()&&active?state.remaining:null,needsRefresh:()=>!!(owner && owner===token() && (retryOnly || (loaded && !signed())))});
  if (!d.body) d.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})(window, document);
