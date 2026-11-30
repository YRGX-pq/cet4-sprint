/* CET-4 Sprint · 两周及长期备考平台
 * 纯前端单页应用，所有数据保存在浏览器 localStorage
 */
const LS_KEY = 'cet4_state';

const DEFAULTS = {
  page: '今日',
  module: '听力',
  planName: '14天备考计划',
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

/* ---------------- 计划库 ---------------- */
const SHORT_PLANS = {
  '7天备考计划': [
    ['D1 词汇诊断 + 听力基础', ['高频词汇 40 个', '听力短对话 2 组']],
    ['D2 听力短对话 + 高频词', ['听力短对话 2 组', '高频词汇 40 个', '错题复盘']],
    ['D3 阅读定位 + 选词填空', ['选词填空 1 篇', '仔细阅读 1 篇', '错题复盘']],
    ['D4 写作模板 + 翻译句式', ['作文模板 3 段', '翻译句型 5 组', '限时写作 1 篇']],
    ['D5 长对话 + 段落匹配', ['听力长对话 1 组', '段落匹配 1 篇', '错题复盘']],
    ['D6 综合练习 + 复盘', ['综合套题 1 套', '错题本清零']],
    ['D7 小型模考 + 总结', ['半套模考', '模考复盘', '考前策略整理']]
  ],
  '14天备考计划': [
    ['D1 诊断与高频词汇', ['诊断测试 1 套', '高频词汇 40 个']],
    ['D2 听力短对话', ['听力短对话 3 组', '精听 1 段', '错题复盘']],
    ['D3 仔细阅读', ['仔细阅读 2 篇', '限时训练', '错题复盘']],
    ['D4 写作三段式 + 翻译基础', ['作文模板背诵', '翻译句型 5 组', '写作 1 篇']],
    ['D5 听力篇章', ['听力篇章 2 篇', '精听听力 1 套']],
    ['D6 信息匹配', ['段落匹配 2 篇', '选词填空 1 篇', '错题复盘']],
    ['D7 周测与复盘', ['周测 1 套', '错题本清零', '弱项统计']],
    ['D8 词汇薄弱项 + 精听', ['薄弱词汇 60 个', '精听 1 套']],
    ['D9 阅读推断与主旨', ['主旨题 10 道', '推断题 10 道']],
    ['D10 写作限时 + 翻译', ['限时写作 1 篇', '翻译 1 段', '对照范文']],
    ['D11 听力套题', ['听力套题 1 套', '错题复盘']],
    ['D12 阅读套题', ['阅读套题 1 套', '错题复盘']],
    ['D13 整套模考', ['全真模考 1 套', '模考评分']],
    ['D14 错题清零 + 考场策略', ['错题本清零', '考场策略梳理', '考前心态调整']]
  ]
};

const WEEK_THEMES = {
  '一个月备考计划': [
    ['第1周：词汇与听力基础', ['词汇', '听力']],
    ['第2周：阅读三题型专项', ['选词填空', '段落匹配', '阅读理解']],
    ['第3周：写作翻译输出', ['写作', '翻译']],
    ['第4周：模考与复盘', ['模考', '复盘']]
  ],
  '2个月备考计划': [
    ['第1周：核心词汇', ['词汇']],
    ['第2周：语法与阅读基础', ['阅读理解', '语法']],
    ['第3周：听力分题型训练', ['听力']],
    ['第4周：听力篇章突破', ['听力', '复盘']],
    ['第5周：阅读与写作', ['阅读理解', '写作']],
    ['第6周：翻译专项', ['翻译', '词汇']],
    ['第7周：模考冲刺', ['模考']],
    ['第8周：错题整理与考场策略', ['复盘']]
  ],
  '3个月备考计划': [
    ['第1月 第1周：基础词汇', ['词汇']],
    ['第1月 第2周：语法与听力入门', ['语法', '听力']],
    ['第1月 第3周：阅读入门', ['选词填空', '阅读理解']],
    ['第1月 第4周：写作翻译入门', ['写作', '翻译']],
    ['第2月 第1周：听力专项', ['听力']],
    ['第2月 第2周：阅读专项', ['段落匹配', '阅读理解']],
    ['第2月 第3周：写作专项', ['写作']],
    ['第2月 第4周：翻译专项', ['翻译']],
    ['第3月 第1周：真题套卷', ['模考']],
    ['第3月 第2周：计时训练', ['听力', '阅读理解']],
    ['第3月 第3周：薄弱项强化', ['复盘']],
    ['第3月 第4周：全真模考与复盘', ['模考', '复盘']]
  ],
  '6个月备考计划': [
    ['第1月 第1周：夯实词汇', ['词汇']],
    ['第1月 第2周：语法基础', ['语法']],
    ['第1月 第3周：听力入门', ['听力']],
    ['第1月 第4周：阅读入门', ['选词填空', '阅读理解']],
    ['第2月 第1周：听力突破', ['听力']],
    ['第2月 第2周：阅读突破', ['段落匹配', '阅读理解']],
    ['第2月 第3周：写作基础', ['写作']],
    ['第2月 第4周：翻译基础', ['翻译']],
    ['第3月 第1周：词汇强化', ['词汇']],
    ['第3月 第2周：听力真题', ['听力']],
    ['第3月 第3周：阅读真题', ['阅读理解']],
    ['第3月 第4周：写作输出', ['写作']],
    ['第4月 第1周：翻译真题', ['翻译']],
    ['第4月 第2周：真题套卷', ['模考']],
    ['第4月 第3周：模拟考试', ['模考']],
    ['第4月 第4周：阶段复盘', ['复盘']],
    ['第5月 第1周：薄弱项强化', ['复盘']],
    ['第5月 第2周：写作提升', ['写作']],
    ['第5月 第3周：听力提速', ['听力']],
    ['第5月 第4周：阅读提速', ['阅读理解']],
    ['第6月 第1周：全真模考', ['模考']],
    ['第6月 第2周：考场策略', ['复盘']],
    ['第6月 第3周：考前冲刺', ['模考']],
    ['第6月 第4周：最终复盘', ['复盘']]
  ]
};

const MODULE_TIPS = {
  词汇: '先判断词性与固定搭配，再结合上下文排除；优先记高频与模糊词。',
  听力: '预读选项，抓数字、时间、地点与转折词；听到同义替换优先选择。',
  选词填空: '先判断语境与词性，再检查时态、单复数和词形变化。',
  段落匹配: '关注段落首尾句、专有名词与多处重复关键词，逐条比对。',
  阅读理解: '圈题干关键词回原文定位，注意同义替换与否定表达。',
  写作: '审题后列提纲，三段式展开；句式多样但优先保证语法准确。',
  翻译: '先提取主谓宾主干，再补定语状语；不会的词用简单表达替代。',
  语法: '优先掌握四级常考结构：定语从句、状语从句、非谓语与虚拟语气。',
  模考: '严格计时，写作 30 分钟、听力 25 分钟、阅读 40 分钟、翻译 30 分钟。',
  复盘: '整理错题成因：定位错误、词义误解、语法错误还是时间不足。'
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
          title: theme[0] + ' · ' + mod + '训练',
          tasks: [mod + '专项训练', '词汇积累 20 个', '错题复盘与笔记']
        });
      }
    });
    lib[name] = days;
  });
  return lib;
}

