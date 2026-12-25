/**
 * アルゴ・カード伝 〜手札5枚の探索整列と計算量バトル〜 (main.js)
 */
const sound = new LegoSoundEngine();
let hp = 100, turn = 1, bossIdx = 0, currentN = 1024, s2Ok = false;
const s3Ok = { 1: false, 2: false };
const clearedStages = { 1: false, 2: false, 3: false, 4: false };

const CARDS = [
    { id: 'linear', name: '線形探索', stars: '★★★', elem: '探', cls: 'search', power: '先頭から1件ずつ確認' },
    { id: 'binary', name: '二分探索', stars: '★', elem: '速', cls: 'fast', power: '整列済データを半分絞り' },
    { id: 'bubble', name: 'バブル整列', stars: '★★★★', elem: '整', cls: 'sort', power: '隣同士を比較し交換' },
    { id: 'select', name: '選択整列', stars: '★★★★', elem: '整', cls: 'sort', power: '最小値を探して先頭へ' },
    { id: 'insert', name: '挿入整列', stars: '★★★', elem: '整', cls: 'sort', power: '整列済みの列へ挿入' },
];

const BOSSES = [
    { name: '未整列バナナ', sprite: 'banana', best: 'linear', killed: false, prompt: '第1戦：並び順がバラバラの100件から確実に探すカードは？' },
    { name: '高速ちくわ魔人', sprite: 'chikuwa', best: 'binary', killed: false, prompt: '第2戦：昇順に整列済みの1024件から最速(最大10〜11回)で探すカードは？' },
    { name: '交換たこ焼き王', sprite: 'tako', best: 'bubble', killed: false, prompt: '第3戦：隣り合う2つの要素を比較して順番が逆なら交換するカードは？' },
];

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) drawArena();
}

function updateHud() {
    const kills = BOSSES.filter(b => b.killed).length;
    document.getElementById('hud-hp') && (document.getElementById('hud-hp').textContent = String(hp));
    document.getElementById('hud-kills') && (document.getElementById('hud-kills').textContent = `${kills}/3`);
    document.getElementById('hud-turn') && (document.getElementById('hud-turn').textContent = String(turn));
    document.getElementById('clear-kills') && (document.getElementById('clear-kills').textContent = `${kills}/3`);
    document.getElementById('clear-hp') && (document.getElementById('clear-hp').textContent = String(hp));
    const b1 = document.getElementById('badge-s1');
    if (b1) { b1.textContent = `撃破 ${kills}/3`; if (kills === 3) { b1.classList.add('ok'); clearedStages[1] = true; } }
    for (let i = 1; i <= 4; i++) document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
}

function drawArena(flash = false) {
    const cv = document.getElementById('card-arena-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = flash ? '#7F1D1D' : '#020617'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    const boss = BOSSES[bossIdx] || BOSSES[BOSSES.length - 1];
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, 'onigiri', 100, 62, 3.2, 0, { mood: 'doya' });
        window.LegoPixelWorld.drawSprite(ctx, boss.sprite, 390, 62, 3.2, 0, { mood: boss.killed ? 'sleep' : 'kyomu' });
    }
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 14px Consolas'; ctx.textAlign = 'center';
    ctx.fillText('VS', 280, 88);
    ctx.fillStyle = '#93C5FD'; ctx.font = 'bold 11px Consolas';
    ctx.fillText('塩むすび拳士', 124, 52);
    ctx.fillStyle = '#FDA4AF';
    ctx.fillText(boss.name, 416, 52);
}

function renderBattle() {
    const boss = BOSSES[bossIdx];
    const pEl = document.getElementById('s1-prompt');
    const hand = document.getElementById('s1-hand');
    if (!boss) {
        if (pEl) pEl.textContent = '🏆 全3体のアルゴボス撃破完了むす！S2の探索比較ラボへ進むむす！';
        if (hand) hand.innerHTML = '';
        return;
    }
    if (pEl) pEl.textContent = boss.prompt;
    if (hand) {
        hand.innerHTML = CARDS.map(c => `<button type="button" class="algo-card" onclick="playCard('${c.id}')">
            <div class="c-stars">COST ${c.stars}</div>
            <div class="c-name">${c.name}</div>
            <div style="font-size:0.65rem;color:#CBD5E1;">${c.power}</div>
            <div class="c-elem ${c.cls}">${c.elem}</div>
        </button>`).join('');
    }
}

