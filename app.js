/* ============================================================
 * CET-4 Sprint · 四级备考平台
 * 纯前端单页应用，所有学习数据保存在浏览器 localStorage
 * ============================================================ */

const LS_KEY = 'cet4_state';

const DEFAULTS = {
  page: '今日',
  nickname: '我',
  userId: 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  planName: '14天备考计划',
  planOverrides: {},
  customPlan: null,
  planProgress: {},
  streak: 3,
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
  lastReminder: '',
  checkIn: '',
  studyPosts: [],
  wrong: []
};

const state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(LS_KEY) || 'null') || {});

/* ---------------- 计划数据 ---------------- */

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

const LONG_PLAN_THEMES = {
  '一个月备考计划': [
    ['第 1 周 · 词汇与听力', ['词汇', '听力']],
    ['第 2 周 · 阅读三题型', ['选词填空', '段落匹配', '阅读理解']],
    ['第 3 周 · 写作与翻译', ['写作', '翻译']],
    ['第 4 周 · 模考与复盘', ['模考', '复盘']]
  ],
  '2个月备考计划': [
    ['第 1 周 · 核心词汇', ['词汇']],
    ['第 2 周 · 语法与阅读', ['阅读理解', '语法']],
    ['第 3 周 · 听力分题型', ['听力']],
    ['第 4 周 · 听力篇章', ['听力', '复盘']],
    ['第 5 周 · 阅读与写作', ['阅读理解', '写作']],
    ['第 6 周 · 翻译专项', ['翻译', '词汇']],
    ['第 7 周 · 模考冲刺', ['模考']],
    ['第 8 周 · 错题与策略', ['复盘']]
  ],
  '3个月备考计划': [
    ['第 1 月 · 基础词汇', ['词汇']],
    ['第 1 月 · 语法与听力', ['语法', '听力']],
    ['第 1 月 · 阅读入门', ['选词填空', '阅读理解']],
    ['第 1 月 · 写作翻译入门', ['写作', '翻译']],
    ['第 2 月 · 听力专项', ['听力']],
    ['第 2 月 · 阅读专项', ['段落匹配', '阅读理解']],
    ['第 2 月 · 写作专项', ['写作']],
    ['第 2 月 · 翻译专项', ['翻译']],
    ['第 3 月 · 真题套卷', ['模考']],
    ['第 3 月 · 计时训练', ['听力', '阅读理解']],
    ['第 3 月 · 薄弱项强化', ['复盘']],
    ['第 3 月 · 全真模考', ['模考', '复盘']]
  ],
  '6个月备考计划': [
    ['第 1 月 · 夯实词汇', ['词汇']],
    ['第 1 月 · 语法基础', ['语法']],
    ['第 1 月 · 听力入门', ['听力']],
    ['第 1 月 · 阅读入门', ['选词填空', '阅读理解']],
    ['第 2 月 · 听力突破', ['听力']],
    ['第 2 月 · 阅读突破', ['段落匹配', '阅读理解']],
    ['第 2 月 · 写作基础', ['写作']],
    ['第 2 月 · 翻译基础', ['翻译']],
    ['第 3 月 · 词汇强化', ['词汇']],
    ['第 3 月 · 听力真题', ['听力']],
    ['第 3 月 · 阅读真题', ['阅读理解']],
    ['第 3 月 · 写作输出', ['写作']],
    ['第 4 月 · 翻译真题', ['翻译']],
    ['第 4 月 · 真题套卷', ['模考']],
    ['第 4 月 · 模拟考试', ['模考']],
    ['第 4 月 · 阶段复盘', ['复盘']],
    ['第 5 月 · 薄弱项强化', ['复盘']],
    ['第 5 月 · 写作提升', ['写作']],
    ['第 5 月 · 听力提速', ['听力']],
    ['第 5 月 · 阅读提速', ['阅读理解']],
    ['第 6 月 · 全真模考', ['模考']],
    ['第 6 月 · 考场策略', ['复盘']],
    ['第 6 月 · 考前冲刺', ['模考']],
    ['第 6 月 · 最终复盘', ['复盘']]
  ]
};

const MODULE_TIPS = {
  '词汇': '先判断词性与固定搭配，优先记忆高频词与模糊词。',
  '听力': '预读选项，抓数字、时间、地点与转折词；听到同义替换优先选。',
  '选词填空': '先判断语境与词性，再检查时态、单复数和词形变化。',
  '段落匹配': '关注段落首尾句、专有名词与重复关键词，逐条比对。',
  '阅读理解': '圈题干关键词回原文定位，注意同义替换与否定表达。',
  '写作': '审题后列提纲，三段式展开，句式多样但优先保证语法准确。',
  '翻译': '先提取主谓宾主干，再补定语状语；不会的词用简单表达替代。',
  '语法': '掌握定语从句、状语从句、非谓语与虚拟语气等高频结构。',
  '模考': '严格计时：写作 30 分钟、听力 25 分钟、阅读 40 分钟、翻译 30 分钟。',
  '复盘': '整理错题成因：定位错误、词义误解、语法错误还是时间不足。'
};

