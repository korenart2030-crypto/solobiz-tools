/* ============================================================================
   pet-assistant-card.js — 연령대 큰 버튼 1탭 비서 + 일하는 강아지·고양이 카드
   ----------------------------------------------------------------------------
   · 7개국(ko · en · ja · zh-Hant · de · fr · es) — 공통 JSON 1세트(원가 ₩0)
   · 연령대 큰 버튼 5개(20대 ~ 60대+) + 직업·지역(선택) + 출생연도(선택)
       → localStorage('kp_pet_assistant_profile_v1') 저장
       → window.KP_PET_AGE_BAND + CustomEvent('kp:age-band-change') 로 PR #174 뉴스레터 폼에 age_band 자동 첨부
       → 로그인 회원이면 D1 age_band 전송 후크(transport 또는 enableSync) — 비밀번호·주민번호 0개
   · 국민연금 출생연도 → 노령연금 지급개시 연령 표(공식 공고 확인 필수 배지)
   · 공식 1탭 바로가기 4곳 (정부24 보조금24 · 국세청 홈택스 · 국민건강보험공단 · 국민연금공단 내 연금)
   · 간식 주기 → 빵빠레 · 하트 폭발 · 에너지 100% · 진화 4단계 (pet-snacks-engine.js)
       · 간식 잔액은 AI 상담·리포트에 절대 사용 불가 (엔진 하드 가드)
   · prefers-reduced-motion 존중 · 외부 라이브러리 0 · 의존성 0
   사용:
     <div data-kp-pet-assistant data-config="/assets/data/pet-assistant-config.json"></div>
     <script src="/assets/js/pet-snacks-engine.js"></script>
     <script src="/assets/js/pet-assistant-card.js"></script>
   ========================================================================== */