function playCard(cardId) {
    const boss = BOSSES[bossIdx]; if (!boss) return;
    turn++;
    if (cardId === boss.best) {
        sound.playSuccess();
        boss.killed = true;
        const cut = document.getElementById('cutin-bar');
        const cObj = CARDS.find(c => c.id === cardId);
        if (cut) { cut.textContent = `必殺！！${cObj.name}！！撃破！！`; cut.classList.add('show'); setTimeout(() => cut.classList.remove('show'), 700); }
        drawArena(true); setTimeout(() => drawArena(false), 260);
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `🎯 正解！${cObj.name}で ${boss.name} を一撃撃破したむす！`);
        bossIdx++;
        renderBattle();
    } else {
        sound.playAlert();
        hp = Math.max(10, hp - 15);
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = '❌ 相性ミス！お題の条件（未整列／整列済／隣交換）をもう一度読むむす！');
    }
    updateHud();
}

function setN(n) {
    currentN = n; sound.playClick();
    const bin = Math.ceil(Math.log2(n + 1));
    const box = document.getElementById('s2-chart');
    if (box) {
        box.innerHTML = `<div style="font-weight:900;color:#FACC15;margin-bottom:6px;">データ件数 n = ${n} の最大比較回数</div>
            <div class="bar-row"><span class="bar-lbl">線形探索</span><div class="bar-track"><div class="bar-fill" style="width:100%;"></div></div><span class="bar-val">最大 ${n}回</span></div>
            <div class="bar-row"><span class="bar-lbl">二分探索</span><div class="bar-track"><div class="bar-fill fast" style="width:${Math.max(3, Math.round((bin / n) * 100))}%;"></div></div><span class="bar-val">最大 ${bin}回</span></div>`;
    }
}

function renderS2Check() {
    const w = document.getElementById('s2-check'); if (!w) return;
    w.innerHTML = `<strong>必須チェック：</strong>二分探索を使うために絶対に欠かせないデータの前提条件は？
        <div class="opts-row">
            <button type="button" class="opt-btn" onclick="chkS2(true,this)">昇順・降順に整列済みであること</button>
            <button type="button" class="opt-btn" onclick="chkS2(false,this)">件数が奇数であること</button>
        </div>`;
}
function chkS2(ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s2Ok = true; clearedStages[2] = true; const b = document.getElementById('badge-s2'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } updateHud(); }
    else sound.playAlert();
}

