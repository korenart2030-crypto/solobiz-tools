/* Cat Café Defender v2 — i18n dictionary (en / ko / ja / zh / de / fr / es)
   Zero dependencies, zero network. Exposes window.CCD_I18N. */
(function(){
'use strict';

var LANGS = [
  { code:'en', short:'EN', name:'English' },
  { code:'ko', short:'KO', name:'한국어' },
  { code:'ja', short:'JA', name:'日本語' },
  { code:'zh', short:'ZH', name:'中文' },
  { code:'de', short:'DE', name:'Deutsch' },
  { code:'fr', short:'FR', name:'Français' },
  { code:'es', short:'ES', name:'Español' }
];

var DICT = {
/* ============================== ENGLISH ============================== */
en: {
  appTitle:'Cat Café Defender',
  title1:'CAT CAFÉ', title2:'DEFENDER',
  tagline:'DRAG TO MERGE · SUMMON CATS · DEFEND THE CAFÉ!',
  brand:'CAT CAFÉ DEFENDER',
  wave:'WAVE', summon:'SUMMON', full:'FULL', free:'FREE', freeBadge:'FREE ×{n}',
  boost:'GOLDEN BOOST', boostSubReady:'×2 COINS · 15s', boostSubActive:'×2 COINS · {s}s',
  speed:'SPEED', adPill:'▶ AD',
  pause:'Pause', pausedTitle:'PAUSED', pausedSub:'Take a breather — the café will wait.',
  resume:'RESUME', home:'TITLE',
  soundOn:'Sound on/off', soundOff:'Sound on/off', langAria:'Language', pauseAria:'Pause game',
  credit:'Cat Café Defender v2',
  play:'PLAY',
  bestWave:'BEST WAVE', bestCoins:'BEST COINS', bestTier:'UNLOCKED', dailyBest:'TODAY', dailyFmt:'W{w} · {c} coins',
  cardsHead1:'WAVE', cardsHead2:'CLEAR!', cardsSub:'CHOOSE A BONUS', reroll:'REROLL',
  card_dmg_t:'+20% DMG',        card_dmg_d:'All cats hit 20% harder',
  card_spd_t:'+18% ATK SPD',    card_spd_d:'Cats shoot 18% faster',
  card_crit_t:'+15% CRIT',      card_crit_d:'Crits deal ×2.5 damage',
  card_coin_t:'+35% COINS',     card_coin_d:'Thieves drop more gold',
  card_slow_t:'SLOW CREAM',     card_slow_d:'Every hit slows enemies 20%',
  card_splash_t:'+40% SPLASH',  card_splash_d:'Splash radius grows 40%',
  card_pierce_t:'PIERCE +1',    card_pierce_d:'Shots pierce one more thief',
  card_heal_t:'HEAL +2 HEARTS', card_heal_d:'Restore two hearts (or +1 max)',
  card_cat2_t:'FREE LV.2 CAT',  card_cat2_d:'A barista cat joins the counter',
  card_free_t:'FREE SUMMON ×3', card_free_d:'Next 3 summons cost nothing',
  adBadge:'▶ AD PREVIEW', adTitle:'REWARD GRANTED!',
  adSub_boost:'Golden Boost · ×2 coins · 15s', adSub_reroll:'Fresh set of 3 bonus cards', adSub_revive:'Revive · +3 hearts & café shockwave',
  overTitle:'THE CAFÉ CLOSED!', statWave:'WAVE', statCoins:'COINS', statMerges:'MERGES',
  revive:'REVIVE', playAgain:'PLAY AGAIN',
  overHintRevive:'Revive once: +3 hearts & a café shockwave!', overHintNoRevive:'No revives left — the cats need a fresh start!',
  newRecord:'NEW RECORD!', bestLine:'BEST WAVE {w} · BEST COINS {c}',
  evolution:'EVOLUTION', hintDrag1:'DRAG SAME CATS', hintDrag2:'TO MERGE!', guideDrag:'DRAG TO MERGE!',
  bannerWave:'WAVE {n}', bannerBoss:'BOSS WAVE!', bannerBossSub:'RACCOON BOSS',
  merge:'MERGE!', crit:'CRIT', jackpot:'JACKPOT!', doubleCoins:'×2 COINS!', tierUnlocked:'NEW TIER! Lv.{n}',
  cat1:'Cream Kitten', cat2:'Barista Cat', cat3:'Chef Cat', cat4:'Latte Shiba', cat5:'Royal Gold Cat', cat6:'Café Guardian',
  showcaseCrew:'THE CREW  ·  Lv.1  →  Lv.6', showcaseFoes:'SNACK THIEVES',
  enemy_sparrow:'Sparrow', enemy_mouse:'Cheese Mouse', enemy_squirrel:'Squirrel', enemy_raccoon:'Raccoon Boss'
},
/* ============================== KOREAN ============================== */
ko: {
  appTitle:'고양이 카페 디펜더',
  title1:'고양이 카페', title2:'디펜더',
  tagline:'끌어서 합체! · 고양이 소환! · 카페를 지켜요!',
  brand:'고양이 카페 디펜더',
  wave:'웨이브', summon:'소환', full:'가득 참', free:'무료', freeBadge:'무료 ×{n}',
  boost:'골든 부스트', boostSubReady:'×2 코인 · 15초', boostSubActive:'×2 코인 · {s}초',
  speed:'2배속', adPill:'▶ 광고',
  pause:'일시정지', pausedTitle:'일시정지', pausedSub:'잠깐 쉬어 가세요. 카페가 기다리고 있어요.',
  resume:'계속하기', home:'처음으로',
  soundOn:'소리 켜기/끄기', soundOff:'소리 켜기/끄기', langAria:'언어 바꾸기', pauseAria:'게임 일시정지',
  credit:'고양이 카페 디펜더 v2',
  play:'시작',
  bestWave:'최고 웨이브', bestCoins:'최고 코인', bestTier:'해금', dailyBest:'오늘', dailyFmt:'웨이브 {w} · 코인 {c}',
  cardsHead1:'웨이브', cardsHead2:'클리어!', cardsSub:'보너스 하나 고르세요', reroll:'다시 뽑기',
  card_dmg_t:'공격력 +20%',      card_dmg_d:'모든 고양이 공격이 20% 세져요',
  card_spd_t:'공격 속도 +18%',   card_spd_d:'고양이가 18% 더 빨리 쏴요',
  card_crit_t:'치명타 +15%',     card_crit_d:'치명타는 ×2.5 피해예요',
  card_coin_t:'코인 +35%',       card_coin_d:'도둑이 코인을 더 많이 떨어뜨려요',
  card_slow_t:'슬로우 크림',     card_slow_d:'모든 공격이 적을 20% 느리게 해요',
  card_splash_t:'범위 공격 +40%', card_splash_d:'스플래시 범위가 40% 넓어져요',
  card_pierce_t:'관통 +1',       card_pierce_d:'탄환이 도둑 하나를 더 꿰뚫어요',
  card_heal_t:'하트 +2 회복',    card_heal_d:'하트 두 개 회복, 가득이면 최대 +1',
  card_cat2_t:'Lv.2 고양이 공짜', card_cat2_d:'바리스타 고양이가 합류해요',
  card_free_t:'무료 소환 ×3',    card_free_d:'다음 소환 3번은 공짜예요',
  adBadge:'▶ 광고 미리보기', adTitle:'보상 받았어요!',
  adSub_boost:'골든 부스트 · 코인 ×2 · 15초', adSub_reroll:'새 보너스 카드 3장', adSub_revive:'부활 · 하트 +3 & 카페 충격파',
  overTitle:'카페가 닫혔어요!', statWave:'웨이브', statCoins:'코인', statMerges:'합체',
  revive:'부활하기', playAgain:'다시 하기',
  overHintRevive:'한 번 부활! 하트 +3 & 카페 충격파!', overHintNoRevive:'부활 없음 — 새로 시작해요!',
  newRecord:'신기록!', bestLine:'최고 웨이브 {w} · 최고 코인 {c}',
  evolution:'진화', hintDrag1:'같은 고양이를', hintDrag2:'끌어서 합체!', guideDrag:'끌어서 합체!',
  bannerWave:'웨이브 {n}', bannerBoss:'보스 웨이브!', bannerBossSub:'너구리 보스',
  merge:'합체!', crit:'치명', jackpot:'잭팟!', doubleCoins:'코인 ×2!', tierUnlocked:'새 진화! Lv.{n}',
  cat1:'크림 아기냥', cat2:'바리스타 냥이', cat3:'셰프 냥이', cat4:'라떼 시바', cat5:'로열 골드 냥이', cat6:'카페 가디언',
  showcaseCrew:'고양이 가족  ·  Lv.1  →  Lv.6', showcaseFoes:'간식 도둑들',
  enemy_sparrow:'참새', enemy_mouse:'치즈 생쥐', enemy_squirrel:'다람쥐', enemy_raccoon:'너구리 보스'
},
/* ============================== JAPANESE ============================== */
ja: {
  appTitle:'キャットカフェ ディフェンダー',
  title1:'キャットカフェ', title2:'ディフェンダー',
  tagline:'ドラッグで合体！・猫を召喚！・カフェを守れ！',
  brand:'キャットカフェ ディフェンダー',
  wave:'ウェーブ', summon:'召喚', full:'満員', free:'無料', freeBadge:'無料 ×{n}',
  boost:'ゴールデンブースト', boostSubReady:'×2 コイン · 15秒', boostSubActive:'×2 コイン · {s}秒',
  speed:'倍速', adPill:'▶ 広告',
  pause:'一時停止', pausedTitle:'一時停止', pausedSub:'ひと休み。カフェが待っています。',
  resume:'つづける', home:'タイトル',
  soundOn:'サウンド ON/OFF', soundOff:'サウンド ON/OFF', langAria:'言語を切り替え', pauseAria:'ゲームを一時停止',
  credit:'キャットカフェ ディフェンダー v2',
  play:'プレイ',
  bestWave:'最高ウェーブ', bestCoins:'最高コイン', bestTier:'解放', dailyBest:'今日', dailyFmt:'W{w}・{c}コイン',
  cardsHead1:'ウェーブ', cardsHead2:'クリア！', cardsSub:'ボーナスを1つ選ぼう', reroll:'引き直す',
  card_dmg_t:'攻撃力 +20%',     card_dmg_d:'全員の攻撃が20%アップ',
  card_spd_t:'攻撃速度 +18%',   card_spd_d:'18%速く撃てる',
  card_crit_t:'会心 +15%',      card_crit_d:'会心は×2.5ダメージ',
  card_coin_t:'コイン +35%',    card_coin_d:'泥棒の落とすコインが増える',
  card_slow_t:'スロウクリーム', card_slow_d:'攻撃が敵を20%遅くする',
  card_splash_t:'範囲 +40%',    card_splash_d:'スプラッシュ範囲が40%増',
  card_pierce_t:'貫通 +1',      card_pierce_d:'弾がもう1体貫く',
  card_heal_t:'ハート +2',      card_heal_d:'ハート2回復（満タンなら最大+1）',
  card_cat2_t:'Lv.2猫プレゼント', card_cat2_d:'バリスタ猫が仲間入り',
  card_free_t:'無料召喚 ×3',    card_free_d:'次の召喚3回が無料',
  adBadge:'▶ 広告プレビュー', adTitle:'報酬ゲット！',
  adSub_boost:'ゴールデンブースト・コイン×2・15秒', adSub_reroll:'ボーナスカード3枚を引き直し', adSub_revive:'復活・ハート+3＆カフェ衝撃波',
  overTitle:'カフェが閉店！', statWave:'ウェーブ', statCoins:'コイン', statMerges:'合体',
  revive:'復活する', playAgain:'もう一度',
  overHintRevive:'1回だけ復活：ハート+3＆カフェ衝撃波！', overHintNoRevive:'復活なし — 最初からやり直そう！',
  newRecord:'新記録！', bestLine:'最高ウェーブ {w}・最高コイン {c}',
  evolution:'進化', hintDrag1:'同じ猫を', hintDrag2:'ドラッグで合体！', guideDrag:'ドラッグで合体！',
  bannerWave:'ウェーブ {n}', bannerBoss:'ボスウェーブ！', bannerBossSub:'アライグマボス',
  merge:'合体！', crit:'会心', jackpot:'ジャックポット！', doubleCoins:'コイン×2！', tierUnlocked:'新進化！Lv.{n}',
  cat1:'クリーム子猫', cat2:'バリスタ猫', cat3:'シェフ猫', cat4:'ラテ柴', cat5:'ロイヤル金猫', cat6:'カフェ守護神',
  showcaseCrew:'なかま  ·  Lv.1  →  Lv.6', showcaseFoes:'おやつ泥棒',
  enemy_sparrow:'スズメ', enemy_mouse:'チーズネズミ', enemy_squirrel:'リス', enemy_raccoon:'アライグマボス'
},
/* ============================== CHINESE (Traditional / zh-Hant) ============================== */
zh: {
  appTitle:'貓咪咖啡館守護者',
  title1:'貓咪咖啡館', title2:'守護者',
  tagline:'拖動合成！· 召喚貓咪！· 守護咖啡館！',
  brand:'貓咪咖啡館守護者',
  wave:'波次', summon:'召喚', full:'已滿', free:'免費', freeBadge:'免費 ×{n}',
  boost:'黃金加成', boostSubReady:'金幣 ×2 · 15秒', boostSubActive:'金幣 ×2 · {s}秒',
  speed:'倍速', adPill:'▶ 廣告',
  pause:'暫停', pausedTitle:'已暫停', pausedSub:'休息一下，咖啡館在等你。',
  resume:'繼續', home:'返回標題',
  soundOn:'聲音開/關', soundOff:'聲音開/關', langAria:'切換語言', pauseAria:'暫停遊戲',
  credit:'貓咪咖啡館守護者 v2',
  play:'開始',
  bestWave:'最高波次', bestCoins:'最高金幣', bestTier:'已解鎖', dailyBest:'今日', dailyFmt:'第{w}波 · {c}金幣',
  cardsHead1:'第', cardsHead2:'波完成！', cardsSub:'選擇一個獎勵', reroll:'重抽',
  card_dmg_t:'攻擊力 +20%', card_dmg_d:'所有貓咪傷害提高20%',
  card_spd_t:'攻速 +18%',   card_spd_d:'貓咪攻速提高18%',
  card_crit_t:'暴擊 +15%',  card_crit_d:'暴擊造成×2.5傷害',
  card_coin_t:'金幣 +35%',  card_coin_d:'小偷掉落更多金幣',
  card_slow_t:'減速奶油',   card_slow_d:'每次攻擊減速20%',
  card_splash_t:'濺射 +40%', card_splash_d:'濺射範圍擴大40%',
  card_pierce_t:'穿透 +1',  card_pierce_d:'子彈多穿透一個小偷',
  card_heal_t:'生命 +2',    card_heal_d:'恢復兩顆心（滿血則上限+1）',
  card_cat2_t:'免費Lv.2貓', card_cat2_d:'咖啡師貓加入櫃檯',
  card_free_t:'免費召喚 ×3', card_free_d:'接下來3次召喚免費',
  adBadge:'▶ 廣告預覽', adTitle:'獎勵已發放！',
  adSub_boost:'黃金加成 · 金幣×2 · 15秒', adSub_reroll:'重新抽取3張獎勵卡', adSub_revive:'復活 · 生命+3＆咖啡館衝擊波',
  overTitle:'咖啡館關門了！', statWave:'波次', statCoins:'金幣', statMerges:'合成',
  revive:'復活', playAgain:'再玩一次',
  overHintRevive:'可復活一次：生命+3＆咖啡館衝擊波！', overHintNoRevive:'無法復活——重新開始吧！',
  newRecord:'新紀錄！', bestLine:'最高波次 {w} · 最高金幣 {c}',
  evolution:'進化', hintDrag1:'拖動相同的貓', hintDrag2:'來合成！', guideDrag:'拖動合成！',
  bannerWave:'第 {n} 波', bannerBoss:'首領波！', bannerBossSub:'浣熊頭目',
  merge:'合成！', crit:'暴擊', jackpot:'大獎！', doubleCoins:'金幣×2！', tierUnlocked:'新進化！Lv.{n}',
  cat1:'奶油小貓', cat2:'咖啡師貓', cat3:'廚師貓', cat4:'拿鐵柴犬', cat5:'皇家金貓', cat6:'咖啡館守護神',
  showcaseCrew:'貓咪夥伴  ·  Lv.1  →  Lv.6', showcaseFoes:'零食小偷',
  enemy_sparrow:'麻雀', enemy_mouse:'乳酪鼠', enemy_squirrel:'松鼠', enemy_raccoon:'浣熊頭目'
},
/* ============================== GERMAN ============================== */
de: {
  appTitle:'Katzen-Café Verteidiger',
  title1:'KATZEN-CAFÉ', title2:'VERTEIDIGER',
  tagline:'ZIEHEN & VERSCHMELZEN · KATZEN RUFEN · CAFÉ RETTEN!',
  brand:'KATZEN-CAFÉ VERTEIDIGER',
  wave:'WELLE', summon:'RUFEN', full:'VOLL', free:'GRATIS', freeBadge:'GRATIS ×{n}',
  boost:'GOLD-BOOST', boostSubReady:'×2 MÜNZEN · 15s', boostSubActive:'×2 MÜNZEN · {s}s',
  speed:'TEMPO', adPill:'▶ WERBUNG',
  pause:'Pause', pausedTitle:'PAUSE', pausedSub:'Kurz durchatmen — das Café wartet.',
  resume:'WEITER', home:'TITEL',
  soundOn:'Ton an/aus', soundOff:'Ton an/aus', langAria:'Sprache wechseln', pauseAria:'Spiel pausieren',
  credit:'Katzen-Café Verteidiger v2',
  play:'SPIELEN',
  bestWave:'BESTE WELLE', bestCoins:'BESTE MÜNZEN', bestTier:'FREI', dailyBest:'HEUTE', dailyFmt:'W{w} · {c} Münzen',
  cardsHead1:'WELLE', cardsHead2:'GESCHAFFT!', cardsSub:'WÄHLE EINEN BONUS', reroll:'NEU ZIEHEN',
  card_dmg_t:'+20% SCHADEN',    card_dmg_d:'Alle Katzen treffen 20% härter',
  card_spd_t:'+18% TEMPO',      card_spd_d:'Katzen schießen 18% schneller',
  card_crit_t:'+15% KRIT',      card_crit_d:'Krits machen ×2,5 Schaden',
  card_coin_t:'+35% MÜNZEN',    card_coin_d:'Diebe lassen mehr Gold fallen',
  card_slow_t:'SAHNE-BREMSE',   card_slow_d:'Jeder Treffer bremst 20%',
  card_splash_t:'+40% FLÄCHE',  card_splash_d:'Radius wächst um 40%',
  card_pierce_t:'DURCHSCHLAG +1', card_pierce_d:'Schüsse durchbohren einen Dieb mehr',
  card_heal_t:'+2 HERZEN',      card_heal_d:'Heilt zwei Herzen (oder +1 max)',
  card_cat2_t:'GRATIS LV.2-KATZE', card_cat2_d:'Eine Barista-Katze kommt dazu',
  card_free_t:'GRATIS RUF ×3',  card_free_d:'Die nächsten 3 Rufe sind gratis',
  adBadge:'▶ WERBEVORSCHAU', adTitle:'BELOHNUNG ERHALTEN!',
  adSub_boost:'Gold-Boost · ×2 Münzen · 15s', adSub_reroll:'Frische 3 Bonuskarten', adSub_revive:'Wiederbeleben · +3 Herzen & Café-Schockwelle',
  overTitle:'DAS CAFÉ IST ZU!', statWave:'WELLE', statCoins:'MÜNZEN', statMerges:'VERSCHM.',
  revive:'WIEDERBELEBEN', playAgain:'NOCHMAL SPIELEN',
  overHintRevive:'Einmal wiederbeleben: +3 Herzen & Café-Schockwelle!', overHintNoRevive:'Keine Wiederbelebung mehr — neu starten!',
  newRecord:'NEUER REKORD!', bestLine:'BESTE WELLE {w} · BESTE MÜNZEN {c}',
  evolution:'ENTWICKLUNG', hintDrag1:'GLEICHE KATZEN ZIEHEN', hintDrag2:'ZUM VERSCHMELZEN!', guideDrag:'ZIEHEN ZUM VERSCHMELZEN!',
  bannerWave:'WELLE {n}', bannerBoss:'BOSS-WELLE!', bannerBossSub:'WASCHBÄR-BOSS',
  merge:'FUSION!', crit:'KRIT', jackpot:'JACKPOT!', doubleCoins:'×2 MÜNZEN!', tierUnlocked:'NEUE STUFE! Lv.{n}',
  cat1:'Sahne-Kätzchen', cat2:'Barista-Katze', cat3:'Chef-Katze', cat4:'Latte-Shiba', cat5:'Gold-Katze', cat6:'Café-Wächter',
  showcaseCrew:'DAS TEAM  ·  Lv.1  →  Lv.6', showcaseFoes:'SNACK-DIEBE',
  enemy_sparrow:'Spatz', enemy_mouse:'Käse-Maus', enemy_squirrel:'Eichhörnchen', enemy_raccoon:'Waschbär-Boss'
},
/* ============================== FRENCH ============================== */
fr: {
  appTitle:'Défenseur du Café des Chats',
  title1:'CAFÉ DES CHATS', title2:'DÉFENSEUR',
  tagline:'GLISSEZ POUR FUSIONNER · INVOQUEZ · DÉFENDEZ LE CAFÉ !',
  brand:'DÉFENSEUR DU CAFÉ DES CHATS',
  wave:'VAGUE', summon:'INVOQUER', full:'PLEIN', free:'GRATUIT', freeBadge:'GRATUIT ×{n}',
  boost:'BOOST DORÉ', boostSubReady:'×2 PIÈCES · 15s', boostSubActive:'×2 PIÈCES · {s}s',
  speed:'VITESSE', adPill:'▶ PUB',
  pause:'Pause', pausedTitle:'PAUSE', pausedSub:'Petite pause — le café vous attend.',
  resume:'REPRENDRE', home:'TITRE',
  soundOn:'Son activé/désactivé', soundOff:'Son activé/désactivé', langAria:'Changer de langue', pauseAria:'Mettre le jeu en pause',
  credit:'Défenseur du Café des Chats v2',
  play:'JOUER',
  bestWave:'MEILLEURE VAGUE', bestCoins:'MEILLEURES PIÈCES', bestTier:'DÉBLOQUÉ', dailyBest:'AUJOURD\'HUI', dailyFmt:'V{w} · {c} pièces',
  cardsHead1:'VAGUE', cardsHead2:'TERMINÉE !', cardsSub:'CHOISISSEZ UN BONUS', reroll:'RELANCER',
  card_dmg_t:'+20% DÉGÂTS',   card_dmg_d:'Tous les chats frappent 20% plus fort',
  card_spd_t:'+18% VITESSE',  card_spd_d:'Les chats tirent 18% plus vite',
  card_crit_t:'+15% CRITIQUE', card_crit_d:'Les crits font ×2,5 dégâts',
  card_coin_t:'+35% PIÈCES',  card_coin_d:'Les voleurs lâchent plus d\'or',
  card_slow_t:'CRÈME LENTE',  card_slow_d:'Chaque coup ralentit de 20%',
  card_splash_t:'+40% ZONE',  card_splash_d:'Le rayon augmente de 40%',
  card_pierce_t:'PERCE +1',   card_pierce_d:'Les tirs percent un voleur de plus',
  card_heal_t:'+2 CŒURS',    card_heal_d:'Rend deux cœurs (ou +1 max)',
  card_cat2_t:'CHAT LV.2 GRATUIT', card_cat2_d:'Un chat barista rejoint le comptoir',
  card_free_t:'INVOCATION ×3', card_free_d:'Les 3 prochaines invocations sont gratuites',
  adBadge:'▶ APERÇU PUB', adTitle:'RÉCOMPENSE OBTENUE !',
  adSub_boost:'Boost doré · ×2 pièces · 15s', adSub_reroll:'3 nouvelles cartes bonus', adSub_revive:'Réanimation · +3 cœurs & onde de choc',
  overTitle:'LE CAFÉ A FERMÉ !', statWave:'VAGUE', statCoins:'PIÈCES', statMerges:'FUSIONS',
  revive:'RÉANIMER', playAgain:'REJOUER',
  overHintRevive:'Réanimez une fois : +3 cœurs & onde de choc !', overHintNoRevive:'Plus de réanimation — reprenez à zéro !',
  newRecord:'NOUVEAU RECORD !', bestLine:'MEILLEURE VAGUE {w} · MEILLEURES PIÈCES {c}',
  evolution:'ÉVOLUTION', hintDrag1:'GLISSEZ MÊMES CHATS', hintDrag2:'POUR FUSIONNER !', guideDrag:'GLISSEZ POUR FUSIONNER !',
  bannerWave:'VAGUE {n}', bannerBoss:'VAGUE BOSS !', bannerBossSub:'RATON-LAVEUR BOSS',
  merge:'FUSION !', crit:'CRIT.', jackpot:'JACKPOT !', doubleCoins:'×2 PIÈCES !', tierUnlocked:'NOUVEAU NIVEAU ! Lv.{n}',
  cat1:'Chaton Crème', cat2:'Chat Barista', cat3:'Chat Chef', cat4:'Shiba Latte', cat5:'Chat Or Royal', cat6:'Gardien du Café',
  showcaseCrew:'L\'ÉQUIPE  ·  Lv.1  →  Lv.6', showcaseFoes:'VOLEURS DE SNACKS',
  enemy_sparrow:'Moineau', enemy_mouse:'Souris Fromage', enemy_squirrel:'Écureuil', enemy_raccoon:'Raton-Laveur Boss'
},
/* ============================== SPANISH ============================== */
es: {
  appTitle:'Defensor del Café Gatuno',
  title1:'CAFÉ GATUNO', title2:'DEFENSOR',
  tagline:'¡ARRASTRA Y FUSIONA · INVOCA GATOS · DEFIENDE EL CAFÉ!',
  brand:'DEFENSOR DEL CAFÉ GATUNO',
  wave:'OLEADA', summon:'INVOCAR', full:'LLENO', free:'GRATIS', freeBadge:'GRATIS ×{n}',
  boost:'BONO DORADO', boostSubReady:'×2 MONEDAS · 15s', boostSubActive:'×2 MONEDAS · {s}s',
  speed:'VELOC.', adPill:'▶ ANUNCIO',
  pause:'Pausa', pausedTitle:'PAUSA', pausedSub:'Tómate un respiro — el café te espera.',
  resume:'SEGUIR', home:'INICIO',
  soundOn:'Sonido sí/no', soundOff:'Sonido sí/no', langAria:'Cambiar idioma', pauseAria:'Pausar el juego',
  credit:'Defensor del Café Gatuno v2',
  play:'JUGAR',
  bestWave:'MEJOR OLEADA', bestCoins:'MEJOR MONEDAS', bestTier:'DESBLOQ.', dailyBest:'HOY', dailyFmt:'O{w} · {c} monedas',
  cardsHead1:'¡OLEADA', cardsHead2:'SUPERADA!', cardsSub:'ELIGE UN BONO', reroll:'CAMBIAR',
  card_dmg_t:'+20% DAÑO',     card_dmg_d:'Todos los gatos pegan 20% más',
  card_spd_t:'+18% CADENCIA', card_spd_d:'Los gatos disparan 18% más rápido',
  card_crit_t:'+15% CRÍTICO', card_crit_d:'Los críticos hacen ×2,5 de daño',
  card_coin_t:'+35% MONEDAS', card_coin_d:'Los ladrones sueltan más oro',
  card_slow_t:'CREMA LENTA',  card_slow_d:'Cada golpe ralentiza un 20%',
  card_splash_t:'+40% ÁREA',  card_splash_d:'El radio crece un 40%',
  card_pierce_t:'PERFORAR +1', card_pierce_d:'Los disparos atraviesan a un ladrón más',
  card_heal_t:'+2 CORAZONES', card_heal_d:'Recupera dos corazones (o +1 máx.)',
  card_cat2_t:'GATO LV.2 GRATIS', card_cat2_d:'Un gato barista se une al mostrador',
  card_free_t:'INVOCAR ×3 GRATIS', card_free_d:'Las 3 próximas invocaciones son gratis',
  adBadge:'▶ VISTA PREVIA', adTitle:'¡RECOMPENSA ENTREGADA!',
  adSub_boost:'Bono dorado · ×2 monedas · 15s', adSub_reroll:'3 cartas de bono nuevas', adSub_revive:'Revivir · +3 corazones y onda de choque',
  overTitle:'¡EL CAFÉ CERRÓ!', statWave:'OLEADA', statCoins:'MONEDAS', statMerges:'FUSIONES',
  revive:'REVIVIR', playAgain:'JUGAR OTRA VEZ',
  overHintRevive:'¡Revive una vez: +3 corazones y onda de choque!', overHintNoRevive:'Sin revivir — ¡empieza de nuevo!',
  newRecord:'¡NUEVO RÉCORD!', bestLine:'MEJOR OLEADA {w} · MÁS MONEDAS {c}',
  evolution:'EVOLUCIÓN', hintDrag1:'ARRASTRA GATOS IGUALES', hintDrag2:'¡PARA FUSIONAR!', guideDrag:'¡ARRASTRA PARA FUSIONAR!',
  bannerWave:'OLEADA {n}', bannerBoss:'¡OLEADA JEFE!', bannerBossSub:'JEFE MAPACHE',
  merge:'¡FUSIÓN!', crit:'CRÍT.', jackpot:'¡JACKPOT!', doubleCoins:'¡×2 MONEDAS!', tierUnlocked:'¡NUEVO NIVEL! Lv.{n}',
  cat1:'Gatito Crema', cat2:'Gato Barista', cat3:'Gato Chef', cat4:'Shiba Latte', cat5:'Gato Real', cat6:'Guardián del Café',
  showcaseCrew:'EL EQUIPO  ·  Lv.1  →  Lv.6', showcaseFoes:'LADRONES DE MERIENDA',
  enemy_sparrow:'Gorrión', enemy_mouse:'Ratón Queso', enemy_squirrel:'Ardilla', enemy_raccoon:'Jefe Mapache'
}
};

var I18N = {
  lang: 'en',
  LANGS: LANGS,
  codes: LANGS.map(function(l){ return l.code; }),
  has: function(code){ return !!DICT[code]; },
  detect: function(){
    var list = [];
    try { if (navigator.languages && navigator.languages.length) list = Array.prototype.slice.call(navigator.languages); } catch(e){}
    try { if (navigator.language) list.push(navigator.language); } catch(e){}
    for (var i=0;i<list.length;i++){
      var c = String(list[i]||'').toLowerCase().split('-')[0];
      if (DICT[c]) return c;
    }
    return 'en';
  },
  setLang: function(code){ if (DICT[code]) this.lang = code; return this.lang; },
  labelOf: function(code){
    for (var i=0;i<LANGS.length;i++) if (LANGS[i].code === code) return LANGS[i].short;
    return String(code||'').toUpperCase();
  },
  nameOf: function(code){
    for (var i=0;i<LANGS.length;i++) if (LANGS[i].code === code) return LANGS[i].name;
    return String(code||'');
  },
  t: function(key, vars){
    var d = DICT[this.lang] || DICT.en;
    var s = d[key];
    if (s == null) s = DICT.en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function(m, k){ return vars[k] != null ? vars[k] : m; });
    return s;
  },
  /* QA helper: every language must cover the full English key set */
  missing: function(){
    var out = {};
    var en = DICT.en;
    for (var i=0;i<LANGS.length;i++){
      var c = LANGS[i].code, d = DICT[c], miss = [], k;
      for (k in en){ if (d[k] == null || d[k] === '') miss.push(k); }
      for (k in d){ if (en[k] == null) miss.push('EXTRA:' + k); }
      if (miss.length) out[c] = miss;
    }
    return out;
  }
};

/* initial language: URL ?lang= > saved explicit choice > navigator.language > en */
(function(){
  var qm = /[?&#]lang=([a-zA-Z]{2})/.exec((location.search||'') + (location.hash||''));
  var saved = null;
  try { saved = localStorage.getItem('ccd_lang'); } catch(e){}
  if (qm && DICT[qm[1].toLowerCase()]) I18N.lang = qm[1].toLowerCase();
  else if (saved && DICT[saved]) I18N.lang = saved;
  else I18N.lang = I18N.detect();
})();

window.CCD_I18N = I18N;
})();
