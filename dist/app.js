const subjects = {
  '学前': ['语文', '数学'],
  '小学': ['语文', '数学', '英语', '科学', '道德与法治', '信息科技', '音乐', '美术', '体育与健康', '劳动'],
  '初中': ['语文', '数学', '英语', '物理', '化学', '生物学', '道德与法治', '历史', '地理', '信息科技', '音乐', '美术', '体育与健康', '劳动'],
  '高中': ['语文', '数学', '英语', '物理', '化学', '生物学', '思想政治', '历史', '地理', '信息技术', '通用技术', '音乐', '美术', '体育与健康', '劳动']
};
const areas = [
  {route:'games', name:'游戏', icon:'♟', style:'game', summary:'暂无游戏'},
  {route:'tools', name:'工具', icon:'⌘', style:'tools', summary:'暂无工具'},
  {route:'learn', name:'学习', icon:'▤', style:'', summary:'课程与配套工具'}
];
const course = {name:'怎样让小车停进指定车位', stage:'初中', subject:'物理', summary:'从斜坡释放小车，预测它的停止位置，并验证能否停进指定车位。'};
const tool = {name:'探究小车释放位置与停止距离', tags:['物理','能量','运动','摩擦'], summary:'探究小车在斜坡上的释放位置与水平面上停止距离之间的关系。'};
const main = document.querySelector('#content');
let stage = course.stage;
let subject = '全部';

function tags(items) {
  return '<div class="tags">' + items.map(item => '<span class="tag">' + item + '</span>').join('') + '</div>';
}
function title(name, parent = '') {
  return '<div class="crumb"><a href="#home">总览</a>' + parent + ' / ' + name + '</div><h1 class="page-title">' + name + '</h1>';
}
function card(route, item, labels) {
  return '<a class="card listing" href="#' + route + '"><h2>' + item.name + '</h2><p>' + item.summary + '</p>' + tags(labels) + '</a>';
}
function home() {
  return `<section class="hero"><div><h1>xian空间</h1><p>游戏、工具与学习的个人空间</p><a class="action" href="#learn">进入学习区</a></div>
  <div class="orbit" aria-hidden="true"><div class="planet"></div><div class="ring"></div><div class="ring second"></div><span class="star one">✦</span><span class="star two">✧</span><span class="star three">✦</span></div></section>
  <h2 class="section-title">分类</h2><div class="grid">${areas.map(area => `<a class="card" href="#${area.route}"><span class="icon ${area.style}" aria-hidden="true">${area.icon}</span><h2>${area.name}</h2><p>${area.summary}</p></a>`).join('')}</div>`;
}
function chips(values, selected, field) {
  return '<div class="chips">' + values.map(value => `<button class="chip" type="button" data-field="${field}" data-value="${value}" aria-pressed="${value === selected}">${value}</button>`).join('') + '</div>';
}
function courseResults() {
  return stage === course.stage && (subject === '全部' || subject === course.subject)
    ? card('course', course, [course.stage, course.subject])
    : '<p class="empty">这个分类下暂无课程。</p>';
}
function courseFilters() {
  return '<h2 id="stage-label">学段</h2>' + chips(Object.keys(subjects), stage, 'stage') +
    '<h2 id="subject-label">学科</h2>' + chips(stage === '学前' ? subjects[stage] : ['全部', ...subjects[stage]], subject, 'subject');
}
function learn(showTools) {
  return title('学习') + `<div class="tabs" aria-label="学习资源"><a class="tab" href="#learn-courses" ${showTools ? '' : 'aria-current="page"'}>课程</a><a class="tab" href="#learn-tools" ${showTools ? 'aria-current="page"' : ''}>配套工具</a></div>` +
    (showTools ? card('experiment', tool, tool.tags) : '<section class="panel filters" aria-label="课程筛选">' + courseFilters() +
    '</section><div class="results" aria-live="polite">' + courseResults() + '</div>');
}
function detail(isTool) {
  const item = isTool ? tool : course;
  const parent = ' / <a href="#learn">学习</a> / <a href="#learn-' + (isTool ? 'tools">配套工具' : 'courses">课程') + '</a>';
  return title(item.name, parent) + '<section class="panel details listing"><h2>' + (isTool ? '工具简介' : '课程简介') + '</h2><p>' + item.summary + '</p>' +
    tags(isTool ? tool.tags : [course.stage, course.subject]) + '<p>' + (isTool ? '实验功能待补充。' : '课程内容待补充。') + '</p>' +
    '<a class="action" href="#' + (isTool ? 'course">查看对应课程' : 'experiment">查看配套工具') + '</a></section>';
}
function render() {
  const route = location.hash.slice(1) || 'home';
  window.disposeLab?.();
  document.body.classList.toggle('editing-lab', route === 'experiment');
  const area = areas.find(entry => entry.route === route);
  const learning = ['learn','learn-courses','learn-tools','course','experiment'].includes(route);
  if (route === 'experiment') { main.innerHTML = window.labMarkup(); window.initLab?.(); }
  else if (route === 'course') { main.innerHTML = window.XianCourse.markup(); window.XianCourse.mount(); }
  else if (learning) main.innerHTML = learn(route === 'learn-tools');
  else if (area) main.innerHTML = title(area.name) + '<p class="empty">' + area.summary + '。</p>';
  else main.innerHTML = home();
  const parentRoute = {course:'learn-courses',experiment:'learn-tools','learn-courses':'learn','learn-tools':'learn',learn:'home',games:'home',tools:'home'}[route] || 'home';
  if (route !== 'experiment') main.insertAdjacentHTML('afterbegin', '<button class="back-button" type="button" data-back="' + parentRoute + '"><span aria-hidden="true">←</span> 返回上一层</button>');
  const active = learning ? 'learn' : area?.route || 'home';
  document.querySelectorAll('header nav a').forEach(link => {
    if (link.hash === '#' + active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  window.XianCourse?.onRoute(route);
}
main.addEventListener('click', event => {
  const backButton = event.target.closest('button[data-back]');
  if (backButton) {
    if (history.length > 1) history.back();
    else location.hash = backButton.dataset.back;
    return;
  }
  const button = event.target.closest('button[data-field]');
  if (!button) return;
  if (button.dataset.field === 'stage' && stage !== button.dataset.value) {
    stage = button.dataset.value;
    subject = stage === '学前' ? subjects[stage][0] : '全部';
  } else if (button.dataset.field === 'subject') {
    subject = button.dataset.value;
  }
  const filters = main.querySelector('.filters');
  filters.innerHTML = courseFilters();
  main.querySelector('.results').innerHTML = courseResults();
  Array.from(filters.querySelectorAll('button')).find(item => item.dataset.field === button.dataset.field && item.dataset.value === button.dataset.value)?.focus();
});
window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0,0);
});
render();