const LIBRARY = buildLibrary();

function planNames() {
  return Object.keys(LIBRARY).concat(state.customPlan ? ['我的自定义计划'] : []);
}

function currentPlan(name) {
  name = name || state.planName || '14天备考计划';
  if (name === '我的自定义计划' && state.customPlan) return state.customPlan;
  return LIBRARY[name] || LIBRARY['14天备考计划'];
}

function currentPlanName() {
  return state.planName || '14天备考计划';
}

function planDays(name, index) {
  const list = name === '我的自定义计划' ? (state.customPlan || []) : (LIBRARY[name] || []);
  const override = (state.planOverrides[name] || {})[index];
  if (override) return { title: override.title, tasks: override.tasks };
  return list[index] || { title: '第 ' + (index + 1) + ' 天', tasks: ['学习任务 1', '学习任务 2', '错题复盘'] };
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

/* ---------------- 工具 ---------------- */
function save() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function esc(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function daysLeft() { return Math.max(0, Math.ceil((new Date(state.exam) - new Date()) / 86400000)); }
function durationText() { return (state.studyHours || 0) + 'h ' + (state.studyMinutes || 0) + 'min'; }
function formatTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

/* ---------------- 导航 ---------------- */
const NAV_ITEMS = ['今日', '计划', '专项训练', '学习资料', '模拟考试', '我的设置'];
const NAV_ICONS = { '今日': '⌂', '计划': '▦', '专项训练': '◈', '学习资料': '▤', '模拟考试': '◉', '我的设置': '⚙' };

function nav() {
  return '<aside class="sidebar"><div class="brand">CET-4 <span>SPRINT</span></div><div class="nav">' +
    NAV_ITEMS.map(x => '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' + NAV_ICONS[x] + '　' + x + '</button>').join('') +
    '</div><div class="sidebar-foot">本地模式 · 数据保存在浏览器</div></aside>';
}

function mobile() {
  const items = ['今日', '计划', '专项训练', '学习资料', '我的设置'];
  return '<nav class="mobile-nav">' + items.map(x => '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' + x + '</button>').join('') + '</nav>';
}

/* ---------------- 首页 ---------------- */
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
    const mark = done ? '✓' : (unlocked ? '' : '🔒');
    return '<div class="day ' + cls + '" onclick="pickDay(' + i + ')" title="第 ' + (i + 1) + ' 天">' + (i + 1) + '<br><small>' + mark + '</small></div>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">' + new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }) +
    ' · 冲刺第 ' + (idx + 1) + ' 天</div><div class="title">今天也要稳稳提分 ✨</div></div><button class="primary" onclick="go(\'专项训练\')">开始学习</button></div>' +
    '<div class="grid">' +
    '<section class="card hero"><div class="eyebrow">距离考试还有</div><h2>' + daysLeft() + ' 天</h2>' +
    '<p>目标分数 <b>' + state.target + '</b> · 每日学习 <b>' + durationText() + '</b></p>' +
    '<div class="study-totals"><span>今日累计 <b>' + (state.dailyStudyMinutes || 0) + ' 分钟</b></span><span>本周累计 <b>' + (state.weeklyStudyMinutes || 0) + ' 分钟</b></span>' +
    '<select onchange="setResetMode(this.value)"><option value="daily"' + (state.studyResetMode === 'daily' ? ' selected' : '') + '>每日清零</option><option value="weekly"' + (state.studyResetMode === 'weekly' ? ' selected' : '') + '>每周清零</option></select>' +
    '<button class="ghost" onclick="resetStudyCounters()">清零</button></div>' +
    '<div class="timer-display">' + (state.pomodoroRunning ? formatTime(state.pomodoroSeconds) : '25:00') + '</div>' +
    '<button class="primary" onclick="startPomodoro()">' + (state.pomodoroRunning ? '暂停番茄钟' : '▶ 开始番茄钟') + '</button> ' +
    '<button class="ghost" onclick="resetPomodoro()">重置</button> <button class="ghost" onclick="checkIn()">今日打卡</button></section>' +
    '<section class="card stat"><div class="muted">连续学习</div><h3>' + state.streak + ' 天</h3><div class="muted">保持节奏，今天完成打卡</div>' +
    '<div class="progress" style="margin-top:18px"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
    '<div class="muted" style="margin-top:10px">' + name + ' · 已完成 ' + doneCount + '/' + days.length + ' 天</div></section>' +
    '<section class="card task"><div class="section-title"><h3>今日任务 · D' + (idx + 1) + '</h3><span class="tag">' + tasksDone + '/' + day.tasks.length + ' 完成</span></div>' +
    '<p class="muted">' + esc(day.title) + '</p>' +
    day.tasks.map((t, t2) => '<div class="task-row"><div class="icon">' + (t2 + 1) + '</div><div class="task-info"><b>' + esc(t) + '</b><span class="muted">' + (MODULE_TIPS[t.replace(/专项训练|积累 20 个|与笔记|复盘|训练/g, '')] || '') + '</span></div>' +
    '<button class="check ' + (taskDone(name, idx, t2) ? 'done' : '') + '" onclick="togglePlanTask(\'' + name + '\',' + idx + ',' + t2 + ')">' + (taskDone(name, idx, t2) ? '✓' : '') + '</button></div>').join('') +
    '<button class="primary" style="margin-top:16px;width:100%" onclick="completeToday()">完成今日计划</button></section>' +
    '<section class="card side"><div class="section-title"><h3>学习日历 · ' + name + '</h3><span class="muted">共 ' + days.length + ' 天</span></div>' +
    '<div class="calendar-scroll"><div class="calendar">' + cells + '</div></div>' +
    '<div class="muted" style="margin-top:16px">完成当天全部任务后，才能解锁下一天</div>' +
    '<div class="bar"><span>正确率</span><i style="width:72%"></i><b>72%</b></div></section>' +
    '</div>';
}

