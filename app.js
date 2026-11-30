/* CET-4 Sprint 路 涓ゅ懆鍙婇暱鏈熷鑰冨钩鍙? * 绾墠绔崟椤靛簲鐢紝鎵€鏈夋暟鎹繚瀛樺湪娴忚鍣?localStorage
 */
const LS_KEY = 'cet4_state';

const DEFAULTS = {
  page: '浠婃棩',
  module: '鍚姏',
  planName: '14澶╁鑰冭鍒?,
  planOverrides: {},
  customPlan: null,
  planProgress: {},
  done: [false, false, false, false],
  streak: 3,
  minutes: 18,
  studyHours: 1,
  studyMinutes: 30,
  dailyStudyMinutes: 0,
  weeklyStudyMinutes: 0,
  studyResetMode: 'daily',
  exam: '2026-12-13',
  target: 550,
  selected: null,
  submitted: false,
  pomodoroRunning: false,
  pomodoroSeconds: 1500,
  listenPlays: 0,
  listenPlayLimit: 3,
  speechRate: 0.85,
  reminderEnabled: false,
  reminderTime: '20:00',
  userId: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'user-' + Date.now(),
  wrong: []
};

const state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(LS_KEY) || 'null') || {});

/* ---------------- 璁″垝搴?---------------- */
const SHORT_PLANS = {
  '7澶╁鑰冭鍒?: [
    ['D1 璇嶆眹璇婃柇 + 鍚姏鍩虹', ['楂橀璇嶆眹 40 涓?, '鍚姏鐭璇?2 缁?]],
    ['D2 鍚姏鐭璇?+ 楂橀璇?, ['鍚姏鐭璇?2 缁?, '楂橀璇嶆眹 40 涓?, '閿欓澶嶇洏']],
    ['D3 闃呰瀹氫綅 + 閫夎瘝濉┖', ['閫夎瘝濉┖ 1 绡?, '浠旂粏闃呰 1 绡?, '閿欓澶嶇洏']],
    ['D4 鍐欎綔妯℃澘 + 缈昏瘧鍙ュ紡', ['浣滄枃妯℃澘 3 娈?, '缈昏瘧鍙ュ瀷 5 缁?, '闄愭椂鍐欎綔 1 绡?]],
    ['D5 闀垮璇?+ 娈佃惤鍖归厤', ['鍚姏闀垮璇?1 缁?, '娈佃惤鍖归厤 1 绡?, '閿欓澶嶇洏']],
    ['D6 缁煎悎缁冧範 + 澶嶇洏', ['缁煎悎濂楅 1 濂?, '閿欓鏈竻闆?]],
    ['D7 灏忓瀷妯¤€?+ 鎬荤粨', ['鍗婂妯¤€?, '妯¤€冨鐩?, '鑰冨墠绛栫暐鏁寸悊']]
  ],
  '14澶╁鑰冭鍒?: [
    ['D1 璇婃柇涓庨珮棰戣瘝姹?, ['璇婃柇娴嬭瘯 1 濂?, '楂橀璇嶆眹 40 涓?]],
    ['D2 鍚姏鐭璇?, ['鍚姏鐭璇?3 缁?, '绮惧惉 1 娈?, '閿欓澶嶇洏']],
    ['D3 浠旂粏闃呰', ['浠旂粏闃呰 2 绡?, '闄愭椂璁粌', '閿欓澶嶇洏']],
    ['D4 鍐欎綔涓夋寮?+ 缈昏瘧鍩虹', ['浣滄枃妯℃澘鑳岃', '缈昏瘧鍙ュ瀷 5 缁?, '鍐欎綔 1 绡?]],
    ['D5 鍚姏绡囩珷', ['鍚姏绡囩珷 2 绡?, '绮惧惉鍚姏 1 濂?]],
    ['D6 淇℃伅鍖归厤', ['娈佃惤鍖归厤 2 绡?, '閫夎瘝濉┖ 1 绡?, '閿欓澶嶇洏']],
    ['D7 鍛ㄦ祴涓庡鐩?, ['鍛ㄦ祴 1 濂?, '閿欓鏈竻闆?, '寮遍」缁熻']],
    ['D8 璇嶆眹钖勫急椤?+ 绮惧惉', ['钖勫急璇嶆眹 60 涓?, '绮惧惉 1 濂?]],
    ['D9 闃呰鎺ㄦ柇涓庝富鏃?, ['涓绘棬棰?10 閬?, '鎺ㄦ柇棰?10 閬?]],
    ['D10 鍐欎綔闄愭椂 + 缈昏瘧', ['闄愭椂鍐欎綔 1 绡?, '缈昏瘧 1 娈?, '瀵圭収鑼冩枃']],
    ['D11 鍚姏濂楅', ['鍚姏濂楅 1 濂?, '閿欓澶嶇洏']],
    ['D12 闃呰濂楅', ['闃呰濂楅 1 濂?, '閿欓澶嶇洏']],
    ['D13 鏁村妯¤€?, ['鍏ㄧ湡妯¤€?1 濂?, '妯¤€冭瘎鍒?]],
    ['D14 閿欓娓呴浂 + 鑰冨満绛栫暐', ['閿欓鏈竻闆?, '鑰冨満绛栫暐姊崇悊', '鑰冨墠蹇冩€佽皟鏁?]]
  ]
};

const WEEK_THEMES = {
  '涓€涓湀澶囪€冭鍒?: [
    ['绗?鍛細璇嶆眹涓庡惉鍔涘熀纭€', ['璇嶆眹', '鍚姏']],
    ['绗?鍛細闃呰涓夐鍨嬩笓椤?, ['閫夎瘝濉┖', '娈佃惤鍖归厤', '闃呰鐞嗚В']],
    ['绗?鍛細鍐欎綔缈昏瘧杈撳嚭', ['鍐欎綔', '缈昏瘧']],
    ['绗?鍛細妯¤€冧笌澶嶇洏', ['妯¤€?, '澶嶇洏']]
  ],
  '2涓湀澶囪€冭鍒?: [
    ['绗?鍛細鏍稿績璇嶆眹', ['璇嶆眹']],
    ['绗?鍛細璇硶涓庨槄璇诲熀纭€', ['闃呰鐞嗚В', '璇硶']],
    ['绗?鍛細鍚姏鍒嗛鍨嬭缁?, ['鍚姏']],
    ['绗?鍛細鍚姏绡囩珷绐佺牬', ['鍚姏', '澶嶇洏']],
    ['绗?鍛細闃呰涓庡啓浣?, ['闃呰鐞嗚В', '鍐欎綔']],
    ['绗?鍛細缈昏瘧涓撻」', ['缈昏瘧', '璇嶆眹']],
    ['绗?鍛細妯¤€冨啿鍒?, ['妯¤€?]],
    ['绗?鍛細閿欓鏁寸悊涓庤€冨満绛栫暐', ['澶嶇洏']]
  ],
  '3涓湀澶囪€冭鍒?: [
    ['绗?鏈?绗?鍛細鍩虹璇嶆眹', ['璇嶆眹']],
    ['绗?鏈?绗?鍛細璇硶涓庡惉鍔涘叆闂?, ['璇硶', '鍚姏']],
    ['绗?鏈?绗?鍛細闃呰鍏ラ棬', ['閫夎瘝濉┖', '闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍐欎綔缈昏瘧鍏ラ棬', ['鍐欎綔', '缈昏瘧']],
    ['绗?鏈?绗?鍛細鍚姏涓撻」', ['鍚姏']],
    ['绗?鏈?绗?鍛細闃呰涓撻」', ['娈佃惤鍖归厤', '闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍐欎綔涓撻」', ['鍐欎綔']],
    ['绗?鏈?绗?鍛細缈昏瘧涓撻」', ['缈昏瘧']],
    ['绗?鏈?绗?鍛細鐪熼濂楀嵎', ['妯¤€?]],
    ['绗?鏈?绗?鍛細璁℃椂璁粌', ['鍚姏', '闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細钖勫急椤瑰己鍖?, ['澶嶇洏']],
    ['绗?鏈?绗?鍛細鍏ㄧ湡妯¤€冧笌澶嶇洏', ['妯¤€?, '澶嶇洏']]
  ],
  '6涓湀澶囪€冭鍒?: [
    ['绗?鏈?绗?鍛細澶疄璇嶆眹', ['璇嶆眹']],
    ['绗?鏈?绗?鍛細璇硶鍩虹', ['璇硶']],
    ['绗?鏈?绗?鍛細鍚姏鍏ラ棬', ['鍚姏']],
    ['绗?鏈?绗?鍛細闃呰鍏ラ棬', ['閫夎瘝濉┖', '闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍚姏绐佺牬', ['鍚姏']],
    ['绗?鏈?绗?鍛細闃呰绐佺牬', ['娈佃惤鍖归厤', '闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍐欎綔鍩虹', ['鍐欎綔']],
    ['绗?鏈?绗?鍛細缈昏瘧鍩虹', ['缈昏瘧']],
    ['绗?鏈?绗?鍛細璇嶆眹寮哄寲', ['璇嶆眹']],
    ['绗?鏈?绗?鍛細鍚姏鐪熼', ['鍚姏']],
    ['绗?鏈?绗?鍛細闃呰鐪熼', ['闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍐欎綔杈撳嚭', ['鍐欎綔']],
    ['绗?鏈?绗?鍛細缈昏瘧鐪熼', ['缈昏瘧']],
    ['绗?鏈?绗?鍛細鐪熼濂楀嵎', ['妯¤€?]],
    ['绗?鏈?绗?鍛細妯℃嫙鑰冭瘯', ['妯¤€?]],
    ['绗?鏈?绗?鍛細闃舵澶嶇洏', ['澶嶇洏']],
    ['绗?鏈?绗?鍛細钖勫急椤瑰己鍖?, ['澶嶇洏']],
    ['绗?鏈?绗?鍛細鍐欎綔鎻愬崌', ['鍐欎綔']],
    ['绗?鏈?绗?鍛細鍚姏鎻愰€?, ['鍚姏']],
    ['绗?鏈?绗?鍛細闃呰鎻愰€?, ['闃呰鐞嗚В']],
    ['绗?鏈?绗?鍛細鍏ㄧ湡妯¤€?, ['妯¤€?]],
    ['绗?鏈?绗?鍛細鑰冨満绛栫暐', ['澶嶇洏']],
    ['绗?鏈?绗?鍛細鑰冨墠鍐插埡', ['妯¤€?]],
    ['绗?鏈?绗?鍛細鏈€缁堝鐩?, ['澶嶇洏']]
  ]
};

const MODULE_TIPS = {
  璇嶆眹: '鍏堝垽鏂瘝鎬т笌鍥哄畾鎼厤锛屽啀缁撳悎涓婁笅鏂囨帓闄わ紱浼樺厛璁伴珮棰戜笌妯＄硦璇嶃€?,
  鍚姏: '棰勮閫夐」锛屾姄鏁板瓧銆佹椂闂淬€佸湴鐐逛笌杞姌璇嶏紱鍚埌鍚屼箟鏇挎崲浼樺厛閫夋嫨銆?,
  閫夎瘝濉┖: '鍏堝垽鏂澧冧笌璇嶆€э紝鍐嶆鏌ユ椂鎬併€佸崟澶嶆暟鍜岃瘝褰㈠彉鍖栥€?,
  娈佃惤鍖归厤: '鍏虫敞娈佃惤棣栧熬鍙ャ€佷笓鏈夊悕璇嶄笌澶氬閲嶅鍏抽敭璇嶏紝閫愭潯姣斿銆?,
  闃呰鐞嗚В: '鍦堥骞插叧閿瘝鍥炲師鏂囧畾浣嶏紝娉ㄦ剰鍚屼箟鏇挎崲涓庡惁瀹氳〃杈俱€?,
  鍐欎綔: '瀹￠鍚庡垪鎻愮翰锛屼笁娈靛紡灞曞紑锛涘彞寮忓鏍蜂絾浼樺厛淇濊瘉璇硶鍑嗙‘銆?,
  缈昏瘧: '鍏堟彁鍙栦富璋撳涓诲共锛屽啀琛ュ畾璇姸璇紱涓嶄細鐨勮瘝鐢ㄧ畝鍗曡〃杈炬浛浠ｃ€?,
  璇硶: '浼樺厛鎺屾彙鍥涚骇甯歌€冪粨鏋勶細瀹氳浠庡彞銆佺姸璇粠鍙ャ€侀潪璋撹涓庤櫄鎷熻姘斻€?,
  妯¤€? '涓ユ牸璁℃椂锛屽啓浣?30 鍒嗛挓銆佸惉鍔?25 鍒嗛挓銆侀槄璇?40 鍒嗛挓銆佺炕璇?30 鍒嗛挓銆?,
  澶嶇洏: '鏁寸悊閿欓鎴愬洜锛氬畾浣嶉敊璇€佽瘝涔夎瑙ｃ€佽娉曢敊璇繕鏄椂闂翠笉瓒炽€?
};

function buildLibrary() {
  const lib = {};
  Object.keys(SHORT_PLANS).forEach(name => {
    lib[name] = SHORT_PLANS[name].map(item => ({ title: item[0], tasks: item[1].slice() }));
  });
  Object.keys(WEEK_THEMES).forEach(name => {
    const days = [];
    WEEK_THEMES[name].forEach(theme => {
      const modules = theme[1];
      for (let d = 0; d < 7; d++) {
        const mod = modules[d % modules.length];
        days.push({
          title: theme[0] + ' 路 ' + mod + '璁粌',
          tasks: [mod + '涓撻」璁粌', '璇嶆眹绉疮 20 涓?, '閿欓澶嶇洏涓庣瑪璁?]
        });
      }
    });
    lib[name] = days;
  });
  return lib;
}

const LIBRARY = buildLibrary();

function planNames() {
  return Object.keys(LIBRARY).concat(state.customPlan ? ['鎴戠殑鑷畾涔夎鍒?] : []);
}

function currentPlan(name) {
  name = name || state.planName || '14澶╁鑰冭鍒?;
  if (name === '鎴戠殑鑷畾涔夎鍒? && state.customPlan) return state.customPlan;
  return LIBRARY[name] || LIBRARY['14澶╁鑰冭鍒?];
}

function currentPlanName() {
  return state.planName || '14澶╁鑰冭鍒?;
}

function planDays(name, index) {
  const list = name === '鎴戠殑鑷畾涔夎鍒? ? (state.customPlan || []) : (LIBRARY[name] || []);
  const override = (state.planOverrides[name] || {})[index];
  if (override) return { title: override.title, tasks: override.tasks };
  return list[index] || { title: '绗?' + (index + 1) + ' 澶?, tasks: ['瀛︿範浠诲姟 1', '瀛︿範浠诲姟 2', '閿欓澶嶇洏'] };
}

function progressOf(name) {
  state.planProgress = state.planProgress || {};
  state.planProgress[name] = state.planProgress[name] || {};
  return state.planProgress[name];
}

function taskDone(name, dayIndex, taskIndex) {
  const p = progressOf(name);
  const arr = p[dayIndex] || [];
  return !!arr[taskIndex];
}

function dayComplete(name, dayIndex) {
  const day = planDays(name, dayIndex);
  const p = progressOf(name);
  const arr = p[dayIndex] || [];
  return day.tasks.length > 0 && arr.length >= day.tasks.length && arr.every(Boolean);
}

function dayUnlocked(name, dayIndex) {
  if (dayIndex === 0) return true;
  return dayComplete(name, dayIndex - 1);
}

function currentDayIndex(name) {
  const total = currentPlan().length;
  for (let i = 0; i < total; i++) {
    if (!dayComplete(name, i)) return i;
  }
  return Math.max(0, total - 1);
}

/* ---------------- 宸ュ叿 ---------------- */
function save() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function esc(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function daysLeft() { return Math.max(0, Math.ceil((new Date(state.exam) - new Date()) / 86400000)); }
function durationText() { return (state.studyHours || 0) + 'h ' + (state.studyMinutes || 0) + 'min'; }
function formatTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

/* ---------------- 瀵艰埅 ---------------- */
const NAV_ITEMS = ['浠婃棩', '璁″垝', '涓撻」璁粌', '瀛︿範璧勬枡', '妯℃嫙鑰冭瘯', '鎴戠殑璁剧疆'];
const NAV_ICONS = { '浠婃棩': '鈱?, '璁″垝': '鈻?, '涓撻」璁粌': '鈼?, '瀛︿範璧勬枡': '鈻?, '妯℃嫙鑰冭瘯': '鈼?, '鎴戠殑璁剧疆': '鈿? };

function nav() {
  return '<aside class="sidebar"><div class="brand">CET-4 <span>SPRINT</span></div><div class="nav">' +
    NAV_ITEMS.map(x => '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' + NAV_ICONS[x] + '銆€' + x + '</button>').join('') +
    '</div><div class="sidebar-foot">鏈湴妯″紡 路 鏁版嵁淇濆瓨鍦ㄦ祻瑙堝櫒</div></aside>';
}

function mobile() {
  const items = ['浠婃棩', '璁″垝', '涓撻」璁粌', '瀛︿範璧勬枡', '鎴戠殑璁剧疆'];
  return '<nav class="mobile-nav">' + items.map(x => '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' + x + '</button>').join('') + '</nav>';
}

/* ---------------- 棣栭〉 ---------------- */
function dashboard() {
  const name = currentPlanName();
  const days = currentPlan();
  const idx = currentDayIndex(name);
  const day = planDays(name, idx);
  const doneCount = days.filter((_, i) => dayComplete(name, i)).length;
  const pct = Math.round(doneCount / days.length * 100);
  const tasksDone = day.tasks.filter((_, t) => taskDone(name, idx, t)).length;

  const cells = days.map((_, i) => {
    const done = dayComplete(name, i);
    const unlocked = dayUnlocked(name, i);
    const active = i === idx;
    const cls = done ? 'done' : (active ? 'active' : (unlocked ? '' : 'locked'));
    const mark = done ? '鉁? : (unlocked ? '' : '馃敀');
    return '<div class="day ' + cls + '" onclick="pickDay(' + i + ')" title="绗?' + (i + 1) + ' 澶?>' + (i + 1) + '<br><small>' + mark + '</small></div>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">' + new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }) +
    ' 路 鍐插埡绗?' + (idx + 1) + ' 澶?/div><div class="title">浠婂ぉ涔熻绋崇ǔ鎻愬垎 鉁?/div></div><button class="primary" onclick="go(\'涓撻」璁粌\')">寮€濮嬪涔?/button></div>' +
    '<div class="grid">' +
    '<section class="card hero"><div class="eyebrow">璺濈鑰冭瘯杩樻湁</div><h2>' + daysLeft() + ' 澶?/h2>' +
    '<p>鐩爣鍒嗘暟 <b>' + state.target + '</b> 路 姣忔棩瀛︿範 <b>' + durationText() + '</b></p>' +
    '<div class="study-totals"><span>浠婃棩绱 <b>' + (state.dailyStudyMinutes || 0) + ' 鍒嗛挓</b></span><span>鏈懆绱 <b>' + (state.weeklyStudyMinutes || 0) + ' 鍒嗛挓</b></span>' +
    '<select onchange="setResetMode(this.value)"><option value="daily"' + (state.studyResetMode === 'daily' ? ' selected' : '') + '>姣忔棩娓呴浂</option><option value="weekly"' + (state.studyResetMode === 'weekly' ? ' selected' : '') + '>姣忓懆娓呴浂</option></select>' +
    '<button class="ghost" onclick="resetStudyCounters()">娓呴浂</button></div>' +
    '<div class="timer-display">' + (state.pomodoroRunning ? formatTime(state.pomodoroSeconds) : '25:00') + '</div>' +
    '<button class="primary" onclick="startPomodoro()">' + (state.pomodoroRunning ? '鏆傚仠鐣寗閽? : '鈻?寮€濮嬬暘鑼勯挓') + '</button> ' +
    '<button class="ghost" onclick="resetPomodoro()">閲嶇疆</button> <button class="ghost" onclick="checkIn()">浠婃棩鎵撳崱</button></section>' +
    '<section class="card stat"><div class="muted">杩炵画瀛︿範</div><h3>' + state.streak + ' 澶?/h3><div class="muted">淇濇寔鑺傚锛屼粖澶╁畬鎴愭墦鍗?/div>' +
    '<div class="progress" style="margin-top:18px"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
    '<div class="muted" style="margin-top:10px">' + name + ' 路 宸插畬鎴?' + doneCount + '/' + days.length + ' 澶?/div></section>' +
    '<section class="card task"><div class="section-title"><h3>浠婃棩浠诲姟 路 D' + (idx + 1) + '</h3><span class="tag">' + tasksDone + '/' + day.tasks.length + ' 瀹屾垚</span></div>' +
    '<p class="muted">' + esc(day.title) + '</p>' +
    day.tasks.map((t, t2) => '<div class="task-row"><div class="icon">' + (t2 + 1) + '</div><div class="task-info"><b>' + esc(t) + '</b><span class="muted">' + (MODULE_TIPS[t.replace(/涓撻」璁粌|绉疮 20 涓獆涓庣瑪璁皘澶嶇洏|璁粌/g, '')] || '') + '</span></div>' +
    '<button class="check ' + (taskDone(name, idx, t2) ? 'done' : '') + '" onclick="togglePlanTask(\'' + name + '\',' + idx + ',' + t2 + ')">' + (taskDone(name, idx, t2) ? '鉁? : '') + '</button></div>').join('') +
    '<button class="primary" style="margin-top:16px;width:100%" onclick="completeToday()">瀹屾垚浠婃棩璁″垝</button></section>' +
    '<section class="card side"><div class="section-title"><h3>瀛︿範鏃ュ巻 路 ' + name + '</h3><span class="muted">鍏?' + days.length + ' 澶?/span></div>' +
    '<div class="calendar-scroll"><div class="calendar">' + cells + '</div></div>' +
    '<div class="muted" style="margin-top:16px">瀹屾垚褰撳ぉ鍏ㄩ儴浠诲姟鍚庯紝鎵嶈兘瑙ｉ攣涓嬩竴澶?/div>' +
    '<div class="bar"><span>姝ｇ‘鐜?/span><i style="width:72%"></i><b>72%</b></div></section>' +
    '</div>';
}

/* ---------------- 璁″垝椤?---------------- */
function plan() {
  const name = currentPlanName();
  const days = currentPlan();
  const rows = days.map((_, i) => {
    const day = planDays(name, i);
    const unlocked = dayUnlocked(name, i);
    const done = dayComplete(name, i);
    return '<div class="task-row ' + (unlocked ? '' : 'locked-row') + '"><div class="icon">D' + (i + 1) + '</div>' +
      '<div class="task-info"><b>' + (unlocked ? esc(day.title) : '馃敀 鏈В閿侊紙璇峰厛瀹屾垚 D' + i + '锛?) + '</b>' +
      '<span class="muted">' + day.tasks.map(esc).join(' 路 ') + '</span></div>' +
      '<span class="tag">' + (done ? '宸插畬鎴? : (unlocked ? '杩涜涓? : '鏈В閿?)) + '</span>' +
      (unlocked ? '<button class="ghost" onclick="editDay(\'' + name + '\',' + i + ')">缂栬緫</button>' : '') + '</div>';
  }).join('');

  const options = planNames().map(n => '<option' + (n === name ? ' selected' : '') + '>' + n + '</option>').join('');
  return '<div class="top"><div><div class="eyebrow">闀挎湡瑙勫垝 路 鐏垫椿璋冩暣</div><div class="title">瀛︿範璁″垝</div></div>' +
    '<select onchange="changePlan(this.value)">' + options + '</select></div>' +
    '<section class="card"><div class="section-title"><h3>' + name + '锛堝叡 ' + days.length + ' 澶╋級</h3>' +
    '<div style="display:flex;gap:8px"><button class="ghost" onclick="editPlan()">缂栬緫璁″垝</button><button class="ghost" onclick="resetPlanProgress()">閲嶇疆杩涘害</button></div></div>' +
    '<p class="muted">姣忓ぉ蹇呴』瀹屾垚鍏ㄩ儴浠诲姟鎵嶄細瑙ｉ攣涓嬩竴澶┿€傚彲鐐瑰嚮姣忚鈥滅紪杈戔€濆崟鐙慨鏀瑰綋澶╁唴瀹广€?/p>' + rows + '</section>';
}

function changePlan(name) { state.planName = name; save(); render(); }

function editPlan() {
  const days = currentPlan();
  const text = days.map((_, i) => {
    const d = planDays(currentPlanName(), i);
    return d.title + ' | ' + d.tasks.join(',');
  }).join('\n');
  const input = prompt('缂栬緫璁″垝锛氭瘡琛屼竴澶╋紝鏍煎紡涓恒€屾爣棰?| 浠诲姟1,浠诲姟2銆?, text);
  if (input === null) return;
  const parsed = input.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const parts = line.split('|');
    const title = (parts[0] || '').trim();
    const tasks = (parts[1] || '').split(/[,锛宂/).map(t => t.trim()).filter(Boolean);
    return { title: title || '瀛︿範浠诲姟', tasks: tasks.length ? tasks : ['瀛︿範浠诲姟 1'] };
  });
  if (!parsed.length) return;
  state.customPlan = parsed;
  state.planName = '鎴戠殑鑷畾涔夎鍒?;
  state.planProgress['鎴戠殑鑷畾涔夎鍒?] = {};
  save(); render();
}

function editDay(name, index) {
  const d = planDays(name, index);
  const input = prompt('缂栬緫绗?' + (index + 1) + ' 澶╋細鏍煎紡涓恒€屾爣棰?| 浠诲姟1,浠诲姟2銆?, d.title + ' | ' + d.tasks.join(','));
  if (input === null) return;
  const parts = input.split('|');
  const title = (parts[0] || '').trim() || d.title;
  const tasks = (parts[1] || '').split(/[,锛宂/).map(t => t.trim()).filter(Boolean);
  state.planOverrides[name] = state.planOverrides[name] || {};
  state.planOverrides[name][index] = { title: title, tasks: tasks.length ? tasks : d.tasks };
  save(); render();
}

function togglePlanTask(name, dayIndex, taskIndex) {
  const p = progressOf(name);
  const arr = p[dayIndex] || [];
  const nextValue = !arr[taskIndex];
  if (nextValue && !window.confirm('纭瀹屾垚杩欓」浠婃棩浠诲姟鍚楋紵瀹屾垚鍚庡皢璁″叆浠婃棩杩涘害銆?)) return;
  if (!nextValue && !window.confirm('纭鍙栨秷杩欓」浠诲姟鐨勫畬鎴愮姸鎬佸悧锛?)) return;
  arr[taskIndex] = nextValue;
  p[dayIndex] = arr;
  save(); render();
}

function pickDay(index) {
  const name = currentPlanName();
  if (!dayUnlocked(name, index)) { alert('璇峰厛瀹屾垚鍓嶄竴澶╃殑鍏ㄩ儴浠诲姟'); return; }
  if (index !== currentDayIndex(name)) { alert('杩欎竴澶╃殑浠诲姟杩樻湭瑙ｉ攣锛屽厛瀹屾垚褰撳ぉ璁″垝'); return; }
}

function resetPlanProgress() {
  const name = currentPlanName();
  state.planProgress[name] = {};
  save(); render();
}

function completeToday() {
  const name = currentPlanName();
  const idx = currentDayIndex(name);
  const day = planDays(name, idx);
  const p = progressOf(name);
  if (!window.confirm('纭瀹屾垚浠婂ぉ鐨勫叏閮ㄨ鍒掑悧锛?)) return;
  p[idx] = day.tasks.map(() => true);
  state.streak += 1;
  save(); render();
  alert('浠婃棩璁″垝宸插畬鎴愶紝杩炵画瀛︿範 +1 澶╋紒涓嬩竴澶╁凡瑙ｉ攣銆?);
}

/* ---------------- 涓撻」璁粌 ---------------- */
const PRACTICE_MODULES = ['鍚姏', '璇嶆眹', '閫夎瘝濉┖', '娈佃惤鍖归厤', '闃呰鐞嗚В', '鍐欎綔', '缈昏瘧'];

function practice() {
  const cards = PRACTICE_MODULES.map(m => '<div class="task-row"><div class="icon">' + (m === '璇嶆眹' ? '馃摌' : m === '鍚姏' ? '馃帶' : m === '鍐欎綔' ? '鉁嶏笍' : m === '缈昏瘧' ? '馃寪' : '馃摉') +
    '</div><div class="task-info"><b>' + m + '</b><span class="muted">' + MODULE_TIPS[m] + '</span></div>' +
    '<button class="ghost" onclick="openPractice(\'' + m + '\')">杩涘叆</button></div>').join('');
  return '<div class="top"><div><div class="eyebrow">涓撻」璁粌 路 澶栭儴棰樺簱</div><div class="title">璁粌涓績</div></div>' +
    '<span class="tag">鍏?7 绫?/span></div>' +
    '<section class="card"><div class="section-title"><h3>閫夋嫨涓€涓ā鍧楀紑濮?/h3></div>' + cards + '</section>' +
    '<section class="card" style="margin-top:18px"><h3>鏈湴绀轰緥棰?/h3>' +
    '<div class="muted">' + esc(question.stem) + '</div>' +
    '<div style="margin-top:12px">' + question.options.map(o => '<button class="option ' + (state.selected === o[0] ? 'selected' : '') + '" onclick="selectOpt(\'' + o[0] + '\')">' + esc(o) + '</button>').join('') + '</div>' +
    (state.submitted ? '<div class="feedback"><b>' + (state.selected === question.answer ? '鍥炵瓟姝ｇ‘ 馃帀' : '鍥炵瓟閿欒锛屾纭瓟妗堟槸 ' + question.answer) + '</b><br>' + esc(question.explain) + '</div>' : '') +
    '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="primary" onclick="submitQ()">' + (state.submitted ? '閲嶆柊浣滅瓟' : '鎻愪氦绛旀') + '</button>' +
    '<button class="ghost" onclick="toggleWrong()">鈽?鏀惰棌 / 涓嶇‘瀹?/button>' +
    '<button class="ghost" onclick="speakQuestion()">馃攰 鎾斁鍚姏 ' + (state.listenPlays || 0) + '/' + (state.listenPlayLimit || 3) + '</button>' +
    '<select onchange="setSpeechRate(this.value)"><option value="0.75"' + (state.speechRate == 0.75 ? ' selected' : '') + '>0.75x</option><option value="0.85"' + (state.speechRate == 0.85 ? ' selected' : '') + '>0.85x</option><option value="1"' + (state.speechRate == 1 ? ' selected' : '') + '>1.0x</option><option value="1.25"' + (state.speechRate == 1.25 ? ' selected' : '') + '>1.25x</option></select></div></section>';
}

function openPractice(name) {
  const topic = 'https://examcrafts.com/cet/topic';
  if (name === '璇嶆眹') {
    const choice = prompt('閫夋嫨璇嶆眹宸ュ叿锛歕n杈撳叆 1 鎵撳紑 鍗曡瘝妫灄\n杈撳叆 2 鎵撳紑 keykey', '1');
    if (choice === '1') window.open('https://wordforest.cn/', '_blank', 'noopener,noreferrer');
    if (choice === '2') window.open('https://keykey.cc/', '_blank', 'noopener,noreferrer');
    return;
  }
  window.open(topic, '_blank', 'noopener,noreferrer');
}

/* ---------------- 妯℃嫙鑰冭瘯 ---------------- */
function mock() {
  return '<div class="top"><div><div class="eyebrow">瀹屾暣妯℃嫙 路 CET-4</div><div class="title">妯℃嫙鑰冭瘯</div></div><span class="tag">鍓╀綑 ' + daysLeft() + ' 澶?/span></div>' +
    '<section class="card hero"><div class="eyebrow">Mock Test</div><h2>鍥涚骇鍏ㄧ湡妯℃嫙鍗?/h2>' +
    '<p>鍚姏 路 闃呰 路 鍐欎綔 路 缈昏瘧銆€棰勮 125 鍒嗛挓</p>' +
    '<button class="primary" onclick="openExamCrafts()">寮€濮嬫ā鎷熻€冭瘯</button></section>' +
    '<div class="grid" style="margin-top:18px"><section class="card stat"><div class="muted">鑰冭瘯鏃堕棿杞?/div>' +
    '<p class="muted">9:00 楠屽綍鍏ュ満<br>9:10-9:40 鍐欎綔<br>9:40-10:05 鍚姏<br>10:10-11:20 闃呰涓庣炕璇?/p></section>' +
    '<section class="card stat"><div class="muted">鎬т环姣旀帓搴?/div><p class="muted">鍚姏 9.94 锛?闃呰 6.21 锛?鍐欎綔 3.55 锛?缈昏瘧 3.55<br>寤鸿鍏堟敾鍚姏锛屽啀鏀婚槄璇汇€?/p></section></div>';
}

function openExamCrafts() {
  window.open('https://examcrafts.com/cet4/', '_blank', 'noopener,noreferrer');
  state.done[2] = true;
  save(); render();
}

/* ---------------- 瀛︿範璧勬枡 ---------------- */
function materials() {
  const posts = state.studyPosts || [];
  const postHtml = posts.length ? posts.map(p => '<article class="community-post"><div class="post-head"><div class="post-avatar">' + (p.author || '瀛?) .slice(0,1) + '</div><div><b>' + esc(p.author || '鏈湴瀛︿範鑰?) + '</b><span class="muted">' + esc(p.createdAt || '') + '</span></div><button class="post-delete" onclick="deleteStudyPost(' + p.id + ')">鍒犻櫎</button></div><p>' + esc(p.text) + '</p></article>').join('') : '<div class="empty-state">杩樻病鏈夋柟娉曞垎浜紝鎴愪负绗竴涓垎浜€呭惂銆?/div>';
  return '<div class="top"><div><div class="eyebrow">CET-4 澶囪€冭祫鏂欏簱</div><div class="title">瀛︿範璧勬枡</div><p class="muted">鎶婂鏉傚唴瀹规暣鐞嗘垚鍙墽琛岀殑瀛︿範鍗＄墖</p></div><div class="study-links"><button class="ghost" onclick="openLearningSite()">BBC Learning English</button><button class="ghost" onclick="openKoolearn()">鏂颁笢鏂瑰洓绾у鑰?/button><button class="ghost" onclick="openExamTopics()">ExamCrafts 棰樺簱</button><button class="primary" onclick="openGrammarSite()">璇硶瀛︿範</button></div></div>' +
    '<div class="resource-grid"><section class="resource-card accent-blue"><div class="resource-icon">鈼?/div><div><span class="resource-label">鑰冭瘯鍦板浘</span><h3>鍥涚骇璇曞嵎缁撴瀯</h3><p>鎬诲垎 710 路 425 鍒嗚繃绾?路 125 鍒嗛挓</p></div><div class="score-pills"><span>鍐欎綔 15%</span><span>鍚姏 35%</span><span>闃呰 35%</span><span>缈昏瘧 15%</span></div></section><section class="resource-card accent-purple"><div class="resource-icon">鉁?/div><div><span class="resource-label">杈撳嚭鎻愬垎</span><h3>浣滄枃妯℃澘</h3><p>璁鏂?路 涔︿俊 路 闂瑙ｅ喅 路 鍒╁紛瀵规瘮</p></div><button class="card-link" onclick="document.getElementById(&quot;writingCard&quot;).scrollIntoView({behavior:&quot;smooth&quot;})">鏌ョ湅妯℃澘 鈫?/button></section><section class="resource-card accent-orange"><div class="resource-icon">鏂?/div><div><span class="resource-label">缈昏瘧琛ㄨ揪</span><h3>鎶€宸т笌楂橀璇?/h3><p>鍏堜富骞层€佸悗淇グ锛涗紭鍏堜繚璇佹剰鎬濆畬鏁?/p></div><button class="card-link" onclick="document.getElementById(&quot;translationCard&quot;).scrollIntoView({behavior:&quot;smooth&quot;})">鏌ョ湅璇嶈〃 鈫?/button></section><section class="resource-card accent-green"><div class="resource-icon">鉁?/div><div><span class="resource-label">楂樻晥鏂规硶</span><h3>澶囪€冩敾鐣?/h3><p>鐪熼椹卞姩 路 鍚姏绮惧惉 路 KLA 闃呰娉?/p></div><button class="card-link" onclick="document.getElementById(&quot;strategyCard&quot;).scrollIntoView({behavior:&quot;smooth&quot;})">鏌ョ湅鏀荤暐 鈫?/button></section></div>' +
    '<div class="resource-columns"><section class="card resource-section" id="writingCard"><div class="resource-section-head"><div><span class="eyebrow">Writing</span><h3>鍥涚骇浣滄枃妯℃澘</h3></div><span class="tag">120鈥?80 璇?/span></div><div class="template-list"><div><b>璁鏂?/b><p>As is known to all, ______ has become a hot topic in recent years.<br>First and foremost, ______. Moreover, ______. Furthermore, ______.<br>In conclusion, ______.</p></div><div><b>涔︿俊 / 搴旂敤鏂?/b><p>I am writing to express my ______ / apply for ______ / complain about ______.<br>I would appreciate it if you could ______.</p></div><div><b>闂瑙ｅ喅鍨?/b><p>Nowadays, there are more and more ______. Confronted with this problem, we should take effective measures.</p></div><div><b>鍒╁紛瀵规瘮鍨?/b><p>Generally, its advantages can be seen as follows. But every coin has two sides.</p></div></div></section><section class="card resource-section" id="translationCard"><div class="resource-section-head"><div><span class="eyebrow">Translation</span><h3>缈昏瘧鎶€宸т笌璇嶆眹</h3></div><span class="tag">楂橀鑰冪偣</span></div><div class="tip-list"><p><b>01</b> 涓诲共鍏堣锛氬厛鎻愬彇涓昏皳瀹撅紝鍐嶈ˉ淇グ鎴愬垎</p><p><b>02</b> 闀垮彞鎷嗙煭锛氭寜鎰忕兢鎷嗘垚 2鈥? 涓畝鍗曞彞</p><p><b>03</b> 涓嶄細灏辨浛鎹細鐢ㄧ畝鍗曡瘝淇濊瘉淇℃伅瀹屾暣</p><p><b>04</b> 鍥哄畾鍙ュ紡锛歩s regarded as 路 in terms of 路 more and more</p><p><b>05</b> 楂橀璇嶏細heritage 路 efficiency 路 innovation 路 awareness</p></div></section></div>' +
    '<section class="card resource-section" id="strategyCard"><div class="resource-section-head"><div><span class="eyebrow">Strategy</span><h3>楂樻晥澶囪€冩敾鐣?/h3></div><span class="tag">鍙墽琛?/span></div><div class="strategy-grid"><div><b>璇嶆眹</b><p>浼樺厛澶嶄範楂橀璇嶅拰鈥滆杩囦絾妯＄硦鈥濈殑璇嶏紝缁撳悎鐪熼璇璁板繂銆?/p></div><div><b>鍚姏</b><p>娉涘惉 鈫?绮惧惉 鈫?澶嶅惉锛涙彁鍓嶈閫夐」锛屾姄鏁板瓧銆佽浆鎶樺拰鍚屼箟鏇挎崲銆?/p></div><div><b>闃呰</b><p>鍏堜粩缁嗛槄璇伙紝鍐嶆钀藉尮閰嶏紝鏈€鍚庨€夎瘝濉┖锛涗娇鐢?KLA 瀹氫綅娉曘€?/p></div><div><b>鍐欎綔涓庣炕璇?/b><p>鑳屽姛鑳藉彞涓嶈儗鏁寸瘒锛岀炕璇戝厛涓诲共鍚庝慨楗帮紝淇濊瘉琛ㄨ揪瀹屾暣銆?/p></div></div></section>' +
    '<section class="card community-card"><div class="resource-section-head"><div><span class="eyebrow">Community</span><h3>瀛︿範浜ゆ祦骞冲彴</h3><p class="muted">鍒嗕韩浣犵殑鏂规硶锛屼篃鐪嬬湅鍒汉鐨勫鑰冪粡楠?/p></div><span class="tag">鏈湴鐣欒█</span></div><div class="post-composer"><textarea id="studyPostInput" rows="3" placeholder="鍐欎笅浣犵殑鍥涚骇澶囪€冩柟娉曗€︹€?></textarea><div class="composer-foot"><span class="muted">寤鸿鍒嗕韩鍏蜂綋銆佸彲鎵ц鐨勬柟娉?/span><button class="primary" onclick="addStudyPost()">鍙戝竷鏂规硶</button></div></div><div class="post-list">' + postHtml + '</div></section></div>';
}
  return '<div class="top"><div><div class="eyebrow">CET-4 澶囪€冭祫鏂欏簱</div><div class="title">瀛︿範璧勬枡</div></div>' +
function addStudyPost(){const text=document.getElementById('studyPostInput')?.value.trim();if(!text){alert('璇峰厛鍐欎笅浣犵殑鏂规硶');return}state.studyPosts=state.studyPosts||[];state.studyPosts.unshift({id:Date.now(),text,createdAt:new Date().toLocaleString('zh-CN'),author:'鏈湴瀛︿範鑰?});save();render()} function deleteStudyPost(id){if(!window.confirm('纭鍒犻櫎杩欐潯鏂规硶鍚楋紵'))return;state.studyPosts=(state.studyPosts||[]).filter(p=>p.id!==id);save();render()}
function openLearningSite() { window.open('https://www.bbc.co.uk/learningenglish/', '_blank', 'noopener,noreferrer'); }
function openKoolearn() { window.open('https://cet4.koolearn.com/beikao/', '_blank', 'noopener,noreferrer'); }
function openExamTopics() { window.open('https://examcrafts.com/cet/topic', '_blank', 'noopener,noreferrer'); }
function openGrammarSite() { window.open('https://www.englishgrammar.org/', '_blank', 'noopener,noreferrer'); }

/* ---------------- 璁剧疆 ---------------- */
function settings() {
  return '<div class="top"><div><div class="eyebrow">涓€у寲浣犵殑鍐插埡鑺傚</div><div class="title">鎴戠殑璁剧疆</div></div></div>' +
    '<section class="card settings">' +
    '<h3>姣忔棩瀛︿範鏃堕暱</h3>' +
    '<div class="duration-input"><input type="number" min="0" max="12" value="' + (state.studyHours || 0) + '" onchange="state.studyHours=this.value;save();render()"><b>h</b>' +
    '<input type="number" min="0" max="59" value="' + (state.studyMinutes || 0) + '" onchange="state.studyMinutes=this.value;save();render()"><b>min</b></div>' +
    '<p class="muted">棣栭〉涓庤鍒掑皢鏄剧ず锛? + durationText() + '</p>' +
    '<label>鑰冭瘯鏃ユ湡</label><input type="date" value="' + state.exam + '" onchange="state.exam=this.value;save();render()">' +
    '<label>鐩爣鍒嗘暟</label><input type="number" value="' + state.target + '" onchange="state.target=this.value;save()">' +
    '<label>褰撳墠璁″垝</label><select onchange="changePlan(this.value)">' + planNames().map(n => '<option' + (n === currentPlanName() ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<h3 style="margin-top:22px">姣忔棩瀛︿範鎻愰啋</h3>' +
    '<label><input type="checkbox" ' + (state.reminderEnabled ? 'checked' : '') + ' onchange="toggleReminder(this.checked)"> 寮€鍚祻瑙堝櫒鎻愰啋</label>' +
    '<label>鎻愰啋鏃堕棿</label><input type="time" value="' + (state.reminderTime || '20:00') + '" onchange="state.reminderTime=this.value;save()">' +
    '<p class="muted">闇€瑕佸厑璁告祻瑙堝櫒閫氱煡鏉冮檺锛岄〉闈繚鎸佹墦寮€鏃朵細鎸夋椂鎻愰啋銆?/p>' +
    '<button class="primary" style="margin-top:20px" onclick="alert(\'璁剧疆宸蹭繚瀛榎')">淇濆瓨璁剧疆</button></section>';
}

/* ---------------- 浜や簰 ---------------- */
function go(page) { state.page = page; save(); render(); }
function toggleTask(i) { state.done[i] = !state.done[i]; save(); render(); }

function selectOpt(letter) {
  if (!state.submitted) { state.selected = letter; render(); }
}

function submitQ() {
  if (!state.selected) { alert('璇峰厛閫夋嫨涓€涓瓟妗?); return; }
  if (!state.submitted && state.selected !== question.answer) {
    const exists = state.wrong.some(w => w.q === question.stem);
    if (!exists) state.wrong.push({ module: '鍚姏', q: question.stem, a: state.selected, correct: question.answer, tip: question.explain });
  }
  state.submitted = !state.submitted;
  save(); render();
}

function toggleWrong() {
  const exists = state.wrong.some(w => w.q === question.stem);
  if (exists) state.wrong = state.wrong.filter(w => w.q !== question.stem);
  else state.wrong.push({ module: '鍚姏', q: question.stem, a: state.selected || '鏈綔绛?, correct: question.answer, tip: question.explain });
  save(); render();
}

function master(index) {
  state.wrong.splice(index, 1);
  save(); render();
}

function checkIn() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.checkIn === today) { alert('浠婂ぉ宸茬粡鎵撳崱杩囦簡'); return; }
  state.checkIn = today;
  state.streak += 1;
  save(); render();
  alert('鎵撳崱鎴愬姛锛岃繛缁涔犲ぉ鏁?+1锛?);
}

function setResetMode(mode) { state.studyResetMode = mode; save(); render(); }

function resetStudyCounters() {
  if (state.studyResetMode === 'daily') state.dailyStudyMinutes = 0;
  else state.weeklyStudyMinutes = 0;
  save(); render();
}

function setSpeechRate(rate) { state.speechRate = Number(rate); save(); render(); }

function speakQuestion() {
  if ((state.listenPlays || 0) >= (state.listenPlayLimit || 3)) { alert('鏈鍚姏鎾斁娆℃暟宸茬敤瀹?); return; }
  if (!('speechSynthesis' in window)) { alert('褰撳墠娴忚鍣ㄤ笉鏀寔璇煶鎾斁'); return; }
  state.listenPlays = (state.listenPlays || 0) + 1;
  save(); render();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(question.stem + ' ' + question.options.join('. '));
  u.lang = 'en-US';
  u.rate = Number(state.speechRate) || 0.85;
  speechSynthesis.speak(u);
}

function playEndSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  [0, 0.25, 0.5].forEach((delay, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880 - i * 140;
    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + 0.22);
  });
}

function startPomodoro() {
  if (state.pomodoroRunning) {
    state.pomodoroRunning = false;
    clearInterval(window.pomodoroTimer);
    save(); render(); return;
  }
  if (!state.pomodoroSeconds || state.pomodoroSeconds <= 0) state.pomodoroSeconds = 1500;
  state.pomodoroRunning = true;
  save(); render();
  window.pomodoroTimer = setInterval(() => {
    state.pomodoroSeconds -= 1;
    if (state.pomodoroSeconds <= 0) {
      clearInterval(window.pomodoroTimer);
      state.pomodoroRunning = false;
      state.pomodoroSeconds = 1500;
      state.dailyStudyMinutes = (state.dailyStudyMinutes || 0) + 25;
      state.weeklyStudyMinutes = (state.weeklyStudyMinutes || 0) + 25;
      save(); render();
      playEndSound();
      alert('25 鍒嗛挓涓撴敞瀹屾垚锛岃浼戞伅 5 鍒嗛挓锛?);
    } else {
      save();
      const el = document.querySelector('.timer-display');
      if (el) el.textContent = formatTime(state.pomodoroSeconds);
    }
  }, 1000);
}

function resetPomodoro() {
  clearInterval(window.pomodoroTimer);
  state.pomodoroRunning = false;
  state.pomodoroSeconds = 1500;
  save(); render();
}

function toggleReminder(enabled) {
  state.reminderEnabled = enabled;
  save();
  if (enabled && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  render();
  alert(enabled ? '姣忔棩鎻愰啋宸插紑鍚? : '姣忔棩鎻愰啋宸插叧闂?);
}

function checkReminder() {
  if (!state.reminderEnabled) return;
  const now = new Date();
  const hm = now.toTimeString().slice(0, 5);
  const today = now.toISOString().slice(0, 10);
  if (hm === state.reminderTime && state.lastReminder !== today) {
    state.lastReminder = today;
    save();
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('CET-4 瀛︿範鎻愰啋', { body: '浠婂ぉ鐨勫涔犺鍒掕繕娌℃湁瀹屾垚锛屽紑濮嬪涔犲惂锛? });
    } else {
      alert('CET-4 瀛︿範鎻愰啋锛氫粖澶╃殑瀛︿範璁″垝杩樻病鏈夊畬鎴愶紒');
    }
  }
}
setInterval(checkReminder, 30000);

/* ---------------- 棰樼洰鏁版嵁 ---------------- */
const question = {
  module: '鍚姏',
  stem: 'The woman suggests that the man should _____ before the interview.',
  options: ['A. prepare a presentation', 'B. review the company website', 'C. call the manager', 'D. change his schedule'],
  answer: 'B',
  explain: '鍏抽敭璇?know more about the company 瀵瑰簲 review the company website銆?
};

/* ---------------- 娓叉煋 ---------------- */
function render() {
  const pages = {
    '浠婃棩': dashboard,
    '璁″垝': plan,
    '涓撻」璁粌': practice,
    '瀛︿範璧勬枡': materials,
    '妯℃嫙鑰冭瘯': mock,
    '鎴戠殑璁剧疆': settings
  };
  const body = (pages[state.page] || dashboard)();
  document.getElementById('app').innerHTML = '<div class="app">' + nav() + '<main class="main">' + body + '</main>' + mobile() + '</div>';
}

render();
