/* ══════════════════════════════════════════════════════════════════════════
   mail.js — 뉴스레터 메일 템플릿 (7개국) + 확인/해지 결과 HTML
   · 외부 이미지·스크립트 0 (스팸 점수·추적 픽셀 0) · 한 파일 인라인 스타일
   · 발신자 표기: 코렌아트 프레스 / KORENART PRESS  ·  주소·사업자 정보 푸터 고정
   · "무료로 보세요" 톤 · 금지 표현(할인·권유 문구) 0
   ══════════════════════════════════════════════════════════════════════════ */

const SITE = 'https://gameok.net';
const BIZ = '코렌아트 프레스 · 043-716-0278 · 청원구 외남로 147, 1층 사무실 102호';

const L = {
  ko: {
    brand: '평생 놀이터',
    subj: '확인 한 번만 눌러 주세요 — 월요일 3줄 소식',
    hello: '안녕하세요, 평생 놀이터의 강아지예요 🐶',
    line1: '이메일 1칸만 주셔서 고마워요. 아래 버튼을 한 번만 눌러 주시면 준비 끝이에요.',
    btn: '확인하고 소식 받기',
    after: '확인하시면 매주 월요일, 딱 3줄만 보내 드려요. 그 이상은 보내지 않아요.',
    ignore: '신청하지 않으셨다면 이 메일은 그냥 지우셔도 돼요. 확인하지 않으면 아무것도 보내지 않아요.',
    unsub: '해지',
    unsubNote: '언제든 1초 해지',
    topics: '관심 분야',
    digestSubj: '월요일 3줄 소식이에요',
    digestLead: '이번 주, 이 3가지만 보세요.',
    digestFoot: '더 보고 싶으시면 평생 놀이터에서 무료로 보세요.',
    go: '평생 놀이터로 가기',
    pages: {
      ok: { t: '확인 완료!', b: '이제 매주 월요일 3줄 소식 보내 드릴게요. 고마워요 🐶', x: '언제든 1초 해지' },
      already: { t: '이미 확인됐어요', b: '이미 구독 중이에요. 월요일에 만나요 🐶' },
      bad: { t: '링크를 확인할 수 없어요', b: '주소가 잘렸거나 이미 처리된 링크예요. 평생 놀이터에서 다시 신청할 수 있어요.' },
      expired: { t: '확인 시간이 지났어요', b: '확인 링크는 48시간 동안만 쓸 수 있어요. 다시 신청해 주시면 새 링크를 보내 드려요.' },
      unsub: { t: '이미 해지된 주소예요', b: '이 주소로는 더 보내지 않아요.' },
      unsubbed: { t: '해지 완료', b: '이제 보내지 않을게요. 다시 받고 싶으시면 같은 이메일로 언제든 신청하세요 🐶' }
    }
  },
  en: {
    brand: 'Playground for Life',
    subj: 'One tap to confirm — three lines every Monday',
    hello: 'Hello, this is the little dog from the playground 🐶',
    line1: 'Thank you for the one email box. Press the button once and we are set.',
    btn: 'Confirm and get the news',
    after: 'After confirming, three lines arrive every Monday. Nothing more than that.',
    ignore: 'If you did not sign up, just delete this mail. Without confirming, nothing is sent.',
    unsub: 'Unsubscribe',
    unsubNote: 'Unsubscribe in one second, anytime',
    topics: 'Topics',
    digestSubj: 'Your three lines for Monday',
    digestLead: 'This week, just these three.',
    digestFoot: 'Want more? Everything is free at the playground.',
    go: 'Go to the playground',
    pages: {
      ok: { t: 'Confirmed!', b: 'Three lines will arrive every Monday. Thank you 🐶', x: 'Unsubscribe in one second' },
      already: { t: 'Already confirmed', b: 'You are subscribed. See you Monday 🐶' },
      bad: { t: 'We cannot read this link', b: 'The address was cut or already used. You can sign up again on the playground.' },
      expired: { t: 'This link has expired', b: 'Confirmation links last 48 hours. Sign up again and we will send a new one.' },
      unsub: { t: 'This address is unsubscribed', b: 'We will not send anything here.' },
      unsubbed: { t: 'Unsubscribed', b: 'Nothing more will arrive. Sign up again with the same email whenever you like 🐶' }
    }
  },
  ja: {
    brand: 'ずっと遊べる広場',
    subj: '確認を1回押してください — 月曜の3行ニュース',
    hello: 'こんにちは、広場の子犬です 🐶',
    line1: 'メール1行をありがとうございます。下のボタンを1回押せば準備完了です。',
    btn: '確認して受け取る',
    after: '確認すると、毎週月曜に3行だけお届けします。それ以上は送りません。',
    ignore: 'お心当たりがなければ、このメールは削除して大丈夫です。確認しなければ何も送りません。',
    unsub: '解除',
    unsubNote: 'いつでも1秒で解除',
    topics: '興味のある分野',
    digestSubj: '月曜の3行ニュースです',
    digestLead: '今週はこの3つだけ見てください。',
    digestFoot: 'もっと見たいときは、広場で無料でどうぞ。',
    go: '広場へ行く',
    pages: {
      ok: { t: '確認できました！', b: '毎週月曜に3行のお知らせをお届けします。ありがとう 🐶', x: 'いつでも1秒で解除' },
      already: { t: 'すでに確認済みです', b: 'すでに登録されています。月曜にまたお会いしましょう 🐶' },
      bad: { t: 'リンクを確認できません', b: 'アドレスが途中で切れたか、すでに使われたリンクです。広場からもう一度お申し込みください。' },
      expired: { t: '確認の期限が切れました', b: '確認リンクは48時間だけ有効です。もう一度お申し込みいただければ新しいリンクをお送りします。' },
      unsub: { t: '解除済みのアドレスです', b: 'このアドレスにはもう送りません。' },
      unsubbed: { t: '解除しました', b: 'もう送りません。また受け取りたいときは同じメールでいつでもどうぞ 🐶' }
    }
  },
  zh: {
    brand: '一生遊樂園',
    subj: '按一次確認就好 — 週一三行消息',
    hello: '你好，我是遊樂園的小狗 🐶',
    line1: '謝謝你給了一個電子郵件欄位。按一下下面的按鈕就完成了。',
    btn: '確認並接收消息',
    after: '確認之後，每週一都只送三行。不會再多。',
    ignore: '如果不是你本人申請，直接刪掉這封信就好。沒有確認，我們不會寄任何東西。',
    unsub: '退訂',
    unsubNote: '隨時一秒退訂',
    topics: '感興趣的領域',
    digestSubj: '本週一的三行消息',
    digestLead: '這週只要看這三個。',
    digestFoot: '想看更多，遊樂園裡全部免費。',
    go: '前往遊樂園',
    pages: {
      ok: { t: '確認完成！', b: '之後每週一送上三行消息，謝謝你 🐶', x: '隨時一秒退訂' },
      already: { t: '已經確認過了', b: '你已經訂閱了，週一見 🐶' },
      bad: { t: '無法讀取這個連結', b: '網址被截斷，或這個連結已經用過了。可以在遊樂園重新申請。' },
      expired: { t: '確認時間已過', b: '確認連結只有 48 小時有效。重新申請後，我們會再寄一封新的。' },
      unsub: { t: '這個信箱已退訂', b: '不會再寄到這個信箱。' },
      unsubbed: { t: '已退訂', b: '不會再寄了。想再接收，隨時用同一個電子郵件申請就好 🐶' }
    }
  },
  de: {
    brand: 'Spielplatz fürs Leben',
    subj: 'Einmal bestätigen — drei Zeilen jeden Montag',
    hello: 'Hallo, hier ist der kleine Hund vom Spielplatz 🐶',
    line1: 'Danke für das eine E-Mail-Feld. Einmal auf den Knopf tippen, dann sind wir fertig.',
    btn: 'Bestätigen und News erhalten',
    after: 'Nach der Bestätigung kommen montags drei Zeilen. Mehr nicht.',
    ignore: 'Wenn du dich nicht angemeldet hast, lösche diese Mail einfach. Ohne Bestätigung senden wir nichts.',
    unsub: 'Abbestellen',
    unsubNote: 'Jederzeit in einer Sekunde abbestellbar',
    topics: 'Themen',
    digestSubj: 'Deine drei Zeilen für Montag',
    digestLead: 'Diese Woche nur diese drei.',
    digestFoot: 'Mehr? Auf dem Spielplatz ist alles gratis.',
    go: 'Zum Spielplatz',
    pages: {
      ok: { t: 'Bestätigt!', b: 'Jeden Montag kommen drei Zeilen. Danke 🐶', x: 'Jederzeit in einer Sekunde abbestellbar' },
      already: { t: 'Schon bestätigt', b: 'Du bist angemeldet. Bis Montag 🐶' },
      bad: { t: 'Link nicht lesbar', b: 'Die Adresse war abgeschnitten oder ist schon benutzt. Auf dem Spielplatz kannst du dich neu anmelden.' },
      expired: { t: 'Der Link ist abgelaufen', b: 'Bestätigungslinks gelten 48 Stunden. Melde dich neu an, dann kommt ein neuer Link.' },
      unsub: { t: 'Diese Adresse ist abgemeldet', b: 'Hier senden wir nichts mehr.' },
      unsubbed: { t: 'Abgemeldet', b: 'Nichts kommt mehr. Wenn du wieder möchtest, melde dich einfach mit derselben E-Mail an 🐶' }
    }
  },
  fr: {
    brand: 'Le terrain de jeu pour la vie',
    subj: 'Un appui pour confirmer — trois lignes chaque lundi',
    hello: 'Bonjour, c’est le petit chien du terrain de jeu 🐶',
    line1: 'Merci pour la case e-mail. Un seul appui sur le bouton et c’est prêt.',
    btn: 'Confirmer et recevoir les nouvelles',
    after: 'Après confirmation, trois lignes chaque lundi. Rien de plus.',
    ignore: 'Si vous n’avez rien demandé, supprimez simplement ce message. Sans confirmation, nous n’envoyons rien.',
    unsub: 'Se désinscrire',
    unsubNote: 'Désinscription en une seconde, à tout moment',
    topics: 'Thèmes',
    digestSubj: 'Vos trois lignes du lundi',
    digestLead: 'Cette semaine, seulement ces trois.',
    digestFoot: 'Envie de plus ? Tout est gratuit sur le terrain de jeu.',
    go: 'Aller au terrain de jeu',
    pages: {
      ok: { t: 'Confirmé !', b: 'Trois lignes arriveront chaque lundi. Merci 🐶', x: 'Désinscription en une seconde' },
      already: { t: 'Déjà confirmé', b: 'Vous êtes inscrit. À lundi 🐶' },
      bad: { t: 'Lien illisible', b: 'L’adresse a été coupée ou le lien a déjà servi. Vous pouvez vous réinscrire sur le terrain de jeu.' },
      expired: { t: 'Ce lien a expiré', b: 'Les liens de confirmation durent 48 heures. Réinscrivez-vous et nous en enverrons un nouveau.' },
      unsub: { t: 'Adresse désinscrite', b: 'Nous n’envoyons plus rien ici.' },
      unsubbed: { t: 'Désinscription faite', b: 'Plus rien n’arrivera. Pour revenir, réinscrivez la même adresse quand vous voulez 🐶' }
    }
  },
  es: {
    brand: 'El parque para toda la vida',
    subj: 'Un toque para confirmar — tres líneas cada lunes',
    hello: 'Hola, soy el perrito del parque 🐶',
    line1: 'Gracias por el hueco del correo. Pulsa el botón una vez y ya está.',
    btn: 'Confirmar y recibir las noticias',
    after: 'Al confirmar, tres líneas cada lunes. Nada más.',
    ignore: 'Si no lo pediste, borra este correo sin más. Sin confirmar, no enviamos nada.',
    unsub: 'Darse de baja',
    unsubNote: 'Baja en un segundo, cuando quieras',
    topics: 'Temas',
    digestSubj: 'Tus tres líneas del lunes',
    digestLead: 'Esta semana, solo estas tres.',
    digestFoot: '¿Quieres más? En el parque todo es gratis.',
    go: 'Ir al parque',
    pages: {
      ok: { t: '¡Confirmado!', b: 'Tres líneas cada lunes. Gracias 🐶', x: 'Baja en un segundo' },
      already: { t: 'Ya estaba confirmado', b: 'Estás suscrito. Nos vemos el lunes 🐶' },
      bad: { t: 'No podemos leer este enlace', b: 'La dirección se cortó o el enlace ya se usó. Puedes apuntarte otra vez en el parque.' },
      expired: { t: 'El enlace caducó', b: 'Los enlaces de confirmación duran 48 horas. Apúntate otra vez y te enviamos uno nuevo.' },
      unsub: { t: 'Este correo está dado de baja', b: 'Aquí no enviamos nada más.' },
      unsubbed: { t: 'Baja hecha', b: 'No llegará nada más. Si quieres volver, apunta el mismo correo cuando quieras 🐶' }
    }
  }
};

