const sections=[{id:0,title:'Как понимать историю',file:'00'},{id:1,title:'Древняя Русь',file:'01'},{id:2,title:'Раздробленность и Орда',file:'02'},{id:3,title:'Москва и Иван III',file:'03'},{id:4,title:'Иван Грозный',file:'04'},{id:5,title:'Смута и XVII век',file:'05'},{id:6,title:'Пётр I',file:'06'},{id:7,title:'XVIII век',file:'07'},{id:8,title:'XIX век (1-я половина)',file:'08'},{id:9,title:'XIX — начало XX века',file:'09'},{id:10,title:'Революции',file:'10',extra:true},{id:11,title:'СССР 1920–30-е',file:'11',extra:true},{id:12,title:'Великая Отечественная',file:'12',extra:true},{id:13,title:'СССР 1945–1991',file:'13',extra:true},{id:14,title:'Россия с 1991',file:'14',extra:true},{id:15,title:'Культура',file:'15'},{id:16,title:'Всеобщая история',file:'16'},{id:17,title:'Термины и даты',file:'17'},{id:18,title:'Практикум',file:'18'},{id:19,title:'Ответы',file:'19'}];
const nav=document.getElementById('nav'),lesson=document.getElementById('lesson'),title=document.getElementById('sectionTitle'),sidebar=document.querySelector('.sidebar'),menuBtn=document.getElementById('menuBtn');
let current=0,searchTerm='';const completed=new Set(JSON.parse(localStorage.getItem('historyDone')||'[]'));
let overlay=document.querySelector('.sidebar-overlay');
if(!overlay){overlay=document.createElement('div');overlay.className='sidebar-overlay';document.body.appendChild(overlay);overlay.addEventListener('click',closeMenu)}
function isMobile(){return window.innerWidth<=720}
function openMenu(){sidebar.classList.add('open');overlay.classList.add('show');document.body.style.overflow='hidden'}
function closeMenu(){sidebar.classList.remove('open');overlay.classList.remove('show');document.body.style.overflow=''}
function toggleMenu(){sidebar.classList.contains('open')?closeMenu():openMenu()}
function progress(){let n=completed.size;document.getElementById('progressText').textContent=Math.round(n/sections.length*100)+'%';document.getElementById('progressBar').style.width=n/sections.length*100+'%';document.getElementById('progressCaption').textContent=n?`Изучено: ${n} из ${sections.length}`:'Выбери первый раздел'}
function renderNav(){nav.innerHTML='';sections.filter(s=>s.title.toLowerCase().includes(searchTerm)).forEach(s=>{const b=document.createElement('button');b.className='nav-item'+(s.id===current?' active':'');b.innerHTML=`<span class="num">${String(s.id).padStart(2,'0')}</span><span>${s.title}</span>${completed.has(s.id)?'<span class="check">✓</span>':''}`;b.onclick=()=>{load(s.id);if(isMobile())closeMenu()};nav.appendChild(b)})}
function el(tag,cls,html){const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function pickVariant(variants){if(!variants||!variants.length)return null;return variants[Math.floor(Math.random()*variants.length)]}
function renderPractice(block){
  const box=el('div','practice-block');
  if(block.title)box.appendChild(el('div','practice-title',esc(block.title)));
  const list=el('div','practice-list');
  (block.questions||[]).forEach((item,idx)=>{
    const v=pickVariant(item.variants||[item]);
    if(!v)return;
    const card=el('div','practice-card');
    card.innerHTML=`<div class="practice-num">Задание ${idx+1}</div><div class="practice-q"></div>`;
    card.querySelector('.practice-q').textContent=v.q;
    const area=document.createElement('textarea');
    area.className='practice-input';
    area.rows=2;
    area.placeholder='Напиши ответ…';
    const actions=el('div','practice-actions');
    const btn=document.createElement('button');
    btn.type='button';btn.className='practice-check';btn.textContent='Проверить';
    const feedback=el('div','practice-feedback');
    feedback.hidden=true;
    btn.onclick=()=>{
      const user=(area.value||'').trim();
      feedback.hidden=false;
      if(!user){feedback.className='practice-feedback warn';feedback.textContent='Сначала напиши ответ';return}
      feedback.className='practice-feedback ok';
      feedback.innerHTML='<b>Правильный ответ:</b> '+esc(v.a)+'<br><span class="muted">Сравни со своим и отметь, совпало ли по смыслу.</span>';
      btn.disabled=true;area.readOnly=true;
    };
    actions.appendChild(btn);
    card.appendChild(area);
    card.appendChild(actions);
    card.appendChild(feedback);
    list.appendChild(card);
  });
  const reload=document.createElement('button');
  reload.type='button';reload.className='practice-reload';reload.textContent='Другие варианты заданий';
  reload.onclick=()=>load(current);
  box.appendChild(list);
  box.appendChild(reload);
  return box;
}
function renderBlock(block){const type=block.type||'p';if(type==='quiz')return null;if(type==='practice')return renderPractice(block);if(type==='h2')return el('h3','block-h',esc(block.text));if(type==='h3')return el('h4','block-h3',esc(block.text));if(type==='p'){const p=el('p','block-p');p.textContent=block.text;return p}if(type==='list'){const ul=el('ul','block-list');(block.items||[]).forEach(item=>{const li=document.createElement('li');li.textContent=item;ul.appendChild(li)});return ul}if(type==='remember'){const box=el('div','remember-box');box.innerHTML=`<div class="remember-head"><span>✦</span> ${esc(block.title||'Запомни')}</div>`;const ul=el('ul','remember-list');(block.items||[]).forEach(item=>{const li=document.createElement('li');li.textContent=item;ul.appendChild(li)});box.appendChild(ul);return box}if(type==='table'){const wrap=el('div','table-wrap');const table=document.createElement('table');table.className='data-table';if(block.headers){const thead=document.createElement('thead');const tr=document.createElement('tr');block.headers.forEach(h=>{const th=document.createElement('th');th.textContent=h;tr.appendChild(th)});thead.appendChild(tr);table.appendChild(thead)}const tbody=document.createElement('tbody');(block.rows||[]).forEach(row=>{const tr=document.createElement('tr');row.forEach(cell=>{const td=document.createElement('td');td.textContent=cell;tr.appendChild(td)});tbody.appendChild(tr)});table.appendChild(tbody);wrap.appendChild(table);return wrap}if(type==='timeline'){const box=el('div','timeline-block');if(block.title)box.appendChild(el('div','timeline-title',esc(block.title)));const list=el('div','timeline-list');(block.items||[]).forEach(item=>{const row=el('div','timeline-row');row.innerHTML=`<div class="tl-year">${esc(item.year)}</div><div class="tl-dot"></div><div class="tl-text">${esc(item.text)}</div>`;list.appendChild(row)});box.appendChild(list);return box}if(type==='scheme'){const box=el('div','scheme-block');if(block.title)box.appendChild(el('div','scheme-title',esc(block.title)));const grid=el('div','scheme-grid');(block.items||[]).forEach((item,i)=>{const card=el('div','scheme-card');card.innerHTML=`<div class="scheme-num">${i+1}</div><b>${esc(item.label)}</b><span>${esc(item.desc||'')}</span>`;grid.appendChild(card)});box.appendChild(grid);return box}const p=el('p','block-p');p.textContent=block.text||'';return p}
function contentToBlocks(content){const blocks=[];const headingRe=/^(Откуда|Первые|Как |Почему|Культура|Раздробленность|Монгольское|Три главных|Борьба|Василий|Иван |Московские|Что такое|Как работает|Религия|Учимся|До Руси|Общая|Схема|Разберись|Слова|Экономика|Внешняя|Опричнина|Церковный|Реформы|Северная|Как оценивать)/i;for(const raw of content){const t=String(raw).trim();if(!t)continue;if(/^Проверь себя/i.test(t)||/^Ответы/i.test(t)||/^\d+[.)]/.test(t))continue;if(t.length<60&&(headingRe.test(t)||(!/[.!?]$/.test(t)&&t.split(' ').length<=8))){blocks.push({type:'h2',text:t});continue}blocks.push({type:'p',text:t})}return blocks}
function goHome(){closeMenu();window.scrollTo({top:0,behavior:'smooth'});const hero=document.querySelector('.hero');if(hero)hero.scrollIntoView({behavior:'smooth',block:'start'})}
function load(id){current=id;title.textContent=sections[id].title;renderNav();lesson.innerHTML='<div class="empty">Загружаю…</div>';fetch(`${sections[id].file}.json`).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(data=>{lesson.innerHTML='';const top=el('div','lesson-top');top.innerHTML=`<span class="label">РАЗДЕЛ ${String(id).padStart(2,'0')}${sections[id].extra?' · ДОП.':''}</span><button id="markDone" class="btn-done" type="button">${completed.has(id)?'✓ Изучено':'Отметить изученным'}</button>`;lesson.appendChild(top);document.getElementById('markDone').onclick=()=>{if(completed.has(id))completed.delete(id);else completed.add(id);localStorage.setItem('historyDone',JSON.stringify([...completed]));progress();load(id)};let blocks=data.blocks;if(!blocks||!blocks.length)blocks=contentToBlocks(data.content||[]);const body=el('div','lesson-body');blocks.forEach(b=>{const node=renderBlock(b);if(node)body.appendChild(node)});lesson.appendChild(body);if(isMobile())setTimeout(()=>{const heading=document.querySelector('.section-heading');if(heading)heading.scrollIntoView({behavior:'smooth',block:'start'})},80)}).catch(err=>{console.error(err);lesson.innerHTML='<p class="empty">Не удалось загрузить. Обнови страницу.</p>'})}
document.getElementById('search').addEventListener('input',e=>{searchTerm=e.target.value.toLowerCase();renderNav()});document.getElementById('continueBtn').onclick=()=>{load(current);if(isMobile())setTimeout(()=>{const heading=document.querySelector('.section-heading');if(heading)heading.scrollIntoView({behavior:'smooth',block:'start'})},100)};menuBtn.onclick=toggleMenu;document.querySelector('.brand').addEventListener('click',goHome);window.addEventListener('resize',()=>{if(!isMobile())closeMenu()});
(function(){const s=document.createElement('style');s.textContent='.scheme-card{position:relative;padding-top:18px}.scheme-num{position:absolute;top:-8px;left:12px;width:22px;height:22px;border-radius:8px;background:var(--accent);color:#141714;font-size:11px;font-weight:800;display:grid;place-items:center}.block-h{margin-top:18px}.block-h:first-child{margin-top:0}.practice-block{margin-top:8px}.practice-title{font-size:12px;color:var(--accent);letter-spacing:1px;font-weight:700;margin-bottom:12px}.practice-list{display:grid;gap:12px}.practice-card{background:#1a1b20;border:1px solid #34353d;border-radius:14px;padding:14px}.practice-num{font-size:10px;color:var(--accent);letter-spacing:1px;margin-bottom:8px;font-weight:700}.practice-q{font-size:13px;line-height:1.55;margin-bottom:10px}.practice-input{width:100%;background:#121317;border:1px solid #34353d;border-radius:10px;color:#f2f0f3;padding:10px 12px;font:inherit;font-size:13px;resize:vertical;min-height:56px}.practice-input:focus{outline:none;border-color:#5a6a4a}.practice-actions{margin-top:10px;display:flex;gap:8px}.practice-check{background:var(--accent);color:#141714;border:0;border-radius:10px;padding:10px 14px;font-size:12px;font-weight:700;cursor:pointer}.practice-check:disabled{opacity:.55;cursor:default}.practice-feedback{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:12px;line-height:1.5}.practice-feedback.ok{background:#1e2418;border:1px solid #3a4a2a;color:#d4e0c4}.practice-feedback.warn{background:#2a2218;border:1px solid #5a4a2a;color:#e0d0b0}.practice-feedback .muted{color:#9896a1;font-size:11px}.practice-reload{margin-top:14px;width:100%;background:#222329;border:1px solid #34353d;color:#ddd;border-radius:10px;padding:12px;font-size:12px;font-weight:600;cursor:pointer}';document.head.appendChild(s)})();
renderNav();progress();load(0);
