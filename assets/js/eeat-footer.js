/* PR #103H — E-E-A-T common footer injector ("1곳 주입": one shared script).
 * Adds business information + about/contact/privacy/terms/legal links to
 * pages that lack them (read/ 619p, store/guides 79p).
 * Language is taken from <html lang>. Idempotent: runs once per page.
 * No cookies, no network, no storage. */
(function () {
  'use strict';
  if (window.__kpEeatFooter) return;
  window.__kpEeatFooter = 1;

  function lang() {
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (/^(ko|kr)/.test(l)) return 'ko';
    if (/^ja/.test(l)) return 'ja';
    if (/^zh/.test(l)) return 'zh';
    if (/^de/.test(l)) return 'de';
    if (/^fr/.test(l)) return 'fr';
    if (/^es/.test(l)) return 'es';
    return 'en';
  }

  var T = {
    ko: {
      links: [['about', '/about/ko/', '운영자 소개'], ['contact', '/contact/ko/', '문의·정정'], ['privacy', '/privacy.html#ko', '개인정보 처리방침'], ['terms', '/terms.html#ko', '이용약관'], ['legal', '/store/ko/legal/', '사업자 정보·환불 안내']],
      biz: '사업자 정보 · 상호: 코렌아트 (KORENART PRESS) · 대표자: 송중화 · 사업자등록번호: 813-29-00033 · 통신판매업 신고번호: 2016-충북청주-0141 · 사업장 소재지: 충청북도 청주시 청원구 외남로 147, 1층 사무실 102호(외평동) · 이메일: help@korenart.kr · 호스팅: Cloudflare, Inc. · 전화: 043-716-0278',
      note: '이 페이지의 내용은 일반적인 정보이며, 세금·법률·의료·투자에 관한 최종 판단과 책임은 독자에게 있습니다. 모든 글에는 확인 기준일과 참고 자료를 밝힙니다.'
    },
    en: {
      links: [['about', '/about/en/', 'About the operator'], ['contact', '/contact/en/', 'Contact & corrections'], ['privacy', '/privacy.html#en', 'Privacy Policy'], ['terms', '/terms.html#en', 'Terms of Service'], ['legal', '/store/en/legal/', 'Business information & refunds']],
      biz: 'Business information · Trade name: Korenart (KORENART PRESS) · Representative: Song Junghwa · Business registration no.: 813-29-00033 · Mail-order sales registration no.: 2016-충북청주-0141 · Address: 147 Oenam-ro, 1F Room 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, Republic of Korea · Email: help@korenart.kr · Hosting: Cloudflare, Inc. · Phone: +82-43-716-0278',
      note: 'This page is general information; final judgement and responsibility for tax, legal, medical and investment matters rest with the reader. Every article states its verification date and sources.'
    },
    ja: {
      links: [['about', '/about/ja/', '運営者について'], ['contact', '/contact/ja/', 'お問い合わせ・訂正'], ['privacy', '/privacy.html#ja', 'プライバシーポリシー'], ['terms', '/terms.html#ja', '利用規約'], ['legal', '/store/ja/legal/', '事業者情報・返金のご案内']],
      biz: '事業者情報 · 商号: コレンアート（KORENART PRESS） · 代表者: ソン・ジュンファ（송중화） · 事業者登録番号: 813-29-00033 · 通信販売業届出番号: 2016-충북청주-0141 · 所在地: 大韓民国 忠清北道清州市清原区外南路147 1階 事務室102号（外坪洞） · メール: help@korenart.kr · ホスティング: Cloudflare, Inc. · 電話: +82-43-716-0278',
      note: 'このページの内容は一般情報であり、税務・法律・医療・投資に関する最終的な判断と責任は読者ご自身にあります。すべての記事に確認基準日と参考資料を明記しています。'
    },
    zh: {
      links: [['about', '/about/zh/', '關於營運者'], ['contact', '/contact/zh/', '聯絡與更正'], ['privacy', '/privacy.html#zh', '隱私權政策'], ['terms', '/terms.html#zh', '服務條款'], ['legal', '/store/zh/legal/', '事業者資訊與退款說明']],
      biz: '事業者資訊 · 商號: KORENART PRESS · 代表人: Song Junghwa · 商業登記號碼: 813-29-00033 · 通信販售業申報號碼: 2016-충북청주-0141 · 地址: 大韓民國 忠清北道清州市清原區外南路147 1樓 102號（外坪洞） · 電子郵件: help@korenart.kr · 主機服務商: Cloudflare, Inc. · 電話: +82-43-716-0278',
      note: '本頁內容是一般資訊，關於稅務、法律、醫療與投資的最終判斷與責任在讀者本人。每篇文章都標明查核基準日與參考資料。'
    },
    de: {
      links: [['about', '/about/de/', 'Über den Betreiber'], ['contact', '/contact/de/', 'Kontakt & Korrekturen'], ['privacy', '/privacy.html#de', 'Datenschutz'], ['terms', '/terms.html#de', 'Nutzungsbedingungen'], ['legal', '/store/de/legal/', 'Impressum & Erstattungen']],
      biz: 'Impressum · Handelsname: Korenart (KORENART PRESS) · Verantwortlich: Song Junghwa · Gewerbenummer: 813-29-00033 · Versandhandel-Registrierung: 2016-충북청주-0141 · Anschrift: 147 Oenam-ro, 1F Raum 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, Republik Korea · E-Mail: help@korenart.kr · Hosting: Cloudflare, Inc. · Telefon: +82-43-716-0278',
      note: 'Diese Seite ist eine allgemeine Information; die endgültige Beurteilung und Verantwortung für Steuer-, Rechts-, Medizin- und Anlagefragen liegt beim Leser. Jeder Artikel nennt Prüfdatum und Quellen.'
    },
    fr: {
      links: [['about', '/about/fr/', "À propos de l'éditeur"], ['contact', '/contact/fr/', 'Contact & corrections'], ['privacy', '/privacy.html#fr', 'Confidentialité'], ['terms', '/terms.html#fr', "Conditions d'utilisation"], ['legal', '/store/fr/legal/', 'Mentions légales & remboursements']],
      biz: "Mentions légales · Nom commercial : Korenart (KORENART PRESS) · Responsable : Song Junghwa · N° d'immatriculation : 813-29-00033 · Enregistrement vente par correspondance : 2016-충북청주-0141 · Adresse : 147 Oenam-ro, 1F Bureau 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, République de Corée · E-mail : help@korenart.kr · Hébergement : Cloudflare, Inc. · Téléphone: +82-43-716-0278",
      note: "Cette page est une information générale ; l'appréciation finale et la responsabilité en matière fiscale, juridique, médicale et d'investissement incombent au lecteur. Chaque article indique sa date de vérification et ses sources."
    },
    es: {
      links: [['about', '/about/es/', 'Sobre el operador'], ['contact', '/contact/es/', 'Contacto y correcciones'], ['privacy', '/privacy.html#es', 'Privacidad'], ['terms', '/terms.html#es', 'Condiciones de servicio'], ['legal', '/store/es/legal/', 'Aviso legal y reembolsos']],
      biz: 'Aviso legal · Nombre comercial: Korenart (KORENART PRESS) · Responsable: Song Junghwa · Número de registro: 813-29-00033 · Registro de venta a distancia: 2016-충북청주-0141 · Dirección: 147 Oenam-ro, 1F Oficina 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, República de Corea · Correo: help@korenart.kr · Alojamiento: Cloudflare, Inc. · Teléfono: +82-43-716-0278',
      note: 'Esta página es información general; el juicio final y la responsabilidad en materia fiscal, legal, médica y de inversión corresponden al lector. Cada artículo indica su fecha de verificación y sus fuentes.'
    }
  };

  function build() {
    if (document.getElementById('kp-eeat-foot')) return;
    var L = lang();
    var t = T[L] || T.en;
    var style = document.getElementById('kp-eeat-foot-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'kp-eeat-foot-css';
      style.textContent = '.kp-eeat-foot{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans KR","Noto Sans JP","Noto Sans TC",sans-serif;font-size:12.5px;line-height:1.7;color:#8b93a1;background:transparent;padding:18px 16px 26px;text-align:center;border-top:1px solid rgba(255,255,255,.08)}' +
        '.kp-eeat-foot a{color:#9fb4cc;text-decoration:underline;margin:0 5px;white-space:nowrap}' +
        '.kp-eeat-foot p{margin:4px 0;max-width:920px;margin-left:auto;margin-right:auto}' +
        'html.kp-white-skin .kp-eeat-foot,html[data-kp-white] .kp-eeat-foot{color:#667085;border-top-color:#e5e7eb}' +
        'html.kp-white-skin .kp-eeat-foot a{color:#0b6bcb}';
      (document.head || document.documentElement).appendChild(style);
    }
    var f = document.createElement('footer');
    f.id = 'kp-eeat-foot';
    f.className = 'kp-eeat-foot';
    f.setAttribute('role', 'contentinfo');
    var linkHtml = '<p>' + t.links.map(function (x) {
      return '<a href="' + x[1] + '" data-eeat="' + x[0] + '">' + x[2] + '</a>';
    }).join(' · ') + '</p>';
    var p1 = document.createElement('p'); p1.textContent = t.biz;
    var p2 = document.createElement('p'); p2.textContent = t.note;
    var p3 = document.createElement('p'); p3.innerHTML = linkHtml;
    f.appendChild(p1); f.appendChild(p2); f.appendChild(p3);
    (document.body || document.documentElement).appendChild(f);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