/* ---------------- 计划页 ---------------- */
function plan() {
  const name = currentPlanName();
  const days = currentPlan();
  const rows = days.map((_, i) => {
    const day = planDays(name, i);
    const unlocked = dayUnlocked(name, i);
    const done = dayComplete(name, i);
    return '<div class="task-row ' + (unlocked ? '' : 'locked-row') + '"><div class="icon">D' + (i + 1) + '</div>' +
      '<div class="task-info"><b>' + (unlocked ? esc(day.title) : '🔒 未解锁（请先完成 D' + i + '）') + '</b>' +
      '<span class="muted">' + day.tasks.map(esc).join(' · ') + '</span></div>' +
      '<span class="tag">' + (done ? '已完成' : (unlocked ? '进行中' : '未解锁')) + '</span>' +
      (unlocked ? '<button class="ghost" onclick="editDay(\'' + name + '\',' + i + ')">编辑</button>' : '') + '</div>';
  }).join('');

  const options = planNames().map(n => '<option' + (n === name ? ' selected' : '') + '>' + n + '</option>').join('');
  return '<div class="top"><div><div class="eyebrow">长期规划 · 灵活调整</div><div class="title">学习计划</div></div>' +
    '<select onchange="changePlan(this.value)">' + options + '</select></div>' +
    '<section class="card"><div class="section-title"><h3>' + name + '（共 ' + days.length + ' 天）</h3>' +
    '<div style="display:flex;gap:8px"><button class="ghost" onclick="editPlan()">编辑计划</button><button class="ghost" onclick="resetPlanProgress()">重置进度</button></div></div>' +
    '<p class="muted">每天必须完成全部任务才会解锁下一天。可点击每行“编辑”单独修改当天内容。</p>' + rows + '</section>';
}