const TOPIC_LABEL = {
  ko: { grants: '지원금·세금', study: '자격증·공부', games: '게임·퍼즐', life: '건강·운세', biz: '사업·부업' },
  en: { grants: 'Grants & tax', study: 'Certificates & study', games: 'Games & puzzles', life: 'Health & fortune', biz: 'Business & side income' },
  ja: { grants: '補助金・税金', study: '資格・勉強', games: 'ゲーム・パズル', life: '健康・占い', biz: '仕事・副業' },
  zh: { grants: '補助與稅務', study: '證照與學習', games: '遊戲與解謎', life: '健康與運勢', biz: '生意與副業' },
  de: { grants: 'Zuschüsse & Steuern', study: 'Abschlüsse & Lernen', games: 'Spiele & Rätsel', life: 'Gesundheit & Horoskop', biz: 'Business & Nebenjob' },
  fr: { grants: 'Aides & impôts', study: 'Diplômes & études', games: 'Jeux & énigmes', life: 'Santé & astro', biz: 'Business & compléments' },
  es: { grants: 'Ayudas e impuestos', study: 'Certificados y estudio', games: 'Juegos y puzles', life: 'Salud y fortuna', biz: 'Negocio y extras' }
};

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function t(lang) { return L[lang] || L.ko; }
function topicLine(lang, topics) {
  const arr = Array.isArray(topics) ? topics.filter((x) => (TOPIC_LABEL[lang] || TOPIC_LABEL.ko)[x]) : [];
  if (!arr.length) return '';
  const map = TOPIC_LABEL[lang] || TOPIC_LABEL.ko;
  return arr.map((x) => map[x]).join(' · ');
}

