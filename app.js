const sections=[{id:0,title:'Как понимать историю',file:'00'},{id:1,title:'Древняя Русь',file:'01'},{id:2,title:'Раздробленность и монгольское нашествие',file:'02'},{id:3,title:'Возвышение Москвы и Иван III',file:'03'},{id:4,title:'Иван Грозный и конец XVI века',file:'04'},{id:5,title:'Смута и XVII век',file:'05'},{id:6,title:'Пётр I',file:'06'},{id:7,title:'XVIII век после Петра',file:'07'},{id:8,title:'Россия в первой половине XIX века',file:'08'},{id:9,title:'Вторая половина XIX — начало XX века',file:'09'},{id:10,title:'Первая мировая и революции',file:'10',extra:true},{id:11,title:'СССР в 1920–1930-е годы',file:'11',extra:true},{id:12,title:'Великая Отечественная война',file:'12',extra:true},{id:13,title:'СССР в 1945–1991 годах',file:'13',extra:true},{id:14,title:'Россия с 1991 года',file:'14',extra:true},{id:15,title:'Культура России по векам',file:'15'},{id:16,title:'Всеобщая история',file:'16'},{id:17,title:'Термины и даты',file:'17'},{id:18,title:'Практикум',file:'18'},{id:19,title:'Ответы и разбор',file:'19'}];

const nav=document.getElementById('nav');
const lesson=document.getElementById('lesson');
const title=document.getElementById('sectionTitle');
const sidebar=document.querySelector('.sidebar');
const menuBtn=document.getElementById('menuBtn');

let current=0,searchTerm='';
const completed=new Set(JSON.parse(localStorage.getItem('historyDone')||'[]'));

/* Overlay for mobile menu */
let overlay=document.querySelector('.sidebar-overlay');
if(!overlay){
  overlay=document.createElement('div');
  overlay.className='sidebar-overlay';
  document.body.appendChild(overlay);
  overlay.addEventListener('click',closeMenu);
}

function isMobile(){return window.innerWidth<=720}

function openMenu(){
  sidebar.classList.add('open');
  overlay.classList.add('show');
  document.body.style.overflow='hidden';
}
function closeMenu(){
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
  document.body.style.overflow='';
}
function toggleMenu(){
  if(sidebar.classList.contains('open')) closeMenu();
  else openMenu();
}

function progress(){
  let n=completed.size;
  document.getElementById('progressText').textContent=Math.round(n/sections.length*100)+'%';
  document.getElementById('progressBar').style.width=(n/sections.length*100)+'%';
  document.getElementById('progressCaption').textContent=n?`Изучено разделов: ${n} из ${sections.length}`:'Начни с первого раздела';
}

function renderNav(){
  nav.innerHTML='';
  sections.filter(s=>s.title.toLowerCase().includes(searchTerm)).forEach(s=>{
    const b=document.createElement('button');
    b.className='nav-item'+(s.id===current?' active':'');
    b.innerHTML=`<span class="num">${String(s.id).padStart(2,'0')}</span><span>${s.title}</span>${completed.has(s.id)?'<span style="color:var(--accent);margin-left:auto">✓</span>':''}`;
    b.onclick=()=>{
      load(s.id);
      if(isMobile()) closeMenu();
    };
    nav.appendChild(b);
  });
}

function splitQuestions(txt){
  const found=[];
  const m=txt.match(/(?:Проверь себя[^\n]*:?|Вопросы для повторения[^\n]*:?)([\s\S]*?)(?=Ответы|$)/i);
  if(!m)return found;
  let raw=m[1].trim();
  let items=raw.split(/(?=\d+[.)]\s)/).map(x=>x.trim()).filter(Boolean);
  for(const q of items){
    let match=q.match(/^\d+[.)]\s*([\s\S]+)/);
    if(match)found.push(match[1].trim());
  }
  return found;
}

function cards(questions,answers){
  const container=document.createElement('div');
  container.className='cards-row';
  questions.slice(0,12).forEach((q,i)=>{
    const card=document.createElement('div');
    card.className='flashcard';
    let answer=answers[i]||'Попробуй сформулировать ответ своими словами и затем свериться с теорией раздела.';
    card.innerHTML=`<div class="fc-label">КАРТОЧКА ${i+1} · ВОПРОС</div><div class="fc-text"></div><div class="fc-hint">Нажми, чтобы открыть ответ</div>`;
    card.querySelector('.fc-text').textContent=q;
    card.onclick=()=>{
      const flipped=card.dataset.flip==='1';
      card.dataset.flip=flipped?'0':'1';
      card.querySelector('.fc-label').textContent=flipped?`КАРТОЧКА ${i+1} · ВОПРОС`:'ОТВЕТ';
      card.querySelector('.fc-text').textContent=flipped?q:answer;
      card.querySelector('.fc-hint').textContent=flipped?'Нажми, чтобы открыть ответ':'Нажми, чтобы вернуться к вопросу';
    };
    container.appendChild(card);
  });
  return container;
}