(function (w, d) {
  'use strict';
  if (w.KPPetAssistant && w.KPPetAssistant.__v) return;

  var VERSION = '20270102a';
  var PROFILE_KEY = 'kp_pet_assistant_profile_v1';
  var TOKEN_KEY = 'korenart_member_token_v1';
  var DEFAULT_CONFIG = '/assets/data/pet-assistant-config.json';
  var BANDS = ['20s', '30s', '40s', '50s', '60p'];
  var OFFICIAL_ORDER = ['gov24', 'hometax', 'nhis', 'nps'];
  var HEART_GLYPHS = ['💖', '💛', '✨', '🎉', '🦴', '💗'];
  var LANGS = ['ko', 'en', 'ja', 'zh-Hant', 'de', 'fr', 'es'];

  var instance = null;

  /* ── 유틸 ───────────────────────────────────────────────────────────── */
  function lsGet(key) { try { return w.localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, v) { try { w.localStorage.setItem(key, v); } catch (e) {} }
  function lsDel(key) { try { w.localStorage.removeItem(key); } catch (e) {} }
  function reduced() { try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }

  function normalizeLang(input) {
    var s = String(input == null ? '' : input).trim().toLowerCase().replace('_', '-');
    if (!s) return 'ko';
    if (s === 'zh' || s.indexOf('zh-') === 0) return 'zh-Hant';
    if (s === 'kr') return 'ko';
    if (LANGS.indexOf(s) >= 0) return s;
    var two = s.slice(0, 2);
    if (LANGS.indexOf(two) >= 0) return two === 'zh' ? 'zh-Hant' : two;
    if (two === 'ko') return 'ko';
    return 'ko';
  }
  function detectLang(opts, cfg) {
    var fromOpts = opts && opts.lang;
    if (fromOpts) return normalizeLang(fromOpts);
    try {
      var q = new URLSearchParams(w.location.search || '');
      var ql = q.get('lang');
      if (ql) return normalizeLang(ql);
    } catch (e) {}
    var html = d.documentElement ? d.documentElement.getAttribute('lang') : '';
    if (html) return normalizeLang(html);
    return normalizeLang(cfg && cfg.defaultLang);
  }
  function workerLang(lang) {
    if (lang === 'zh-Hant') return 'zh';
    return lang;
  }
  function tpl(str, map) {
    return String(str == null ? '' : str).replace(/\{(\w+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? String(map[k]) : m;
    });
  }
  function h(tag, attrs, kids) {
    var n = d.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = String(v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else if (k === 'value') n.value = v;
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    appendKids(n, kids);
    return n;
  }
  function appendKids(n, kids) {
    if (kids == null) return;
    if (typeof kids === 'string' || typeof kids === 'number') { n.appendChild(d.createTextNode(String(kids))); return; }
    if (Array.isArray(kids)) {
      for (var i = 0; i < kids.length; i++) appendKids(n, kids[i]);
      return;
    }
    n.appendChild(kids);
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function findIn(root, sel) { return root ? root.querySelector(sel) : null; }

  /* ── 인스턴스 ───────────────────────────────────────────────────────── */
  function createInstance(opts) {
    opts = opts || {};
    var mount = typeof opts.mount === 'string' ? d.querySelector(opts.mount) : opts.mount;
    if (!mount) {
      var auto = d.querySelector('[data-kp-pet-assistant]');
      mount = auto;
    }
    if (!mount) return null;

    var configSrc = opts.configSrc || mount.getAttribute('data-config') || DEFAULT_CONFIG;
    var enableSync = opts.enableSync != null ? !!opts.enableSync : (mount.getAttribute('data-enable-sync') === '1');
    var transport = typeof opts.transport === 'function' ? opts.transport : null;
    var loggedInOverride = opts.loggedIn != null ? opts.loggedIn : null;

    var config = null;
    var lang = 'ko';
    var profile = loadProfile();
    var engine = null;
    var celebrationTimer = 0;
    var state = null;
    var els = {};        /* 렌더된 요소 참조 */
    var mounted = false;

    function loadProfile() {
      var p = { age_band: '', job: '', region: '', birth_year: '', pet: 'dog' };
      var raw = lsGet(PROFILE_KEY);
      if (raw) {
        try {
          var j = JSON.parse(raw);
          if (j && typeof j === 'object') {
            if (BANDS.indexOf(j.age_band) >= 0) p.age_band = j.age_band;
            if (typeof j.job === 'string') p.job = j.job;
            if (typeof j.region === 'string') p.region = j.region;
            if (/^\d{4}$/.test(String(j.birth_year || ''))) p.birth_year = String(j.birth_year);
            p.pet = j.pet === 'cat' ? 'cat' : 'dog';
          }
        } catch (e) {}
      }
      return p;
    }
    function saveProfile() {
      lsSet(PROFILE_KEY, JSON.stringify({
        age_band: profile.age_band || '',
        job: profile.job || '',
        region: String(profile.region || '').slice(0, 30),
        birth_year: profile.birth_year || '',
        pet: profile.pet === 'cat' ? 'cat' : 'dog'
      }));
    }

    function tx(key) {
      var v = config && config[key];
      if (v && typeof v === 'object' && !Array.isArray(v)) return v[lang] != null ? v[lang] : v.ko;
      return v;
    }
    function txOf(obj) {
      if (obj == null) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] != null ? obj[lang] : (obj.ko != null ? obj.ko : '');
    }
    function bandCfg(id) { return config && config.ageBands ? config.ageBands[id] : null; }
    function isLoggedIn() {
      if (loggedInOverride != null) return !!loggedInOverride;
      return !!((lsGet(TOKEN_KEY) || '').trim());
    }

    /* ── 엔진 ────────────────────────────────────────────────────────── */
    function makeEngine() {
      var NS = w.KPPetSnacksEngine;
      if (!NS || typeof NS.createEngine !== 'function') return null;
      var stages = (config.evolution || []).map(function (s) { return { id: s.id, minFed: s.minFed }; });
      var rules = {};
      var nums = config.goldenRatioNumbers || {};
      if (nums.dailyNyang != null) rules.dailyNyang = nums.dailyNyang;
      if (nums.streakDays != null) rules.streakDays = nums.streakDays;
      if (nums.streakSnacks != null) rules.streakSnacks = nums.streakSnacks;
      if (nums.streakMonthlyCap != null) rules.streakMonthlyCap = nums.streakMonthlyCap;
      if (nums.shareDailyCap != null) rules.shareDailyCap = nums.shareDailyCap;
      if (nums.subDailySnacks != null) rules.subDailySnacks = nums.subDailySnacks;
      if (nums.subMonthlyCap != null) rules.subMonthlyCap = nums.subMonthlyCap;
      if (nums.energyFull != null) rules.energyFull = nums.energyFull;
      var e = NS.createEngine({
        storage: w.localStorage,
        stages: stages,
        rules: rules,
        guardMessage: txOf(config.guardMessage)
      });
      e.on('change', function (st) { state = st; updatePet(); });
      e.on('celebrate', function (ev) { runCelebration(ev); });
      return e;
    }

    /* ── 나이대·프로필 → 밖으로 알리기 (PR #174 연동 훅) ─────────────── */
    function publishAgeBand(doSync) {
      var band = profile.age_band || null;
      try { w.KP_PET_AGE_BAND = band; } catch (e) {}
      var bc = band ? bandCfg(band) : null;
      var detail = {
        age_band: band,
        lang: workerLang(lang),
        cardLang: lang,
        job: profile.job || null,
        region: profile.region || null,
        topics: bc && bc.topics ? bc.topics.slice() : [],
        source: 'pet-assistant'
      };
      try {
        if (typeof w.CustomEvent === 'function') {
          w.dispatchEvent(new w.CustomEvent('kp:age-band-change', { detail: detail }));
        }
      } catch (e2) {}
      if (doSync) syncAgeBandToD1(detail);
      return detail;
    }
    function syncAgeBandToD1() {
      if (!profile.age_band) return false;
      if (!isLoggedIn()) return false;
      var body = { age_band: profile.age_band, lang: workerLang(lang), source: 'pet-assistant' };
      if (transport) {
        try { transport(body); return true; } catch (e) { return false; }
      }
      if (!enableSync) return false;
      var base = config.api && config.api.base ? config.api.base : '';
      var path = config.api && config.api.ageBandPath ? config.api.ageBandPath : '';
      if (!base || !path) return false;
      try {
        var headers = { 'Content-Type': 'application/json' };
        var tok = (lsGet(TOKEN_KEY) || '').trim();
        if (tok) headers.Authorization = 'Bearer ' + tok;
        w.fetch(base + path, {
          method: 'POST', headers: headers, credentials: 'omit', mode: 'cors', body: JSON.stringify(body)
        }).catch(function () {});
        return true;
      } catch (e2) { return false; }
    }

    /* ── 렌더: 전체 ──────────────────────────────────────────────────── */
    function renderAll() {
      clear(mount);
      mount.className = 'pa-root';
      mount.setAttribute('data-pa-lang', lang);
      mount.setAttribute('lang', lang);
      var cfg = config;
      var T = function (key) { return tx(key); };

      /* 1) 헤더 + 신뢰 배지 */
      var head = h('header', { class: 'pa-head' }, [
        h('h1', { class: 'pa-title', text: T('appTitle') }),
        h('p', { class: 'pa-sub', text: T('appSub') }),
        h('div', { class: 'pa-trust', role: 'note', 'data-pa': 'trust' }, [
          h('span', { class: 'pa-trust__badge', 'data-pa': 'trust-badge' }, ['🔒 ', T('trustBadge')]),
          h('p', { class: 'pa-trust__note', text: T('trustNote') })
        ])
      ]);

      /* 2) 반려친구 + 먹이기 */
      var pet = h('section', { class: 'pa-pet', 'data-pa': 'pet', 'aria-label': T('petTitle') }, [
        h('div', { class: 'pa-pet__stage' }, [
          h('div', { class: 'pa-pet__avatar', 'data-pa': 'avatar', 'aria-hidden': 'true' }, [
            h('span', { class: 'pa-pet__emoji', 'data-pa': 'pet-emoji' }, [cfg.pets[profile.pet].emoji]),
            h('span', { class: 'pa-pet__gear', 'data-pa': 'pet-gear' }, [''])
          ]),
          h('div', { class: 'pa-pet__info' }, [
            h('div', { class: 'pa-pet__row' }, [
              h('strong', { class: 'pa-pet__name', 'data-pa': 'stage-name' }, ['']),
              h('span', { class: 'pa-pet__type', 'data-pa': 'pet-name' }, [txOf(cfg.pets[profile.pet].name)])
            ]),
            h('div', { class: 'pa-pet__speech', 'data-pa': 'speech', 'aria-live': 'polite' }, [T('speechIdle')]),
            h('div', { class: 'pa-pet__energy' }, [
              h('span', { class: 'pa-pet__energy-lb', text: T('energyLabel') }),
              h('div', {
                class: 'pa-pet__bar', 'data-pa': 'bar', role: 'progressbar', 'aria-valuemin': '0',
                'aria-valuemax': '100', 'aria-valuenow': '0', 'aria-label': T('energyLabel')
              }, [h('span', { class: 'pa-pet__fill', 'data-pa': 'fill' })]),
              h('span', { class: 'pa-pet__energy-val', 'data-pa': 'energy-val' }, ['0%'])
            ])
          ])
        ]),
        h('div', { class: 'pa-pet__actions' }, [
          h('div', { class: 'pa-pet__pets', role: 'group', 'aria-label': T('petTitle') }, [
            h('button', {
              type: 'button', class: 'pa-petpick' + (profile.pet === 'dog' ? ' is-on' : ''), 'data-pet': 'dog',
              'aria-pressed': profile.pet === 'dog' ? 'true' : 'false',
              onclick: function () { setPet('dog'); }
            }, [cfg.pets.dog.emoji + ' ' + txOf(cfg.pets.dog.name)]),
            h('button', {
              type: 'button', class: 'pa-petpick' + (profile.pet === 'cat' ? ' is-on' : ''), 'data-pet': 'cat',
              'aria-pressed': profile.pet === 'cat' ? 'true' : 'false',
              onclick: function () { setPet('cat'); }
            }, [cfg.pets.cat.emoji + ' ' + txOf(cfg.pets.cat.name)])
          ]),
          h('button', {
            type: 'button', class: 'pa-feed', 'data-pa': 'feed', onclick: onFeed
          }, ['🦴 ' + T('feedBtn')]),
          h('span', { class: 'pa-pet__count', 'data-pa': 'count' }, ['']),
          h('span', { class: 'pa-pet__next', 'data-pa': 'next' }, [''])
        ]),
        h('div', { class: 'pa-celeb', 'data-pa': 'celeb', hidden: true, 'aria-live': 'polite' }, [
          h('div', { class: 'pa-celeb__hearts', 'data-pa': 'hearts', 'aria-hidden': 'true' }, []),
          h('div', { class: 'pa-celeb__banner', 'data-pa': 'banner' }, [''])
        ])
      ]);

      /* 3) 나이대 큰 버튼 + 프로필 */
      var bandBtns = BANDS.map(function (id) {
        var bc = bandCfg(id);
        var on = profile.age_band === id;
        return h('button', {
          type: 'button', class: 'pa-band' + (on ? ' is-on' : ''), 'data-band': id,
          'aria-pressed': on ? 'true' : 'false', onclick: function () { setAgeBand(id); }
        }, [
          h('span', { class: 'pa-band__age', text: txOf(bc.label) }),
          h('span', { class: 'pa-band__tag', text: txOf(bc.tagline) })
        ]);
      });

      var jobSel = h('select', { class: 'pa-input', 'data-pa': 'job', id: 'paJob', onchange: function (e) {
        profile.job = e.target.value || ''; saveProfile(); publishAgeBand(true); renderRec();
      } }, [h('option', { value: '', text: T('jobAny') })].concat(cfg.jobs.map(function (j) {
        var o = h('option', { value: j.id, text: txOf(j.label) });
        if (profile.job === j.id) o.setAttribute('selected', 'selected');
        return o;
      })));
      jobSel.value = profile.job || '';

      var regionIn = h('input', {
        class: 'pa-input', 'data-pa': 'region', id: 'paRegion', type: 'text', maxlength: '30',
        autocomplete: 'off', placeholder: T('regionPh'), value: profile.region || '',
        oninput: function (e) { profile.region = String(e.target.value || '').slice(0, 30); saveProfile(); renderRec(); }
      });

      var birthIn = h('input', {
        class: 'pa-input', 'data-pa': 'birth', id: 'paBirth', type: 'text', inputmode: 'numeric',
        pattern: '[0-9]*', autocomplete: 'off', placeholder: T('birthPh'),
        value: profile.birth_year || '',
        oninput: function (e) {
          var v = String(e.target.value || '').replace(/\D/g, '').slice(0, 4);
          if (e.target.value !== v) e.target.value = v;
          profile.birth_year = v; saveProfile(); renderPension();
        }
      });

      var ask = h('section', { class: 'pa-ask', 'data-pa': 'ask' }, [
        h('h2', { class: 'pa-h2', text: T('ageBandTitle') }),
        h('div', { class: 'pa-bands', role: 'group', 'aria-label': T('ageBandTitle'), 'data-pa': 'bands' }, bandBtns),
        h('div', { class: 'pa-profile', 'data-pa': 'profile' }, [
          h('h3', { class: 'pa-h3', text: T('profileTitle') }),
          h('div', { class: 'pa-profile__grid' }, [
            h('label', { class: 'pa-field', for: 'paJob' }, [h('span', { class: 'pa-field__lb', text: T('jobLabel') }), jobSel]),
            h('label', { class: 'pa-field', for: 'paRegion' }, [h('span', { class: 'pa-field__lb', text: T('regionLabel') }), regionIn]),
            h('label', { class: 'pa-field', for: 'paBirth' }, [h('span', { class: 'pa-field__lb', text: T('birthLabel') }), birthIn])
          ]),
          h('p', { class: 'pa-hint', text: T('birthHint') }),
          h('div', { class: 'pa-profile__foot' }, [
            h('button', { type: 'button', class: 'pa-clear', 'data-pa': 'clear', onclick: onClear }, [T('clearLabel')]),
            h('p', { class: 'pa-privacy', text: T('privacyNote') })
          ])
        ])
      ]);

      /* 4) 국민연금 결과 */
      var pension = h('section', { class: 'pa-pension', 'data-pa': 'pension', hidden: true }, [
        h('div', { class: 'pa-pension__head' }, [
          h('h2', { class: 'pa-h2', text: txOf(cfg.pension.title) }),
          h('span', { class: 'pa-badge', 'data-pa': 'official-badge', text: T('officialBadge') })
        ]),
        h('p', { class: 'pa-pension__result', 'data-pa': 'pension-result' }, ['']),
        h('p', { class: 'pa-pension__note', text: txOf(cfg.pension.note) })
      ]);

      /* 5) 추천 (나이대별 4~5개) */
      var rec = h('section', { class: 'pa-rec', 'data-pa': 'rec' }, [
        h('h2', { class: 'pa-h2', 'data-pa': 'rec-title' }, ['']),
        h('ul', { class: 'pa-items', 'data-pa': 'items' }, []),
        h('p', { class: 'pa-dday', 'data-pa': 'dday', text: T('ddayLine') })
      ]);

      /* 6) 공식 1탭 바로가기 */
      var official = h('section', { class: 'pa-official', 'data-pa': 'official' }, [
        h('h2', { class: 'pa-h2', text: T('officialTitle') }),
        h('p', { class: 'pa-official__note', text: T('officialNote') }),
        h('div', { class: 'pa-official__grid', 'data-pa': 'official-grid' }, OFFICIAL_ORDER.map(function (key) {
          return h('a', {
            class: 'pa-off', href: cfg.official[key].url, target: '_blank', rel: 'noopener noreferrer',
            'data-official': key
          }, [
            h('span', { class: 'pa-off__tag' }, ['{ ' + T('officialBadge') + ' }']),
            h('span', { class: 'pa-off__label', text: txOf(cfg.officialLabels[key]) + ' ↗' })
          ]);
        }))
      ]);

      /* 7) 기능 소개 카드 */
      var features = h('section', { class: 'pa-features', 'data-pa': 'features' }, [
        h('h2', { class: 'pa-h2', text: T('featuresTitle') }),
        h('div', { class: 'pa-features__grid' }, cfg.features.map(function (f) {
          return h('article', { class: 'pa-feature', 'data-feature': f.id }, [
            h('span', { class: 'pa-feature__icon', 'aria-hidden': 'true', text: f.icon }),
            h('b', { class: 'pa-feature__title', text: txOf(f.title) }),
            h('p', { class: 'pa-feature__text', text: txOf(f.text) })
          ]);
        }))
      ]);

      /* 8) 재화 3원 3칸 안내 */
      var resources = h('section', { class: 'pa-resources', 'data-pa': 'resources' }, [
        h('h2', { class: 'pa-h2', text: txOf(cfg.resources.title) }),
        h('div', { class: 'pa-res__grid' }, cfg.resources.columns.map(function (c) {
          return h('article', { class: 'pa-res pa-res--' + c.tone, 'data-res': c.id }, [
            h('b', { class: 'pa-res__title', text: txOf(c.title) }),
            h('p', { class: 'pa-res__desc', text: txOf(c.desc) }),
            h('ul', { class: 'pa-res__list' }, c.bullets.map(function (b) {
              return h('li', { text: txOf(b) });
            }))
          ]);
        })),
        h('p', { class: 'pa-resources__note', text: txOf(cfg.resources.note) })
      ]);

      /* 9) 간식 황금 비율 */
      var golden = h('section', { class: 'pa-golden', 'data-pa': 'golden' }, [
        h('h2', { class: 'pa-h2', text: txOf(cfg.goldenRatio.title) }),
        h('ul', { class: 'pa-golden__list' }, cfg.goldenRatio.rules.map(function (r) {
          return h('li', { class: 'pa-golden__item', 'data-rule': r.id }, [
            h('span', { class: 'pa-golden__icon', 'aria-hidden': 'true', text: r.icon }),
            h('span', { text: txOf(r.text) })
          ]);
        }))
      ]);

      appendKids(mount, [head, pet, ask, pension, rec, official, features, resources, golden]);

      els = {
        trust: findIn(mount, '[data-pa="trust"]'),
        speech: findIn(mount, '[data-pa="speech"]'),
        avatar: findIn(mount, '[data-pa="avatar"]'),
        petEmoji: findIn(mount, '[data-pa="pet-emoji"]'),
        petGear: findIn(mount, '[data-pa="pet-gear"]'),
        petName: findIn(mount, '[data-pa="pet-name"]'),
        stageName: findIn(mount, '[data-pa="stage-name"]'),
        fill: findIn(mount, '[data-pa="fill"]'),
        bar: findIn(mount, '[data-pa="bar"]'),
        energyVal: findIn(mount, '[data-pa="energy-val"]'),
        feed: findIn(mount, '[data-pa="feed"]'),
        count: findIn(mount, '[data-pa="count"]'),
        next: findIn(mount, '[data-pa="next"]'),
        celeb: findIn(mount, '[data-pa="celeb"]'),
        hearts: findIn(mount, '[data-pa="hearts"]'),
        banner: findIn(mount, '[data-pa="banner"]'),
        pension: findIn(mount, '[data-pa="pension"]'),
        pensionResult: findIn(mount, '[data-pa="pension-result"]'),
        recTitle: findIn(mount, '[data-pa="rec-title"]'),
        items: findIn(mount, '[data-pa="items"]')
      };

      renderRec();
      renderPension();
      updatePet(true);
    }

    /* ── 렌더: 나이대 추천 목록 ──────────────────────────────────────── */
    function renderRec() {
      if (!els.recTitle || !els.items) return;
      var band = profile.age_band;
      clear(els.items);
      if (!band || !bandCfg(band)) {
        els.recTitle.textContent = '';
        els.recTitle.hidden = true;
        if (!findIn(mount, '[data-pa="rec-empty"]')) {
          var empty = h('p', { class: 'pa-empty', 'data-pa': 'rec-empty', text: tx('recEmpty') });
          els.items.parentNode.insertBefore(empty, els.items);
        }
        return;
      }
      var oldEmpty = findIn(mount, '[data-pa="rec-empty"]');
      if (oldEmpty && oldEmpty.parentNode) oldEmpty.parentNode.removeChild(oldEmpty);
      var bc = bandCfg(band);
      els.recTitle.hidden = false;
      els.recTitle.textContent = tpl(tx('recTitle'), { band: txOf(bc.label) });
      for (var i = 0; i < bc.items.length; i++) {
        var it = bc.items[i];
        var link = config.official[it.link];
        var li = h('li', { class: 'pa-item', 'data-item': it.id }, [
          h('span', { class: 'pa-item__icon', 'aria-hidden': 'true', text: it.icon }),
          h('div', { class: 'pa-item__body' }, [
            h('b', { class: 'pa-item__title', text: txOf(it.title) }),
            h('p', { class: 'pa-item__note', text: txOf(it.note) })
          ]),
          h('a', {
            class: 'pa-item__go', href: link.url, target: '_blank', rel: 'noopener noreferrer',
            'aria-label': txOf(it.title) + ' — ' + txOf(config.officialLabels[it.link])
          }, [txOf(config.officialLabels[it.link]) + ' ↗'])
        ]);
        els.items.appendChild(li);
      }
    }

    /* ── 렌더: 국민연금 예상 수령 나이 ──────────────────────────────── */
    function pensionFor(year) {
      var rows = config.pension.table || [];
      for (var i = 0; i < rows.length; i++) {
        if (year >= rows[i].from && year <= rows[i].to) return rows[i];
      }
      return null;
    }
    function renderPension() {
      if (!els.pension) return;
      var raw = String(profile.birth_year || '');
      if (!raw) { els.pension.hidden = true; els.pensionResult.textContent = ''; return; }
      els.pension.hidden = false;
      if (!/^(19|20)\d{2}$/.test(raw)) {
        els.pensionResult.textContent = txOf(config.pension.invalid);
        els.pension.setAttribute('data-state', 'invalid');
        return;
      }
      var year = Number(raw);
      if (year < 1900 || year > 2027) {
        els.pensionResult.textContent = txOf(config.pension.invalid);
        els.pension.setAttribute('data-state', 'invalid');
        return;
      }
      var row = pensionFor(year);
      if (!row) {
        els.pensionResult.textContent = txOf(config.pension.invalid);
        els.pension.setAttribute('data-state', 'invalid');
        return;
      }
      els.pension.setAttribute('data-state', 'ok');
      els.pension.setAttribute('data-age', String(row.age));
      els.pensionResult.textContent = tpl(txOf(config.pension.result), {
        year: year, age: row.age, early: row.earlyFrom, late: row.earlyTo
      });
    }

    /* ── 렌더: 반려친구 상태 ─────────────────────────────────────────── */
    function stageMeta(id) {
      var list = config.evolution || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return list[0] || { id: 'basic', gear: '', name: { ko: '' }, desc: { ko: '' }, minFed: 0 };
    }
    function updatePet(silent) {
      if (!engine || !els.speech) return;
      if (!state) state = engine.getState();
      var st = state;
      var meta = stageMeta(st.stage);
      var nextMeta = st.nextStage ? stageMeta(st.nextStage) : null;

      if (els.petEmoji) els.petEmoji.textContent = config.pets[profile.pet].emoji;
      if (els.petGear) els.petGear.textContent = meta.gear || '';
      if (els.petName) els.petName.textContent = txOf(config.pets[profile.pet].name);
      if (els.stageName) els.stageName.textContent = txOf(meta.name);
      if (els.fill) els.fill.style.width = Math.max(0, Math.min(100, st.energy)) + '%';
      if (els.bar) els.bar.setAttribute('aria-valuenow', String(st.energy));
      if (els.energyVal) els.energyVal.textContent = st.energy >= 100 ? tx('energyFull') : st.energy + '%';
      if (els.count) els.count.textContent = tpl(tx('snacksLeft'), { n: st.snacks });
      if (els.feed) {
        els.feed.disabled = st.snacks < 1;
        els.feed.setAttribute('aria-disabled', st.snacks < 1 ? 'true' : 'false');
      }
      if (els.next) {
        if (nextMeta) els.next.textContent = tpl(tx('nextStage'), { n: st.treatsToNext, stage: txOf(nextMeta.name) });
        else els.next.textContent = tx('maxStage');
      }
      mount.setAttribute('data-stage', st.stage);
      mount.setAttribute('data-snacks', String(st.snacks));
      mount.setAttribute('data-energy', String(st.energy));
      mount.setAttribute('data-total-fed', String(st.totalFed));
      mount.setAttribute('data-pet', profile.pet);
      if (!silent && !celebrationTimer && !silent) { /* 발화 문구는 설정 시에만 */ }
      if (silent) {
        if (profile.age_band && bandCfg(profile.age_band)) {
          els.speech.textContent = tpl(tx('speechSelect'), {
            band: txOf(bandCfg(profile.age_band).label), n: bandCfg(profile.age_band).items.length
          });
        } else {
          els.speech.textContent = tx('speechIdle');
        }
      }
    }

    /* ── 빵빠레 · 하트 폭발 · 에너지 100% ─────────────────────────────── */
    function runCelebration(ev) {
      if (!els.celeb) return;
      if (celebrationTimer) { clearTimeout(celebrationTimer); celebrationTimer = 0; }
      clear(els.hearts);
      var meta = stageMeta(ev.stage);
      var msg = '🎉 ' + tx('celebrateTitle') + ' · ' + tx('energyFull');
      if (ev.evolved) msg += ' · ' + tpl(tx('evolveMsg'), { stage: txOf(meta.name) });
      els.banner.textContent = msg;

      if (!reduced()) {
        var n = 16;
        for (var i = 0; i < n; i++) {
          var glyph = HEART_GLYPHS[i % HEART_GLYPHS.length];
          var heart = h('span', { class: 'pa-heart', 'aria-hidden': 'true', text: glyph });
          heart.style.left = (5 + Math.round(Math.random() * 88)) + '%';
          heart.style.setProperty('--pa-dx', Math.round((Math.random() - 0.5) * 120) + 'px');
          heart.style.setProperty('--pa-dur', (1.1 + Math.random() * 0.9).toFixed(2) + 's');
          heart.style.setProperty('--pa-delay', (Math.random() * 0.18).toFixed(2) + 's');
          els.hearts.appendChild(heart);
        }
      }
      els.celeb.hidden = false;
      els.celeb.className = 'pa-celeb is-on';
      mount.setAttribute('data-celebrating', '1');
      if (els.avatar) {
        els.avatar.className = 'pa-pet__avatar is-happy';
      }
      if (els.speech) {
        var speech = '🎉 ' + tx('feedDone');
        if (ev.evolved) speech = '👑 ' + tpl(tx('evolveMsg'), { stage: txOf(meta.name) });
        els.speech.textContent = speech;
      }
      var dur = reduced() ? 1600 : 2800;
      celebrationTimer = setTimeout(function () {
        celebrationTimer = 0;
        if (els.celeb) { els.celeb.className = 'pa-celeb'; els.celeb.hidden = true; clear(els.hearts); }
        if (els.avatar) els.avatar.className = 'pa-pet__avatar';
        mount.removeAttribute('data-celebrating');
      }, dur);
    }

    /* ── 동작 ────────────────────────────────────────────────────────── */
    function onFeed() {
      if (!engine) return null;
      var res = engine.feed();
      if (!res.ok && res.code === 'NO_SNACK' && els.speech) els.speech.textContent = tx('feedNoSnack');
      return res;
    }
    function setPet(pet) {
      profile.pet = pet === 'cat' ? 'cat' : 'dog';
      saveProfile();
      var btns = mount.querySelectorAll('.pa-petpick');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-pet') === profile.pet;
        btns[i].className = 'pa-petpick' + (on ? ' is-on' : '');
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      updatePet(false);
    }
    function setAgeBand(band) {
      if (BANDS.indexOf(band) < 0) return false;
      profile.age_band = band;
      saveProfile();
      var btns = mount.querySelectorAll('.pa-band');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-band') === band;
        btns[i].className = 'pa-band' + (on ? ' is-on' : '');
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      renderRec();
      var bc = bandCfg(band);
      if (els.speech) els.speech.textContent = tpl(tx('speechSelect'), { band: txOf(bc.label), n: bc.items.length });
      publishAgeBand(true);
      return true;
    }
    function setLang(next) {
      var nl = normalizeLang(next);
      lang = nl;
      if (engine) engine.setGuardMessage(txOf(config.guardMessage));
      if (d.documentElement) d.documentElement.setAttribute('lang', nl === 'zh-Hant' ? 'zh-Hant' : nl);
      renderAll();
      publishAgeBand(false);
      return lang;
    }
    function onClear() {
      profile.age_band = '';
      profile.job = '';
      profile.region = '';
      profile.birth_year = '';
      saveProfile();
      renderAll();
      publishAgeBand(false);
    }
    function setProfile(patch) {
      if (!patch) return;
      if (BANDS.indexOf(patch.age_band) >= 0) profile.age_band = patch.age_band;
      if (typeof patch.job === 'string') profile.job = patch.job;
      if (typeof patch.region === 'string') profile.region = patch.region.slice(0, 30);
      if (typeof patch.birth_year === 'string' && /^\d{0,4}$/.test(patch.birth_year)) profile.birth_year = patch.birth_year;
      if (patch.pet === 'cat' || patch.pet === 'dog') profile.pet = patch.pet;
      saveProfile();
      renderAll();
      publishAgeBand(true);
    }

    /* ── 시작 ────────────────────────────────────────────────────────── */
    function init() {
      return w.fetch(configSrc, { cache: 'force-cache' }).then(function (r) {
        if (!r.ok) throw new Error('config HTTP ' + r.status);
        return r.json();
      }).then(function (cfg) {
        config = cfg;
        lang = detectLang(opts, cfg);
        if (d.documentElement) d.documentElement.setAttribute('lang', lang === 'zh-Hant' ? 'zh-Hant' : lang);
        engine = makeEngine();
        if (engine) state = engine.getState();
        /* 로그인 회원 + 저장된 나이대 → 구독/충전은 호출자가 관리, 여기선 상태 반영만 */
        renderAll();
        joined();
        mounted = true;
        return api;
      });
    }
    function joined() {
      if (profile.age_band) {
        try { w.KP_PET_AGE_BAND = profile.age_band; } catch (e) {}
        /* 저장된 값 복원 시에는 이벤트만 조용히 알리고 D1 재전송은 하지 않는다 */
        var bc = bandCfg(profile.age_band);
        var detail = {
          age_band: profile.age_band, lang: workerLang(lang), cardLang: lang,
          job: profile.job || null, region: profile.region || null,
          topics: bc && bc.topics ? bc.topics.slice() : [], source: 'pet-assistant', restored: true
        };
        try { if (typeof w.CustomEvent === 'function') w.dispatchEvent(new w.CustomEvent('kp:age-band-change', { detail: detail })); } catch (e2) {}
      }
    }

    var api = {
      __v: VERSION,
      init: init,
      isMounted: function () { return mounted; },
      get engine() { return engine; },
      get config() { return config; },
      get lang() { return lang; },
      getProfile: function () { return { age_band: profile.age_band || '', job: profile.job || '', region: profile.region || '', birth_year: profile.birth_year || '', pet: profile.pet || 'dog' }; },
      getState: function () { return engine ? engine.getState() : null; },
      setLang: setLang,
      setAgeBand: setAgeBand,
      setProfile: setProfile,
      setPet: setPet,
      feed: onFeed,
      clear: onClear,
      refresh: function () { state = engine ? engine.getState() : null; updatePet(false); },
      setLoggedIn: function (v) { loggedInOverride = v == null ? null : !!v; return isLoggedIn(); },
      setAgeBandTransport: function (fn) { transport = typeof fn === 'function' ? fn : null; },
      setEnableSync: function (v) { enableSync = !!v; },
      syncAgeBand: function () { syncAgeBandToD1(); return isLoggedIn(); },
      publishAgeBand: function () { return publishAgeBand(false); },
      element: mount
    };
    return api;
  }

  function init(opts) {
    if (instance) return Promise.resolve(instance);
    var inst = createInstance(opts || {});
    if (!inst) return Promise.reject(new Error('KPPetAssistant: mount element not found'));
    instance = inst;
    return inst.init();
  }

  /* 자동 시작: [data-kp-pet-assistant] 가 있으면 DOMContentLoaded 뒤 1회 */
  function autoBoot() {
    if (instance) return;
    var m = d.querySelector('[data-kp-pet-assistant]');
    if (!m) return;
    init({ mount: m }).catch(function () { /* 조용히 실패 (페이지 영향 0) */ });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', autoBoot, { once: true });
  else autoBoot();

  w.KPPetAssistant = {
    __v: VERSION,
    init: init,
    get instance() { return instance; },
    setLang: function (l) { return instance ? instance.setLang(l) : null; },
    setAgeBand: function (b) { return instance ? instance.setAgeBand(b) : false; },
    feed: function () { return instance ? instance.feed() : null; },
    getProfile: function () { return instance ? instance.getProfile() : null; },
    getState: function () { return instance ? instance.getState() : null; },
    setLoggedIn: function (v) { return instance ? instance.setLoggedIn(v) : null; },
    setAgeBandTransport: function (fn) { if (instance) instance.setAgeBandTransport(fn); },
    setEnableSync: function (v) { if (instance) instance.setEnableSync(v); },
    publishAgeBand: function () { return instance ? instance.publishAgeBand() : null; },
    normalizeLang: normalizeLang,
    workerLang: workerLang,
    version: VERSION
  };
})(window, document);