function shell(lang, bodyHtml, footerHtml) {
  return `<!doctype html><html lang="${esc(lang === 'zh' ? 'zh-Hant' : lang)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${esc(t(lang).brand)}</title></head>
<body style="margin:0;padding:0;background:#F6ECD8;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(t(lang).line1)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6ECD8;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid #E7DCC4;border-radius:16px;">
<tr><td style="padding:22px 22px 6px;font:900 17px/1.35 -apple-system,'Segoe UI',Roboto,'Malgun Gothic',sans-serif;color:#0F172A;">
🐶 ${esc(t(lang).brand)}
</td></tr>
<tr><td style="padding:0 22px 22px;font:400 15px/1.65 -apple-system,'Segoe UI',Roboto,'Malgun Gothic',sans-serif;color:#243044;">
${bodyHtml}
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
<tr><td style="padding:14px 22px 0;font:400 11.5px/1.6 -apple-system,'Segoe UI',Roboto,sans-serif;color:#6B7280;text-align:center;">
${footerHtml}
</td></tr></table>
</td></tr></table>
</body></html>`;
}

export function confirmMail({ lang, confirmUrl, unsubUrl, email, topics }) {
  const x = t(lang);
  const tl = topicLine(lang, topics);
  const body = `
<p style="margin:0 0 10px;font-weight:700;">${esc(x.hello)}</p>
<p style="margin:0 0 16px;">${esc(x.line1)}</p>
<p style="margin:0 0 18px;text-align:center;">
<a href="${esc(confirmUrl)}" style="display:inline-block;background:#10368B;color:#FFFFFF;text-decoration:none;font-weight:900;font-size:16px;padding:14px 22px;border-radius:12px;">${esc(x.btn)}</a>
</p>
<p style="margin:0 0 10px;">${esc(x.after)}</p>
${tl ? `<p style="margin:0 0 10px;color:#475569;font-size:13px;">${esc(x.topics)}: ${esc(tl)}</p>` : ''}
<p style="margin:0;color:#6B7280;font-size:12.5px;">${esc(x.ignore)}</p>
<p style="margin:14px 0 0;font-size:11.5px;color:#9CA3AF;word-break:break-all;">${esc(email)}</p>`;
  const footer = `${esc(x.unsubNote)} · <a href="${esc(unsubUrl)}" style="color:#6B7280;">${esc(x.unsub)}</a><br>${esc(BIZ)}`;
  const text = [x.hello, '', x.line1, '', `${x.btn}: ${confirmUrl}`, '', x.after, x.ignore, '', `${x.unsub}: ${unsubUrl}`, BIZ].join('\n');
  return { subject: `[${x.brand}] ${x.subj}`, html: shell(lang, body, footer), text };
}

