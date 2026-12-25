(function (w, d) {
  'use strict';
  if (w.KPPetSnacks || w.GAMEOK_APP_MODE || d.documentElement.getAttribute('data-app-mode')==='store') return;
  const api = 'https://korenart-reviews-api.korenart2030.workers.dev/api/pet/snacks';
  const tk = 'korenart_member_token_v1';
  const copy = {
    ko: ["반려친구 간식","같은 2,900원 · VIP는 간식 2배","로그인 후 1회 결제예요. 월 구독과 별개입니다.","간식 1개를 주면 5분 이내에 게이지가 차고, 무료 열람권 1장과 게임머니 3,000만 냥을 함께 받아요. 열람권은 임시 열람용이며 책 소장이나 PDF 다운로드는 포함하지 않아요.","남은 간식 {n}개","간식 1개 주기","보상 받기","보상을 준비하고 있어요.","간식 10개 구매 · 2,900원","로그인","다시 확인","닫기","무료 열람권 1장과 게임머니 3,000만 냥을 받았어요!","게임머니 보유 한도에 걸렸어요. 잔액에 여유가 생기면 두 보상을 함께 받을 수 있어요.","처리 상태를 확인해 주세요.","지금은 구매할 수 없어요.","간식을 줬어요!","이메일 로그인 후 간식을 구매하거나 줄 수 있어요.","구매 확인 메일 받기"],
    en: ["Pet treats","","Use treats you already own here. Purchases are unavailable in this language.","Give one treat. The gauge fills within 5 minutes and you get one free reading pass and 30 million Nyang in game money together. The pass grants temporary access only. It does not include book ownership or a PDF download.","{n} treats left","Give one treat","Claim both rewards","Your rewards are being prepared.","","Sign in","Check again","Close","You received a free reading pass and 30 million Nyang!","Your game balance is too high. You can still claim both rewards when you have room.","Check the current status before trying again.","","Treat given!","Sign in to use your treats.","Verify your email, then sign in again."],
    ja: ["ペットのおやつ","","お持ちのおやつを使えます。この言語では購入できません。","おやつを1個あげると5分以内にゲージが満タンになり、無料閲覧券1枚とゲームマネー3,000万ニャンを一緒に受け取れます。閲覧券は一時的な閲覧用です。書籍の所有権やPDFのダウンロードは含まれません。","おやつは残り{n}個","おやつを1個あげる","両方の特典を受け取る","特典を準備中です。","","ログイン","再確認","閉じる","無料閲覧券1枚と3,000万ニャンを受け取りました！","ゲームマネーの所持上限に達します。残高に余裕ができたら両方の特典を受け取れます。","処理状況をもう一度確認してください。","","おやつをあげました！","ログインしてお持ちのおやつを使えます。","メールアドレスの認証後、もう一度ログインしてください。"],
    zh: ["寵物點心","","可使用已有的點心。此語言版本暫不提供購買。","餵 1 份點心後，進度條會在 5 分鐘內填滿，屆時可同時獲得免費閱讀券 1 張和遊戲幣 3,000 萬兩。閱讀券僅供限時閱讀，不含永久收藏或下載 PDF。","剩餘 {n} 份點心","餵 1 份點心","領取兩項獎勵","正在準備獎勵。","","登入","重新確認","關閉","已收到免費閱讀券 1 張和遊戲幣 3,000 萬兩！","遊戲幣將超過上限。餘額有足夠空間後，仍可一起領取兩項獎勵。","請重新確認處理狀態。","","已餵食點心！","登入後即可使用已有的點心。","請先驗證電子郵件，再重新登入。"],
    de: ["Leckerlis","","Vorhandene Leckerlis kannst du hier verwenden. Ein Kauf ist in dieser Sprachversion nicht möglich.","Gib ein Leckerli. Der Balken füllt sich innerhalb von 5 Minuten. Du erhältst einen kostenlosen Lesepass und 30 Millionen Nyang Spielgeld zusammen. Der Pass gilt nur vorübergehend und umfasst weder ein eigenes Buch noch einen PDF-Download.","Verbleibende Leckerlis: {n}","Ein Leckerli geben","Beides abholen","Die Belohnungen werden vorbereitet.","","Anmelden","Erneut prüfen","Schließen","Ein kostenloser Lesepass und 30 Millionen Nyang wurden gutgeschrieben!","Das Guthaben würde das Limit überschreiten. Sobald wieder Platz ist, kannst du beides abholen.","Bitte prüfe den aktuellen Stand.","","Leckerli gegeben!","Melde dich an, um deine Leckerlis zu verwenden.","Bestätige deine E-Mail-Adresse und melde dich erneut an."],
    fr: ["Friandises","","Utilisez vos friandises déjà achetées. L’achat est indisponible dans cette langue.","Donnez une friandise. La jauge se remplit en 5 minutes maximum et vous recevez un pass de lecture gratuit et 30 millions de nyangs de monnaie de jeu. Le pass donne un accès temporaire, sans acquisition du livre ni téléchargement PDF.","Friandises restantes : {n}","Donner une friandise","Récupérer les deux récompenses","Préparation des récompenses en cours.","","Se connecter","Vérifier à nouveau","Fermer","Vous avez reçu un pass de lecture gratuit et 30 millions de nyangs !","Le plafond de monnaie de jeu serait dépassé. Vos deux récompenses restent disponibles dès que votre solde le permet.","Vérifiez le résultat de votre demande.","","Friandise donnée !","Connectez-vous pour utiliser vos friandises.","Confirmez votre adresse e-mail puis reconnectez-vous."],
    es: ["Premios para mascotas","","Puedes usar las golosinas que ya tienes. La compra no está disponible en este idioma.","Da una golosina. La barra se llena en un máximo de 5 minutos y recibes un pase de lectura gratis y 30 millones de nyang en moneda del juego. El pase permite leer temporalmente, sin adquirir el libro ni descargar el PDF.","Golosinas disponibles: {n}","Dar una golosina","Recibir ambas recompensas","Estamos preparando tus recompensas.","","Iniciar sesión","Volver a comprobar","Cerrar","¡Has recibido un pase de lectura gratis y 30 millones de nyang!","Superarías el límite de saldo del juego. Podrás recibir ambas recompensas cuando tengas espacio.","Comprueba el estado de la operación.","","¡Le has dado una golosina!","Inicia sesión para usar tus golosinas.","Verifica tu correo electrónico y vuelve a iniciar sesión."]
  };
  const locale = (d.documentElement.lang || '').toLowerCase().split('-')[0];
  const lang = Object.prototype.hasOwnProperty.call(copy,locale) ? locale : 'ko';
  const domestic = locale === 'ko' || locale === 'kr';
  const t = copy[lang];
  let state = null, owner = '', generation = 0, active = false, busy = false;
  let dialog, body, opener, note = '', panel, loaded = false;
  let choice=10, resume=false, restoreTimer=0;
  let resumeUntil=0, waitingForPin=false;
  const backKey='kp_snack_return_v1';
  const help = {
    ko:['로그인되어 있어요. 첫 구매는 아래 버튼을 누르고 받은 메일에서 링크를 열면 돼요.','구매 확인 메일 받기','메일함에서 로그인 링크를 열고 이 창으로 돌아오세요. 스팸함도 확인해 주세요.','로그인 세션이 만료됐어요. 다시 로그인해 주세요.','회원 정보를 확인하지 못했어요. 잠시 후 다시 확인해 주세요.','인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.','이미 요청했어요. 먼저 받은 메일과 스팸함을 확인해 주세요.','인증 메일 요청 중…','다른 브라우저에서 인증했다면 다시 로그인'],
    en:['You’re signed in. Confirm your email once to use treats.','Send verification email','Open the link in your email, then return here.','Your session expired. Please sign in again.','We couldn’t check your account. Please try again shortly.','We couldn’t send the email. Try again later.','Check your inbox and spam folder for the earlier email.','Sending email…','Verified in another browser? Sign in again'],
    ja:['ログイン済みです。おやつを使うには、一度メールアドレスを確認してください。','確認メールを送る','メールのリンクを開いて認証し、この画面に戻ってください。','ログインの有効期限が切れました。もう一度ログインしてください。','会員情報を確認できませんでした。しばらくしてからお試しください。','メールを送信できませんでした。しばらくしてからお試しください。','先ほどのメールを受信トレイや迷惑メールフォルダでご確認ください。','送信中…','別のブラウザで認証した場合は再ログイン'],
    zh:['您已登入。首次使用點心前，請先驗證電子郵件地址。','寄送驗證信','請開啟信中的連結完成驗證，然後回到這個畫面。','登入已逾時，請重新登入。','無法確認會員資料，請稍後再試。','無法寄出驗證信，請稍後再試。','請在收件匣或垃圾郵件匣中查看先前的驗證信。','正在寄送…','若用其他瀏覽器驗證，請重新登入'],
    de:['Du bist angemeldet. Bitte bestätige einmal deine E-Mail-Adresse, um Leckerlis zu verwenden.','Bestätigungslink anfordern','Öffne den Link in der E-Mail und kehre dann hierher zurück.','Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.','Dein Konto konnte nicht geprüft werden. Bitte versuche es später erneut.','Die E-Mail konnte nicht gesendet werden. Bitte versuche es später erneut.','Bitte sieh im Posteingang und im Spamordner nach der letzten E-Mail.','E-Mail wird gesendet…','In einem anderen Browser bestätigt? Erneut anmelden'],
    fr:['Vous êtes connecté. Confirmez votre adresse e-mail une fois pour utiliser les friandises.','Recevoir le lien de confirmation','Ouvrez le lien dans votre e-mail, puis revenez ici.','Votre session a expiré. Reconnectez-vous.','Impossible de vérifier votre compte. Réessayez dans un instant.','Envoi impossible. Réessayez plus tard.','Vérifiez votre boîte de réception et vos courriers indésirables.','Envoi en cours…','Confirmation dans un autre navigateur ? Se reconnecter'],
    es:['Ya has iniciado sesión. Confirma tu correo una vez para usar las golosinas.','Recibir correo de verificación','Abre el enlace del correo y vuelve aquí.','Tu sesión ha caducado. Vuelve a iniciar sesión.','No se pudo comprobar tu cuenta. Inténtalo de nuevo en unos instantes.','No se pudo enviar el correo. Inténtalo más tarde.','Busca el correo anterior en la bandeja de entrada y en el correo no deseado.','Enviando…','¿Lo has verificado en otro navegador? Vuelve a iniciar sesión']
  }[lang];
  let access='', mail='', sending=false, mailEpoch=0, sentUntil=0;
  async function retryConfirmed(){
    const original=token(), deviceKey='korenart_pin6_device_v1';
    if(!original||owner!==original||busy||sending)return;
    const ctrl=new AbortController(),stop=setTimeout(()=>ctrl.abort(),9000);
    const epoch=++mailEpoch;
    sending=true;render();
    try{
      const device=w.localStorage.getItem(deviceKey);
      if(!device)return;
      const post=async fields=>{
        const r=await fetch(new URL('/api/member',api).href,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:ctrl.signal,
          headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...fields,lang})});
        const j=await r.json();
        if(!r.ok||!j.ok)throw Error();
        return j.data;
      };
      const me=await post({action:'me',token:original});
      if(!me?.member?.email || token()!==original || !dialog?.open)return;
      const next=await post({action:'device_login',device_token:device});
      if(token()!==original || !dialog?.open || epoch!==mailEpoch || device!==w.localStorage.getItem(deviceKey) ||
        !next?.token || next.member?.email!==me.member.email || next.member?.member_id!==me.member.member_id)return;
      if(w.KorenartMember?.setSession)w.KorenartMember.setSession(next.token,next.member);
      else {
        w.localStorage.setItem(tk,next.token);
        w.localStorage.setItem('korenart_member_v1',JSON.stringify(next.member));
        d.dispatchEvent(new CustomEvent('km:member'));
      }
    }catch(_){}finally{
      clearTimeout(stop);
      if(epoch===mailEpoch){sending=false;refresh();}
    }
  }
  async function verifyAddress(){
    const session=token();
    if(!session || session!==owner || sending || busy || access!=='verify' || Date.now()<sentUntil)return;
    const epoch=++mailEpoch;
    const valid=()=>epoch===mailEpoch && token()===session && owner===session && access==='verify';
    const ctrl=new AbortController(), stop=setTimeout(()=>ctrl.abort(),12000);
    async function memberCall(fields){
      const r=await fetch(new URL('/api/member',api).href,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,lang})});
      const j=await r.json();
      if(!r.ok || j.ok!==true)throw Error();
      return j.data||j;
    }
    sending=true;mail=help[7];render();
    try{
      const me=await memberCall({action:'me',token:session});
      if(!valid())return;
      if(!me.member?.email)throw Error();
      const result=await memberCall({action:'request_magic_link',email:me.member.email});
      if(!valid())return;
      if(!result.throttled && !result.email_sent)throw Error();
      sentUntil=Date.now()+60000;
      mail=result.throttled?help[6]:help[2];
      setTimeout(()=>{if(valid()&&dialog?.open)render();},60100);
    }catch(_){if(valid())mail=help[5];}
    finally{clearTimeout(stop);if(epoch===mailEpoch){sending=false;render();}}
  }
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
    render();dialog.scrollTop=0;
  }
  function start(pack,sender) {
    if(!domestic)return;
    closePanel(sender);
    choice=pack===20?20:10;
    if(!token()){login(choice);return;}
    if(!signed() || !active || owner!==token()){
      remember(true);
      if(!busy)refresh();
      return;
    }
    remember(false);show();refresh();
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
  function checkout(s) {
    try {
      const u = new URL(s);
      return u.href==='https://www.groble.im/products/Ws6YvT' ? u.href : '';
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
    const css = node('style');
    css.id = 'kp-snacks-style';
    css.textContent = [
      'html body #kphFloat .kphf-panel .kp-snacks-open,html body .kp-snacks-open{display:block;box-sizing:border-box;margin:10px auto 0;width:100%;min-height:46px;padding:9px 12px;border:1.5px solid #a45b27;border-radius:14px;color:#63340e;background:#fff5de;font-family:inherit;font-weight:bold;font-size:16px;line-height:1.45;cursor:pointer;overflow-wrap:anywhere}',
      'body #kp-snacks{box-sizing:border-box;width:min(94vw,420px);max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;border:2px solid #203b57;border-radius:20px;padding:18px;background:white;color:#18344e;box-shadow:0 20px 80px #0b243955;font:inherit;font-size:16px;line-height:1.55;margin:auto;text-align:left;color-scheme:light}',
      '#kp-snacks::backdrop{background:#081c36a6}',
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
      '#kp-snacks .kp-snacks-summary p{margin:4px 0 0;font-size:15px;color:#6a4121}',
      '#kp-snacks button,#kp-snacks a{border:1.5px solid #33536d;border-radius:12px;display:block;box-sizing:border-box;width:100%;min-height:46px;padding:9px 12px;margin:8px 0 0;background:#fff;color:#17334e;text-align:center;cursor:pointer;font:inherit;font-weight:700;white-space:normal;text-decoration:none;overflow-wrap:anywhere}',
      '#kp-snacks .primary{background:#163b5a;color:white}#kp-snacks a{color:#663e0a;background:#ffedc3;border-color:#a96820}',
      '#kp-snacks button:disabled{opacity:.6;cursor:default}#kp-snacks header button{flex:0 0 46px;margin:0;font-size:20px;padding:5px}',
      '#kp-snacks :focus-visible,.kp-snacks-open:focus-visible{outline:3px solid #157091;outline-offset:2px}',
      '#kp-snacks [role=status]{color:#82410d;font-weight:700}#kp-snacks .pet-ok{display:block;margin:12px auto;width:110px;aspect-ratio:1;object-fit:cover;border-radius:50%}'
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
  const attempted = new Set();
  const shown = new Set();
  let meter, fill, number, notice, timer = 0, mounted = false, retryOnly = false;
  function signed() {
    return !!owner && owner === token() && state && amount(state.remaining) &&
      typeof state.pending === 'boolean' && typeof state.ready === 'boolean';
  }
  function ensureDialog() {
    if (dialog) return;
    dialog = node('dialog');
    dialog.id = 'kp-snacks';
    dialog.lang = lang;
    dialog.setAttribute('aria-labelledby', 'kp-snacks-title');
    const header = node('header'), title = node('h2', t[0]);
    title.id = 'kp-snacks-title';
    const close = button('×', 'close');
    close.setAttribute('aria-label', t[11]);
    header.append(title, close);
    const summary = node('div', '', 'kp-snacks-summary');
    if (domestic) summary.append(node('strong', t[1]));
    summary.append(node('p',t[2]));
    meter = node('div', '', 'kp-snacks-meter');
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', t[7]);
    meter.setAttribute('aria-valuemin', '0');
    meter.setAttribute('aria-valuemax', '100');
    fill = node('span');
    number = node('b');
    meter.append(fill, number);
    notice = node('p');
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    body = node('div');
    const cart=node('section','','kp-checkout');
    dialog.append(header, summary, cart, meter, notice, body, node('p', domestic?'열람권은 임시 열람용이에요. 소장과 PDF 다운로드는 포함되지 않아요.':t[3]));
    dialog.addEventListener('close', () => {
      clearTimeout(timer);
      if (opener && opener.isConnected && !dialog.open) opener.focus({preventScroll:true});
    });
    d.body.append(dialog);
  }
  function place() {
    const room = d.getElementById('mealTimer');
    if (panel && !panel.querySelector('.kp-snacks-open') && active) {
      const entry = button(domestic ? '간식 사기 · 간식 주기' : t[0], 'open', 'kp-snacks-open');
      panel.insertBefore(entry, panel.querySelector(':scope > .kps-offer'));
    }
    if (room && !room.parentElement.querySelector('.kp-snacks-open') && active) {
      room.after(button(domestic ? '간식 사기 · 간식 주기' : t[0], 'open', 'kp-snacks-open'));
    }
    if (!active) {
      d.querySelectorAll('.kp-snacks-open').forEach(e => e.remove());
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
    cart.replaceChildren();
    if(token() && !signed() && !access && (busy||!loaded||owner!==token())){body.replaceChildren();dialog.querySelector('.kp-snacks-summary').replaceChildren();meter.hidden=true;notice.hidden=false;notice.textContent='…';return;}
    if(access && !signed()){
      body.replaceChildren();
      dialog.querySelector('.kp-snacks-summary').replaceChildren();
      meter.hidden=true;notice.hidden=false;
      notice.textContent=access==='verify'?(mail||help[0]):access==='expired'?help[3]:help[4];
      if(access==='verify'){
        const send=button(help[1],'verify','primary');
        send.disabled=sending||busy||Date.now()<sentUntil;
        body.append(send);

      }else if(access==='expired')body.append(button(t[9],'login','primary'));
      const retry=button(access==='verify'&&sentUntil&&domestic?'메일 링크를 열었어요 · 구매 계속하기':t[10],'refresh');retry.disabled=busy||sending;body.append(retry);
      return;
    }
    if(!active){
      body.replaceChildren();
      dialog.querySelector('.kp-snacks-summary').replaceChildren();
      meter.hidden=true;notice.hidden=false;notice.textContent=retryOnly?t[14]:t[15];
      body.append(button(t[10], 'refresh'));return;
    }
    const last = d.activeElement && d.activeElement.dataset.snackAction;
    const member = signed(), waiting = member && (state.pending || state.ready);
    const pct = !waiting ? 0 : state.ready ? 100 : amount(state.progress) ? Math.min(100, state.progress) : 0;
    const price=dialog.querySelector('.kp-snacks-summary');
    if (typeof w.KPSnackCard==='function') {
      const plan=!!(member && state.pack_units===20);
      if(plan)choice=20;
      const existing=price.querySelector('.kps-offer');
      if (!existing || existing.dataset.plan!==(plan?'vip':'standard') || existing.dataset.choice!==String(choice)) {
        const card=w.KPSnackCard(lang,{vip:plan,available:domestic,selected:choice,onChoose:function(n){
          choice=plan?20:n;
          render();
          const selected=price.querySelector('[data-pack="'+choice+'"] button');
          if(selected)selected.focus({preventScroll:true});
        },onSubscribe:subscribe});
        card.dataset.choice=String(choice);
        price.replaceChildren(card);
      }
    }
    if(domestic){
      const units=member&&state.pack_units;
      const url=member && [10,20].includes(units) && checkout(state.checkout);
      const upgrade=!!url && !retryOnly && choice===20 && units===10;
      const guide='먼저 구독에 가입해 주세요. 간식은 구독료와 별도로 결제해요.';
      if(!upgrade)cart.append(node('p','간식 1개당 5분 이내에 열람권 1장과 3,000만 냥을 받아요. 구독료와 별도인 1회 결제예요.'));
      if(!member||upgrade)cart.append(node('strong',member?guide:'간식 구매는 이메일 로그인 후 가능해요.'));
      else if(units===20)cart.append(node('strong','구독 혜택 적용 중 · 20개'));
      if(!member){
        cart.append(button('이메일 로그인하고 구매하기','login','primary'));
      } else if(upgrade) {
        const b=button('먼저 구독하고 2배 받기','checkout','primary');
        b.disabled=busy||retryOnly;cart.append(b);
      } else if(url&&!busy&&!retryOnly){
        const link=node('a',(units===20?'구독 회원 · 간식 20개':'일반 회원 · 간식 10개')+' 구매하기 · 2,900원');
        link.dataset.snackAction='checkout';link.href=url;link.target='_blank';
        link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
        link.addEventListener('click',e=>{
          if(busy||retryOnly||!signed()||!active||state.pack_units!==units||url!==checkout(state.checkout)||!link.isConnected){
            e.preventDefault();if(!token())login(choice);else refresh();
          }
        });
        cart.append(link);
      } else {
        const b=button(busy?'회원 혜택 확인 중…':'구매 가능 여부 다시 확인','refresh');
        b.disabled=busy;cart.append(b);
      }
      if(member&&!upgrade){
        cart.append(node('p','로그인한 이메일과 같은 주소로 결제해 주세요. 결제 시 구독 상태로 수량이 정해져요.'));
        cart.append(node('p','구매 후 7일 이내에 모두 미사용한 경우 전액 환불을 요청할 수 있어요.'));
      }
    }
    meter.hidden = !waiting;
    meter.setAttribute('aria-valuenow', String(pct));
    fill.style.transform = 'scaleX(' + (pct / 100) + ')';
    number.textContent = pct + '%';
    if (waiting && dialog.open && d.activeElement?.dataset.snackAction==='feed') meter.scrollIntoView({block:'nearest'});
    if (member) dialog.setAttribute('data-left',String(state.remaining));
    else dialog.removeAttribute('data-left');
    const message = note || (waiting ? t[7] : member ? '' : t[17]);
    if (message !== notice.textContent) notice.textContent = message;
    notice.hidden = !message;
    body.replaceChildren();
    if (!member) {
      if(!domestic)body.append(button(t[9], 'login', 'primary'));
    } else {
      body.append(node('strong', t[4].replace('{n}', String(state.remaining))));
      if (!waiting) {
        const feed = button(t[5], 'feed', 'primary');
        feed.disabled = retryOnly || busy || !state.remaining || !key(state.feed_id);
        body.append(feed);
      } else if (state.ready && key(state.grant_id) && attempted.has(state.grant_id) && !busy) {
        body.append(button(t[6], 'claim', 'primary'));
      }
      if(domestic)body.append(node('p','총 보상은 간식을 모두 사용했을 때 기준이에요. 구독을 해지해도 받은 간식은 남고 다음 구매부터는 10개예요.'));
    }
    const check = button(t[10], 'refresh');
    check.disabled = busy;
    body.append(check);
    if (last) {
      const focus = Array.from(body.querySelectorAll('button')).find(b => b.dataset.snackAction === last && !b.disabled);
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
  function celebrate() {
    const bubble = w.korenPetBubble;
    if (dialog && dialog.open) dialog.close();
    try {
      if (bubble && (!w.KPLife || w.KPLife.state!=='sleep') && !bubble.introActive() && bubble.playIntroFly({force:true,receipt:"ticket_add",eventText:t[12],flyAfterMs:4400})) return;
    } catch (_) {}
    const receipt = node('dialog', '', 'kp-snack-receipt');
    const face = d.querySelector('#kphFloat .kphf-pimg, #kphFloat .kphf-img, #petBox img');
    if (w.KPLife && ['sleep','yield'].includes(w.KPLife.state)) { receipt.dataset.quiet='1'; } else if (face && face.src) {
      const pet = node('img');
      pet.src = face.src;
      pet.alt = '';
      receipt.append(pet);
    } else receipt.append(node('b', '🐶 🎉'));
    const msg = node('p', t[12]);
    msg.setAttribute('role','status');
    const close = node('button', t[11]);
    close.type = 'button';
    function dismiss() {
      if (!receipt.open) return;
      const photo = receipt.querySelector('img');
      if (photo && bubble && bubble.returnHome) bubble.returnHome(photo);
      receipt.close();
    }
    close.onclick = dismiss;
    receipt.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    receipt.append(msg,close);
    receipt.addEventListener('close', () => receipt.remove(), {once:true});
    d.body.append(receipt);
    receipt.showModal();
    setTimeout(dismiss, 4600);
  }
  function schedule() {
    clearTimeout(timer);
    if (!active || !signed() || !dialog || !dialog.open || d.hidden || busy) return;
    if (state.ready) {
      if (key(state.grant_id) && !attempted.has(state.grant_id) && !retryOnly) {
        timer = setTimeout(() => {
          if (dialog.open && !d.hidden && !busy && signed() && state.ready && !attempted.has(state.grant_id)) act('claim');
        }, w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 950);
      }
    } else if (state.pending) timer = setTimeout(() => {
      if (dialog.open && !d.hidden && signed() && !busy) refresh();
    }, 6000);
  }
  async function run(payload) {
    const now = token();
    if (now !== owner) {
      generation++;
      state = null;
      active = false;
      const hadDialog=!!dialog?.open;
      owner=now;
      loaded=false;access='';mail='';sentUntil=0;sending=false;mailEpoch++;
      if(hadDialog){dialog.close();if(now)remember(true);}
      if(!now&&hadDialog)remember(false);
      attempted.clear();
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
    if (payload) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    busy = true;
    if (payload) { note = ''; render(); }
    let receipt = false;
    try {
      const response = await fetch(api, opts);
      const result = await response.json();
      if (version !== generation || now !== token()) return;
      const error = result && result.error && (result.error.code || result.error);
      if (error === 'balance_cap') {
        note = t[13];
        return;
      }
      if ((response.status===401||response.status===403)&&now){
        state=null;active=true;note='';retryOnly=false;
        access=error==='verify_email'?'verify':response.status===401?'expired':'retry';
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
      if (s.enabled !== true) {
        state = null;
        active = false;
        return;
      }
      if(now&&(!amount(s.remaining)||typeof s.pending!=='boolean'||typeof s.ready!=='boolean')){
        state=null;active=true;access='retry';retryOnly=true;return;
      }
      mail='';sentUntil=0;
      const settled = state && state.pending && !s.pending && !s.granted;
      state = s;
      w.dispatchEvent(new CustomEvent('kplife:snack',{detail:{pending:!!s.pending,granted:!!s.granted}}));
      if((settled || s.duplicate) && signed() && amount(s.balance_man) && amount(s.free_credits))balances(s);
      active = true;
      note = '';
      retryOnly = false;
      if (payload && payload.action === 'feed') {
        if (s.pending || s.ready) note = t[16] + ' ' + t[7];
      }
      if (payload && payload.action === 'claim' && s.granted === true &&
          !s.duplicate && signed() && amount(s.balance_man) && amount(s.free_credits) && !shown.has(payload.grant_id)) {
        shown.add(payload.grant_id);
        balances(s);
        receipt = true;
      }
    } catch (_) {
      if (version === generation && token()===now) { note=t[14];retryOnly=true;if(now&&!signed()){active=true;access='retry';} }
    } finally {
      clearTimeout(expire);
      if (version === generation) {
        busy = false;
        loaded = true;
        if (token() !== owner) refresh();
        else {
          render();
          d.dispatchEvent(new CustomEvent('kp:snack-plan'));
        if (receipt) celebrate();
        else resumeIfReady();
          schedule();
        }
      }
    }
  }
  function refresh() { return run(null); }
  function act(action, sender) {
    if (action === 'close') { dialog.close(); return; }
    if (action === 'verify') {verifyAddress();return;}
    if (action === 'refresh') {if(access==='verify'&&sentUntil)retryConfirmed();else refresh();return;}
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
      refresh();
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
    if (busy) return;

    if (!signed() || !dialog.open) return;
    if (action === 'feed' && !retryOnly && !state.pending && !state.ready && state.remaining && key(state.feed_id)) {
      run({action:'feed',feed_id:state.feed_id});
    } else if (action === 'claim' && state.ready && key(state.grant_id) && !shown.has(state.grant_id)) {
      attempted.add(state.grant_id);
      run({action:'claim',grant_id:state.grant_id});
    }
  }
  function subscribe() {
    if(dialog&&dialog.open)dialog.close();
    if(w.KORENART_SUB_MODAL && w.KORENART_SUB_MODAL.open) w.KORENART_SUB_MODAL.open();
    else location.assign('/store/'+lang+'/#adfree-sub');
  }
  function watch() {
    const found = d.querySelector('#kphFloat .kphf-panel');
    if (found && panel !== found) {
      panel = found;
      new MutationObserver(() => { if (!panel.hidden) refresh(); }).observe(panel,{attributes:true,attributeFilter:['hidden']});
      if (!panel.hidden) refresh();
    }
    if (d.getElementById('mealTimer') && !loaded) refresh();
    place();
  }
  function boot() {
    if (mounted) return;
    mounted = true;
    style();
    if(saved()){choice=saved();resume=true;}
    watch();
    if(location.hash==='#snack-login'){
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch(_){}
      if(token()){remember(true);refresh();}else login(choice);
    } else if(resume && token())refresh();
    if (!panel) {
      const observer = new MutationObserver(() => {
        const host = d.getElementById('kphFloat');
        if (host) { watch(); if (panel) observer.disconnect(); }
      });
      observer.observe(d.body,{childList:true});
    }
    const visible = () => !!(dialog && dialog.open || panel && !panel.hidden || d.getElementById('mealTimer'));
    function change() { if (visible() || owner !== token()) refresh(); }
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
    w.addEventListener('focus',() => { if (!d.hidden && dialog && dialog.open && !state?.pending && !sending) refresh(); });
    w.addEventListener('online',change);
  }
  w.KPPetSnacks = Object.freeze({refresh,open:start,units:()=>signed()&&active&&!retryOnly?state.pack_units:0});
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})(window, document);