function changePlan(name) { state.planName = name; save(); render(); }

function editPlan() {
  const days = currentPlan();
  const text = days.map((_, i) => {
    const d = planDays(currentPlanName(), i);
    return d.title + ' | ' + d.tasks.join(',');
  }).join('\n');
  const input = prompt('编辑计划：每行一天，格式为「标题 | 任务1,任务2」', text);
  if (input === null) return;
  const parsed = input.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const parts = line.split('|');
    const title = (parts[0] || '').trim();
    const tasks = (parts[1] || '').split(/[,，]/).map(t => t.trim()).filter(Boolean);
    return { title: title || '学习任务', tasks: tasks.length ? tasks : ['学习任务 1'] };
  });
  if (!parsed.length) return;
  state.customPlan = parsed;
  state.planName = '我的自定义计划';
  state.planProgress['我的自定义计划'] = {};
  save(); render();
}

function editDay(name, index) {
  const d = planDays(name, index);
  const input = prompt('编辑第 ' + (index + 1) + ' 天：格式为「标题 | 任务1,任务2」', d.title + ' | ' + d.tasks.join(','));
  if (input === null) return;
  const parts = input.split('|');
  const title = (parts[0] || '').trim() || d.title;
  const tasks = (parts[1] || '').split(/[,，]/).map(t => t.trim()).filter(Boolean);
  state.planOverrides[name] = state.planOverrides[name] || {};
  state.planOverrides[name][index] = { title: title, tasks: tasks.length ? tasks : d.tasks };
  save(); render();
}

function togglePlanTask(name, dayIndex, taskIndex) {
  const p = progressOf(name);
  const arr = p[dayIndex] || [];
  const nextValue = !arr[taskIndex];
  if (nextValue && !window.confirm('确认完成这项今日任务吗？完成后将计入今日进度。')) return;
  if (!nextValue && !window.confirm('确认取消这项任务的完成状态吗？')) return;
  arr[taskIndex] = nextValue;
  p[dayIndex] = arr;
  save(); render();
}

function pickDay(index) {
  const name = currentPlanName();
  if (!dayUnlocked(name, index)) { alert('请先完成前一天的全部任务'); return; }
  if (index !== currentDayIndex(name)) { alert('这一天的任务还未解锁，先完成当天计划'); return; }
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
  if (!window.confirm('确认完成今天的全部计划吗？')) return;
  p[idx] = day.tasks.map(() => true);
  state.streak += 1;
  save(); render();
  alert('今日计划已完成，连续学习 +1 天！下一天已解锁。');
}

/* ---------------- 专项训练 ---------------- */
const PRACTICE_MODULES = ['听力', '词汇', '选词填空', '段落匹配', '阅读理解', '写作', '翻译'];

function practice() {
  const cards = PRACTICE_MODULES.map(m => '<div class="task-row"><div class="icon">' + (m === '词汇' ? '📘' : m === '听力' ? '🎧' : m === '写作' ? '✍️' : m === '翻译' ? '🌐' : '📖') +
    '</div><div class="task-info"><b>' + m + '</b><span class="muted">' + MODULE_TIPS[m] + '</span></div>' +
    '<button class="ghost" onclick="openPractice(\'' + m + '\')">进入</button></div>').join('');
  return '<div class="top"><div><div class="eyebrow">专项训练 · 外部题库</div><div class="title">训练中心</div></div>' +
    '<span class="tag">共 7 类</span></div>' +
    '<section class="card"><div class="section-title"><h3>选择一个模块开始</h3></div>' + cards + '</section>' +
    '<section class="card" style="margin-top:18px"><h3>本地示例题</h3>' +
    '<div class="muted">' + esc(question.stem) + '</div>' +
    '<div style="margin-top:12px">' + question.options.map(o => '<button class="option ' + (state.selected === o[0] ? 'selected' : '') + '" onclick="selectOpt(\'' + o[0] + '\')">' + esc(o) + '</button>').join('') + '</div>' +
    (state.submitted ? '<div class="feedback"><b>' + (state.selected === question.answer ? '回答正确 🎉' : '回答错误，正确答案是 ' + question.answer) + '</b><br>' + esc(question.explain) + '</div>' : '') +
    '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="primary" onclick="submitQ()">' + (state.submitted ? '重新作答' : '提交答案') + '</button>' +
    '<button class="ghost" onclick="toggleWrong()">☆ 收藏 / 不确定</button>' +
    '<button class="ghost" onclick="speakQuestion()">🔊 播放听力 ' + (state.listenPlays || 0) + '/' + (state.listenPlayLimit || 3) + '</button>' +
    '<select onchange="setSpeechRate(this.value)"><option value="0.75"' + (state.speechRate == 0.75 ? ' selected' : '') + '>0.75x</option><option value="0.85"' + (state.speechRate == 0.85 ? ' selected' : '') + '>0.85x</option><option value="1"' + (state.speechRate == 1 ? ' selected' : '') + '>1.0x</option><option value="1.25"' + (state.speechRate == 1.25 ? ' selected' : '') + '>1.25x</option></select></div></section>';
}

