/*!
 * kp-trust-card.js — Wave 15.3 · AI 정밀 인생 상담 「4기둥 신뢰 문구」 미니 안내 (7개국)
 * 2026-12-25 · 문구는 data/ai_trust_copy_7lang.json components 에서 동결(랜덤 0).
 * · 새 팝업 0 · 새 링크는 같은 언어 상대경로(consult/) 또는 https://korenart.kr/play/fortune/{lang}/consult/
 * · 내부 모델명 · 사람인 척 · 보장 문구 · 가짜 수치 0
 */
(function (g) {
  'use strict';
  var D = {"version":"2026-12-25-w153","langs":["ko","en","ja","zh","de","fr","es"],"naming":{"ko":"AI 정밀 인생 상담","en":"AI Life Guide","ja":"AI 精密 人生相談","zh":"AI 精密人生諮詢","de":"KI-Lebensberatung","fr":"Conseil IA Vie & Avenir","es":"Guía IA de Vida"},"prefix":{"ko":"더 깊은 분석은 자체 ","en":"Go deeper with ","ja":"もっと深い解釈は ","zh":"更深入的解讀，交給 ","de":"Tiefer eintauchen mit der ","fr":"Aller plus loin avec le ","es":"Profundiza con la "},"consultHref":{"ko":"https://korenart.kr/play/fortune/ko/consult/","en":"https://korenart.kr/play/fortune/en/consult/","ja":"https://korenart.kr/play/fortune/ja/consult/","zh":"https://korenart.kr/play/fortune/zh/consult/","de":"https://korenart.kr/play/fortune/de/consult/","fr":"https://korenart.kr/play/fortune/fr/consult/","es":"https://korenart.kr/play/fortune/es/consult/"},"copy":{"ko":{"trust_line_mini":"정통 명리·타로 공식 × 방대한 해석 데이터 교차 분석 — 사람이 아닌 AI가 답합니다","compare_short":"현지 전화 상담(15분) 약 33,000원 → ₩2,900 (약 91% 저렴)","compare_note":"현지 공개 평균가 기준 참고 (업체·상담사·시간에 따라 상이)","honest_short":"사람 상담사가 아닌 AI가 답변합니다 — 정통 공식과 데이터로 빠짐없이 계산합니다.","engine_chip":"OpenAI API 기반 · 일반 채팅 AI와 달리 원국·대운 자동 계산","hub_footer_line":"사람 상담사가 아닌 AI가 답합니다 · OpenAI API · ₩2,900 · 총 5회","cta_link":"AI 정밀 인생 상담 보러 가기 →","hero_title":"🔮 AI 정밀 인생 상담","promo_badge":"🔮 AI 정밀 인생 상담 · 추천","promo_more":"₩2,900 · 총 5회 · 음성 1회 최대 5분 · 72시간 · A4/PDF 평생 소장 (광고 0%)","cta_start":"상담 시작하기 — ₩2,900","hero_subtitle":"사주·타로·꿈·고민 종합 분석","hub_desc":"₩2,900 · 총 5회 · 질문 1회당 음성 최대 5분 · 72시간 유지 · A4 인쇄/PDF 평생 소장 (광고 0%)"},"en":{"trust_line_mini":"Traditional astrology & tarot formulas × a large body of interpretive data — answered by AI, not a person","compare_short":"Local phone reading (20 min) ≈ $60 → $2.99 (approx. 95% less)","compare_note":"Based on local published average prices for reference only (varies by provider, reader and time)","honest_short":"Answered by AI, not a human counsellor — calculated thoroughly with traditional formulas and data.","engine_chip":"Built on OpenAI API · auto-calculates your chart & transits, unlike a generic chat AI","hub_footer_line":"Answered by AI, not a human · OpenAI API · $2.99 · 7 questions","cta_link":"Open the AI Life Guide →","hero_title":"🔮 AI Life Guide","promo_badge":"🔮 AI Life Guide · Recommended","promo_more":"$2.99 · 7 questions · up to 5 min voice per question · 72 hours · A4/PDF kept for life (0% ads)","cta_start":"Start the consultation — $2.99","hero_subtitle":"Astrology, tarot, career & life insights","hub_desc":"$2.99 · 7 questions · up to 5 min voice per question · 72 hours · A4 print/PDF kept for life (0% ads)"},"ja":{"trust_line_mini":"四柱推命・タロットの公式 × 豊富な鑑定データを交差分析 — 人ではなく AI がお答えします","compare_short":"電話占い（20分）約 ¥6,000 → ¥390（約93%お得）","compare_note":"現地の公開平均価格による参考値です（業者・占い師・時間により異なります）","honest_short":"人ではなく AI がお答えします — 伝統的な公式とデータで漏れなく計算します。","engine_chip":"OpenAI API ベース · 一般的なチャット AI と違い、命式・大運を自動計算","hub_footer_line":"人ではなく AI がお答えします · OpenAI API · ¥390 · 全7回","cta_link":"AI 精密 人生相談を見る →","hero_title":"🔮 AI 精密 人生相談","promo_badge":"🔮 AI 精密 人生相談 · おすすめ","promo_more":"¥390 · 全7回 · 音声1回最大5分 · 72時間 · A4/PDF 永久保存（広告 0%）","cta_start":"鑑定をはじめる — ¥390","hero_subtitle":"四柱推命・タロット・お悩み総合分析","hub_desc":"¥390 · 全7回 · 質問1回につき音声最大5分 · 72時間 · A4 印刷/PDF 永久保存（広告 0%）"},"zh":{"trust_line_mini":"正統八字・塔羅公式 × 大量解讀資料交叉比對 — 由 AI 解答，不是真人","compare_short":"當地電話諮詢（30 分鐘）約 NT$750–800 → NT$89（省約 88%）","compare_note":"依當地公開平均價參考（依業者、老師、時間而異）","honest_short":"由 AI 為你解答，不是真人命理師 — 以正統公式與資料逐項推算。","engine_chip":"採用 OpenAI API · 與一般聊天 AI 不同，自動排出命盤與大運","hub_footer_line":"由 AI 解答，不是真人 · OpenAI API · NT$89 · 共 7 次","cta_link":"查看 AI 精密人生諮詢 →","hero_title":"🔮 AI 精密人生諮詢","promo_badge":"🔮 AI 精密人生諮詢 · 推薦","promo_more":"NT$89 · 共 7 次 · 語音每次最多 5 分鐘 · 72 小時 · A4／PDF 永久保存（廣告 0%）","cta_start":"開始諮詢 — NT$89","hero_subtitle":"八字・塔羅・流年・生活煩惱綜合分析","hub_desc":"NT$89 · 共 7 次 · 每次提問語音最多 5 分鐘 · 保留 72 小時 · A4 列印／PDF 永久保存（廣告 0%）"},"de":{"trust_line_mini":"Traditionelle Astrologie- & Tarot-Formeln × großer Deutungsdatensatz — beantwortet von einer KI, nicht von einem Menschen","compare_short":"Telefonberatung (20 Min.) ca. 40 € → 2,99 € (ca. 92 % günstiger)","compare_note":"Referenzwert auf Basis öffentlich veröffentlichter Durchschnittspreise vor Ort (je nach Anbieter, Person und Dauer unterschiedlich)","honest_short":"Die Antwort kommt von einer KI, nicht von einem Menschen — gründlich berechnet mit traditionellen Formeln und Daten.","engine_chip":"Basis: OpenAI API · berechnet Horoskop und Transite automatisch – anders als ein allgemeiner Chat-Assistent","hub_footer_line":"Antwort von einer KI, kein Mensch · OpenAI API · 2,99 € · 7 Fragen","cta_link":"Zur KI-Lebensberatung →","hero_title":"🔮 KI-Lebensberatung","promo_badge":"🔮 KI-Lebensberatung · Empfohlen","promo_more":"2,99 € · 7 Fragen · bis 5 Min. Sprache pro Frage · 72 Stunden · A4/PDF lebenslang (0 % Werbung)","cta_start":"Beratung starten — 2,99 €","hero_subtitle":"Astrologie, Tarot, Alltag & Perspektiven","hub_desc":"2,99 € · 7 Fragen · bis 5 Min. Sprache pro Frage · 72 Stunden · A4-Druck/PDF lebenslang (0 % Werbung)"},"fr":{"trust_line_mini":"Formules traditionnelles d’astrologie et de tarot × un vaste ensemble de données — une IA répond, pas un humain","compare_short":"Consultation téléphonique (20 min) env. 50–59 € → 2,99 € (env. 94 % moins cher)","compare_note":"Référence basée sur les prix moyens publics locaux (variable selon le prestataire, la personne et la durée)","honest_short":"Une IA répond, pas un humain — calculs rigoureux fondés sur des formules traditionnelles et des données.","engine_chip":"Basé sur OpenAI API · calcule automatiquement le thème et les transits, contrairement à une IA de chat générale","hub_footer_line":"Une IA répond, pas un humain · OpenAI API · 2,99 € · 7 questions","cta_link":"Voir le Conseil IA Vie & Avenir →","hero_title":"🔮 Conseil IA Vie & Avenir","promo_badge":"🔮 Conseil IA Vie & Avenir · Recommandé","promo_more":"2,99 € · 7 questions · jusqu’à 5 min de voix par question · 72 heures · A4/PDF à vie (0 % pub)","cta_start":"Commencer la consultation — 2,99 €","hero_subtitle":"Astrologie, tarot, projets et réflexions","hub_desc":"2,99 € · 7 questions · jusqu’à 5 min de voix par question · 72 heures · impression A4/PDF à vie (0 % pub)"},"es":{"trust_line_mini":"Fórmulas tradicionales de astrología y tarot × un gran conjunto de datos — responde una IA, no una persona","compare_short":"Consulta telefónica (20 min) aprox. 18–24 € → 2,99 € (aprox. 83–87 % más barato)","compare_note":"Referencia según precios medios públicos locales (varía según proveedor, profesional y duración)","honest_short":"Responde una IA, no una persona — cálculo completo con fórmulas tradicionales y datos.","engine_chip":"Basado en OpenAI API · calcula automáticamente la carta y los tránsitos, a diferencia de un chat genérico","hub_footer_line":"Responde una IA, no una persona · OpenAI API · 2,99 € · 7 preguntas","cta_link":"Ver la Guía IA de Vida →","hero_title":"🔮 Guía IA de Vida","promo_badge":"🔮 Guía IA de Vida · Recomendado","promo_more":"2,99 € · 7 preguntas · hasta 5 min de voz por pregunta · 72 horas · A4/PDF para siempre (0 % anuncios)","cta_start":"Empezar la consulta — 2,99 €","hero_subtitle":"Astrología, tarot, decisiones y futuro","hub_desc":"2,99 € · 7 preguntas · hasta 5 min de voz por pregunta · 72 horas · impresión A4/PDF para siempre (0 % anuncios)"}}};
  var LANGS = D.langs;
  function pageLang() {
    try {
      var dl = String((document.documentElement && document.documentElement.getAttribute('data-lang')) || '').toLowerCase();
      if (LANGS.indexOf(dl) >= 0) return dl;
      var hl = String((document.documentElement && document.documentElement.getAttribute('lang')) || 'en').toLowerCase();
      if (hl.indexOf('zh') === 0) return 'zh';
      hl = hl.slice(0, 2);
      return LANGS.indexOf(hl) >= 0 ? hl : 'ko';
    } catch (e) { return 'ko'; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function copy(lang) { return D.copy[lang] || D.copy.ko; }
  function naming(lang) { return D.naming[lang] || D.naming.ko; }

  /* C2 · 슬림 파트너 (로그인 창 톤 한 줄 안내) */
  function slimPartnerHtml(lang, topic) {
    lang = LANGS.indexOf(lang) >= 0 ? lang : pageLang();
    var c = copy(lang), href = D.consultHref[lang] + (topic ? ('?topic=' + encodeURIComponent(topic)) : '');
    return '<p class="fc-partner ct-trust--slim" data-ct-trust="slim" data-ct-trust-lang="' + lang + '">' +
      '<b>' + esc(D.prefix[lang]) + '<a class="fc-partner-link" href="' + esc(href) + '" rel="noopener">' + esc(naming(lang)) + ' ↗</a></b> — ' +
      esc(c.trust_line_mini) + ' ' +
      '<span class="ct-trust__cmp">' + esc(c.compare_short) + ' <small>' + esc(c.compare_note) + '</small></span> ' +
      '· <span class="ct-trust__foot">' + esc(c.honest_short) + '</span></p>';
  }

  /* C1 · 미니 카드 (끝 카드) */
  function miniCardHtml(lang, topic, titleOverride) {
    lang = LANGS.indexOf(lang) >= 0 ? lang : pageLang();
    topic = topic || 'general';
    var c = copy(lang), href = D.consultHref[lang] + '?topic=' + encodeURIComponent(topic);
    var title = titleOverride || naming(lang);
    return '<aside class="ct-trust" data-ct-trust="mini" data-topic="' + esc(topic) + '">' +
      '<span class="ct-trust__badge">' + esc(c.promo_badge) + '</span>' +
      '<h3 class="ct-trust__t">' + esc(title) + '</h3>' +
      '<p class="ct-trust__line">' + esc(c.trust_line_mini) + '</p>' +
      '<span class="ct-trust__cmp">' + esc(c.compare_short) + ' <small>' + esc(c.compare_note) + '</small></span>' +
      '<span class="ct-trust__chip">' + esc(c.engine_chip) + '</span>' +
      '<span class="ct-trust__foot">' + esc(c.honest_short) + '</span>' +
      '<a class="ct-trust__cta" href="' + esc(href) + '">' + esc(c.cta_link) + '</a>' +
      '</aside>';
  }

  /* C3 · 결과지 슬림 카드 (표 없음) */
  function resultCardHtml(lang, topic) {
    lang = LANGS.indexOf(lang) >= 0 ? lang : pageLang();
    topic = topic || 'general';
    var c = copy(lang), href = D.consultHref[lang] + '?topic=' + encodeURIComponent(topic);
    return '<aside class="ct-trust ct-trust--result" data-ct-trust="result" data-topic="' + esc(topic) + '">' +
      '<h3 class="ct-trust__t">' + esc(c.hero_title) + '</h3>' +
      '<p class="ct-trust__line">' + esc(c.trust_line_mini) + '</p>' +
      '<span class="ct-trust__cmp">' + esc(c.compare_short) + ' <small>' + esc(c.compare_note) + '</small></span>' +
      '<span class="ct-trust__foot">' + esc(c.honest_short) + '</span>' +
      '<a class="ct-trust__cta" href="' + esc(href) + '">' + esc(c.cta_link) + '</a>' +
      '</aside>';
  }

  /* C4 · 허브 각주 */
  function hubFootHtml(lang) {
    lang = LANGS.indexOf(lang) >= 0 ? lang : pageLang();
    return '<span class="ct-trust__foot ct-trust--hubfoot" data-ct-trust="hubfoot">' + esc(copy(lang).hub_footer_line) + '</span>';
  }

  g.KPV15Trust = {
    version: D.version,
    data: D,
    lang: pageLang,
    copy: copy,
    naming: naming,
    esc: esc,
    slimPartnerHtml: slimPartnerHtml,
    miniCardHtml: miniCardHtml,
    resultCardHtml: resultCardHtml,
    hubFootHtml: hubFootHtml
  };
})(window);
