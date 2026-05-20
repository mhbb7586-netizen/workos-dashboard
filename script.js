'use strict';

/* ── THEME ── */
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  themeIcon.className = t === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  try { localStorage.setItem('wos-theme', t); } catch(e) {}
}
themeToggle.addEventListener('click', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});
(function(){ let s='dark'; try{ s=localStorage.getItem('wos-theme')||'dark'; }catch(e){} applyTheme(s); })();

/* ── CLOCK ── */
function updateClock() {
  const el = document.getElementById('currentTime'); if(!el) return;
  const now = new Date();
  const days = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
  el.textContent = `${days[now.getDay()]} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
}
setInterval(updateClock, 1000); updateClock();

/* ── KPI COUNTUP ── */
function countUp(el, target, suffix) {
  const steps = 56, inc = target / steps; let cur = 0;
  const t = setInterval(() => {
    cur = Math.min(cur + inc, target);
    el.innerHTML = Math.round(cur) + (suffix || '');
    if (cur >= target) clearInterval(t);
  }, 16);
}
document.querySelectorAll('.kpi-card').forEach((card, i) => {
  const target = parseInt(card.dataset.count, 10);
  const el = document.getElementById('kpi-' + i); if(!el) return;
  setTimeout(() => countUp(el, target, i === 5 ? '<small>%</small>' : ''), 300 + i * 80);
});

/* ── DAILY BRIEFING ── */
setTimeout(() => {
  const loading = document.getElementById('briefingLoading');
  const cards   = document.getElementById('briefingCards');
  if(loading) loading.style.display = 'none';
  if(cards) {
    cards.style.display = 'grid';
    cards.querySelectorAll('.brief-card').forEach((c,i) => { c.style.animationDelay = i*0.08+'s'; });
  }
}, 1800);

/* ── TODO LIST ── */
const DEFAULT_TODOS = [
  {id:1, text:'서비스 기획안 수정',    priority:'high',   done:false},
  {id:2, text:'회의 자료 제작',         priority:'high',   done:false},
  {id:3, text:'사용자 피드백 정리',     priority:'medium', done:false},
  {id:4, text:'마케팅 일정 확인',       priority:'medium', done:false},
  {id:5, text:'클라이언트 메일 회신',   priority:'high',   done:false},
  {id:6, text:'QA 리포트 검토',         priority:'medium', done:true},
  {id:7, text:'디자인 시안 피드백',     priority:'low',    done:false},
  {id:8, text:'주간 보고서 작성',       priority:'low',    done:true},
];
let todos; try { todos = JSON.parse(localStorage.getItem('wos-todos')||'null') || DEFAULT_TODOS; } catch(e) { todos = DEFAULT_TODOS.map(t=>({...t})); }
let nextId = Math.max(...todos.map(t=>t.id), 0) + 1;
function saveTodos() { try { localStorage.setItem('wos-todos', JSON.stringify(todos)); } catch(e) {} }
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
const PRI_LABEL = {high:'긴급', medium:'보통', low:'낮음'};

function renderTodos() {
  const list = document.getElementById('todoList');
  const filter = document.getElementById('todoFilter').value;
  const countEl = document.getElementById('todoCount');
  if(!list) return;
  const filtered = todos.filter(t => {
    if(filter==='all')  return true;
    if(filter==='done') return t.done;
    return t.priority===filter && !t.done;
  });
  list.innerHTML = '';
  filtered.forEach(t => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (t.done?' done':'');
    li.innerHTML = `<div class="todo-check ${t.done?'checked':''}" data-id="${t.id}"></div><span class="todo-text">${escHtml(t.text)}</span><span class="priority-tag ${t.priority}">${PRI_LABEL[t.priority]}</span><button class="todo-delete" data-id="${t.id}"><i class="fa-solid fa-xmark"></i></button>`;
    list.appendChild(li);
  });
  list.querySelectorAll('.todo-check').forEach(el => {
    el.addEventListener('click', () => { const td=todos.find(t=>t.id===parseInt(el.dataset.id)); if(td){td.done=!td.done; saveTodos(); renderTodos();} });
  });
  list.querySelectorAll('.todo-delete').forEach(el => {
    el.addEventListener('click', () => { todos=todos.filter(t=>t.id!==parseInt(el.dataset.id)); saveTodos(); renderTodos(); });
  });
  if(countEl) countEl.textContent = todos.filter(t=>!t.done).length + '개 남음';
}
function addTodo() {
  const input=document.getElementById('todoInput'), sel=document.getElementById('todoPriority');
  const text=input.value.trim(); if(!text) return;
  todos.unshift({id:nextId++, text, priority:sel.value, done:false});
  saveTodos(); renderTodos(); input.value=''; input.focus();
}
document.getElementById('todoAddBtn').addEventListener('click', addTodo);
document.getElementById('todoInput').addEventListener('keydown', e => { if(e.key==='Enter') addTodo(); });
document.getElementById('todoFilter').addEventListener('change', renderTodos);
document.getElementById('clearDone').addEventListener('click', () => { todos=todos.filter(t=>!t.done); saveTodos(); renderTodos(); });
renderTodos();

/* ── PROJECTS ── */
const PROJECTS = [
  {name:'신규 앱 리뉴얼',      pct:72, color:'#3b82f6', status:'on-track', statusLabel:'순조로움'},
  {name:'CRM 구축',            pct:45, color:'#8b5cf6', status:'at-risk',  statusLabel:'주의'},
  {name:'마케팅 캠페인',       pct:88, color:'#10b981', status:'on-track', statusLabel:'순조로움'},
  {name:'데이터 분석 리포트',  pct:33, color:'#f59e0b', status:'delayed',  statusLabel:'지연'},
];
function renderProjects() {
  const list = document.getElementById('projectList'); if(!list) return;
  list.innerHTML = '';
  PROJECTS.forEach(p => {
    const div = document.createElement('div'); div.className='project-item';
    div.innerHTML = `<div class="project-info"><div class="project-name-row"><span class="project-dot" style="background:${p.color}"></span><span class="project-name">${p.name}</span></div><div class="project-meta"><span class="project-pct">${p.pct}%</span><span class="project-status ${p.status}">${p.statusLabel}</span></div></div><div class="progress-bar"><div class="progress-fill" style="width:0%;background:${p.color}" data-target="${p.pct}"></div></div>`;
    list.appendChild(div);
  });
  setTimeout(() => { list.querySelectorAll('.progress-fill').forEach(el=>{ el.style.width=el.dataset.target+'%'; }); }, 400);
}
renderProjects();

function initProjectChart() {
  const ctx = document.getElementById('projectChart'); if(!ctx) return;
  const dk = document.documentElement.getAttribute('data-theme')==='dark';
  const gc = dk?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.05)';
  const lc = dk?'#8b95a8':'#6b7280';
  new Chart(ctx, {
    type:'bar',
    data:{ labels:PROJECTS.map(p=>p.name.length>10?p.name.slice(0,10)+'…':p.name), datasets:[{data:PROJECTS.map(p=>p.pct), backgroundColor:PROJECTS.map(p=>p.color+'33'), borderColor:PROJECTS.map(p=>p.color), borderWidth:1.5, borderRadius:5, borderSkipped:false}] },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:{callbacks:{label:c=>` ${c.parsed.y}% 완료`}}}, scales:{x:{grid:{color:gc},ticks:{color:lc,font:{size:10,family:'DM Sans'}}}, y:{grid:{color:gc},ticks:{color:lc,font:{size:10},callback:v=>v+'%'},min:0,max:100}} }
  });
}
initProjectChart();

/* ── CALENDAR ── */
const CAL_EVENTS = {
  3:[{color:'blue',label:'팀 회의'}], 7:[{color:'purple',label:'QA 일정'}],
  10:[{color:'amber',label:'클라이언트 미팅'},{color:'blue',label:'팀 회의'}],
  14:[{color:'purple',label:'보고서 제출'}], 17:[{color:'blue',label:'주간 스프린트'}],
  21:[{color:'amber',label:'클라이언트 킥오프'}], 24:[{color:'purple',label:'마감-리포트'}],
  28:[{color:'blue',label:'팀 회의'}],
};
let calDate = new Date();
function renderCalendar() {
  const grid=document.getElementById('calendarGrid'), title=document.getElementById('calTitle');
  if(!grid||!title) return;
  const yr=calDate.getFullYear(), mo=calDate.getMonth(), today=new Date();
  const MN=['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
  title.textContent=`${yr}년 ${MN[mo]}`; grid.innerHTML='';
  ['일','월','화','수','목','금','토'].forEach(d=>{ const h=document.createElement('div'); h.className='cal-day-header'; h.textContent=d; grid.appendChild(h); });
  const fd=new Date(yr,mo,1).getDay(), dim=new Date(yr,mo+1,0).getDate(), pd=new Date(yr,mo,0).getDate();
  for(let i=fd-1;i>=0;i--){ const d=document.createElement('div'); d.className='cal-day other-month'; d.innerHTML=`<span class="cal-day-num">${pd-i}</span>`; grid.appendChild(d); }
  for(let day=1;day<=dim;day++){
    const isTd=(day===today.getDate()&&mo===today.getMonth()&&yr===today.getFullYear());
    const d=document.createElement('div'); d.className='cal-day'+(isTd?' today':'');
    const evts=CAL_EVENTS[day]||[];
    d.innerHTML=`<span class="cal-day-num">${day}</span><div class="cal-events">${evts.map(e=>`<div class="cal-event-dot ${e.color}"></div>`).join('')}</div>`;
    if(evts.length) d.title=evts.map(e=>e.label).join('\n');
    grid.appendChild(d);
  }
  const tc=fd+dim, rem=tc%7===0?0:7-(tc%7);
  for(let i=1;i<=rem;i++){ const d=document.createElement('div'); d.className='cal-day other-month'; d.innerHTML=`<span class="cal-day-num">${i}</span>`; grid.appendChild(d); }
}
document.getElementById('calPrev').addEventListener('click', ()=>{ calDate.setMonth(calDate.getMonth()-1); renderCalendar(); });
document.getElementById('calNext').addEventListener('click', ()=>{ calDate.setMonth(calDate.getMonth()+1); renderCalendar(); });
renderCalendar();

/* ── ANALYTICS CHARTS ── */
let weeklyInst=null, typeInst=null;
function gct() {
  const dk=document.documentElement.getAttribute('data-theme')==='dark';
  return { gc:dk?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.04)', lc:dk?'#8b95a8':'#6b7280', fn:{size:10,family:'DM Sans'} };
}
function initFocusChart() {
  const ctx=document.getElementById('focusChart'); if(!ctx) return; const t=gct();
  new Chart(ctx, { type:'line', data:{ labels:['6시','7시','8시','9시','10시','11시','12시','13시','14시','15시','16시','17시','18시'], datasets:[{data:[20,35,55,82,90,88,60,45,70,65,58,72,40], borderColor:'#3b82f6', backgroundColor:'rgba(59,130,246,0.08)', borderWidth:2, tension:.45, fill:true, pointRadius:2, pointHoverRadius:5, pointBackgroundColor:'#3b82f6'}] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{grid:{color:t.gc},ticks:{color:t.lc,font:t.fn}}, y:{grid:{color:t.gc},ticks:{color:t.lc,font:t.fn,callback:v=>v+'%'},min:0,max:100}} } });
}
function initWeeklyChart() {
  const ctx=document.getElementById('weeklyChart'); if(!ctx) return; const t=gct();
  weeklyInst=new Chart(ctx, { type:'bar', data:{ labels:['월','화','수','목','금','토','일'], datasets:[{label:'완료',data:[5,8,6,7,9,3,1],backgroundColor:'rgba(59,130,246,0.6)',borderRadius:4,borderSkipped:false},{label:'생산성',data:[70,85,78,82,91,55,30],backgroundColor:'rgba(139,92,246,0.6)',borderRadius:4,borderSkipped:false,yAxisID:'y1'}] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{grid:{color:t.gc},ticks:{color:t.lc,font:t.fn}}, y:{grid:{color:t.gc},ticks:{color:t.lc,font:t.fn}}, y1:{position:'right',grid:{display:false},ticks:{color:t.lc,font:t.fn,callback:v=>v+'%'},min:0,max:100}} } });
}
function initTypeChart() {
  const ctx=document.getElementById('typeChart'); if(!ctx) return;
  typeInst=new Chart(ctx, { type:'doughnut', data:{ labels:['기획·분석','회의·커뮤니케이션','문서 작업','개발·검토','기타'], datasets:[{data:[30,25,20,15,10], backgroundColor:['#3b82f6','#8b5cf6','#10b981','#f59e0b','#6b7280'], borderWidth:0, hoverOffset:6}] }, options:{ responsive:true, maintainAspectRatio:false, cutout:'68%', plugins:{legend:{position:'right',labels:{boxWidth:10,font:{size:11,family:'DM Sans'},color:gct().lc,padding:8}}} } });
}
initFocusChart();
document.getElementById('analyticsTabs').addEventListener('click', e => {
  if(!e.target.classList.contains('tab')) return;
  const tab = e.target.dataset.tab;
  document.querySelectorAll('#analyticsTabs .tab').forEach(t=>t.classList.remove('active'));
  e.target.classList.add('active');
  document.getElementById('focusChart').style.display  = tab==='focus' ?'block':'none';
  document.getElementById('weeklyChart').style.display = tab==='weekly'?'block':'none';
  document.getElementById('typeChart').style.display   = tab==='type'  ?'block':'none';
  if(tab==='weekly'&&!weeklyInst) initWeeklyChart();
  if(tab==='type'  &&!typeInst)   initTypeChart();
});

/* ── COMMUNICATIONS ── */
const COMMS = [
  {team:'디자인팀', initials:'DS', color:'#8b5cf6', msg:'시안 수정 완료했습니다. 확인 부탁드립니다.', time:'10분 전'},
  {team:'개발팀',   initials:'DV', color:'#3b82f6', msg:'QA 피드백 반영 완료되었습니다.',              time:'24분 전'},
  {team:'마케팅팀', initials:'MK', color:'#10b981', msg:'광고 소재 다음 주 화요일 전달 예정입니다.',   time:'1시간 전'},
  {team:'기획팀',   initials:'PL', color:'#f59e0b', msg:'서비스 기획안 초안 공유드렸습니다.',           time:'2시간 전'},
  {team:'데이터팀', initials:'DA', color:'#06b6d4', msg:'이번 주 리포트 지표 이상이 감지됐습니다.',    time:'3시간 전'},
];
function renderComms() {
  const list=document.getElementById('commsList'); if(!list) return; list.innerHTML='';
  COMMS.forEach(c => { const item=document.createElement('div'); item.className='comm-item'; item.innerHTML=`<div class="comm-avatar" style="background:${c.color}">${c.initials}</div><div class="comm-body"><div class="comm-header"><span class="comm-team">${c.team}</span><span class="comm-time">${c.time}</span></div><div class="comm-msg">${c.msg}</div></div>`; list.appendChild(item); });
}
renderComms();
document.querySelectorAll('.btn-accept,.btn-decline').forEach(btn => {
  btn.addEventListener('click', ()=>{ const item=btn.closest('.meeting-item'); item.style.opacity='.3'; item.style.transition='opacity .3s'; setTimeout(()=>item.remove(),300); });
});

/* ── SIDEBAR ── */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e=>{ e.preventDefault(); document.querySelectorAll('.nav-item').forEach(i=>i.classList.remove('active')); item.classList.add('active'); });
});
document.getElementById('sidebarToggle').addEventListener('click', ()=>{
  const sb=document.getElementById('sidebar');
  sb.style.width = sb.style.width==='60px' ? 'var(--sidebar-w)' : '60px';
});

/* ── NOTIFICATION ── */
document.getElementById('notifBtn').addEventListener('click', ()=>{
  const b=document.querySelector('#notifBtn .badge-dot');
  if(b&&b.textContent!=='0'){ b.textContent='0'; b.style.background='var(--text-muted)'; }
});

/* ── AI ASSISTANT ── */
const AI_RESPONSES = {
  '오늘 일정 요약해줘':'📅 **오늘 일정 요약**\n\n오전 10:00 — 팀 스탠드업 미팅\n오후 02:00 — 클라이언트 미팅 (⚠️ 회의 충돌)\n오후 03:00 — 주간 스프린트 리뷰\n오후 05:00 — QA 일정 마감\n\n총 4개 일정, 2시간대 충돌 주의가 필요합니다.',
  '업무 우선순위 조언':'⚡ **우선순위 추천**\n\n1. 서비스 기획안 수정 [긴급] — 오늘 마감\n2. 클라이언트 메일 회신 [긴급] — 2시간 내 처리 권장\n3. 회의 자료 제작 [긴급] — 스프린트 리뷰 전 완료\n\n6.2시간 집중 기준 약 84% 달성 가능합니다.',
  '생산성 분석 코멘트':'📊 **생산성 분석**\n\n생산성 점수: **84점** (주간 최고)\n\n- 오전 9–11시: 집중도 최고 (90%)\n- 점심 후 1–2시: 에너지 저하 구간\n- 완료 업무: 21건 (+7 전주)\n\n창의적 업무는 오전에, 반복 업무는 오후에 배치하세요.',
  '이번 주 마감 정리':'🗓 **이번 주 마감 목록**\n\n오늘\n• 서비스 기획안 수정\n• 마케팅 보고서\n• QA 리포트\n\n내일\n• 클라이언트 킥오프 준비\n\n목요일\n• 데이터 분석 리포트\n\n총 5건, 3건이 금일 마감입니다.',
};
const AI_FALLBACK = '죄송합니다, 해당 내용은 현재 분석 중입니다. 빠른 액션 버튼을 활용해보세요!';

function addAIMsg(text, role) {
  const c=document.getElementById('aiMessages'); if(!c) return;
  const m=document.createElement('div'); m.className='ai-msg '+role;
  const p=document.createElement('p');
  p.innerHTML=text.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
  m.appendChild(p); c.appendChild(m); c.scrollTop=c.scrollHeight;
}
function showTyping() {
  const c=document.getElementById('aiMessages'); if(!c) return;
  const el=document.createElement('div'); el.className='ai-msg ai-typing'; el.id='typingIndicator';
  el.innerHTML='<p class="dot-anim"><span></span><span></span><span></span></p>';
  c.appendChild(el); c.scrollTop=c.scrollHeight;
}
function removeTyping() { const el=document.getElementById('typingIndicator'); if(el) el.remove(); }
function sendAIMessage(text) {
  if(!text.trim()) return;
  addAIMsg(text,'user'); showTyping();
  setTimeout(()=>{ removeTyping(); addAIMsg(AI_RESPONSES[text]||AI_FALLBACK,'assistant'); }, 800+Math.random()*600);
  const inp=document.getElementById('aiInput'); if(inp) inp.value='';
}
document.getElementById('aiSendBtn').addEventListener('click', ()=>sendAIMessage(document.getElementById('aiInput').value.trim()));
document.getElementById('aiInput').addEventListener('keydown', e=>{ if(e.key==='Enter') sendAIMessage(e.target.value.trim()); });
document.querySelectorAll('.quick-btn').forEach(btn=>btn.addEventListener('click', ()=>sendAIMessage(btn.dataset.prompt)));

const aiPanel=document.getElementById('aiPanel'), aiFab=document.getElementById('aiFab');
document.getElementById('aiPanelToggle').addEventListener('click', ()=>{ aiPanel.classList.add('collapsed'); aiFab.classList.add('visible'); });
aiFab.addEventListener('click', ()=>{ aiPanel.classList.remove('collapsed'); aiFab.classList.remove('visible'); });
if(window.innerWidth<1100) aiFab.classList.add('visible');
window.addEventListener('resize', ()=>{ if(window.innerWidth<1100) aiFab.classList.add('visible'); });