function openPractice(name) {
  const topic = 'https://examcrafts.com/cet/topic';
  if (name === '词汇') {
    const choice = prompt('选择词汇工具：\n输入 1 打开 单词森林\n输入 2 打开 keykey', '1');
    if (choice === '1') window.open('https://wordforest.cn/', '_blank', 'noopener,noreferrer');
    if (choice === '2') window.open('https://keykey.cc/', '_blank', 'noopener,noreferrer');
    return;
  }
  window.open(topic, '_blank', 'noopener,noreferrer');
}

/* ---------------- 模拟考试 ---------------- */
function mock() {
  return '<div class="top"><div><div class="eyebrow">完整模拟 · CET-4</div><div class="title">模拟考试</div></div><span class="tag">剩余 ' + daysLeft() + ' 天</span></div>' +
    '<section class="card hero"><div class="eyebrow">Mock Test</div><h2>四级全真模拟卷</h2>' +
    '<p>听力 · 阅读 · 写作 · 翻译　预计 125 分钟</p>' +
    '<button class="primary" onclick="openExamCrafts()">开始模拟考试</button></section>' +
    '<div class="grid" style="margin-top:18px"><section class="card stat"><div class="muted">考试时间轴</div>' +
    '<p class="muted">9:00 验录入场<br>9:10-9:40 写作<br>9:40-10:05 听力<br>10:10-11:20 阅读与翻译</p></section>' +
    '<section class="card stat"><div class="muted">性价比排序</div><p class="muted">听力 9.94 ＞ 阅读 6.21 ＞ 写作 3.55 ＝ 翻译 3.55<br>建议先攻听力，再攻阅读。</p></section></div>';
}

function openExamCrafts() {
  window.open('https://examcrafts.com/cet4/', '_blank', 'noopener,noreferrer');
  state.done[2] = true;
  save(); render();
}

