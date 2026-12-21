/* =====================================================================
   타로 카드 SVG 렌더러 — 메이저 아르카나 22장 + 카드 뒷면 (2026-12-21)
   · 300x500 실물풍 카드: 금박 이중 테두리 · 밤하늘 아트창 · 로마숫자 · 이름 패널
   · 모든 그림은 언어 공통 벡터(기호)만 사용 — 타국어 글자 0
   ===================================================================== */
(function (g) {
  'use strict';
  var SERIF = "Georgia, 'Times New Roman', 'Nanum Myeongjo', 'Noto Serif KR', 'Hiragino Mincho ProN', 'Yu Mincho', 'Songti TC', 'PMingLiU', 'Noto Serif', serif";

  /* 카드별 하늘 그라데이션 [위, 아래, 강조색] */
  var PAL = [
    ['#24306b', '#5a4a8c', '#ffd86b'], // 0 fool
    ['#3a1d5e', '#7a2d6d', '#ffd86b'], // 1 magician
    ['#151f4d', '#2b3a7a', '#bcd4ff'], // 2 priestess
    ['#1e4a36', '#3f7a4d', '#ffd36b'], // 3 empress
    ['#4a1f1c', '#7a3324', '#ffcf6b'], // 4 emperor
    ['#2b2440', '#4f3a5e', '#ffd98a'], // 5 hierophant
    ['#5a2545', '#a04a6a', '#ffd0d9'], // 6 lovers
    ['#1c2a4d', '#3a5288', '#ffe08a'], // 7 chariot
    ['#4d2a1c', '#8a4c2a', '#ffd36b'], // 8 strength
    ['#121a2e', '#2a3750', '#ffe08a'], // 9 hermit
    ['#2a1f52', '#5b3a8a', '#ffd86b'], // 10 wheel
    ['#1c3140', '#35596b', '#cfe8ff'], // 11 justice
    ['#24303a', '#3f515e', '#ffe08a'], // 12 hanged
    ['#14151f', '#2e3140', '#e6e6f0'], // 13 death
    ['#1f3a4a', '#3a6b7a', '#bfe8ff'], // 14 temperance
    ['#2a0f1a', '#5a1428', '#ff7a6b'], // 15 devil
    ['#1a1f3a', '#3a2f5a', '#ffb14a'], // 16 tower
    ['#14204a', '#2a4a8a', '#cfe4ff'], // 17 star
    ['#101a3a', '#29356e', '#dfe6ff'], // 18 moon
    ['#5a3210', '#c07a1a', '#fff0a0'], // 19 sun
    ['#2a3a5a', '#4a6a8a', '#ffd98a'], // 20 judgement
    ['#1a2a4a', '#2f5a7a', '#ffd86b']  // 21 world
  ];

  function rng(seed) { var s = (seed * 9301 + 49297) % 233280; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function pts(cx, cy, n, r1, r2, rot) {
    var a = [], st = (rot || 0) * Math.PI / 180, step = Math.PI / n;
    for (var i = 0; i < n * 2; i++) { var r = i % 2 === 0 ? r1 : r2, ang = st + i * step - Math.PI / 2; a.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1)); }
    return a.join(' ');
  }
  function star8(cx, cy, r1, r2, fill, op) { return '<polygon points="' + pts(cx, cy, 8, r1, r2, 0) + '" fill="' + fill + '" opacity="' + (op == null ? 1 : op) + '"/>'; }
  function star5(cx, cy, r1, r2, fill, op) { return '<polygon points="' + pts(cx, cy, 5, r1, r2, 0) + '" fill="' + fill + '" opacity="' + (op == null ? 1 : op) + '"/>'; }
  function spark(cx, cy, r, fill, op) { return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * 0.22) + ' ' + (cy - r * 0.22) + ' ' + (cx + r) + ' ' + cy + ' Q' + (cx + r * 0.22) + ' ' + (cy + r * 0.22) + ' ' + cx + ' ' + (cy + r) + ' Q' + (cx - r * 0.22) + ' ' + (cy + r * 0.22) + ' ' + (cx - r) + ' ' + cy + ' Q' + (cx - r * 0.22) + ' ' + (cy - r * 0.22) + ' ' + cx + ' ' + (cy - r) + ' Z" fill="' + fill + '" opacity="' + (op == null ? 1 : op) + '"/>'; }
  function starfield(seed, n) {
    var r = rng(seed + 7), out = '';
    for (var i = 0; i < n; i++) {
      var x = 30 + r() * 240, y = 70 + r() * 318, rad = 0.6 + r() * 1.3;
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="#fff6d8" opacity="' + (0.25 + r() * 0.6).toFixed(2) + '"/>';
    }
    return out;
  }
  function crescent(cx, cy, r, fill, op) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 1 0 ' + cx + ' ' + (cy + r) + ' A' + (r * 0.78) + ' ' + (r * 0.78) + ' 0 1 1 ' + cx + ' ' + (cy - r) + ' Z" fill="' + fill + '" opacity="' + (op == null ? 1 : op) + '"/>';
  }
  function rays(cx, cy, r1, r2, n, stroke, w, op) {
    var s = ''; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n, c = Math.cos(a), sn = Math.sin(a); s += '<line x1="' + (cx + r1 * c).toFixed(1) + '" y1="' + (cy + r1 * sn).toFixed(1) + '" x2="' + (cx + r2 * c).toFixed(1) + '" y2="' + (cy + r2 * sn).toFixed(1) + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + (op == null ? 1 : op) + '"/>'; }
    return s;
  }
  function flame(x, y, s, c1, c2) {
    return '<path d="M' + x + ' ' + y + ' C' + (x - s * 0.55) + ' ' + (y - s * 0.5) + ' ' + (x - s * 0.2) + ' ' + (y - s * 0.95) + ' ' + x + ' ' + (y - s * 1.5) + ' C' + (x + s * 0.25) + ' ' + (y - s * 0.95) + ' ' + (x + s * 0.6) + ' ' + (y - s * 0.5) + ' ' + x + ' ' + y + ' Z" fill="' + c1 + '"/><path d="M' + x + ' ' + y + ' C' + (x - s * 0.28) + ' ' + (y - s * 0.3) + ' ' + (x - s * 0.1) + ' ' + (y - s * 0.55) + ' ' + x + ' ' + (y - s * 0.85) + ' C' + (x + s * 0.12) + ' ' + (y - s * 0.55) + ' ' + (x + s * 0.3) + ' ' + (y - s * 0.3) + ' ' + x + ' ' + y + ' Z" fill="' + c2 + '"/>';
  }
  function fig(x, y, headR, body) { return '<circle cx="' + x + '" cy="' + y + '" r="' + headR + '" fill="' + body + '"/>'; }

  /* ---------- 22 아트워크 (좌표계: 아트창 x24..276, y64..394) ---------- */
  var ART = [
    /* 0 바보 The Fool */
    function (a) {
      return '<circle cx="212" cy="112" r="26" fill="' + a + '"/>' + rays(212, 112, 32, 46, 12, a, 3, 0.9) +
        '<path d="M24 330 Q90 312 140 330 T210 356 L210 394 L24 394 Z" fill="#1b2440" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<path d="M210 356 L276 372 L276 394 L210 394 Z" fill="#12182f"/>' +
        '<line x1="112" y1="196" x2="188" y2="306" stroke="#d9b46a" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="108" cy="188" r="15" fill="#f3d9a0"/><circle cx="108" cy="188" r="15" fill="none" stroke="#b98a3a" stroke-width="1.5"/>' + spark(108, 188, 7, '#fff6d8') +
        '<path d="M146 244 L120 322 L176 322 Z" fill="#6a7ad0"/><circle cx="148" cy="230" r="13" fill="#f3d9a0"/>' +
        '<path d="M134 222 L162 216 L158 204 L138 208 Z" fill="#d9b46a"/>' + spark(154, 206, 6, '#ffd86b') +
        '<path d="M140 260 L118 250 M156 262 L182 276" stroke="#f3d9a0" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="208" cy="330" rx="17" ry="9" fill="#f5f2ea"/><circle cx="224" cy="322" r="7" fill="#f5f2ea"/><path d="M224 316 L228 306 L220 314 Z" fill="#f5f2ea"/><path d="M192 328 Q182 320 186 312" stroke="#f5f2ea" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="146" cy="212" r="5" fill="#fff"/><path d="M24 384 Q150 368 276 384 L276 394 L24 394 Z" fill="#0f1430" opacity=".7"/>';
    },
    /* 1 마법사 The Magician */
    function (a) {
      return '<path d="M150 104 C132 82 106 94 122 112 C138 128 162 128 178 112 C194 94 168 82 150 104 Z" fill="none" stroke="' + a + '" stroke-width="4.5"/>' +
        '<circle cx="150" cy="146" r="14" fill="#f3d9a0"/><path d="M132 152 Q150 130 168 152 L164 164 L136 164 Z" fill="#fff" opacity=".9"/>' +
        '<path d="M150 162 L116 322 L184 322 Z" fill="#8a2a6a"/><path d="M150 162 L150 322" stroke="#ffd86b" stroke-width="1.5" opacity=".7"/>' +
        '<path d="M138 168 L106 120" stroke="#f3d9a0" stroke-width="5" stroke-linecap="round"/><line x1="106" y1="120" x2="96" y2="86" stroke="' + a + '" stroke-width="4" stroke-linecap="round"/>' + spark(94, 80, 8, a) +
        '<path d="M162 168 L196 250" stroke="#f3d9a0" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="78" y="298" width="144" height="12" rx="3" fill="#241640" stroke="#d9b46a" stroke-width="2"/>' +
        '<line x1="78" y1="332" x2="222" y2="332" stroke="#d9b46a" stroke-width="2" opacity=".6"/>' +
        '<path d="M100 284 L100 298 M92 290 L108 290" stroke="#ffd86b" stroke-width="3" stroke-linecap="round"/><rect x="96" y="276" width="8" height="8" fill="#ffd86b"/>' +
        '<circle cx="132" cy="286" r="9" fill="none" stroke="#ffd86b" stroke-width="2.5"/>' + star5(132, 286, 7, 3, '#ffd86b') +
        '<line x1="164" y1="274" x2="164" y2="298" stroke="#cfe4ff" stroke-width="3"/><line x1="156" y1="284" x2="172" y2="284" stroke="#cfe4ff" stroke-width="3"/>' +
        '<line x1="196" y1="276" x2="196" y2="298" stroke="#ff9a6b" stroke-width="3.5" stroke-linecap="round"/><circle cx="196" cy="274" r="4" fill="#ff9a6b"/>' +
        '<path d="M60 356 Q150 340 240 356" stroke="#d9b46a" stroke-width="1.5" fill="none" opacity=".6"/>' + spark(66, 112, 7, '#ffd86b', .9) + spark(232, 150, 6, '#ffd86b', .8);
    },
    /* 2 여교황 The High Priestess */
    function (a) {
      return '<rect x="48" y="96" width="30" height="286" rx="3" fill="#22305e" stroke="#d9b46a" stroke-width="1.8"/><rect x="222" y="96" width="30" height="286" rx="3" fill="#3a2048" stroke="#d9b46a" stroke-width="1.8"/>' +
        '<text x="63" y="130" text-anchor="middle" font-size="18" font-family="' + SERIF + '" fill="#f0d48a">B</text><text x="237" y="130" text-anchor="middle" font-size="18" font-family="' + SERIF + '" fill="#f0d48a">J</text>' +
        '<path d="M78 96 Q150 150 222 96 L222 382 L78 382 Z" fill="#1b2a66" opacity=".55"/>' +
        '<g fill="#bcd4ff" opacity=".55"><circle cx="104" cy="150" r="4"/><circle cx="128" cy="176" r="4"/><circle cx="160" cy="182" r="4"/><circle cx="190" cy="160" r="4"/><circle cx="118" cy="208" r="4"/><circle cx="184" cy="212" r="4"/><circle cx="150" cy="230" r="4"/></g>' +
        '<circle cx="150" cy="150" r="13" fill="#f3d9a0"/><path d="M130 142 L136 118 L150 132 L164 118 L170 142 Z" fill="#cfe0ff" stroke="#d9b46a" stroke-width="1.2"/>' +
        '<path d="M150 166 L112 356 L188 356 Z" fill="#3a54a8"/><path d="M150 166 L150 356" stroke="#cfe0ff" stroke-width="1.5" opacity=".6"/>' +
        '<rect x="122" y="238" width="56" height="26" rx="6" fill="#f3ecd8" transform="rotate(-8 150 251)"/><line x1="130" y1="246" x2="170" y2="242" stroke="#8a6a2a" stroke-width="2"/><line x1="132" y1="254" x2="168" y2="250" stroke="#8a6a2a" stroke-width="2"/>' +
        crescent(150, 364, 18, a, 0.95) + '<circle cx="150" cy="104" r="10" fill="' + a + '"/><circle cx="150" cy="104" r="15" fill="none" stroke="' + a + '" stroke-width="1.5" opacity=".7"/>' +
        spark(150, 84, 8, a, .9) + starfield(2, 14);
    },
    /* 3 여황제 The Empress */
    function (a) {
      return '<g opacity=".5"><line x1="60" y1="394" x2="60" y2="330" stroke="#7ab86a" stroke-width="3"/><line x1="240" y1="394" x2="240" y2="330" stroke="#7ab86a" stroke-width="3"/><line x1="84" y1="394" x2="84" y2="344" stroke="#7ab86a" stroke-width="3"/><line x1="216" y1="394" x2="216" y2="344" stroke="#7ab86a" stroke-width="3"/></g>' +
        '<g fill="#ffd36b"><ellipse cx="60" cy="324" rx="6" ry="12"/><ellipse cx="240" cy="324" rx="6" ry="12"/><ellipse cx="84" cy="338" rx="5" ry="10"/><ellipse cx="216" cy="338" rx="5" ry="10"/></g>' +
        '<rect x="92" y="200" width="116" height="160" rx="12" fill="#2f6a48" stroke="#d9b46a" stroke-width="1.8"/>' +
        '<path d="M150 168 L104 352 L196 352 Z" fill="#f5ead2"/><path d="M150 196 L150 352" stroke="#d9b46a" stroke-width="1.4" opacity=".6"/>' +
        '<circle cx="150" cy="150" r="14" fill="#f3d9a0"/><path d="M134 138 L136 116 L150 128 L164 116 L166 138 Z" fill="#ffd36b" stroke="#b98a3a" stroke-width="1.2"/>' +
        '<g fill="#ffd36b">' + (function () { var s = ''; for (var i = 0; i < 12; i++) { var ang = i * Math.PI / 6; s += spark(150 + 34 * Math.cos(ang), 138 + 26 * Math.sin(ang), 3.5, '#ffd36b'); } return s; })() + '</g>' +
        '<path d="M186 262 C170 244 156 262 170 278 L186 298 L202 278 C216 262 202 244 186 262 Z" fill="#ff9aa8" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<circle cx="192" cy="292" r="9" fill="none" stroke="#fff" stroke-width="2"/><line x1="192" y1="301" x2="192" y2="314" stroke="#fff" stroke-width="2"/><line x1="184" y1="307" x2="200" y2="307" stroke="#fff" stroke-width="2"/>' +
        '<path d="M60 372 Q100 360 140 372 T230 372 T276 368 L276 394 L24 394 L24 376 Z" fill="#2b5e8a" opacity=".6"/>' +
        '<path d="M118 236 Q150 252 182 236" stroke="#d9b46a" stroke-width="2" fill="none"/>' + starfield(3, 12);
    },
    /* 4 황제 The Emperor */
    function (a) {
      return '<rect x="88" y="148" width="124" height="222" rx="8" fill="#5a2a20" stroke="#d9b46a" stroke-width="2"/>' +
        '<g fill="#c9a25a"><circle cx="102" cy="166" r="10"/><circle cx="198" cy="166" r="10"/><path d="M96 162 Q102 152 108 162" stroke="#5a2a20" stroke-width="3" fill="none"/><path d="M192 162 Q198 152 204 162" stroke="#5a2a20" stroke-width="3" fill="none"/></g>' +
        '<path d="M150 178 L116 352 L184 352 Z" fill="#8a3a26"/><path d="M132 190 L168 190 L172 210 L128 210 Z" fill="#d9b46a" opacity=".85"/>' +
        '<circle cx="150" cy="158" r="14" fill="#f3d9a0"/><path d="M134 150 L136 128 L150 138 L164 128 L166 150 Z" fill="#ffcf6b" stroke="#b98a3a" stroke-width="1.2"/>' +
        '<path d="M138 168 Q150 206 162 168 Q150 180 138 168 Z" fill="#f5f2ea"/>' +
        '<line x1="92" y1="220" x2="92" y2="120" stroke="#d9b46a" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="114" r="8" fill="none" stroke="#ffcf6b" stroke-width="3"/><line x1="80" y1="128" x2="104" y2="128" stroke="#ffcf6b" stroke-width="3"/>' +
        '<circle cx="208" cy="252" r="12" fill="#ffcf6b"/><line x1="208" y1="240" x2="208" y2="224" stroke="#ffcf6b" stroke-width="2.5"/><line x1="200" y1="232" x2="216" y2="232" stroke="#ffcf6b" stroke-width="2.5"/>' +
        '<path d="M24 374 L60 350 L104 366 L150 354 L200 368 L240 348 L276 372 L276 394 L24 394 Z" fill="#3a1a14"/>' +
        '<path d="M120 318 L180 318" stroke="#d9b46a" stroke-width="1.4" opacity=".7"/>' + starfield(4, 10);
    },
    /* 5 교황 The Hierophant */
    function (a) {
      return '<rect x="44" y="112" width="26" height="270" rx="3" fill="#4a4258" stroke="#d9b46a" stroke-width="1.8"/><rect x="230" y="112" width="26" height="270" rx="3" fill="#4a4258" stroke="#d9b46a" stroke-width="1.8"/>' +
        '<path d="M150 176 L110 354 L190 354 Z" fill="#7a2a3a"/><path d="M150 176 L150 354" stroke="#ffd98a" stroke-width="1.4" opacity=".6"/>' +
        '<circle cx="150" cy="156" r="13" fill="#f3d9a0"/><path d="M136 140 L139 112 L150 124 L161 112 L164 140 Z" fill="#ffd98a" stroke="#b98a3a" stroke-width="1.3"/><path d="M132 148 L168 148" stroke="#ffd98a" stroke-width="3"/>' +
        '<path d="M126 196 L96 176" stroke="#f3d9a0" stroke-width="5" stroke-linecap="round"/><line x1="96" y1="176" x2="88" y2="150" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/><line x1="82" y1="158" x2="94" y2="146" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M84 200 Q66 160 84 126" stroke="#d9b46a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M104 330 L124 330 L124 338 L104 338 Z M176 330 L196 330 L196 338 L176 338 Z" fill="#cfd6e0"/>' +
        '<line x1="156" y1="330" x2="196" y2="362" stroke="#d9b46a" stroke-width="3"/><line x1="144" y1="330" x2="104" y2="362" stroke="#d9b46a" stroke-width="3"/><circle cx="144" cy="330" r="5" fill="none" stroke="#d9b46a" stroke-width="2.5"/><circle cx="156" cy="330" r="5" fill="none" stroke="#d9b46a" stroke-width="2.5"/>' +
        '<circle cx="70" cy="358" r="7" fill="#f3d9a0"/><path d="M56 380 Q70 362 84 380 Z" fill="#cfd6e0"/><circle cx="230" cy="358" r="7" fill="#f3d9a0"/><path d="M216 380 Q230 362 244 380 Z" fill="#cfd6e0"/>' +
        starfield(5, 12);
    },
    /* 6 연인 The Lovers */
    function (a) {
      return '<circle cx="150" cy="122" r="30" fill="' + a + '"/>' + rays(150, 122, 36, 52, 12, a, 3, 0.9) +
        '<ellipse cx="150" cy="142" rx="54" ry="18" fill="#f7f2e6" opacity=".92"/>' +
        '<path d="M96 136 Q64 96 54 128 Q76 144 96 136 Z" fill="#f7f2e6" opacity=".85"/><path d="M204 136 Q236 96 246 128 Q224 144 204 136 Z" fill="#f7f2e6" opacity=".85"/>' +
        '<circle cx="150" cy="132" r="10" fill="#f3d9a0"/>' +
        '<path d="M40 394 Q80 300 128 340 Q150 316 172 340 Q220 300 260 394 Z" fill="#2a4a3a"/>' +
        '<path d="M150 320 L198 394 L102 394 Z" fill="#3a6a5a" opacity=".7"/>' +
        '<line x1="72" y1="394" x2="72" y2="288" stroke="#7a5a3a" stroke-width="5"/><circle cx="72" cy="268" r="26" fill="#3a7a4a"/><circle cx="56" cy="284" r="8" fill="#e0604a"/><circle cx="88" cy="282" r="8" fill="#e0604a"/>' +
        '<line x1="228" y1="394" x2="228" y2="288" stroke="#7a5a3a" stroke-width="5"/><path d="M228 262 Q196 250 198 282 Q214 292 228 282 Q242 292 258 282 Q260 250 228 262 Z" fill="#3a7a4a"/><circle cx="218" cy="286" r="6" fill="#e0604a"/>' +
        '<circle cx="108" cy="246" r="12" fill="#f3d9a0"/><path d="M108 260 L86 360 L130 360 Z" fill="#5a7ad0"/>' +
        '<circle cx="192" cy="246" r="12" fill="#f3d9a0"/><path d="M192 260 L170 360 L214 360 Z" fill="#d06a8a"/>' +
        '<path d="M126 292 Q150 306 174 292" stroke="#ffd0d9" stroke-width="3" fill="none"/>' + spark(150, 300, 8, '#ffd0d9') + starfield(6, 10);
    },
    /* 7 전차 The Chariot */
    function (a) {
      return '<path d="M70 170 Q150 88 230 170 L230 190 L70 190 Z" fill="#1c2a55" stroke="#d9b46a" stroke-width="2"/>' +
        '<g fill="#ffe08a">' + spark(108, 150, 6, '#ffe08a') + spark(150, 128, 7, '#ffe08a') + spark(192, 150, 6, '#ffe08a') + spark(150, 168, 4, '#ffe08a') + '</g>' +
        '<rect x="96" y="170" width="10" height="190" fill="#d9b46a"/><rect x="194" y="170" width="10" height="190" fill="#d9b46a"/>' +
        '<circle cx="150" cy="200" r="14" fill="#f3d9a0"/><path d="M134 190 L136 170 L150 180 L164 170 L166 190 Z" fill="#ffe08a" stroke="#b98a3a" stroke-width="1.2"/>' +
        '<path d="M150 214 L116 300 L184 300 Z" fill="#8aa0d8"/><path d="M126 232 L174 232" stroke="#ffe08a" stroke-width="3"/>' +
        '<rect x="104" y="300" width="92" height="52" rx="8" fill="#2a3a6e" stroke="#d9b46a" stroke-width="2"/>' + star5(150, 326, 14, 6, '#ffe08a') +
        '<g fill="none" stroke="#d9b46a" stroke-width="3"><circle cx="116" cy="362" r="18"/><circle cx="184" cy="362" r="18"/><circle cx="116" cy="362" r="6"/><circle cx="184" cy="362" r="6"/></g>' +
        '<g stroke="#d9b46a" stroke-width="1.5"><line x1="116" y1="344" x2="116" y2="380"/><line x1="98" y1="362" x2="134" y2="362"/><line x1="184" y1="344" x2="184" y2="380"/><line x1="166" y1="362" x2="202" y2="362"/></g>' +
        '<ellipse cx="98" cy="382" rx="30" ry="12" fill="#1a1a2e"/><circle cx="74" cy="370" r="11" fill="#1a1a2e"/><path d="M66 362 L62 350 L74 358 Z" fill="#1a1a2e"/>' +
        '<ellipse cx="202" cy="382" rx="30" ry="12" fill="#f5f2ea"/><circle cx="226" cy="370" r="11" fill="#f5f2ea"/><path d="M234 362 L238 350 L226 358 Z" fill="#f5f2ea"/>' +
        '<path d="M40 394 L60 360 L92 374 L120 352 L150 366 L186 352 L220 374 L248 358 L270 394 Z" fill="#16224a" opacity=".85"/>' + starfield(7, 10);
    },
    /* 8 힘 Strength */
    function (a) {
      return '<path d="M150 104 C136 88 114 98 128 112 C140 124 160 124 172 112 C186 98 164 88 150 104 Z" fill="none" stroke="' + a + '" stroke-width="4"/>' +
        '<circle cx="150" cy="148" r="13" fill="#f3d9a0"/><path d="M136 138 Q150 124 164 138 L166 156 Q150 144 134 156 Z" fill="#3a2a1a"/>' +
        '<path d="M150 162 L112 336 L188 336 Z" fill="#f7f2e6"/><path d="M112 252 Q150 268 188 252" stroke="#e0604a" stroke-width="3" fill="none"/>' +
        '<ellipse cx="150" cy="316" rx="46" ry="20" fill="#d9a44a"/><circle cx="150" cy="286" r="36" fill="#c9862a"/>' +
        '<path d="M118 274 L108 258 L124 268 Z M182 274 L192 258 L176 268 Z" fill="#c9862a"/>' +
        '<circle cx="150" cy="290" r="17" fill="#f0c878"/><circle cx="143" cy="286" r="2.6" fill="#3a2410"/><circle cx="157" cy="286" r="2.6" fill="#3a2410"/><path d="M143 298 Q150 304 157 298" stroke="#3a2410" stroke-width="2.4" fill="none"/><path d="M150 292 L150 297" stroke="#3a2410" stroke-width="2"/>' +
        '<path d="M120 244 Q150 258 180 244" stroke="#ff9aa8" stroke-width="4" fill="none" opacity=".85"/>' +
        '<g fill="#ff9aa8"><circle cx="108" cy="250" r="5"/><circle cx="132" cy="262" r="5"/><circle cx="168" cy="262" r="5"/><circle cx="192" cy="250" r="5"/></g>' +
        '<path d="M132 178 Q100 170 108 128 M168 178 Q200 170 192 128" stroke="#f3d9a0" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M24 394 L68 352 L104 372 L150 348 L196 372 L232 352 L276 394 Z" fill="#3a2414" opacity=".9"/>' + starfield(8, 10);
    },
    /* 9 은둔자 The Hermit */
    function (a) {
      return '<path d="M24 394 L76 322 L118 360 L150 310 L186 356 L226 318 L276 394 Z" fill="#1a2a44"/>' +
        '<path d="M150 310 L168 344 L132 344 Z" fill="#dfe8f5" opacity=".8"/>' +
        '<path d="M150 168 Q112 190 106 344 L194 344 Q188 190 150 168 Z" fill="#3a4a6a" stroke="#d9b46a" stroke-width="1.6"/>' +
        '<circle cx="150" cy="168" r="14" fill="#e8d3ae"/><path d="M136 176 Q150 204 164 176 Q150 188 136 176 Z" fill="#f5f2ea"/>' +
        '<line x1="104" y1="190" x2="96" y2="344" stroke="#d9b46a" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M200 218 Q186 198 200 190 Q214 198 200 218 Z" fill="none" stroke="#d9b46a" stroke-width="2.5"/>' +
        '<circle cx="200" cy="240" r="20" fill="#1a1a30" stroke="' + a + '" stroke-width="2.5"/>' + star8(200, 240, 14, 5, a) +
        '<circle cx="200" cy="240" r="30" fill="none" stroke="' + a + '" stroke-width="1.2" opacity=".45"/>' +
        '<path d="M196 264 L204 264 L204 298 L196 298 Z" fill="#d9b46a"/>' + starfield(9, 26);
    },
    /* 10 운명의 수레바퀴 Wheel of Fortune */
    function (a) {
      return '<circle cx="150" cy="229" r="86" fill="#1e1444" stroke="' + a + '" stroke-width="5"/>' +
        '<circle cx="150" cy="229" r="68" fill="none" stroke="' + a + '" stroke-width="2"/>' +
        '<circle cx="150" cy="229" r="16" fill="' + a + '"/>' +
        rays(150, 229, 18, 66, 8, a, 3, 0.95) +
        '<g fill="#ffd86b">' + (function () { var s = ''; for (var i = 0; i < 8; i++) { var ang = i * Math.PI / 4 + Math.PI / 8; s += spark(150 + 77 * Math.cos(ang), 229 + 77 * Math.sin(ang), 6, '#ffd86b'); } return s; })() + '</g>' +
        '<g fill="' + a + '"><circle cx="150" cy="229" r="30" fill="none" stroke="' + a + '" stroke-width="1.2" opacity=".6"/></g>' +
        '<path d="M150 143 L150 100" stroke="' + a + '" stroke-width="3.5"/><path d="M138 100 L162 100 L156 84 L144 84 Z" fill="' + a + '"/>' +
        '<path d="M64 300 Q54 280 70 270 Q66 292 84 300 Z" fill="#7ab86a" opacity=".9"/><path d="M236 158 Q246 178 230 188 Q234 166 216 158 Z" fill="#e0604a" opacity=".9"/>' +
        '<g fill="none" stroke="' + a + '" stroke-width="2"><path d="M44 108 Q60 88 78 100"/><path d="M222 100 Q240 88 256 108"/></g>' +
        '<circle cx="46" cy="112" r="9" fill="#f7f2e6"/><path d="M30 120 L62 120 L50 100 Z" fill="#f7f2e6" opacity=".85"/>' +
        '<path d="M224 350 Q240 336 256 350 L246 372 L234 372 Z" fill="#f7f2e6"/><path d="M232 380 L244 380 M236 370 L236 388" stroke="' + a + '" stroke-width="3"/>' +
        '<path d="M44 350 Q60 362 76 350 L70 372 L50 372 Z" fill="#f0c878"/><path d="M36 340 L44 322 L54 340 Z M66 340 L76 322 L84 340 Z" fill="' + a + '"/>' +
        '<circle cx="230" cy="330" r="9" fill="#e0604a"/>' + starfield(10, 14);
    },
    /* 11 정의 Justice */
    function (a) {
      return '<rect x="44" y="112" width="24" height="270" rx="3" fill="#2a4a5a" stroke="#d9b46a" stroke-width="1.8"/><rect x="232" y="112" width="24" height="270" rx="3" fill="#2a4a5a" stroke="#d9b46a" stroke-width="1.8"/>' +
        '<path d="M68 112 Q150 160 232 112 L232 220 L68 220 Z" fill="#1a3040" opacity=".6"/>' +
        '<path d="M150 176 L112 356 L188 356 Z" fill="#8a2a3a"/><path d="M150 176 L150 356" stroke="#cfe8ff" stroke-width="1.4" opacity=".6"/>' +
        '<circle cx="150" cy="152" r="13" fill="#f3d9a0"/><rect x="132" y="128" width="36" height="12" rx="2" fill="#cfe8ff" stroke="#d9b46a" stroke-width="1.2"/><path d="M140 128 L140 118 L150 124 L160 118 L160 128" fill="#cfe8ff"/>' +
        '<line x1="208" y1="230" x2="208" y2="332" stroke="' + a + '" stroke-width="4" stroke-linecap="round"/><path d="M202 232 L214 232 L208 208 Z" fill="' + a + '"/><line x1="194" y1="250" x2="222" y2="250" stroke="' + a + '" stroke-width="4"/>' +
        '<line x1="92" y1="236" x2="92" y2="210" stroke="' + a + '" stroke-width="3.5"/><line x1="58" y1="236" x2="126" y2="236" stroke="' + a + '" stroke-width="3.5"/>' +
        '<path d="M58 236 L46 272 L70 272 Z" fill="none" stroke="' + a + '" stroke-width="2.2"/><path d="M46 272 Q58 282 70 272" fill="none" stroke="' + a + '" stroke-width="2.2"/>' +
        '<path d="M126 236 L114 272 L138 272 Z" fill="none" stroke="' + a + '" stroke-width="2.2"/><path d="M114 272 Q126 282 138 272" fill="none" stroke="' + a + '" stroke-width="2.2"/>' +
        '<path d="M116 352 L184 352 L190 370 L110 370 Z" fill="#1a3040" stroke="#d9b46a" stroke-width="1.5"/>' + starfield(11, 10);
    },
    /* 12 매달린 사람 The Hanged Man */
    function (a) {
      return '<rect x="84" y="98" width="132" height="12" rx="4" fill="#7a5a3a" stroke="#d9b46a" stroke-width="2"/><rect x="144" y="98" width="12" height="52" fill="#7a5a3a" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<line x1="150" y1="150" x2="150" y2="176" stroke="#d9b46a" stroke-width="3"/>' +
        '<line x1="150" y1="176" x2="150" y2="252" stroke="#8aa0d8" stroke-width="14" stroke-linecap="round"/><line x1="150" y1="188" x2="180" y2="204" stroke="#8aa0d8" stroke-width="10" stroke-linecap="round"/>' +
        '<line x1="136" y1="244" x2="118" y2="286" stroke="#f3d9a0" stroke-width="6" stroke-linecap="round"/><line x1="164" y1="244" x2="182" y2="286" stroke="#f3d9a0" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="150" cy="286" r="15" fill="#f3d9a0"/><circle cx="145" cy="284" r="1.8" fill="#3a2a1a"/><circle cx="155" cy="284" r="1.8" fill="#3a2a1a"/><path d="M145 293 Q150 297 155 293" stroke="#3a2a1a" stroke-width="1.8" fill="none"/>' +
        '<circle cx="150" cy="286" r="28" fill="none" stroke="' + a + '" stroke-width="2.5" opacity=".85"/>' + rays(150, 286, 32, 44, 12, a, 2.5, 0.8) +
        '<path d="M118 352 Q150 338 182 352" stroke="#d9b46a" stroke-width="1.5" fill="none" opacity=".6"/>' + starfield(12, 12);
    },
    /* 13 죽음 Death */
    function (a) {
      return '<circle cx="150" cy="340" r="40" fill="none" stroke="' + a + '" stroke-width="2" opacity=".8"/><path d="M110 340 A40 40 0 0 1 190 340 Z" fill="' + a + '" opacity=".75"/>' + rays(150, 340, 44, 60, 9, a, 2.5, 0.7) +
        '<rect x="52" y="250" width="22" height="90" fill="#232838" stroke="#d9b46a" stroke-width="1.4"/><rect x="226" y="250" width="22" height="90" fill="#232838" stroke="#d9b46a" stroke-width="1.4"/><path d="M52 250 L63 232 L74 250 Z M226 250 L237 232 L248 250 Z" fill="#232838" stroke="#d9b46a" stroke-width="1.4"/>' +
        '<ellipse cx="150" cy="318" rx="54" ry="24" fill="#e8e6f0"/><path d="M100 310 Q80 280 86 252 L104 262 Q112 286 116 304 Z" fill="#e8e6f0"/><circle cx="86" cy="250" r="12" fill="#e8e6f0"/><path d="M78 242 L72 226 L86 238 Z" fill="#e8e6f0"/>' +
        '<g stroke="#c8c6d0" stroke-width="5" stroke-linecap="round"><line x1="112" y1="338" x2="108" y2="374"/><line x1="140" y1="340" x2="140" y2="374"/><line x1="176" y1="338" x2="180" y2="374"/><line x1="198" y1="330" x2="210" y2="366"/></g>' +
        '<circle cx="150" cy="216" r="13" fill="#f0ece0"/><circle cx="145" cy="215" r="3" fill="#1a1a22"/><circle cx="155" cy="215" r="3" fill="#1a1a22"/><path d="M145 224 L155 224 M148 224 L148 230 M152 224 L152 230" stroke="#1a1a22" stroke-width="1.6"/>' +
        '<path d="M138 230 L162 230 L168 292 L132 292 Z" fill="#1c1c2a" stroke="#d9b46a" stroke-width="1.4"/><g stroke="#8a8aa0" stroke-width="1.6"><line x1="140" y1="246" x2="160" y2="246"/><line x1="138" y1="258" x2="162" y2="258"/><line x1="136" y1="270" x2="164" y2="270"/></g>' +
        '<line x1="176" y1="230" x2="176" y2="132" stroke="#d9b46a" stroke-width="4"/><rect x="176" y="132" width="58" height="40" fill="#101018" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<g fill="#f5f2ea"><circle cx="205" cy="148" r="6"/><circle cx="199" cy="152" r="5"/><circle cx="211" cy="152" r="5"/><circle cx="201" cy="158" r="5"/><circle cx="209" cy="158" r="5"/></g><circle cx="205" cy="153" r="3" fill="' + a + '"/>' +
        '<path d="M120 382 L150 368 L184 382 L150 392 Z" fill="#2a2a3a"/><path d="M134 372 L138 354 L146 366 L154 354 L160 370" stroke="#ffd86b" stroke-width="2" fill="none"/>' + starfield(13, 14);
    },
    /* 14 절제 Temperance */
    function (a) {
      return '<circle cx="150" cy="112" r="18" fill="' + a + '"/>' + rays(150, 112, 22, 34, 10, a, 2.5, 0.85) +
        '<path d="M150 158 Q112 168 112 224 Q74 206 54 172 Q92 166 116 190 Q126 170 150 158 Z" fill="#e8f2fa" opacity=".9"/>' +
        '<path d="M150 158 Q188 168 188 224 Q226 206 246 172 Q208 166 184 190 Q174 170 150 158 Z" fill="#e8f2fa" opacity=".9"/>' +
        '<circle cx="150" cy="150" r="13" fill="#f3d9a0"/><path d="M150 166 L114 340 L186 340 Z" fill="#f7f2e6"/><path d="M114 260 Q150 274 186 260" stroke="#bfe8ff" stroke-width="3" fill="none"/>' +
        '<path d="M118 214 L98 246 Q88 260 106 262 L128 262 Q136 256 128 246 L118 232 Z" fill="#d9b46a"/><path d="M182 206 L162 238 Q152 252 170 254 L192 254 Q200 248 192 238 L182 224 Z" fill="#d9b46a"/>' +
        '<path d="M116 232 Q150 204 184 224" stroke="#bfe8ff" stroke-width="4" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/>' +
        '<path d="M24 394 Q80 362 150 372 Q220 362 276 394 Z" fill="#2a5a4a"/>' +
        '<path d="M198 356 Q228 336 262 356 Q246 380 218 376 Z" fill="#2f6a8a" opacity=".8"/>' +
        '<g stroke="#4a8a5a" stroke-width="2.5"><line x1="66" y1="394" x2="66" y2="330"/><line x1="86" y1="394" x2="86" y2="344"/></g><circle cx="66" cy="326" r="7" fill="#ffd86b"/><circle cx="86" cy="340" r="6" fill="#ffd86b"/>' +
        '<path d="M150 272 Q120 290 104 344 Q150 356 196 344 Q180 290 150 272 Z" fill="#1f4a5a" opacity=".4"/>' + starfield(14, 12);
    },
    /* 15 악마 The Devil */
    function (a) {
      return '<circle cx="150" cy="118" r="26" fill="none" stroke="' + a + '" stroke-width="3"/>' + '<polygon points="' + pts(150, 118, 5, 20, 8, 180) + '" fill="none" stroke="' + a + '" stroke-width="2.5"/>' +
        '<path d="M110 168 Q70 128 46 170 Q72 168 88 180 Q98 170 110 168 Z" fill="#5a1428" stroke="' + a + '" stroke-width="1.5"/><path d="M190 168 Q230 128 254 170 Q228 168 212 180 Q202 170 190 168 Z" fill="#5a1428" stroke="' + a + '" stroke-width="1.5"/>' +
        '<path d="M150 176 Q116 186 104 344 L196 344 Q184 186 150 176 Z" fill="#3a0f1e" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<circle cx="150" cy="156" r="15" fill="#e0b090"/><path d="M132 146 Q124 116 142 130 Q136 142 140 150 Z M168 146 Q176 116 158 130 Q164 142 160 150 Z" fill="' + a + '"/>' +
        '<path d="M140 164 L160 164" stroke="#3a0f1e" stroke-width="2"/><path d="M120 246 Q114 276 104 300" stroke="#e0b090" stroke-width="6" stroke-linecap="round"/><path d="M180 246 Q186 276 196 300" stroke="#e0b090" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="116" y="336" width="68" height="34" rx="4" fill="#1c0a12" stroke="#d9b46a" stroke-width="1.8"/>' +
        '<path d="M88 314 Q80 318 86 330 Q94 338 102 330 Q100 318 88 314 Z M212 314 Q220 318 214 330 Q206 338 198 330 Q200 318 212 314 Z" fill="none" stroke="' + a + '" stroke-width="2.5"/>' +
        '<circle cx="94" cy="354" r="9" fill="#e0b090"/><path d="M94 364 L82 388 L106 388 Z" fill="#8a3a4a"/><circle cx="206" cy="354" r="9" fill="#e0b090"/><path d="M206 364 L194 388 L218 388 Z" fill="#8a3a4a"/>' +
        '<path d="M214 300 Q236 320 228 346 Q222 328 210 322 Z" fill="' + a + '"/><path d="M104 262 L196 262" stroke="#d9b46a" stroke-width="1.2" opacity=".5"/>' + flame(232, 356, 18, '#ff9a4a', '#ffe08a') + starfield(15, 12);
    },
    /* 16 탑 The Tower */
    function (a) {
      return '<path d="M24 394 L60 340 L110 358 L150 330 L196 362 L240 338 L276 394 Z" fill="#1a1a34"/>' +
        '<rect x="122" y="160" width="56" height="186" fill="#3a2f5e" stroke="#d9b46a" stroke-width="2.2"/>' +
        '<path d="M114 160 L150 130 L186 160 Z" fill="#2a1f48" stroke="#d9b46a" stroke-width="2"/>' +
        '<rect x="138" y="286" width="24" height="60" rx="10" fill="#1a1430" stroke="#d9b46a" stroke-width="1.5"/>' +
        '<rect x="136" y="196" width="12" height="18" fill="#ffb14a"/><rect x="152" y="196" width="12" height="18" fill="#ffb14a"/><rect x="136" y="240" width="12" height="18" fill="#ffb14a"/><rect x="152" y="240" width="12" height="18" fill="#ffb14a"/>' +
        '<polygon points="60,84 104,84 84,112 120,112 96,140 136,152 120,160 84,128 104,114 70,114" fill="#ffe08a"/>' +
        spark(150, 148, 22, '#fff0a0') + spark(150, 148, 34, '#ffb14a', .7) +
        '<path d="M170 118 L200 100 L192 126 L214 118 L198 140 L176 138 Z" fill="#ffd86b" stroke="#b98a3a" stroke-width="1.2"/>' +
        flame(148, 196, 12, '#ff7a3a', '#ffe08a') + flame(162, 240, 10, '#ff7a3a', '#ffe08a') + flame(150, 132, 16, '#ff7a3a', '#ffe08a') +
        '<g transform="rotate(28 96 240)"><circle cx="96" cy="226" r="8" fill="#f3d9a0"/><path d="M96 234 L84 268 L108 268 Z" fill="#8aa0d8"/><path d="M84 242 L68 232 M108 242 L124 230" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round"/></g>' +
        '<g transform="rotate(-32 212 262)"><circle cx="212" cy="248" r="8" fill="#f3d9a0"/><path d="M212 256 L200 290 L224 290 Z" fill="#d06a8a"/><path d="M200 264 L184 254 M224 264 L240 252" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round"/></g>' +
        '<path d="M44 108 Q70 84 100 96 Q70 96 62 122 Z" fill="#3a3a5a"/><path d="M210 92 Q240 80 262 104 Q232 98 220 118 Z" fill="#3a3a5a"/>' + starfield(16, 12);
    },
    /* 17 별 The Star */
    function (a) {
      return star8(150, 122, 34, 12, a) + '<circle cx="150" cy="122" r="9" fill="#fff6d8"/>' +
        '<g fill="' + a + '">' + (function () { var s = '', pos = [[74, 100], [104, 82], [150, 76], [196, 82], [226, 100], [64, 140], [236, 140]]; for (var i = 0; i < pos.length; i++) s += spark(pos[i][0], pos[i][1], 7, a, .95); return s; })() + '</g>' +
        '<path d="M24 394 Q80 336 150 350 Q220 336 276 394 Z" fill="#1f4a6a"/>' +
        '<ellipse cx="172" cy="356" rx="56" ry="20" fill="#2f6a9a" stroke="' + a + '" stroke-width="1.5"/><ellipse cx="172" cy="356" rx="36" ry="12" fill="none" stroke="' + a + '" stroke-width="1.2" opacity=".6"/>' +
        '<circle cx="112" cy="266" r="11" fill="#f3d9a0"/><path d="M112 278 L86 354 L146 354 Z" fill="#f7f2e6"/>' +
        '<path d="M86 296 L66 330 L84 334 L98 306 Z" fill="#d9b46a"/><path d="M128 296 L150 330 L134 338 L116 306 Z" fill="#d9b46a"/>' +
        '<path d="M62 300 Q50 326 66 334" stroke="#bfe8ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M152 296 Q170 310 190 330" stroke="#bfe8ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="2 6"/>' +
        '<line x1="232" y1="330" x2="232" y2="262" stroke="#7a5a3a" stroke-width="5"/><circle cx="232" cy="248" r="22" fill="#2f6a4a"/><path d="M232 226 Q244 210 252 220 Q242 228 232 228 Z" fill="' + a + '"/>' + starfield(17, 18);
    },
    /* 18 달 The Moon */
    function (a) {
      return '<circle cx="150" cy="136" r="46" fill="' + a + '" opacity=".95"/>' + crescent(158, 132, 40, '#1a2450', .9) +
        '<g fill="' + a + '"><circle cx="140" cy="128" r="3"/><circle cx="140" cy="128" r="0" /></g>' +
        rays(150, 136, 52, 66, 14, a, 2, .55) +
        '<g fill="#bfd4ff" opacity=".85"><path d="M110 190 Q114 200 110 206 Q106 200 110 190 Z"/><path d="M150 210 Q154 220 150 226 Q146 220 150 210 Z"/><path d="M190 190 Q194 200 190 206 Q186 200 190 190 Z"/></g>' +
        '<rect x="48" y="212" width="24" height="122" fill="#1c2452" stroke="#d9b46a" stroke-width="1.6"/><path d="M48 212 L60 194 L72 212 Z" fill="#1c2452" stroke="#d9b46a" stroke-width="1.6"/><rect x="228" y="212" width="24" height="122" fill="#1c2452" stroke="#d9b46a" stroke-width="1.6"/><path d="M228 212 L240 194 L252 212 Z" fill="#1c2452" stroke="#d9b46a" stroke-width="1.6"/>' +
        '<path d="M130 394 Q140 340 118 300 L134 296 Q150 338 150 360 Q152 336 168 296 L184 300 Q162 342 170 394 Z" fill="#3a4a7a"/>' +
        '<g fill="#dfe6ff"><ellipse cx="92" cy="318" rx="20" ry="10"/><circle cx="74" cy="302" r="9"/><path d="M68 296 L62 282 L74 292 Z"/><path d="M112 320 Q126 306 118 296" stroke="#dfe6ff" stroke-width="3" fill="none"/></g>' +
        '<g fill="#c8d0ea"><ellipse cx="210" cy="318" rx="20" ry="10"/><circle cx="228" cy="302" r="9"/><path d="M234 296 L240 282 L228 292 Z"/><path d="M190 320 Q176 306 184 296" stroke="#c8d0ea" stroke-width="3" fill="none"/></g>' +
        '<ellipse cx="150" cy="372" rx="38" ry="14" fill="#2a4a8a" stroke="' + a + '" stroke-width="1.4"/><ellipse cx="150" cy="372" rx="16" ry="8" fill="#e0604a"/><path d="M134 368 L122 358 M166 368 L178 358" stroke="#e0604a" stroke-width="3" stroke-linecap="round"/>' + starfield(18, 14);
    },
    /* 19 태양 The Sun */
    function (a) {
      return '<circle cx="150" cy="134" r="48" fill="' + a + '"/>' + rays(150, 134, 56, 82, 16, a, 4, .95) + rays(150, 134, 56, 70, 16, a, 2, .8) +
        '<circle cx="134" cy="126" r="4" fill="#7a4a10"/><circle cx="166" cy="126" r="4" fill="#7a4a10"/><path d="M132 148 Q150 164 168 148" stroke="#7a4a10" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<rect x="24" y="286" width="252" height="46" fill="#8a5a2a" opacity=".55"/><g stroke="#5a3a1a" stroke-width="1.5" opacity=".7"><line x1="24" y1="302" x2="276" y2="302"/><line x1="24" y1="318" x2="276" y2="318"/><line x1="70" y1="286" x2="70" y2="332"/><line x1="130" y1="286" x2="130" y2="332"/><line x1="194" y1="286" x2="194" y2="332"/><line x1="244" y1="286" x2="244" y2="332"/></g>' +
        '<g stroke="#3a7a3a" stroke-width="3"><line x1="54" y1="394" x2="54" y2="320"/><line x1="246" y1="394" x2="246" y2="320"/><line x1="92" y1="394" x2="92" y2="338"/><line x1="210" y1="394" x2="210" y2="338"/></g>' +
        '<g fill="' + a + '"><circle cx="54" cy="314" r="13"/><circle cx="246" cy="314" r="13"/><circle cx="92" cy="334" r="10"/><circle cx="210" cy="334" r="10"/></g>' +
        '<g fill="#7a4a10"><circle cx="54" cy="314" r="6"/><circle cx="246" cy="314" r="6"/><circle cx="92" cy="334" r="4.5"/><circle cx="210" cy="334" r="4.5"/></g>' +
        '<ellipse cx="150" cy="344" rx="44" ry="20" fill="#f7f2e6"/><circle cx="194" cy="326" r="12" fill="#f7f2e6"/><path d="M200 316 L206 304 L194 312 Z" fill="#f7f2e6"/><g stroke="#d8d2c0" stroke-width="5" stroke-linecap="round"><line x1="118" y1="360" x2="116" y2="384"/><line x1="146" y1="362" x2="146" y2="386"/><line x1="178" y1="360" x2="180" y2="384"/></g>' +
        '<circle cx="150" cy="302" r="10" fill="#f3d9a0"/><path d="M150 312 L136 344 L164 344 Z" fill="#e0604a"/><line x1="160" y1="320" x2="210" y2="286" stroke="#7a4a10" stroke-width="3"/><path d="M210 286 L242 272 L236 296 Z" fill="#e0604a"/>' + spark(64, 84, 8, a) + spark(238, 92, 7, a);
    },
    /* 20 심판 Judgement */
    function (a) {
      return '<ellipse cx="150" cy="128" rx="60" ry="22" fill="#f7f2e6" opacity=".95"/>' +
        '<path d="M150 118 Q106 74 82 96 Q104 118 130 124 Z M150 118 Q194 74 218 96 Q196 118 170 124 Z" fill="#f7f2e6" opacity=".85"/>' +
        '<circle cx="150" cy="118" r="13" fill="#f3d9a0"/>' +
        '<path d="M138 132 L104 152 L98 142 L130 124 Z" fill="' + a + '"/><rect x="70" y="140" width="34" height="24" fill="#e0604a" opacity=".9" transform="rotate(-18 87 152)"/><line x1="86" y1="152" x2="86" y2="168" stroke="#e0604a" stroke-width="3"/>' +
        '<g fill="none" stroke="' + a + '" stroke-width="2.5" opacity=".8"><path d="M62 122 A16 16 0 0 1 62 146"/><path d="M50 114 A26 26 0 0 1 50 154"/></g>' +
        '<path d="M24 346 Q90 314 150 330 Q214 314 276 346 L276 394 L24 394 Z" fill="#3a5a7a"/>' +
        '<g fill="#6a8ab0"><path d="M24 346 L70 306 L112 336 L150 300 L190 336 L230 306 L276 346 Z"/></g>' +
        '<g stroke="#d9b46a" stroke-width="4"><line x1="150" y1="166" x2="150" y2="272"/><line x1="134" y1="164" x2="166" y2="164"/></g>' +
        '<g><rect x="86" y="336" width="46" height="34" rx="4" fill="#2a3a5a" stroke="#d9b46a" stroke-width="1.6"/><circle cx="109" cy="322" r="10" fill="#f3d9a0"/><path d="M109 332 L90 372 L128 372 Z" fill="#e8e6f0"/><path d="M96 342 L80 322 M122 342 L138 322" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round"/></g>' +
        '<g><rect x="168" y="336" width="46" height="34" rx="4" fill="#2a3a5a" stroke="#d9b46a" stroke-width="1.6"/><circle cx="191" cy="322" r="10" fill="#f3d9a0"/><path d="M191 332 L172 372 L210 372 Z" fill="#e8e6f0"/><path d="M178 342 L162 322 M204 342 L220 322" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round"/></g>' +
        '<circle cx="150" cy="330" r="9" fill="#f3d9a0"/><path d="M150 338 L136 374 L164 374 Z" fill="#f7f2e6"/>' + starfield(20, 12);
    },
    /* 21 세계 The World */
    function (a) {
      return '<ellipse cx="150" cy="230" rx="80" ry="124" fill="none" stroke="#7a9a4a" stroke-width="15"/><ellipse cx="150" cy="230" rx="80" ry="124" fill="none" stroke="' + a + '" stroke-width="2" stroke-dasharray="7 9" opacity=".9"/>' +
        '<ellipse cx="150" cy="230" rx="66" ry="108" fill="#1f3560" stroke="' + a + '" stroke-width="1.5"/>' +
        '<path d="M150 106 L150 128 M150 332 L150 354" stroke="#e0604a" stroke-width="5"/>' +
        '<circle cx="150" cy="188" r="13" fill="#f3d9a0"/><path d="M150 204 L128 268 L172 268 Z" fill="#c06aa8"/>' +
        '<path d="M128 214 L96 196 M172 214 L204 196" stroke="#f3d9a0" stroke-width="5" stroke-linecap="round"/><line x1="96" y1="196" x2="88" y2="160" stroke="' + a + '" stroke-width="3.5" stroke-linecap="round"/><line x1="204" y1="196" x2="212" y2="160" stroke="' + a + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M130 268 Q120 300 104 330" stroke="#c06aa8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M170 268 Q186 296 196 326" stroke="#8a7ae0" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<path d="M140 216 Q104 236 110 274" stroke="#8a7ae0" stroke-width="5" fill="none" opacity=".85"/><path d="M160 216 Q196 236 190 274" stroke="#c06aa8" stroke-width="5" fill="none" opacity=".85"/>' +
        star8(150, 122, 16, 6, a) + star8(150, 344, 14, 5, a) +
        '<g fill="' + a + '"><path d="M34 86 Q48 74 60 86 Q48 84 46 98 Q42 86 34 86 Z"/><path d="M240 86 Q252 74 266 86 Q256 84 254 98 Q250 86 240 86 Z"/><circle cx="36" cy="372" r="8"/><path d="M28 362 L24 350 L38 358 Z"/><path d="M264 372 Q276 366 270 356 L258 360 Z"/></g>' +
        '<g fill="none" stroke="' + a + '" stroke-width="2"><circle cx="48" cy="370" r="9"/><circle cx="252" cy="370" r="9"/></g>' + starfield(21, 14);
    }
  ];

  var CARD_IMG = ["rws-00-fool.webp", "rws-01-magician.webp", "rws-02-priestess.webp", "rws-03-empress.webp", "rws-04-emperor.webp", "rws-05-hierophant.webp", "rws-06-lovers.webp", "rws-07-chariot.webp", "rws-08-strength.webp", "rws-09-hermit.webp", "rws-10-wheel.webp", "rws-11-justice.webp", "rws-12-hanged.webp", "rws-13-death.webp", "rws-14-temperance.webp", "rws-15-devil.webp", "rws-16-tower.webp", "rws-17-star.webp", "rws-18-moon.webp", "rws-19-sun.webp", "rws-20-judgement.webp", "rws-21-world.webp"];
  function cardSvg(idx, opts) {
    opts = opts || {};
    var name = String(opts.name || '');
    var revCls = opts.rev ? ' tcard-svg--rev' : '';
    var file = CARD_IMG[idx] || CARD_IMG[0];
    return '<img class="tcard-svg tcard-img' + revCls + '" src="../shared/cards/' + file + '" alt="' + esc(opts.aria || name) + '" loading="eager" decoding="async" draggable="false">';
  }

  function cardBackSvg(opts) {
    opts = opts || {};
    var uid = 'b' + (opts.uid || 'x');
    return '<svg class="tcard-svg tcard-back-svg" viewBox="0 0 300 500" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="bk' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#141235"/><stop offset=".5" stop-color="#241a56"/><stop offset="1" stop-color="#0e0c28"/></linearGradient></defs>' +
      '<rect x="2" y="2" width="296" height="496" rx="22" fill="url(#bk' + uid + ')"/>' +
      '<rect x="2" y="2" width="296" height="496" rx="22" fill="none" stroke="#d9b46a" stroke-width="4"/>' +
      '<rect x="12" y="12" width="276" height="476" rx="14" fill="none" stroke="#f0d48a" stroke-width="1.1" opacity=".75"/>' +
      '<rect x="24" y="24" width="252" height="452" rx="10" fill="none" stroke="#d9b46a" stroke-width="1.2" stroke-dasharray="2 7" opacity=".7"/>' +
      '<circle cx="150" cy="250" r="96" fill="none" stroke="#d9b46a" stroke-width="1.6" opacity=".85"/>' +
      '<circle cx="150" cy="250" r="76" fill="none" stroke="#f0d48a" stroke-width="1" opacity=".65"/>' +
      '<circle cx="150" cy="250" r="46" fill="none" stroke="#d9b46a" stroke-width="2"/>' +
      star8(150, 250, 118, 34, '#d9b46a', .14) + star8(150, 250, 82, 22, '#f0d48a', .28) +
      crescent(150, 250, 26, '#f0d48a', .95) + star8(172, 232, 18, 5, '#fff6d8') +
      '<g fill="#f0d48a">' + spark(150, 96, 9, '#f0d48a') + spark(150, 404, 9, '#f0d48a') + spark(64, 250, 7, '#f0d48a') + spark(236, 250, 7, '#f0d48a') +
      spark(86, 122, 5, '#f0d48a', .8) + spark(214, 122, 5, '#f0d48a', .8) + spark(86, 378, 5, '#f0d48a', .8) + spark(214, 378, 5, '#f0d48a', .8) + '</g>' +
      '<circle cx="150" cy="250" r="6" fill="#fff6d8"/>' +
      '</svg>';
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  g.TarotCards = { cardSvg: cardSvg, cardBackSvg: cardBackSvg, count: 22, pal: PAL };
})(window);