export function digestMail({ lang, lines, unsubUrl, topics }) {
  const x = t(lang);
  const tl = topicLine(lang, topics);
  const items = lines.map((s, i) => `<li style="margin:0 0 10px;">${esc(s)}</li>`).join('');
  const body = `
<p style="margin:0 0 12px;font-weight:700;">${esc(x.digestLead)}</p>
<ol style="margin:0 0 16px;padding-left:20px;">${items}</ol>
<p style="margin:0 0 18px;">
<a href="${esc(SITE)}" style="display:inline-block;background:#10368B;color:#FFFFFF;text-decoration:none;font-weight:900;font-size:15px;padding:12px 20px;border-radius:12px;">${esc(x.go)}</a>
</p>
${tl ? `<p style="margin:0 0 8px;color:#475569;font-size:12.5px;">${esc(x.topics)}: ${esc(tl)}</p>` : ''}
<p style="margin:0;color:#6B7280;font-size:12.5px;">${esc(x.digestFoot)}</p>`;
  const footer = `${esc(x.unsubNote)} · <a href="${esc(unsubUrl)}" style="color:#6B7280;">${esc(x.unsub)}</a><br>${esc(BIZ)}`;
  const text = [x.digestLead, '', ...lines.map((s, i) => `${i + 1}. ${s}`), '', `${x.go}: ${SITE}`, '', `${x.unsub}: ${unsubUrl}`, BIZ].join('\n');
  return { subject: `[${x.brand}] ${x.digestSubj}`, html: shell(lang, body, footer), text };
}