/* ---------------- 学习资料 ---------------- */
function addStudyPost(){const text=document.getElementById('studyPostInput')?.value.trim();if(!text){alert('请先写下你的方法');return}state.studyPosts=state.studyPosts||[];state.studyPosts.unshift({id:Date.now(),text,createdAt:new Date().toLocaleString('zh-CN'),author:'本地学习者'});save();render()} function deleteStudyPost(id){if(!confirm('确认删除这条方法吗？'))return;state.studyPosts=(state.studyPosts||[]).filter(p=>p.id!==id);save();render()} function materials() {
  return '<div class="top"><div><div class="eyebrow">CET-4 备考资料库</div><div class="title">学习资料</div></div>' +
    '<div class="study-links"><button class="ghost" onclick="openLearningSite()">BBC Learning English</button>' +
    '<button class="ghost" onclick="openKoolearn()">新东方四级备考</button>' +
    '<button class="ghost" onclick="openExamTopics()">ExamCrafts 题库</button>' +
    '<button class="ghost" onclick="openGrammarSite()">语法学习</button></div></div>' +
    '<div class="grid">' +
    '<section class="card task"><h3>四级试卷结构</h3><p class="muted">总分 710 分 · 425 分过线 · 总时长 125 分钟</p>' +
    '<div class="task-row"><div class="task-info"><b>写作</b><span class="muted">1题 · 15%（106.5分）· 30分钟</span></div><span class="tag">15%</span></div>' +
    '<div class="task-row"><div class="task-info"><b>听力</b><span class="muted">短篇新闻7题 + 长对话8题 + 篇章10题 · 35% · 25分钟</span></div><span class="tag">35%</span></div>' +
    '<div class="task-row"><div class="task-info"><b>阅读</b><span class="muted">选词填空10题 + 长篇匹配10题 + 仔细阅读10题 · 35% · 40分钟</span></div><span class="tag">35%</span></div>' +
    '<div class="task-row"><div class="task-info"><b>翻译</b><span class="muted">段落翻译1题 · 15%（106.5分）· 30分钟</span></div><span class="tag">15%</span></div></section>' +
    '<section class="card side"><h3>四级作文模板</h3>' +
    '<p class="muted"><b>议论文：</b>As is known to all, ______ has become a hot topic in recent years. First and foremost, ______. Moreover, ______. Furthermore, ______. In conclusion, ______. It is high time that we took effective measures to ______.</p>' +
    '<p class="muted"><b>书信：</b>I am writing to express my ______ / apply for ______ / complain about ______. I would appreciate it if you could ______. I am looking forward to your early reply.</p>' +
    '<p class="muted"><b>问题解决：</b>Nowadays, there are more and more ______. Confronted with this problem, we should take effective measures. For one thing, ______. For another, ______.</p>' +
    '<p class="muted"><b>利弊对比：</b>Generally, its advantages can be seen as follows. But every coin has two sides. Through the above analysis, I believe that the positive aspects outweigh the negative ones.</p></section>' +
    '<section class="card task"><h3>翻译技巧与必背句式</h3>' +
    '<p class="muted">主干先行；长句拆短；不会就替换；固定句式直接套；灵活调整状语。</p>' +
    '<p class="muted">被誉为：is regarded as · 被称为：is known as · 在……方面：in terms of · 越来越：more and more</p>' +
    '<p class="muted">不仅而且：not only...but also... · 越来越重视：pay more and more attention to · 位于：be located in · 有着……的历史：have a history of</p>' +
    '<h3>翻译高频词</h3>' +
    '<p class="muted">社会发展：development, progress, improvement, popularity, convenience, efficiency, access</p>' +
    '<p class="muted">传统文化：festival, tradition, custom, heritage, symbol, celebrate, honor, originate from</p>' +
    '<p class="muted">教育生活：education, campus, habit, communication, reading, knowledge, skill, awareness</p>' +
    '<p class="muted">科技类：technology, innovation, digital, network, artificial intelligence, smartphone, information</p></section>' +
    '<section class="card side"><h3>高频词汇卡片</h3>' +
    '<div class="task-row"><div class="task-info"><b>allocate /ˈæləkeɪt/</b><span class="muted">v. 分配；拨出 · We need to allocate more time to reading.</span></div><span class="tag">assign</span></div>' +
    '<div class="task-row"><div class="task-info"><b>reduce stress</b><span class="muted">减轻压力 · Regular exercise can reduce stress.</span></div><span class="tag">听力高频词组</span></div>' +
    '<div class="task-row"><div class="task-info"><b>contribute to</b><span class="muted">促成；有助于 · Reading contributes to language learning.</span></div><span class="tag">作文高频词组</span></div>' +
    '<div class="task-row"><div class="task-info"><b>sustainable /səˈsteɪnəbl/</b><span class="muted">可持续的 · We need sustainable development.</span></div><span class="tag">翻译高频词</span></div></section>' +
    '<section class="card task"><h3>知乎攻略提炼：高效四级备考框架</h3>' +
    '<p class="muted"><b>核心原则：</b>以真题为中心，先做诊断，再按得分效率分配时间；基础薄弱时不要试图一次性背完全部词汇，优先掌握高频词、模糊词和真题语境。</p>' +
    '<p class="muted"><b>词汇：</b>先快速筛出认识、模糊和陌生词，优先复习模糊词；做真题后把生词直接标在原句旁，利用语境重复记忆，避免只背孤立中文释义。</p>' +
    '<p class="muted"><b>听力：</b>采用“限时泛听 → 逐句精听 → 对照原文复听”三步法。练习时提前读选项，抓数字、时间、地点和转折；单题不要过度纠结，边听边涂卡。</p>' +
    '<p class="muted"><b>阅读：</b>建议优先做仔细阅读，再做段落匹配，最后做选词填空。使用 KLA：Keyword 圈关键词、Locate 回原文定位、Analyze 比较选项与原文的同义替换。</p>' +
    '<p class="muted"><b>写作：</b>背“功能句”而非整篇范文，准备开头、论证、举例、转折和结尾句；限时练习先列提纲，再完成文章，确保结构清楚、语法少错。</p>' +
    '<p class="muted"><b>翻译：</b>先提取主谓宾，再补充定语和状语；长句按意群拆分，不会的词用简单表达替代，优先保证关键信息完整。</p>' +
    '<p class="muted"><b>短期冲刺：</b>时间越少越要聚焦真题、听力和阅读高分题型；每次训练都记录错因，并把复盘结果转化为下一天任务。</p></section>' +
    '<p class="muted"><b>一、得分性价比：</b>性价比 = 分值 ÷ 时间。听力约 9.94，阅读约 6.21，写作与翻译各约 3.55。时间有限时先攻听力、再攻阅读，最后处理输出项。</p>' +
    '<p class="muted"><b>二、常见误区：</b>不必先系统刷完整本单词书，也不必先补完整语法；四级看的是做题对错。尽量只刷真题，模拟题留到基础成型后。</p>' +
    '<p class="muted"><b>三、词汇策略：</b>先扫一遍高频词表，划掉已认识的；优先背“有点印象但不确定”的模糊词，生词最后处理。做题时把模糊词直接标注在原句旁边。</p>' +
    '<p class="muted"><b>四、听力内功：</b>泛听 → 精听 → 复听。精听时逐句暂停写下听到的单词，没听清处划线；复听时对照原文找出是生词还是连读弱读。一篇材料听十遍胜过十篇各听一遍。</p>' +
    '<p class="muted"><b>五、听力技巧：</b>开头前三句一般没有答案，别慌；题目顺序与对话顺序一致，听到后面题目的答案可以先蒙前一题；四级答案约九成来自原文，听到什么选什么。</p>' +
    '<p class="muted"><b>六、听力细节：</b>对话开始前读完选项；单题犹豫不超过 10 秒；边听边涂答题卡；考前先听一套“磨耳朵”。</p>' +
    '<p class="muted"><b>七、阅读顺序：</b>按 CBA 做——先做 Section C 仔细阅读（20%），再做 Section B 段落匹配（10%），最后 Section A 选词填空（5%）。</p>' +
    '<p class="muted"><b>八、KLA 法则：</b>K 圈题干关键词 → L 回原文定位 → A 分析选项匹配度。答案顺序与原文顺序一致，题文中同义替换处几乎必是考点。</p>' +
    '<p class="muted"><b>九、匹配题与选词填空：</b>匹配题要多个关键词都对得上才算匹配，只匹配一两个多为陷阱；选词填空先判断词性，再注意名词复数、动词三单、形容词与副词的变化，实在拿不准就两个空都填同一个词。</p>' +
    '<p class="muted"><b>十、作文提分：</b>背万能句与模板，而不是背整篇文章；练习时先只写结构不写全文，3 分钟构思 + 7 分钟组织句式。格式必须区分看图、观点、书信与报告。</p>' +
    '<p class="muted"><b>十一、翻译保底：</b>人工阅卷看踩分点与语法错误；用基础词与简单句，优先把意思表达完整，宁可意译也不要空着；历史、文化、经济、社会类主题词汇单独记。</p>' +
    '<p class="muted"><b>十二、考场安排：</b>8:45 验录入场，9:10 起写作 30 分钟，9:40 起听力 25 分钟，10:10 起阅读与翻译 70 分钟；携带身份证、准考证、HB-2B 铅笔与黑色签字笔。</p></section>' +
    '<section class="card side"><h3>学习交流平台</h3><p class="muted">写下你的四级备考方法以及你的成长吧，内容保存在当前浏览器中，不会被其他人看到。</p><textarea id="studyPostInput" rows="4" placeholder="例如：我每天用精听+复述训练听力……" style="width:100%;padding:12px;border:1px solid #dfe4ee;border-radius:10px;resize:vertical"></textarea><button class="primary" style="margin-top:10px" onclick="addStudyPost()">发布我的方法</button>' +
    '<div style="margin-top:16px">' + ((state.studyPosts||[]).length ? state.studyPosts.map(p=>'<div class="task-row" style="align-items:flex-start"><div class="icon">💡</div><div class="task-info"><b>'+esc(p.author||'学习者')+'</b><span class="muted">'+esc(p.createdAt||'')+'</span><p style="margin:6px 0;line-height:1.6">'+esc(p.text)+'</p><button class="ghost" onclick="deleteStudyPost('+p.id+')">删除</button></div></div>').join('') : '<p class="muted">这个只能你自己看到，记录你自己的成长和自己独特的方法吧！当你回看过来，会感慨万千的！</p>') + '</div></section>' +
    '<p class="muted">表先后：first, second, finally, last but not least</p>' +
    '<p class="muted">表因果：because, since, as, due to, therefore, thus, consequently</p>' +
    '<p class="muted">表转折：but, however, though, even though, despite, in spite of, yet</p>' +
    '<p class="muted">表递进：furthermore, moreover, in addition, besides, not only...but also...</p>' +
    '<p class="muted">表对比：similarly, in comparison with, compared with, in contrast</p>' +
    '<p class="muted">表举例：for instance, for example, such as, take...as an example</p>' +
    '<h3>做题技巧</h3>' +
    '<p class="muted">听力：抓数字时间地点与转折词。</p>' +
    '<p class="muted">阅读：先看题干关键词定位。</p>' +
    '<p class="muted">写作：模板句式保底。</p>' +
    '<p class="muted">翻译：先拆主干再补修饰。</p></section>' +
    '</div>';
}