function buildLibrary() {
  const lib = {};
  Object.keys(SHORT_PLANS).forEach(function (name) {
    lib[name] = SHORT_PLANS[name].map(function (item) {
      return { title: item[0], tasks: item[1].slice() };
    });
  });
  Object.keys(LONG_PLAN_THEMES).forEach(function (name) {
    const days = [];
    LONG_PLAN_THEMES[name].forEach(function (theme) {
      for (let i = 0; i < 7; i++) {
        const mod = theme[1][i % theme[1].length];
        days.push({
          title: theme[0] + ' · ' + mod,
          tasks: [mod + '专项训练', '词汇积累 20 个', '错题复盘']
        });
      }
    });
    lib[name] = days;
  });
  return lib;
}

const LIBRARY = buildLibrary();

function planNames() {
  const names = Object.keys(LIBRARY);
  if (state.customPlan && state.customPlan.length) names.push('我的自定义计划');
  return names;
}

function currentPlanName() {
  return state.planName || '14天备考计划';
}

function currentPlan() {
  const name = currentPlanName();
  if (name === '我的自定义计划' && state.customPlan && state.customPlan.length) return state.customPlan;
  return LIBRARY[name] || LIBRARY['14天备考计划'];
}

function planDays(name, index) {
  const list = name === '我的自定义计划'
    ? (state.customPlan && state.customPlan.length ? state.customPlan : LIBRARY['14天备考计划'])
    : (LIBRARY[name] || LIBRARY['14天备考计划']);
  const override = (state.planOverrides[name] || {})[index];
  if (override) return { title: override.title, tasks: override.tasks };
  return list[index] || { title: '第 ' + (index + 1) + ' 天', tasks: ['学习任务 1', '错题复盘'] };
}

function progressOf(name) {
  state.planProgress = state.planProgress || {};
  state.planProgress[name] = state.planProgress[name] || {};
  return state.planProgress[name];
}

function taskDone(name, dayIndex, taskIndex) {
  const arr = progressOf(name)[dayIndex] || [];
  return !!arr[taskIndex];
}

function dayComplete(name, dayIndex) {
  const day = planDays(name, dayIndex);
  const arr = progressOf(name)[dayIndex] || [];
  return day.tasks.length > 0 && arr.filter(Boolean).length >= day.tasks.length;
}

function dayUnlocked(name, dayIndex) {
  if (dayIndex === 0) return true;
  return dayComplete(name, dayIndex - 1);
}

function firstIncomplete(name) {
  const total = currentPlan().length;
  for (let i = 0; i < total; i++) {
    if (!dayComplete(name, i)) return i;
  }
  return total - 1;
}

/* ---------------- 工具函数 ---------------- */