function renderS3() {
    const w = document.getElementById('s3-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s3Ok[1] ? 'ok' : ''}"><strong>問1：</strong>要素数 <code>n = 5</code> のバブルソート（単純交換法）の総比較回数は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(1,true,this)">10回</button><button type="button" class="opt-btn" onclick="chkS3(1,false,this)">5回</button><button type="button" class="opt-btn" onclick="chkS3(1,false,this)">25回</button></div></div>
        <div class="chk-card ${s3Ok[2] ? 'ok' : ''}"><strong>問2：</strong>最小値を探し出して先頭と1回だけ入れ替える整列法は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(2,true,this)">選択ソート</button><button type="button" class="opt-btn" onclick="chkS3(2,false,this)">二分探索</button></div></div>`;
}
function chkS3(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s3Ok[id] = true; if (s3Ok[1] && s3Ok[2]) { clearedStages[3] = true; const b = document.getElementById('badge-s3'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：探索・整列・計算量', soundEngine: sound,
    tabs: [
        { label: '1. 線形vs二分', html: '<p><strong>線形探索</strong>＝未整列でもOK・最大 <code>n</code> 回。<br><strong>二分探索</strong>＝<strong>整列済み必須！</strong>毎回半分に絞るため 1000件でも最大約10回！</p>' },
        { label: '2. 3大整列', html: '<p><strong>バブル</strong>＝隣同士を交換。比較回数 <code>n × (n - 1) ÷ 2</code>。<br><strong>選択</strong>＝最小値を見つけて先頭へ交換。<br><strong>挿入</strong>＝整列済み列の正しい位置へ差し込む。</p>' },
        { label: '3. DNCL罠', html: '<p>二分探索の範囲更新は必ず <code>chuo + 1</code> / <code>chuo - 1</code>！忘れると無限ループ！</p>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・バイアス0/6） */
const quizDataRaw = [
    {
        title: 'Q1. 二分探索の前提条件',
        text: '図の配列に対して二分探索を正しく行うために必須となる条件はどれか。',
        guideHint: '中央の値と比べて「右か左か」を捨てるためには、配列がどんな状態である必要があるかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図1：二分探索で使う配列の並び方</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 100" role="img" aria-label="探索に用いる配列Aの比較イメージ">
                <rect x="0" y="0" width="560" height="100" rx="6" fill="#0B152B"/>
                <g font-family="Consolas, monospace" font-weight="bold" text-anchor="middle">
                    <rect x="28" y="24" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/><text x="66" y="51" fill="#FFF" font-size="16">12</text>
                    <rect x="114" y="24" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/><text x="152" y="51" fill="#FFF" font-size="16">25</text>
                    <rect x="200" y="24" width="76" height="44" rx="6" fill="#78350F" stroke="#FACC15" stroke-width="2"/><text x="238" y="51" fill="#FEF08A" font-size="16">40</text>
                    <rect x="286" y="24" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/><text x="324" y="51" fill="#FFF" font-size="16">58</text>
                    <rect x="372" y="24" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/><text x="410" y="51" fill="#FFF" font-size="16">73</text>
                    <rect x="458" y="24" width="76" height="44" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/><text x="496" y="51" fill="#FFF" font-size="16">91</text>
                </g>
                <text x="280" y="88" fill="#7DD3FC" font-size="11" font-weight="bold" text-anchor="middle">← 中央値(40)と比較して片側をまるごと捨てるために必要な並びの特徴は？</text>
            </svg>
        </div>
    </div>`,
        opts: ['データ件数が偶数である', 'データが整列済みである', '全ての数値が負の整数だ', '同じ値が半分含まれる'],
        ans: 1, exp: '二分探索は中央値と比較して半分を捨てるため、データが昇順または降順に整列されていることが必須です。',
        elimReasons: {
            'データ件数が偶数である': '奇数件でも偶数件でも中央要素を決められるため動作します。',
            '全ての数値が負の整数だ': '正の数でも文字列でも順序が定まれば探索できます。',
            '同じ値が半分含まれる': '重複の有無は二分探索の前提条件ではありません。'
        }
    },
    {
        title: 'Q2. 1000件の二分探索の最大回数',
        text: '図のように整列済みの1000件から二分探索で値を探すとき、最大比較回数に最も近いものはどれか。',
        guideHint: '2¹⁰ ＝ 1,024 を思い出してみよう！毎回半分にすると10回でいくつになるかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表2：二分探索の残り候補数の減り方（初期 1,000件）</div>
        <table class="mock-tbl">
            <thead><tr><th>回数</th><th>1回</th><th>2回</th><th>3回</th><th>4回</th><th>5回</th><th>…</th><th>10回</th></tr></thead>
            <tbody>
                <tr><th>残候補</th><td>500</td><td>250</td><td>125</td><td>63</td><td>32</td><td>…</td><td class="q-blank" data-reveal="1件以下">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['約 10回', '約 100回', '約 500回', '約 1000回'],
        ans: 0, exp: '2の10乗が 1024 なので、毎回半分に絞れば1000件でも最大10回程度で見つかります。',
        elimReasons: {
            '約 100回': '2の100乗は天文学的な件数になります。',
            '約 500回': '500回は線形探索の平均比較回数です。',
            '約 1000回': '1000回は線形探索の最大比較回数です。'
        }
    },
    {
        title: 'Q3. バブルソートの比較回数',
        text: '図の要素数 <code>n = 4</code> の配列で、単純交換法（バブルソート）の比較回数は何回か。',
        guideHint: '公式 n × (n - 1) ÷ 2 に n = 4 を入れても、表の 3 + 2 + 1 を足しても同じ答えになるよ！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表3：要素数 n = 4 のバブルソート比較回数</div>
        <table class="mock-tbl">
            <thead><tr><th>周目</th><th>確定する位置</th><th>隣同士の比較回数</th></tr></thead>
            <tbody>
                <tr><td>1周目</td><td>末尾（3番）</td><td>3回</td></tr>
                <tr><td>2周目</td><td>2番</td><td>2回</td></tr>
                <tr><td>3周目</td><td>1番</td><td>1回</td></tr>
                <tr><th>合計</th><th>全整列完了</th><th class="q-blank" data-reveal="6回">［ ？ ］</th></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['4回', '6回', '8回', '16回'],
        ans: 1, exp: 'n × (n - 1) ÷ 2 = 4 × 3 ÷ 2 = 6回（3 + 2 + 1）です。',
        elimReasons: {
            '4回': '1周目すら終わらない不足した回数です。',
            '8回': '4×3÷2 の公式結果 6 と一致しません。',
            '16回': 'n の2乗であり、重複比較しない基本手順と異なります。'
        }
    },
    {
        title: 'Q4. 選択ソートの1周目',
        text: '図の配列 <code>[5, 2, 4, 1]</code> を昇順の選択ソートで1周した直後の並びはどれか。',
        guideHint: '未整列部分（全体）から一番小さい値を探し出し、先頭の 5 とだけ入れ替えよう！他の2つは動かないよ。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図4 ＆ 表4：配列 [5, 2, 4, 1] の選択ソート1周目ワーク</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 98" role="img" aria-label="初期配列5,2,4,1と位置番号">
                <rect x="0" y="0" width="560" height="98" rx="6" fill="#0B152B"/>
                <g font-family="Consolas, monospace" font-weight="bold" text-anchor="middle">
                    <text x="118" y="22" fill="#93C5FD" font-size="10">index 0（先頭）</text>
                    <text x="224" y="22" fill="#94A3B8" font-size="10">index 1</text>
                    <text x="330" y="22" fill="#94A3B8" font-size="10">index 2</text>
                    <text x="436" y="22" fill="#94A3B8" font-size="10">index 3</text>
                    <rect x="76" y="30" width="84" height="44" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="2"/><text x="118" y="57" fill="#FEF08A" font-size="18">5</text>
                    <rect x="182" y="30" width="84" height="44" rx="7" fill="#1E293B" stroke="#475569" stroke-width="1.6"/><text x="224" y="57" fill="#CBD5E1" font-size="18">2</text>
                    <rect x="288" y="30" width="84" height="44" rx="7" fill="#1E293B" stroke="#475569" stroke-width="1.6"/><text x="330" y="57" fill="#CBD5E1" font-size="18">4</text>
                    <rect x="394" y="30" width="84" height="44" rx="7" fill="#1E293B" stroke="#475569" stroke-width="1.6"/><text x="436" y="57" fill="#CBD5E1" font-size="18">1</text>
                </g>
                <text x="280" y="90" fill="#CBD5E1" font-size="10.5" text-anchor="middle">選択ソート：未整列範囲の最小値を見つけ、先頭要素と1回だけ入れ替える</text>
            </svg>
        </div>
        <table class="mock-tbl" style="margin-top:6px;">
            <thead><tr><th>項目</th><th>index 0</th><th>index 1</th><th>index 2</th><th>index 3</th></tr></thead>
            <tbody>
                <tr><td>1周目後</td><td class="q-blank" data-reveal="1">［ ？ ］</td><td class="q-blank" data-reveal="2">［ ？ ］</td><td class="q-blank" data-reveal="4">［ ？ ］</td><td class="q-blank" data-reveal="5">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['[1, 2, 4, 5]', '[2, 5, 4, 1]', '[5, 4, 2, 1]', '[2, 4, 1, 5]'],
        ans: 0, exp: '未整列部分から最小値 1 を探し、先頭の 5 と入れ替えるため [1, 2, 4, 5] になります。',
        elimReasons: {
            '[2, 5, 4, 1]': 'これは挿入ソートの1周目後の配列です。',
            '[5, 4, 2, 1]': '最小値が先頭に来ておらず交換手順と逆です。',
            '[2, 4, 1, 5]': 'これはバブルソート（左から右）の1周目後です。'
        }
    },
    {
        title: 'Q5. 二分探索の無限ループ防止',
        conceptCard: {"img": "./card_binary_loop.jpg", "title": "🔁 1コマ図解：+1 を忘れると永遠に終わらない！", "caption": "中央 chuo は確認済み！hidari = chuo のままだとハムスター回し車みたいに無限ループになるよ。"},
        miniLab: {"type": "dncl-step", "steps": [{"line": 1, "vars": {"hidari": "0", "migi": "5", "chuo": "2"}, "note": "target > A[2] が真になった！"}, {"line": 2, "vars": {"hidari": "3", "migi": "5", "chuo": "4"}, "note": "chuo+1=3 へ進めるから範囲が必ず縮む ✓"}]},
        text: '図の二分探索の分岐で、<code>target &gt; A[chuo]</code> のとき正しい更新はどれか。',
        guideHint: 'chuo はもう調べ終わっているので「+ 0」だと同じ場所を永遠に調べてしまうよ！右端のどれを更新するかも確認しよう。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 プログラム5：二分探索の右半分絞り込み</div>
        <div class="mock-dncl">
            <div class="mock-dncl-head">二分探索の更新処理（DNCL）</div>
            <pre class="mock-dncl-body"><span class="mock-ln">01</span><span class="kw">もし</span> target &gt; A[chuo] <span class="kw">ならば</span>:
<span class="mock-ln">02</span>  <span class="blank" data-reveal="hidari = chuo + 1">［ ？ ］</span>  <span class="cmt"># 中央chuoは確認済</span></pre>
        </div>
    </div>`,
        opts: ['hidari = chuo + 1', 'hidari = chuo + 0', 'migi = chuo + 100', 'chuo = hidari * 2'],
        ans: 0, exp: '中央値より大きいなら右半分だけを調べるため hidari = chuo + 1 にします。+1 を忘れると無限ループの恐れがあります。',
        elimReasons: {
            'hidari = chuo + 0': 'chuo を除外できないため終了せず無限ループになる罠です。',
            'migi = chuo + 100': '配列の範囲外を参照してしまう不正な代入です。',
            'chuo = hidari * 2': '探索範囲を半分に絞る二分探索の式ではありません。'
        }
    },
    {
        title: 'Q6. アルゴリズムの計算量比較',
        text: '図のとおりデータ数 <code>n</code> が10倍になったとき、処理回数がおよそ100倍になるものはどれか。',
        guideHint: '10 の 2乗（10 × 10）が 100！二重ループ構造を持つ処理を選ぼう。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表6：データ数 n が10倍になった時の処理回数の増え方</div>
        <table class="mock-tbl">
            <thead><tr><th>アルゴリズム種別</th><th>計算量の目安</th><th>n が 10倍のとき</th></tr></thead>
            <tbody>
                <tr><td>定数処理</td><td>O(1)</td><td>約 1倍</td></tr>
                <tr><td>二分探索</td><td>O(log n)</td><td>わずかに増加</td></tr>
                <tr><td>線形探索</td><td>O(n)</td><td>約 10倍</td></tr>
                <tr><td>二重ループ整列</td><td>O(n²)</td><td class="q-blank" data-reveal="約 100倍">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['1回だけ確認する定数処理', '二重ループのバブルソート', '先頭から探す単純線形探索', '半分ずつ絞っていく二分探索'],
        ans: 1, exp: 'バブルソートなど二重ループの整列法は n の2乗に比例するため、n が10倍になると約100倍かかります。',
        elimReasons: {
            '1回だけ確認する定数処理': 'データ数が増えても処理回数はほぼ変わりません。',
            '先頭から探す単純線形探索': '線形探索は n に比例するためおよそ10倍です。',
            '半分ずつ絞っていく二分探索': '二分探索は対数的に増えるためわずかな増加です。'
        }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    quizData = quizDataRaw.map(q => {
        const ord = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
        return { ...q, opts: ord.map(i => q.opts[i]), ans: ord.indexOf(q.ans) };
    });
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="q-head"><span>${q.title}</span><span>未解答</span></div>
        <div class="q-text">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <button type="button" class="guide-cut-btn" onclick="applyGuideCut(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
        <div class="guide-cut-box" id="qguide-${qi}"></div>
        <div class="quiz-opts">${q.opts.map((o, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${o}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function applyGuideCut(qi) {
    const q = quizData[qi]; if (!q) return;
    const cuts = [];
    q.opts.forEach((o, oi) => { if (oi !== q.ans && cuts.length < 2) cuts.push({ o, oi }); });
    cuts.forEach(c => document.getElementById(`qrow-${qi}-${c.oi}`)?.classList.add('elim'));
    const box = document.getElementById(`qguide-${qi}`);
    if (box) { box.innerHTML = cuts.map(c => `<div>✂️ 「${c.o}」→ ${(q.elimReasons && q.elimReasons[c.o]) || '条件と不一致のため除外！'}</div>`).join(''); box.classList.add('show'); }
    sound.playClick();
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    if (oi === q.ans) sound.playSuccess(); else sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解むす！</strong>' : '❌ <strong>不正解むす！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${correct}/6`);
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    document.getElementById('clear-kills') && (document.getElementById('clear-kills').textContent = `${BOSSES.filter(b => b.killed).length}/3`);
    document.getElementById('clear-hp') && (document.getElementById('clear-hp').textContent = String(hp));
    LegoUI.mountPasscodeBox('passcode-slot', '整列済みの二分探索は半分ずつ絞り計算量を劇的に減らすむす', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '道場完全制覇', earned: qCnt === 6 }]
    });
}

drawArena();
renderBattle();
setN(1024);
renderS2Check();
renderS3();
prepareQuiz();
renderQuiz();
updateHud();