function extractQuiz(texts){
  let q=[];
  for(let t of texts){
    if(/Проверь себя/i.test(t)){
      let tail=t.replace(/^.*?Проверь себя[^:]*:?\s*/i,'');
      if(tail&&/\d+[.)]/.test(tail))q.push(...splitInline(tail));
    }else if(q.length&&/^\d+[.)]/.test(t))q.push(...splitInline(t));
    else if(q.length)break;
  }
  return q;
}

function splitInline(t){
  return t.split(/(?=\d+[.)]\s)/).map(x=>x.replace(/^\d+[.)]\s*/,'').trim()).filter(Boolean);
}

function extractAnswers(texts){
  let a=[];
  for(let t of texts){
    if(/^Ответы/i.test(t)){
      let tail=t.replace(/^Ответы[^:]*:?\s*/i,'');
      a.push(...splitInline(tail));
    }
  }
  return a;
}

function goHome(){
  closeMenu();
  window.scrollTo({top:0,behavior:'smooth'});
  // Optionally show a light "home" state by scrolling hero into view
  const hero=document.querySelector('.hero');
  if(hero) hero.scrollIntoView({behavior:'smooth',block:'start'});
}

function load(id){
  current=id;
  title.textContent=sections[id].title;
  renderNav();
  lesson.innerHTML='<div class="empty">Загружаю материал…</div>';

  fetch(`${sections[id].file}.json`)
    .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
    .then(data=>{
      const content=data.content||[];
      const block=document.createElement('div');
      block.className='lesson-top';
      block.innerHTML=`<span class="label">РАЗДЕЛ ${String(id).padStart(2,'0')} ${sections[id].extra?'· ДОПОЛНИТЕЛЬНО':''}</span><button id="markDone">${completed.has(id)?'✓ Изучено':'Отметить изученным'}</button>`;
      lesson.innerHTML='';
      lesson.appendChild(block);

      document.getElementById('markDone').onclick=()=>{
        if(completed.has(id))completed.delete(id);
        else completed.add(id);
        localStorage.setItem('historyDone',JSON.stringify([...completed]));
        progress();
        load(id);
      };

      const theory=document.createElement('div');
      theory.className='theory';
      content.forEach(t=>{
        if(/Проверь себя|Ответы/i.test(t))return;
        const p=document.createElement('p');
        p.textContent=t;
        theory.appendChild(p);
      });
      lesson.appendChild(theory);

      const q=extractQuiz(content);
      const answers=extractAnswers(content);
      if(q.length){
        const b=document.createElement('div');
        b.className='lesson-block';
        b.innerHTML='<h4>Карточки для повторения</h4><p class="empty">Сначала ответь самостоятельно, затем нажми на карточку, чтобы проверить себя.</p>';
        b.appendChild(cards(q,answers));
        lesson.appendChild(b);
      }else if(id===18){
        const b=document.createElement('div');
        b.className='lesson-block';
        b.innerHTML='<h4>Практика</h4><p class="empty">Используй задания ниже как тренировку. Выполняй их самостоятельно, затем открой раздел «Ответы и разбор».</p>';
        lesson.appendChild(b);
      }
      if(!q.length&&content.length<2){
        lesson.insertAdjacentHTML('beforeend','<p class="empty">Материал раздела готовится к оформлению.</p>');
      }

      // On mobile after loading — scroll to the lesson content
      if(isMobile()){
        setTimeout(()=>{
          const heading=document.querySelector('.section-heading');
          if(heading) heading.scrollIntoView({behavior:'smooth',block:'start'});
        },80);
      }
    })
    .catch(err=>{
      console.error(err);
      lesson.innerHTML='<p class="empty">Не удалось загрузить раздел. Обнови страницу или проверь, что сайт открыт через GitHub Pages.</p>';
    });
}

// Events
document.getElementById('search').addEventListener('input',e=>{
  searchTerm=e.target.value.toLowerCase();
  renderNav();
});

document.getElementById('continueBtn').onclick=()=>{
  load(current);
  if(isMobile()){
    setTimeout(()=>{
      const heading=document.querySelector('.section-heading');
      if(heading) heading.scrollIntoView({behavior:'smooth',block:'start'});
    },100);
  }
};

menuBtn.onclick=toggleMenu;

// Brand = home
document.querySelector('.brand').addEventListener('click',goHome);

// Close menu on resize to desktop
window.addEventListener('resize',()=>{
  if(!isMobile()) closeMenu();
});

renderNav();
progress();
load(0);