function openLearningSite() { window.open('https://www.bbc.co.uk/learningenglish/', '_blank', 'noopener,noreferrer'); }
function openKoolearn() { window.open('https://cet4.koolearn.com/beikao/', '_blank', 'noopener,noreferrer'); }
function openExamTopics() { window.open('https://examcrafts.com/cet/topic', '_blank', 'noopener,noreferrer'); }
function openGrammarSite() { window.open('https://www.englishgrammar.org/', '_blank', 'noopener,noreferrer'); }

/* ---------------- 设置 ---------------- */
function settings() {
  return '<div class="top"><div><div class="eyebrow">个性化你的冲刺节奏</div><div class="title">我的设置</div></div></div>' +
    '<section class="card settings">' +
    '<h3>每日学习时长</h3>' +
    '<div class="duration-input"><input type="number" min="0" max="12" value="' + (state.studyHours || 0) + '" onchange="state.studyHours=this.value;save();render()"><b>h</b>' +
    '<input type="number" min="0" max="59" value="' + (state.studyMinutes || 0) + '" onchange="state.studyMinutes=this.value;save();render()"><b>min</b></div>' +
    '<p class="muted">首页与计划将显示：' + durationText() + '</p>' +
    '<label>考试日期</label><input type="date" value="' + state.exam + '" onchange="state.exam=this.value;save();render()">' +
    '<label>目标分数</label><input type="number" value="' + state.target + '" onchange="state.target=this.value;save()">' +
    '<label>当前计划</label><select onchange="changePlan(this.value)">' + planNames().map(n => '<option' + (n === currentPlanName() ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<h3 style="margin-top:22px">每日学习提醒</h3>' +
    '<label><input type="checkbox" ' + (state.reminderEnabled ? 'checked' : '') + ' onchange="toggleReminder(this.checked)"> 开启浏览器提醒</label>' +
    '<label>提醒时间</label><input type="time" value="' + (state.reminderTime || '20:00') + '" onchange="state.reminderTime=this.value;save()">' +
    '<p class="muted">需要允许浏览器通知权限，页面保持打开时会按时提醒。</p>' +
    '<button class="primary" style="margin-top:20px" onclick="alert(\'设置已保存\')">保存设置</button></section>';
}

/* ---------------- 交互 ---------------- */
function go(page) { state.page = page; save(); render(); }
function toggleTask(i) { state.done[i] = !state.done[i]; save(); render(); }

function selectOpt(letter) {
  if (!state.submitted) { state.selected = letter; render(); }
}

function submitQ() {
  if (!state.selected) { alert('请先选择一个答案'); return; }
  if (!state.submitted && state.selected !== question.answer) {
    const exists = state.wrong.some(w => w.q === question.stem);
    if (!exists) state.wrong.push({ module: '听力', q: question.stem, a: state.selected, correct: question.answer, tip: question.explain });
  }
  state.submitted = !state.submitted;
  save(); render();
}

function toggleWrong() {
  const exists = state.wrong.some(w => w.q === question.stem);
  if (exists) state.wrong = state.wrong.filter(w => w.q !== question.stem);
  else state.wrong.push({ module: '听力', q: question.stem, a: state.selected || '未作答', correct: question.answer, tip: question.explain });
  save(); render();
}

function master(index) {
  state.wrong.splice(index, 1);
  save(); render();
}

function checkIn() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.checkIn === today) { alert('今天已经打卡过了'); return; }
  state.checkIn = today;
  state.streak += 1;
  save(); render();
  alert('打卡成功，连续学习天数 +1！');
}

