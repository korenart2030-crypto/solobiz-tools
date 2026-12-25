(function(w,d){
'use strict';
if(w.KInvite)return;
const strings={"ko":["초대한 친구가 이메일로 무료 가입하면 1명당 열람권 3장! 인원 제한 없음","사이트 소개하기","이 책 소개하기","이 게임 소개하기","문자(SMS)","링크 복사","복사했어요","적립하려면 무료 로그인","닫기","초대 코드","카카오톡에 붙여넣어 주세요","초대 코드 입력(선택)"],"en":["Earn 3 reading passes per friend who signs up free by email. No limit!","Share this site","Share this book","Share this game","Text message (SMS)","Copy link","Link copied","Sign in free to earn passes","Close","Invite code","","Invite code (optional)"],"ja":["招待した友だちがメールで無料登録すると、1人につき閲覧券3枚！人数制限なし","サイトを紹介する","この本を紹介する","このゲームを紹介する","メッセージ（SMS）","リンクをコピー","コピーしました","閲覧券を受け取るには無料ログイン","閉じる","招待コード","","招待コード（任意）"],"zh":["好友透過邀請以電子郵件免費註冊，每人送你 3 張閱覽券！人數不限","分享本站","分享這本書","分享這款遊戲","簡訊（SMS）","複製連結","已複製連結","免費登入即可累積閱覽券","關閉","邀請碼","","邀請碼（選填）"],"de":["Für jeden Freund, der sich per E-Mail kostenlos anmeldet, bekommst du 3 Lesepässe. Ohne Limit!","Website teilen","Dieses Buch teilen","Dieses Spiel teilen","SMS","Link kopieren","Link kopiert","Kostenlos anmelden und Lesepässe sammeln","Schließen","Einladungscode","","Einladungscode (optional)"],"fr":["Gagnez 3 pass de lecture par ami qui s’inscrit gratuitement par e-mail. Sans limite !","Partager ce site","Partager ce livre","Partager ce jeu","SMS","Copier le lien","Lien copié","Connectez-vous gratuitement pour gagner des pass","Fermer","Code d’invitation","","Code d’invitation (facultatif)"],"es":["Recibe 3 pases de lectura por cada amigo que se registre gratis por correo. ¡Sin límite!","Compartir este sitio","Compartir este libro","Compartir este juego","Mensaje de texto (SMS)","Copiar enlace","Enlace copiado","Inicia sesión gratis para ganar pases","Cerrar","Código de invitación","","Código de invitación (opcional)"]};
const path=location.pathname,lang=(path.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/)||[])[1]||(d.documentElement.lang||'ko').slice(0,2).toLowerCase();
const t=strings[lang]||strings.ko,base='https://korenart.kr',key='korenart_member_token_v1';
const game=/^\/play\/(ko|en|ja|zh|de|fr|es)\/(index.html)?$/.test(path);
const book=/^\/(store\/p\/[^/]+\/[^/]+\.html|read\/[^/]+\/(index\.html)?)$/.test(path);
function get(k){try{return localStorage.getItem(k)||''}catch(_){return ''}}
function code(x){x=String(x||'').trim().toUpperCase();return /^[A-Z0-9_-]{4,32}$/.test(x)&&x!=='FRIEND'?x:''}
function remember(x){
 const v=code(x);if(!v)return;
 try{localStorage.setItem('korenart_ref_v1',JSON.stringify({code:v,at:Date.now()}));localStorage.setItem('korenart_ref_code_v1',v)}catch(_){}
}
function incoming(){
 try{let r=JSON.parse(get('korenart_ref_v1'));return r&&r.at>Date.now()-2592000000?code(r.code):''}catch(_){return ''}
}
remember(new URL(location.href).searchParams.get('ref'));
function account(){
 if(!get(key))return '';
 try{let m=JSON.parse(get('korenart_member_v1'));return code(m?.referral_code)||code(new URL(m.referral_link).searchParams.get('ref'))}catch(_){return ''}
}
function link(kind,id,ref=account()){
 let url=new URL(base+'/store/'+lang+'/');
 if(kind==='book'&&book)url.pathname=path.replace(/index\.html$/,'');
 if(kind==='game'){url.pathname='/play/'+lang+'/';if(id&&/^[\w-]+$/.test(id))url.hash='game='+id}
 if(ref)url.searchParams.set('ref',ref);
 return url.href
}
const node=(tag,text,cls)=>{const n=d.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n};
function button(kind,caption){const b=node('button',caption||t[kind==='book'?2:kind==='game'?3:1],'ki-action');b.type='button';b.dataset.kiOpen=kind;return b}
let modal;
function close(){if(modal){modal.close();modal.remove();modal=null}}
async function copy(v,status,kakao){
 try{await navigator.clipboard.writeText(v);status.textContent=kakao?t[10]:t[6]}
 catch(_){const field=node('textarea');field.readOnly=true;field.value=v;field.setAttribute('aria-label',t[5]);status.replaceChildren(field);field.select();try{if(d.execCommand('copy'))status.textContent=kakao?t[10]:t[6]}catch(_){}}
}
function open(kind='site',id){
 close();
 const m=modal=node('dialog',null,'ki-modal');m.lang=lang;
 const title=node('h2',t[kind==='book'?2:kind==='game'?3:1]);title.id='ki-heading';m.setAttribute('aria-labelledby',title.id);
 const x=node('button','×','ki-x');x.type='button';x.setAttribute('aria-label',t[8]);x.onclick=close;
 const status=node('div');status.setAttribute('role','status');
 const controls=node('div',null,'ki-options');
 const guide=node('p',t[0]);m.append(x,title,guide,controls,status);
 const session=get(key);
 function paint(ref){
 if(modal!==m)return;controls.replaceChildren();status.replaceChildren();
 let url=link(kind,id,ref),label=kind==='site'?'KORENART':kind==='game'&&id&&w.KP?.games?.[id]?w.KP.t(w.KP.games[id].titleKey):d.querySelector('meta[property="og:title"]')?.content||d.title;
 const payload=label+' '+url,enc=encodeURIComponent;
 const local=lang==='ko'?'카카오톡':lang==='ja'||lang==='zh'?'LINE':'WhatsApp';
 const channels=[[local,lang==='ko'?null:local==='LINE'?'https://line.me/R/share?text='+enc(payload):'https://wa.me/?text='+enc(payload)],['X','https://twitter.com/intent/tweet?text='+enc(label)+'&url='+enc(url)],[t[4],'sms:?body='+enc(payload)],[t[5],null]];
 channels.forEach(([name,href],i)=>{
 const a=node(href?'a':'button',name);if(href){a.href=href;a.rel='noopener noreferrer';if(i!==2)a.target='_blank'}else a.type='button';
 a.onclick=e=>{
 if(get(key)!==session){e.preventDefault();open(kind,id);return}
 if(i===0&&lang==='ko'){
 if(navigator.share)navigator.share({title:label,url}).catch(err=>{if(err.name!=='AbortError')copy(url,status,true)});
 else copy(url,status,true);
 }else if(i===3)copy(url,status,false)
 };controls.append(a)
 });
 if(ref)status.textContent=t[9]+' · '+ref;
 else if(!session){const b=node('button',t[7],'ki-login');b.type='button';b.onclick=()=>{close();if(w.KORENART_MASTER_FRAME?.openAuth)w.KORENART_MASTER_FRAME.openAuth('login');else if(w.KorenartMember?.openFind)w.KorenartMember.openFind();else location.href=base+'/store/'+lang+'/?login=1'};status.append(b)}
 }
 d.body.append(m);m.addEventListener('cancel',e=>{e.preventDefault();close()});m.addEventListener('click',e=>{if(e.target===m&&e.clientX<m.getBoundingClientRect().left)close()});m.showModal();
 const ref=account();paint(ref);
 if(session&&!ref){
 fetch('https://korenart-reviews-api.korenart2030.workers.dev/api/member',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',body:JSON.stringify({action:'me',token:session,lang})}).then(r=>r.json()).then(j=>{const v=code(j.data?.member?.referral_code);if(j.ok&&v&&session===get(key))paint(v)}).catch(()=>{});
 }
}
w.KInvite={open,button,link,remember,incoming,rule:t[0],text:t};
w.addEventListener('storage',e=>{if(!e.key||e.key===key)close()});
d.addEventListener('km:member',()=>{if(modal&&!get(key))close()});
d.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-ki-open],[data-mz-invite-btn],#mz-copy,[data-km-act="copyref"],[data-gate-ref],#mz-gate-offer-friend');
 if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();open(b.dataset.kiOpen||'site',b.dataset.kiGame||w.KP?.cur?.id)
},true);
function boot(){
 const css=node('style');css.textContent=`
 html body .ki-action,html body .ki-modal :is(a,button){display:inline-flex;justify-content:center;align-items:center;box-sizing:border-box;background:#fff;color:#13386f;border:1px solid #c0cee1;border-radius:12px;font:600 16px/1.35 system-ui,sans-serif;min-height:44px;padding:10px 14px;white-space:normal;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
 .ki-row{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;clear:both;margin:14px auto;max-width:100%}
 html body dialog.ki-modal{display:none;text-align:left;font:17px/1.6 system-ui,sans-serif;box-sizing:border-box;max-width:calc(100vw - 24px);width:438px;max-height:90dvh;overflow:auto;padding:22px;border:1px solid #d2deed;border-radius:18px;color:#172c46;background:white;margin:auto;box-shadow:0 14px 60px #1426453d;position:fixed;inset:0;z-index:2147483647}
 html body dialog.ki-modal[open]{display:block}.ki-modal::backdrop{background:#0a1f385c}
 html body .ki-modal h2{margin:0 44px 8px 0;font:bold 22px/1.4 system-ui,sans-serif;color:#143460;text-align:left}
 html body .ki-modal p{font:17px/1.55 system-ui,sans-serif;color:#243d5f;margin:14px 0}
 html body .ki-modal .ki-x{position:absolute;top:12px;right:10px;border:0;font-size:26px}
 .ki-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 html body .ki-modal .ki-options :is(a,button){min-height:56px;background:#f5f8fd;text-align:center}
 html body .ki-modal .ki-options :last-child{background:#103d89;color:#fff}
 .ki-modal [role=status]{margin-top:16px;text-align:center;font-size:16px;overflow-wrap:anywhere}
 html body .ki-modal .ki-login{width:100%}
 #gameview .gv-top .ki-action{flex:0 1 auto;min-width:54px;font-size:13px;line-height:1.1;padding:4px 6px;max-width:110px}
 `;d.head.append(css);
 const row=node('div',null,'ki-row');row.append(button('site'));
 if(book||game){
 const kind=book?'book':'game',top=node('div',null,'ki-row');top.append(button(kind));row.append(button(kind));
 const host=d.querySelector(game?'#hub':'main, #content, #scroll, .wrap, article')||d.body;
 if(host.id==='scroll')host.before(top);else host.prepend(top);
 if(game){
 let bar=d.querySelector('#gameview .gv-top');if(bar)bar.querySelector('#gv-close')?.before(button('game'));
 const id=new URLSearchParams(location.hash.slice(1)).get('game');
 if(id&&/^[\w-]+$/.test(id)){const go=()=>{if(w.KP?.games?.[id])w.KP.openDetail(id)};if(d.readyState==='complete')go();else w.addEventListener('load',go,{once:true})}
 }
 }
 const footer=d.querySelector('body > footer,footer.sitefoot,footer.footer');
 if(footer)footer.before(row);else d.body.append(row);
 if(new URL(location.href).searchParams.get('login')==='1'&&w.KORENART_MASTER_FRAME?.openAuth)w.KORENART_MASTER_FRAME.openAuth('login');
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);