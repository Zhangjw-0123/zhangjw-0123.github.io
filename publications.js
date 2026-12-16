const $ = selector => document.querySelector(selector);
let english = false;
const localized = [...document.querySelectorAll('[data-en]')];
localized.forEach(el=>el.dataset.zh = el.textContent);

const tr = (zh,en) => english ? en : zh;
const nameOf=p=>english&&p.journalEn?p.journalEn:p.journal;
const roleOf=p=>p.collab?'collab':'first';
const coverAlt=p=>nameOf(p)+tr(' 期刊封面',' journal cover')+(p.exact?' · '+p.year+' · '+p.issue.split(' · ')[0]:'');
const roleLabel=p=>p.collab?tr('合作作者','Co-author'):p.equal?tr('共同第一作者','Co-first author'):tr('第一作者','First author');
const highlight=name=>['Junwei Zhang','张峻玮'].includes(name)?'<strong>'+name+'</strong>':name;
function authorLine(p,brief){
 const names=(english&&p.authorsEn?p.authorsEn:p.authors).split(', ');
 const zh=p.journalEn&&!english;
 const sep=zh?'、':', ';
 if(!brief||names.length<=5||zh) return names.map(highlight).join(sep);
 const index=names.indexOf('Junwei Zhang');
 if(index<4) return names.slice(0,Math.max(index+1,3)).map(highlight).join(sep)+', et al.';
 return names.slice(0,2).join(sep)+', …, '+highlight(names[index])+', '+(index<names.length-2?'…, ':'')+names.at(-1);
}
function render(){
 const opened=new Set([...document.querySelectorAll('details[open]')].map(d=>d.id));
 const sel=$('#year').value, by=$('#role').value;
 const papers=publications.filter(p=>(sel==='all'||sel===String(p.year))&&(by==='all'||by===roleOf(p)));
 $('#count').textContent=english?String(papers.length):papers.length+' 篇';
 $('#results').innerHTML=papers.map(p=>{
   const id='pub-'+p.key;
   const title=english&&p.titleEn?p.titleEn:p.title;
   const note=p.online?' · '+tr('在线发表 ','Online ')+p.online:'';
   return `<article class="paper">
    <button class="cover" data-cover="${p.key}" aria-label="${tr('放大查看','Enlarge')} ${coverAlt(p)}">
      <img src="covers/${p.key}.webp" loading="lazy" alt="">
    </button>
    <details id="${id}" ${opened.has(id)?'open':''}>
     <summary>
      <span class="record">
       <span class="info"><span class="journal">${nameOf(p)}</span><time>${p.year}</time><span class="role">${roleLabel(p)}</span></span>
       <span class="title" lang="${p.titleEn&&!english?'zh-CN':'en'}">${title}</span>
       <span class="authors short">${authorLine(p,true)}</span>
      </span>
      <span class="toggle" aria-hidden="true"></span>
     </summary>
     <div class="more">
      <div class="authors">${authorLine(p,false)}</div>
      <div class="citation">${nameOf(p)} · ${p.year} · ${p.issue}${note}</div>
      <p>${english?p.en:p.zh}</p>
      <a class="doi" href="https://doi.org/${p.doi}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="m10 13 4-4m-6 2-3 3a4 4 0 0 0 6 6l3-3m-4-10 3-3a4 4 0 0 1 6 6l-3 3"/></svg>DOI: ${p.doi}</a>
      ${p.url?'<a class="platform" target="_blank" rel="noopener" href="'+p.url+'">'+tr('国家科技期刊平台','National Journal Platform')+'</a>':''}
     </div>
    </details>
   </article>`;
 }).join('') || `<div class="empty">${tr('此条件下暂无论文。','No papers match these filters.')} <button class="reset">${tr('显示全部论文','Show all publications')}</button></div>`;
 activeSection();
}
const modal=$('#cover-dialog');
$('#results').addEventListener('click',event=>{
 if(event.target.closest('.reset')){
  $('#year').value=$('#role').value='all';render();$('#role').focus();return;
 }
 const trigger=event.target.closest('button[data-cover]');
 if(!trigger)return;
 const p=publications.find(i=>i.key===trigger.dataset.cover);
 $('#cover-content').innerHTML=`<h3 id="cover-name">${nameOf(p)}</h3>
 <img src="covers/${p.key}.webp" alt="${coverAlt(p)}">
 <a target="_blank" rel="noopener noreferrer" href="${p.source}">${tr('图片来源','Image source')} · ${p.credit}</a>`;
 modal.showModal();
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});

$('#language').onclick=()=>{
 english=!english;
 document.documentElement.lang=english?'en':'zh-CN';
 document.title=english?'Junwei Zhang · Academic Profile':'Junwei Zhang · 个人学术主页';
 $('#language').setAttribute('aria-label',english?'切换为中文':'Switch to English');
 $('#role').setAttribute('aria-label',english?'Filter by authorship':'按作者身份筛选');
 $('#close-cover').setAttribute('aria-label',english?'Close':'关闭');
 $('#year').setAttribute('aria-label',english?'Filter by year':'按发表年份筛选');
 $('.mosquito').alt=english?'Blood-fed female mosquito with black and white markings':'吸血后腹部饱满的雌蚊';
 $('.wasp').alt=english?'A parasitoid wasp on a leaf':'停在叶缘的寄生蜂';
 localized.forEach(el=>el.textContent=english?el.dataset.en:el.dataset.zh);
 render();
};
const navLinks=[...document.querySelectorAll('nav a')];
function activeSection(){
 const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3;
 const active=atEnd?navLinks.at(-1):navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<=$('header').offsetHeight+55).at(-1);
 navLinks.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
$('#year').onchange=render;
$('#role').onchange=render;
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('resize',activeSection);
render();