function setResetMode(mode) { state.studyResetMode = mode; save(); render(); }

function resetStudyCounters() {
  if (state.studyResetMode === 'daily') state.dailyStudyMinutes = 0;
  else state.weeklyStudyMinutes = 0;
  save(); render();
}

function setSpeechRate(rate) { state.speechRate = Number(rate); save(); render(); }

function speakQuestion() {
  if ((state.listenPlays || 0) >= (state.listenPlayLimit || 3)) { alert('本题听力播放次数已用完'); return; }
  if (!('speechSynthesis' in window)) { alert('当前浏览器不支持语音播放'); return; }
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
      alert('25 分钟专注完成，请休息 5 分钟！');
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
  alert(enabled ? '每日提醒已开启' : '每日提醒已关闭');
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
      new Notification('CET-4 学习提醒', { body: '今天的学习计划还没有完成，开始学习吧！' });
    } else {
      alert('CET-4 学习提醒：今天的学习计划还没有完成！');
    }
  }
}
setInterval(checkReminder, 30000);

/* ---------------- 题目数据 ---------------- */
const question = {
  module: '听力',
  stem: 'The woman suggests that the man should _____ before the interview.',
  options: ['A. prepare a presentation', 'B. review the company website', 'C. call the manager', 'D. change his schedule'],
  answer: 'B',
  explain: '关键词 know more about the company 对应 review the company website。'
};

/* ---------------- 渲染 ---------------- */
function render() {
  const pages = {
    '今日': dashboard,
    '计划': plan,
    '专项训练': practice,
    '学习资料': materials,
    '模拟考试': mock,
    '我的设置': settings
  };
  const body = (pages[state.page] || dashboard)();
  document.getElementById('app').innerHTML = '<div class="app">' + nav() + '<main class="main">' + body + '</main>' + mobile() + '</div>';
}

render();