const PAGE_CSS = `body{margin:0;background:#F6ECD8;font:400 16px/1.6 -apple-system,'Segoe UI',Roboto,'Malgun Gothic',sans-serif;color:#243044}
.w{max-width:520px;margin:0 auto;padding:40px 20px}
.c{background:#fff;border:1px solid #E7DCC4;border-radius:18px;padding:26px 22px;text-align:center}
.d{font-size:42px;line-height:1}
h1{font-size:20px;margin:12px 0 8px}
p{margin:0 0 16px;color:#475569;font-size:14.5px}
a.g{display:inline-block;background:#10368B;color:#fff;text-decoration:none;font-weight:900;font-size:15px;padding:13px 20px;border-radius:12px}
small{display:block;margin-top:14px;color:#6B7280;font-size:12.5px}
a{color:#10368B}`;

export function page(lang, kind, opts = {}) {
  const x = t(lang);
  const p = (x.pages && x.pages[kind]) || x.pages.bad;
  const icon = kind === 'ok' || kind === 'already' ? '🐶' : kind === 'unsubbed' || kind === 'unsub' ? '👋' : '📭';
  const unsub = opts.unsubUrl
    ? `<small>${esc(p.x || x.unsubNote)} · <a href="${esc(opts.unsubUrl)}" style="color:#6B7280;">${esc(x.unsub)}</a></small>`
    : `<small>${esc(BIZ)}</small>`;
  return `<!doctype html><html lang="${esc(lang === 'zh' ? 'zh-Hant' : lang)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(p.t)} · ${esc(x.brand)}</title><style>${PAGE_CSS}</style></head>
<body><div class="w"><div class="c">
<div class="d">${icon}</div><h1>${esc(p.t)}</h1><p>${esc(p.b)}</p>
<a class="g" href="${esc(SITE)}">${esc(x.go)}</a>
${unsub}
</div></div></body></html>`;
}