function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function esc(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function daysLeft() {
  return Math.max(0, Math.ceil((new Date(state.exam) - new Date()) / 86400000));
}

function durationText() {
  return Number(state.studyHours || 0) + 'h ' + Number(state.studyMinutes || 0) + 'min';
}

function formatTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/* ---------------- 导航 ---------------- */

const NAV_ITEMS = ['今日', '计划', '专项训练', '学习资料', '模拟考试', '我的设置'];
const NAV_ICONS = { '今日': '⌂', '计划': '▦', '专项训练': '◈', '学习资料': '▤', '模拟考试': '◉', '我的设置': '⚙' };
const MOBILE_ITEMS = ['今日', '计划', '专项训练', '学习资料', '我的设置'];

function nav() {
  const buttons = NAV_ITEMS.map(function (x) {
    return '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' +
      NAV_ICONS[x] + '　' + x + '</button>';
  }).join('');
  return '<aside class="sidebar"><div class="brand">CET-4 <span>SPRINT</span></div>' +
    '<div class="nav">' + buttons + '</div>' +
    '<div class="sidebar-foot">本地模式 · 数据保存在浏览器</div></aside>';
}

function mobile() {
  const buttons = MOBILE_ITEMS.map(function (x) {
    return '<button class="' + (state.page === x ? 'active' : '') + '" onclick="go(\'' + x + '\')">' + x + '</button>';
  }).join('');
  return '<nav class="mobile-nav">' + buttons + '</nav>';
}

/* ---------------- 首页 ---------------- */

function dashboard() {
  const name = currentPlanName();
  const days = currentPlan();
  const idx = firstIncomplete(name);
  const day = planDays(name, idx);
  const doneDays = days.filter(function (_, i) { return dayComplete(name, i); }).length;
  const pct = Math.round(doneDays / days.length * 100);
  const tasksDone = day.tasks.filter(function (_, t) { return taskDone(name, idx, t); }).length;

  const cells = days.map(function (_, i) {
    const done = dayComplete(name, i);
    const unlocked = dayUnlocked(name, i);
    const cls = done ? 'done' : (unlocked && i === idx ? 'active' : (unlocked ? '' : 'locked'));
    const mark = done ? '✓' : (unlocked ? '' : '🔒');
    return '<div class="day ' + cls + '" onclick="pickDay(' + i + ')" title="第 ' + (i + 1) + ' 天">' +
      (i + 1) + '<br><small>' + mark + '</small></div>';
  }).join('');

  const taskRows = day.tasks.map(function (t, ti) {
    const done = taskDone(name, idx, ti);
    return '<div class="task-row"><div class="icon">' + (ti + 1) + '</div>' +
      '<div class="task-info"><b>' + esc(t) + '</b><span class="muted">' + esc(MODULE_TIPS[t] || '') + '</span></div>' +
      '<button class="check ' + (done ? 'done' : '') + '" onclick="togglePlanTask(\'' + name + '\',' + idx + ',' + ti + ')">' +
      (done ? '✓' : '') + '</button></div>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">' +
    new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }) +
    ' · 冲刺第 ' + (idx + 1) + ' 天</div><div class="title">今天也要稳稳提分 ✨</div></div>' +
    '<button class="primary" onclick="go(\'专项训练\')">开始学习</button></div>' +
    '<div class="grid">' +
    '<section class="card hero"><div class="eyebrow">距离考试还有</div><h2>' + daysLeft() + ' 天</h2>' +
    '<p>目标分数 <b>' + state.target + '</b> · 每日学习 <b>' + durationText() + '</b></p>' +
    '<div class="study-totals"><span>今日累计 <b>' + (state.dailyStudyMinutes || 0) + ' 分钟</b></span>' +
    '<span>本周累计 <b>' + (state.weeklyStudyMinutes || 0) + ' 分钟</b></span>' +
    '<select onchange="setResetMode(this.value)">' +
    '<option value="daily"' + (state.studyResetMode === 'daily' ? ' selected' : '') + '>每日清零</option>' +
    '<option value="weekly"' + (state.studyResetMode === 'weekly' ? ' selected' : '') + '>每周清零</option>' +
    '</select><button class="ghost" onclick="resetStudyCounters()">清零</button></div>' +
    '<div class="timer-display">' + (state.pomodoroRunning ? formatTime(state.pomodoroSeconds) : '25:00') + '</div>' +
    '<button class="primary" onclick="startPomodoro()">' + (state.pomodoroRunning ? '暂停番茄钟' : '▶ 开始番茄钟') + '</button> ' +
    '<button class="ghost" onclick="resetPomodoro()">重置</button> ' +
    '<button class="ghost" onclick="checkIn()">今日打卡</button></section>' +
    '<section class="card stat"><div class="muted">连续学习</div><h3>' + state.streak + ' 天</h3>' +
    '<div class="muted">保持节奏，今天记得打卡</div>' +
    '<div class="progress" style="margin-top:18px"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
    '<div class="muted" style="margin-top:10px">' + esc(name) + ' · 已完成 ' + doneDays + '/' + days.length + ' 天</div></section>' +
    '<section class="card task"><div class="section-title"><h3>今日任务 · D' + (idx + 1) + '</h3>' +
    '<span class="tag">' + tasksDone + '/' + day.tasks.length + ' 完成</span></div>' +
    '<p class="muted">' + esc(day.title) + '</p>' + taskRows +
    '<button class="primary" style="margin-top:16px;width:100%" onclick="completeToday()">完成今日计划</button></section>' +
    '<section class="card side"><div class="section-title"><h3>学习日历</h3>' +
    '<span class="muted">' + esc(name) + ' · 共 ' + days.length + ' 天</span></div>' +
    '<div class="calendar-scroll"><div class="calendar">' + cells + '</div></div>' +
    '<div class="muted" style="margin-top:16px">完成当天全部任务后，才会解锁下一天。</div></section>' +
    '</div>';
}

/* ---------------- 计划页 ---------------- */

function plan() {
  const name = currentPlanName();
  const days = currentPlan();

  const rows = days.map(function (_, i) {
    const day = planDays(name, i);
    const unlocked = dayUnlocked(name, i);
    const done = dayComplete(name, i);
    return '<div class="task-row' + (unlocked ? '' : ' locked-row') + '"><div class="icon">D' + (i + 1) + '</div>' +
      '<div class="task-info"><b>' + (unlocked ? esc(day.title) : '🔒 未解锁（请先完成 D' + i + '）') + '</b>' +
      '<span class="muted">' + day.tasks.map(esc).join(' · ') + '</span></div>' +
      '<span class="tag">' + (done ? '已完成' : (unlocked ? '进行中' : '未解锁')) + '</span>' +
      (unlocked ? '<button class="ghost" onclick="editDay(\'' + name + '\',' + i + ')">编辑</button>' : '') + '</div>';
  }).join('');

  const options = planNames().map(function (n) {
    return '<option' + (n === name ? ' selected' : '') + '>' + n + '</option>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">长期规划 · 灵活调整</div>' +
    '<div class="title">学习计划</div></div>' +
    '<select onchange="changePlan(this.value)">' + options + '</select></div>' +
    '<section class="card"><div class="section-title"><h3>' + esc(name) + '（共 ' + days.length + ' 天）</h3>' +
    '<div class="head-actions"><button class="ghost" onclick="editPlan()">编辑计划</button>' +
    '<button class="ghost" onclick="resetPlanProgress()">重置进度</button></div></div>' +
    '<p class="muted">每天必须完成全部任务才会解锁下一天；点击每行“编辑”可以单独修改当天内容。</p>' +
    rows + '</section>';
}

function changePlan(name) {
  state.planName = name;
  save();
  render();
}

function editPlan() {
  const name = currentPlanName();
  const days = currentPlan();
  const text = days.map(function (_, i) {
    const d = planDays(name, i);
    return d.title + ' | ' + d.tasks.join(',');
  }).join('\n');
  const input = prompt('编辑整份计划：每行一天，格式「标题 | 任务1,任务2」', text);
  if (input === null) return;
  const parsed = input.split('\n').map(function (line) {
    return line.trim();
  }).filter(Boolean).map(function (line) {
    const parts = line.split('|');
    const title = (parts[0] || '').trim();
    const tasks = (parts[1] || '').split(/[,，]/).map(function (t) { return t.trim(); }).filter(Boolean);
    return { title: title || '学习任务', tasks: tasks.length ? tasks : ['学习任务 1'] };
  });
  if (!parsed.length) return;
  state.customPlan = parsed;
  state.planName = '我的自定义计划';
  state.planProgress['我的自定义计划'] = {};
  save();
  render();
  alert('已保存为「我的自定义计划」，共 ' + parsed.length + ' 天。');
}

function editDay(name, index) {
  const d = planDays(name, index);
  const input = prompt('编辑第 ' + (index + 1) + ' 天：格式「标题 | 任务1,任务2」', d.title + ' | ' + d.tasks.join(','));
  if (input === null) return;
  const parts = input.split('|');
  const title = (parts[0] || '').trim() || d.title;
  const tasks = (parts[1] || '').split(/[,，]/).map(function (t) { return t.trim(); }).filter(Boolean);
  state.planOverrides[name] = state.planOverrides[name] || {};
  state.planOverrides[name][index] = { title: title, tasks: tasks.length ? tasks : d.tasks };
  save();
  render();
}

function togglePlanTask(name, dayIndex, taskIndex) {
  const p = progressOf(name);
  const arr = p[dayIndex] || [];
  const next = !arr[taskIndex];
  const question = next ? '确认完成这项任务吗？' : '确认取消这项任务的完成状态吗？';
  if (!window.confirm(question)) return;
  arr[taskIndex] = next;
  p[dayIndex] = arr;
  save();
  render();
}

function pickDay(index) {
  const name = currentPlanName();
  if (!dayUnlocked(name, index)) {
    alert('请先完成前一天的全部任务');
    return;
  }
  if (index !== firstIncomplete(name)) {
    alert('这一天已完成，继续完成当前任务吧');
  }
}

function resetPlanProgress() {
  const name = currentPlanName();
  if (!window.confirm('确认清空「' + name + '」的全部完成记录吗？')) return;
  state.planProgress[name] = {};
  save();
  render();
}

function completeToday() {
  const name = currentPlanName();
  const idx = firstIncomplete(name);
  const day = planDays(name, idx);
  if (!window.confirm('确认完成今天的全部计划吗？完成后将解锁下一天。')) return;
  const p = progressOf(name);
  p[idx] = day.tasks.map(function () { return true; });
  state.streak = Number(state.streak || 0) + 1;
  save();
  render();
  alert('今日计划已完成，连续学习 +1 天，下一天已解锁！');
}

/* ---------------- 专项训练 ---------------- */

const PRACTICE_MODULES = ['听力', '词汇', '选词填空', '段落匹配', '阅读理解', '写作', '翻译'];
const MODULE_ICONS = {
  '听力': '🎧', '词汇': '📘', '选词填空': '✏️', '段落匹配': '🔗',
  '阅读理解': '📖', '写作': '✍️', '翻译': '🌐'
};

const sampleQuestion = {
  module: '听力',
  stem: 'The woman suggests that the man should _____ before the interview.',
  options: ['A. prepare a presentation', 'B. review the company website', 'C. call the manager', 'D. change his schedule'],
  answer: 'B',
  explain: '关键词 know more about the company 对应 review the company website。'
};

function practice() {
  const cards = PRACTICE_MODULES.map(function (m) {
    return '<div class="task-row"><div class="icon">' + MODULE_ICONS[m] + '</div>' +
      '<div class="task-info"><b>' + m + '</b><span class="muted">' + esc(MODULE_TIPS[m] || '') + '</span></div>' +
      '<button class="ghost" onclick="openPractice(\'' + m + '\')">进入</button></div>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">专项训练 · 外部题库</div>' +
    '<div class="title">训练中心</div></div><span class="tag">共 ' + PRACTICE_MODULES.length + ' 类</span></div>' +
    '<section class="card"><div class="section-title"><h3>选择一个模块开始</h3></div>' + cards + '</section>' +
    '<section class="card" style="margin-top:18px"><div class="section-title"><h3>本地示例题</h3>' +
    '<span class="tag">' + sampleQuestion.module + '</span></div>' +
    '<div class="question">' + esc(sampleQuestion.stem) + '</div>' +
    '<div style="margin-top:14px">' + sampleQuestion.options.map(function (o) {
      return '<button class="option ' + (state.selected === o[0] ? 'selected' : '') + '" onclick="selectOpt(\'' + o[0] + '\')">' + esc(o) + '</button>';
    }).join('') + '</div>' +
    (state.submitted ? '<div class="feedback"><b>' +
      (state.selected === sampleQuestion.answer ? '回答正确 🎉' : '回答错误，正确答案是 ' + sampleQuestion.answer) +
      '</b><br>' + esc(sampleQuestion.explain) + '</div>' : '') +
    '<div class="action-row"><button class="primary" onclick="submitQ()">' +
    (state.submitted ? '重新作答' : '提交答案') + '</button>' +
    '<button class="ghost" onclick="toggleWrong()">☆ 收藏 / 不确定</button>' +
    '<button class="ghost" onclick="speakQuestion()">🔊 播放听力 ' + (state.listenPlays || 0) + '/' + (state.listenPlayLimit || 3) + '</button>' +
    '<select onchange="setSpeechRate(this.value)">' +
    [0.75, 0.85, 1, 1.25].map(function (r) {
      return '<option value="' + r + '"' + (Number(state.speechRate) === r ? ' selected' : '') + '>' + r + 'x</option>';
    }).join('') + '</select></div></section>';
}

function openPractice(name) {
  if (name === '词汇') {
    const choice = prompt('选择词汇工具：\n输入 1 → 单词森林（wordforest.cn）\n输入 2 → keykey（keykey.cc）', '1');
    if (choice === '1') window.open('https://wordforest.cn/', '_blank', 'noopener,noreferrer');
    if (choice === '2') window.open('https://keykey.cc/', '_blank', 'noopener,noreferrer');
    return;
  }
  window.open('https://examcrafts.com/cet/topic', '_blank', 'noopener,noreferrer');
}

function selectOpt(letter) {
  if (state.submitted) return;
  state.selected = letter;
  render();
}

function submitQ() {
  if (!state.selected) {
    alert('请先选择一个答案');
    return;
  }
  if (!state.submitted && state.selected !== sampleQuestion.answer) {
    const exists = state.wrong.some(function (w) { return w.q === sampleQuestion.stem; });
    if (!exists) {
      state.wrong.push({
        module: sampleQuestion.module,
        q: sampleQuestion.stem,
        a: state.selected,
        correct: sampleQuestion.answer,
        tip: sampleQuestion.explain
      });
    }
  }
  if (state.submitted) {
    state.selected = null;
    state.listenPlays = 0;
  }
  state.submitted = !state.submitted;
  save();
  render();
}

function toggleWrong() {
  const exists = state.wrong.some(function (w) { return w.q === sampleQuestion.stem; });
  if (exists) {
    state.wrong = state.wrong.filter(function (w) { return w.q !== sampleQuestion.stem; });
  } else {
    state.wrong.push({
      module: sampleQuestion.module,
      q: sampleQuestion.stem,
      a: state.selected || '未作答',
      correct: sampleQuestion.answer,
      tip: sampleQuestion.explain
    });
  }
  save();
  render();
}

function setSpeechRate(rate) {
  state.speechRate = Number(rate);
  save();
  render();
}

function speakQuestion() {
  if ((state.listenPlays || 0) >= (state.listenPlayLimit || 3)) {
    alert('本题听力播放次数已用完');
    return;
  }
  if (!('speechSynthesis' in window)) {
    alert('当前浏览器不支持语音播放');
    return;
  }
  state.listenPlays = (state.listenPlays || 0) + 1;
  save();
  render();
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(sampleQuestion.stem + ' ' + sampleQuestion.options.join('. '));
  u.lang = 'en-US';
  u.rate = Number(state.speechRate) || 0.85;
  window.speechSynthesis.speak(u);
}

/* ---------------- 模拟考试 ---------------- */

function mock() {
  return '<div class="top"><div><div class="eyebrow">完整模拟 · CET-4</div>' +
    '<div class="title">模拟考试</div></div><span class="tag">剩余 ' + daysLeft() + ' 天</span></div>' +
    '<section class="card hero"><div class="eyebrow">Mock Test</div><h2>四级全真模拟卷</h2>' +
    '<p>听力 · 阅读 · 写作 · 翻译　预计 125 分钟</p>' +
    '<button class="primary" onclick="openExamCrafts()">开始模拟考试</button></section>' +
    '<div class="grid" style="margin-top:18px">' +
    '<section class="card stat"><div class="muted">考试时间轴</div>' +
    '<p class="muted">9:00 验录入场<br>9:10–9:40 写作<br>9:40–10:05 听力<br>10:10–11:20 阅读与翻译</p></section>' +
    '<section class="card stat"><div class="muted">性价比排序</div>' +
    '<p class="muted">听力 9.94 ＞ 阅读 6.21 ＞ 写作 3.55 ＝ 翻译 3.55<br>时间有限时先攻听力与阅读。</p></section></div>';
}

function openExamCrafts() {
  window.open('https://examcrafts.com/cet4/', '_blank', 'noopener,noreferrer');
}

/* ---------------- 学习资料 ---------------- */

function addStudyPost() {
  const el = document.getElementById('studyPostInput');
  const text = el ? el.value.trim() : '';
  if (!text) {
    alert('请先写下你的方法');
    return;
  }
  if (text.length > 1000) {
    alert('内容太长了，请控制在 1000 字以内');
    return;
  }
  state.studyPosts = state.studyPosts || [];
  state.studyPosts.unshift({
    id: 'p-' + Date.now(),
    authorId: state.userId,
    author: state.nickname || '我',
    text: text,
    createdAt: new Date().toLocaleString('zh-CN')
  });
  save();
  render();
}

function deleteStudyPost(id) {
  const post = (state.studyPosts || []).find(function (p) { return p.id === id; });
  if (!post) return;
  if (post.authorId !== state.userId) {
    alert('只能删除自己发布的分享');
    return;
  }
  if (!window.confirm('确认删除这条分享吗？')) return;
  state.studyPosts = (state.studyPosts || []).filter(function (p) { return p.id !== id; });
  save();
  render();
}

function postListHtml() {
  const posts = state.studyPosts || [];
  if (!posts.length) {
    return '<div class="empty-state">还没有方法分享，成为第一个分享者吧。</div>';
  }
  return posts.map(function (p) {
    const own = p.authorId === state.userId;
    const name = p.author || '学习者';
    return '<article class="community-post">' +
      '<div class="post-head"><div class="post-avatar">' + esc(name.slice(0, 1)) + '</div>' +
      '<div class="post-meta"><b>' + esc(name) + (own ? ' <span class="self-tag">我自己</span>' : '') + '</b>' +
      '<span class="muted">' + esc(p.createdAt || '') + '</span></div>' +
      (own ? '<button class="post-delete" onclick="deleteStudyPost(\'' + p.id + '\')">删除</button>' : '') +
      '</div><p class="post-body">' + esc(p.text) + '</p></article>';
  }).join('');
}

function materials() {
  const cards = [
    { cls: 'accent-blue', icon: '◈', label: '考试地图', title: '四级试卷结构',
      desc: '总分 710 · 425 分过线 · 125 分钟', target: 'structureCard', link: '查看结构' },
    { cls: 'accent-purple', icon: '✍', label: '输出提分', title: '作文模板',
      desc: '议论文 · 书信 · 问题解决 · 利弊对比', target: 'writingCard', link: '查看模板' },
    { cls: 'accent-orange', icon: '文', label: '翻译表达', title: '技巧与高频词',
      desc: '先主干后修饰，优先保证意思完整', target: 'translationCard', link: '查看词表' },
    { cls: 'accent-green', icon: '✓', label: '高效方法', title: '备考攻略',
      desc: '真题驱动 · 精听训练 · KLA 阅读法', target: 'strategyCard', link: '查看攻略' }
  ];

  const cardHtml = cards.map(function (c) {
    return '<section class="resource-card ' + c.cls + '">' +
      '<div class="resource-icon">' + c.icon + '</div>' +
      '<span class="resource-label">' + c.label + '</span>' +
      '<h3>' + c.title + '</h3><p>' + c.desc + '</p>' +
      '<button class="card-link" onclick="scrollToCard(\'' + c.target + '\')">' + c.link + ' →</button></section>';
  }).join('');

  const structure = [
    ['写作', '1 题 · 106.5 分 · 30 分钟', '15%'],
    ['听力', '短新闻 7 + 长对话 8 + 篇章 10 · 248.5 分 · 25 分钟', '35%'],
    ['阅读', '选词填空 10 + 段落匹配 10 + 仔细阅读 10 · 248.5 分 · 40 分钟', '35%'],
    ['翻译', '段落翻译 1 题 · 106.5 分 · 30 分钟', '15%']
  ].map(function (r) {
    return '<div class="task-row"><div class="task-info"><b>' + r[0] + '</b>' +
      '<span class="muted">' + r[1] + '</span></div><span class="tag">' + r[2] + '</span></div>';
  }).join('');

  const templates = [
    ['议论文', 'As is known to all, ______ has become a hot topic in recent years. First and foremost, ______. Moreover, ______. In conclusion, ______.'],
    ['书信 / 应用文', 'I am writing to express my ______ / apply for ______ / complain about ______. I am looking forward to your early reply.'],
    ['问题解决型', 'Nowadays, there are more and more ______. Confronted with this problem, we should take effective measures.'],
    ['利弊对比型', 'Generally, its advantages can be seen as follows. But every coin has two sides.']
  ].map(function (t) {
    return '<div class="mini-card"><b>' + t[0] + '</b><p>' + t[1] + '</p></div>';
  }).join('');

  const translationTips = [
    '主干先行：先提取主谓宾，再补修饰成分',
    '长句拆短：按意群拆成 2–3 个简单句',
    '不会就替换：用简单词保证信息完整',
    '固定句式：is regarded as · in terms of · more and more',
    '高频词：heritage · efficiency · innovation · awareness'
  ].map(function (t, i) {
    return '<p class="tip-item"><b>' + String(i + 1).padStart(2, '0') + '</b>' + t + '</p>';
  }).join('');

  const strategy = [
    ['词汇', '优先复习高频词与“见过但模糊”的词，结合真题语境重复记忆。'],
    ['听力', '泛听 → 精听 → 复听；提前读选项，抓数字、转折与同义替换。'],
    ['阅读', '先仔细阅读，再段落匹配，最后选词填空；用 KLA 定位法。'],
    ['写作与翻译', '背功能句而非整篇范文；翻译先主干后修饰，保证表达完整。']
  ].map(function (s) {
    return '<div class="mini-card"><b>' + s[0] + '</b><p>' + s[1] + '</p></div>';
  }).join('');

  const vocab = [
    ['allocate', '/ˈæləkeɪt/', 'v. 分配；拨出', 'We need to allocate more time to reading.', '阅读高频词'],
    ['reduce stress', '', '减轻压力', 'Regular exercise can reduce stress.', '听力高频词组'],
    ['contribute to', '', '促成；有助于', 'Reading contributes to language learning.', '作文高频词组'],
    ['sustainable', '/səˈsteɪnəbl/', '可持续的', 'We need sustainable development.', '翻译高频词']
  ].map(function (v) {
    return '<div class="task-row"><div class="task-info"><b>' + v[0] + ' <span class="phonetic">' + v[1] + '</span></b>' +
      '<span class="muted">' + v[2] + ' · ' + v[3] + '</span></div><span class="tag">' + v[4] + '</span></div>';
  }).join('');

  return '<div class="top"><div><div class="eyebrow">CET-4 备考资料库</div>' +
    '<div class="title">学习资料</div>' +
    '<p class="muted">把复杂内容整理成可直接执行的学习卡片</p></div>' +
    '<div class="study-links">' +
    '<button class="ghost" onclick="openLearningSite()">BBC Learning English</button>' +
    '<button class="ghost" onclick="openKoolearn()">新东方四级备考</button>' +
    '<button class="ghost" onclick="openExamTopics()">ExamCrafts 题库</button>' +
    '<button class="primary" onclick="openGrammarSite()">语法学习</button></div></div>' +

    '<div class="resource-grid">' + cardHtml + '</div>' +

    '<section class="card resource-section" id="structureCard">' +
    '<div class="resource-section-head"><div><span class="eyebrow">Structure</span>' +
    '<h3>四级试卷结构</h3></div><span class="tag">125 分钟</span></div>' +
    '<p class="muted">满分 710 分，425 分通过。性价比 = 分值 ÷ 时间：听力 9.94 ＞ 阅读 6.21 ＞ 写作 3.55 ＝ 翻译 3.55。</p>' +
    structure + '</section>' +

    '<div class="resource-columns">' +
    '<section class="card resource-section" id="writingCard">' +
    '<div class="resource-section-head"><div><span class="eyebrow">Writing</span>' +
    '<h3>四级作文模板</h3></div><span class="tag">120–180 词</span></div>' +
    '<div class="mini-grid">' + templates + '</div></section>' +

    '<section class="card resource-section" id="translationCard">' +
    '<div class="resource-section-head"><div><span class="eyebrow">Translation</span>' +
    '<h3>翻译技巧与高频词</h3></div><span class="tag">高频考点</span></div>' +
    translationTips +
    '<p class="muted" style="margin-top:12px">主题词：heritage / festival / tradition · development / progress / efficiency · technology / innovation / digital。</p></section>' +
    '</div>' +

    '<section class="card resource-section" id="strategyCard">' +
    '<div class="resource-section-head"><div><span class="eyebrow">Strategy</span>' +
    '<h3>高效备考攻略</h3></div><span class="tag">可直接执行</span></div>' +
    '<div class="mini-grid four">' + strategy + '</div></section>' +

    '<div class="resource-columns">' +
    '<section class="card resource-section"><div class="resource-section-head"><div>' +
    '<span class="eyebrow">Vocabulary</span><h3>高频词汇卡片</h3></div>' +
    '<span class="tag">听说读写译</span></div>' + vocab + '</section>' +

    '<section class="card resource-section"><div class="resource-section-head"><div>' +
    '<span class="eyebrow">Conjunctions</span><h3>常用连词</h3></div>' +
    '<span class="tag">作文提分</span></div>' +
    '<p class="tip-item"><b>01</b>先后：first, second, finally, last but not least</p>' +
    '<p class="tip-item"><b>02</b>因果：because, since, due to, therefore, thus, consequently</p>' +
    '<p class="tip-item"><b>03</b>转折：but, however, though, despite, in spite of, yet</p>' +
    '<p class="tip-item"><b>04</b>递进：furthermore, moreover, in addition, not only...but also...</p>' +
    '<p class="tip-item"><b>05</b>对比：similarly, compared with, in contrast, on the contrary</p>' +
    '<p class="tip-item"><b>06</b>举例：for instance, such as, take...as an example</p></section>' +
    '</div>' +

    '<section class="card community-card"><div class="resource-section-head"><div>' +
    '<span class="eyebrow">Community</span><h3>学习交流平台</h3>' +
    '<p class="muted">分享你的备考方法，也可以参考别人的经验</p></div>' +
    '<span class="tag">本地留言</span></div>' +
    '<div class="post-composer"><textarea id="studyPostInput" rows="3" placeholder="例如：我每天用精听 + 复述训练听力，一周后长对话正确率明显提升……"></textarea>' +
    '<div class="composer-foot"><span class="muted">仅你能删除自己发布的内容</span>' +
    '<button class="primary" onclick="addStudyPost()">发布方法</button></div></div>' +
    '<div class="post-list">' + postListHtml() + '</div></section>';
}

function scrollToCard(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openLearningSite() { window.open('https://www.bbc.co.uk/learningenglish/', '_blank', 'noopener,noreferrer'); }
function openKoolearn() { window.open('https://cet4.koolearn.com/beikao/', '_blank', 'noopener,noreferrer'); }
function openExamTopics() { window.open('https://examcrafts.com/cet/topic', '_blank', 'noopener,noreferrer'); }
function openGrammarSite() { window.open('https://www.englishgrammar.org/', '_blank', 'noopener,noreferrer'); }

/* ---------------- 设置 ---------------- */

function settings() {
  return '<div class="top"><div><div class="eyebrow">个性化你的冲刺节奏</div>' +
    '<div class="title">我的设置</div></div></div>' +
    '<section class="card settings">' +
    '<h3>每日学习时长</h3>' +
    '<div class="duration-input">' +
    '<input type="number" min="0" max="12" value="' + Number(state.studyHours || 0) + '" onchange="setHours(this.value)"><b>h</b>' +
    '<input type="number" min="0" max="59" value="' + Number(state.studyMinutes || 0) + '" onchange="setMinutes(this.value)"><b>min</b>' +
    '</div>' +
    '<p class="muted">首页与计划会显示：' + durationText() + '</p>' +
    '<label>我的昵称</label>' +
    '<input type="text" value="' + esc(state.nickname || '我') + '" maxlength="16" onchange="state.nickname=this.value.trim()||\'我\';save();render()">' +
    '<label>考试日期</label>' +
    '<input type="date" value="' + esc(state.exam) + '" onchange="state.exam=this.value;save();render()">' +
    '<label>目标分数</label>' +
    '<input type="number" min="425" max="710" value="' + esc(state.target) + '" onchange="state.target=this.value;save();render()">' +
    '<label>当前计划</label>' +
    '<select onchange="changePlan(this.value)">' +
    planNames().map(function (n) {
      return '<option' + (n === currentPlanName() ? ' selected' : '') + '>' + n + '</option>';
    }).join('') + '</select>' +
    '<h3 style="margin-top:24px">每日学习提醒</h3>' +
    '<label class="check-line"><input type="checkbox" ' + (state.reminderEnabled ? 'checked' : '') +
    ' onchange="toggleReminder(this.checked)"> 开启浏览器提醒</label>' +
    '<label>提醒时间</label>' +
    '<input type="time" value="' + esc(state.reminderTime || '20:00') + '" onchange="state.reminderTime=this.value;save()">' +
    '<p class="muted">需要允许浏览器通知权限，页面保持打开时会按时提醒。</p>' +
    '<button class="primary" style="margin-top:20px" onclick="alert(\'设置已保存\')">保存设置</button></section>';
}

function setHours(v) {
  state.studyHours = Math.max(0, Math.min(12, Number(v) || 0));
  save();
  render();
}

function setMinutes(v) {
  state.studyMinutes = Math.max(0, Math.min(59, Number(v) || 0));
  save();
  render();
}

/* ---------------- 通用交互 ---------------- */

function go(page) {
  state.page = page;
  save();
  render();
}

function checkIn() {
  const today = todayKey();
  if (state.checkIn === today) {
    alert('今天已经打卡过了');
    return;
  }
  state.checkIn = today;
  state.streak = Number(state.streak || 0) + 1;
  save();
  render();
  alert('打卡成功，连续学习天数 +1！');
}

function setResetMode(mode) {
  state.studyResetMode = mode;
  save();
  render();
}

function resetStudyCounters() {
  if (!window.confirm('确认清零累计学习时长吗？')) return;
  if (state.studyResetMode === 'daily') state.dailyStudyMinutes = 0;
  else state.weeklyStudyMinutes = 0;
  save();
  render();
}

function playEndSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  [0, 0.25, 0.5].forEach(function (delay, i) {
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
    save();
    render();
    return;
  }
  if (!state.pomodoroSeconds || state.pomodoroSeconds <= 0) state.pomodoroSeconds = 1500;
  state.pomodoroRunning = true;
  save();
  render();
  window.pomodoroTimer = setInterval(function () {
    state.pomodoroSeconds -= 1;
    if (state.pomodoroSeconds <= 0) {
      clearInterval(window.pomodoroTimer);
      state.pomodoroRunning = false;
      state.pomodoroSeconds = 1500;
      state.dailyStudyMinutes = Number(state.dailyStudyMinutes || 0) + 25;
      state.weeklyStudyMinutes = Number(state.weeklyStudyMinutes || 0) + 25;
      save();
      render();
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
  save();
  render();
}

function toggleReminder(enabled) {
  state.reminderEnabled = enabled;
  save();
  if (enabled && 'Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
  render();
  alert(enabled ? '每日提醒已开启' : '每日提醒已关闭');
}

function checkReminder() {
  if (!state.reminderEnabled) return;
  const now = new Date();
  const hm = now.toTimeString().slice(0, 5);
  const today = todayKey();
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
  document.getElementById('app').innerHTML =
    '<div class="app">' + nav() + '<main class="main">' + body + '</main>' + mobile() + '</div>';
}

render();
