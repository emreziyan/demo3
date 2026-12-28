(() => {
const $=s=>document.querySelector(s),series=window.YUDUM_CONTENT.products.filter(p=>p.family);
const film=$('#campaign-film');
new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting)film.play().catch(()=>{});
 else film.pause();
}).observe(film);
const dish=$('#dish'),method=$('#method'),message=$('#message');
const normalize=s=>s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function setupMenu(field,values){
 const list=$('#'+field.id+'-list'),editable=!field.readOnly;
 let active=-1,items=[],prefix='',timer;
 function close(){
  list.hidden=true;
  field.setAttribute('aria-expanded','false');
  field.removeAttribute('aria-activedescendant');
  active=-1;
 }
 function highlight(index){
  active=index;
  [...list.children].forEach((el,i)=>el.classList.toggle('current',i===index));
  const row=list.children[index];
  if(row){
   field.setAttribute('aria-activedescendant',row.id);
   list.scrollTop=Math.max(0,row.offsetTop-(list.clientHeight-row.offsetHeight)/2);
  }else field.removeAttribute('aria-activedescendant');
 }
 function choose(i){
  field.value=items[i];
  close();
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function position(){
  if(list.hidden)return;
  const rect=field.getBoundingClientRect(),view=window.visualViewport;
  const above=rect.top-(view?.offsetTop||0)-86,below=(view?.height||innerHeight)+(view?.offsetTop||0)-rect.bottom-12;
  const up=below<Math.min(list.scrollHeight,380)&&above>below;
  list.classList.toggle('above',up);
  list.style.maxHeight=Math.max(96,Math.min(380,up?above:below))+'px';
 }
 function open(filter=''){
  items=values.filter(v=>normalize(v).includes(normalize(filter.trim())));
  if(!items.length)return close();
  list.replaceChildren(...items.map((value,i)=>{
   const row=document.createElement('div');
   row.id=list.id+'-'+i;row.setAttribute('role','option');
   row.setAttribute('aria-selected',value===field.value);
   row.textContent=value||'Yemeğe göre seç';
   row.onclick=()=>choose(i);
   return row;
  }));
  list.hidden=false;field.setAttribute('aria-expanded','true');
  position();highlight(items.indexOf(field.value));
 }
 field.onclick=()=>list.hidden?open():close();
 if(editable)field.addEventListener('input',e=>{if(e.isTrusted)open(field.value)});
 field.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'||e.key==='Tab'){close();return}
  if(e.key==='Enter'&&!list.hidden){
   closeOrChoose();return;
  }
  function closeOrChoose(){
   if(active>=0){e.preventDefault();choose(active)}else close();
  }
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(list.hidden)open();
   const n=items.length;
   highlight(e.key==='ArrowDown'?(active+1)%n:active<=0?n-1:active-1);
  }else if(!editable&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if([' ','Enter','Home','End'].includes(e.key)){
    e.preventDefault();
    if(list.hidden)open();
    if(e.key==='Home'||e.key==='End')highlight(e.key==='Home'?0:items.length-1);
   }else if(e.key.length===1){
    e.preventDefault();if(list.hidden)open();
    clearTimeout(timer);prefix+=normalize(e.key);timer=setTimeout(()=>prefix='',700);
    const i=items.findIndex(v=>normalize(v).startsWith(prefix));
    if(i>=0)highlight(i);
   }
  }
 };
 list.onmousedown=e=>e.preventDefault();
 document.addEventListener('pointerdown',e=>{if(!field.parentElement.contains(e.target))close()});
 document.addEventListener('focusin',e=>{if(!field.parentElement.contains(e.target))close()});
 window.addEventListener('resize',position);
 window.visualViewport?.addEventListener('resize',position);
}
setupMenu(dish,['Patates kızartması','Yeşil salata','Humus','Mücver','Sebze sote','Fırın sebze','Ekmek banma','Pilav']);
setupMenu(method,['','Kızartma','Tava','Sote','Tencere','Fırın','Soğuk kullanım','Ekmek banma']);
const rules=[
[/banma|kahvalti/,'Ekmek banma'],[/kizart|citir|patates|lokma|pisi|fritoz/,'Kızartma'],[/salata|meze|humus|cacik|sos|hummus|haydari|avokado|pesto|kis[i]r|ezme|barbunya piyaz/,'Soğuk kullanım'],[/firin|kek|borek|kurabiye|pogaca|ekmek|pizza|tart|hamur/,'Fırın'],[/sote|tava|menemen|omlet|yumurta|kavurma/,'Sote'],[/mucver|tencere|pilav|corba|makarna|dolma|sebze|et\b|tavuk|kofte|balik|fasulye|nohut|kabak|mercimek|sarma|yemek|enginar|zeytinyag|bamya|pirasa|biber|patlican|ispanak/,'Tencere']];
const oil=()=>$('.oil-choice input:checked').value;
function recommend(id,technique,result,choice,answer=$('#answer'),image){
 const p=series.find(p=>p.id===id);
 const i=choice??(technique==='Ekmek banma'?2:technique==='Soğuk kullanım'?1:technique==='Tava'?3:technique==='Kızartma'?0:-1);
 const photo=image??(i>=0?picks[i].querySelector('img').src:'assets/images/tarif-'+(technique==='Fırın'?'firin':'tencere')+'.webp');
 if(answer.id==='answer')picks.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 answer.hidden=false;answer.classList.remove('pending');
 answer.innerHTML=`<img class="pair-photo" alt="" src="${photo}">
 <div class="pair-copy"><span class="y-kicker y-section-label">SANA ÖNERİMİZ</span>
 <h3>${p.name}</h3><p>${p.flavor}</p><small>${[technique,result].filter(Boolean).join(' · ')}</small><a class="box marsc">ÜRÜNE GİT</a></div>
 <img class="pair-bottle" src="${p.image}" alt="${p.title}">`;
}
function match(e,choice){
 e?.preventDefault();message.textContent='';
 const s=normalize(dish.value.trim());
 const m=method.value||(/firin/.test(s)?'Fırın':/salata|meze/.test(s)?'Soğuk kullanım':/mucver/.test(s)?'Tava':/kizart/.test(s)?'Kızartma':/sote/.test(s)?'Sote':rules.find(([r])=>r.test(s))?.[1]);
 if(!m){$('#answer').classList.add('pending');message.textContent=s?'Bu yemeği tanıyamadım. Pişirme yöntemini seçebilir misin?':'Bir yemek yaz veya pişirme yöntemini seç.';if(e)(s?method:dish).focus();return}
 let id;
 if(['Soğuk kullanım','Ekmek banma'].includes(m))id=(m==='Ekmek banma'?'zengin':/meze|humus/.test(s)?'yumusak':'dengeli');
 else if(m==='Kızartma')id='isi';
 else if(m==='Tava')id='klasik';
 else if(/zeytinyag|enginar|sarma/.test(s))id='riviera';
 else if(/vitamin/.test(s))id='vitamin';
 else if(/omega/.test(s)||m==='Sote')id='omega';
 else id='klasik';
 
 recommend(id,m,({isi:'Çıtır sonuç',klasik:'Hafif lezzet',omega:'Hafif lezzet',vitamin:'Günlük kullanım',riviera:'Hafif aroma',yumusak:'Yumuşak aroma',zengin:'Zengin aroma',dengeli:'Dengeli aroma'})[id],choice);
 if(e&&innerWidth<=900)document.querySelector('.ask-visual').scrollIntoView({block:'nearest'});
}
$('#match').onsubmit=match;
let fromPick=false;
$('#match').oninput=e=>{if(fromPick&&e.target===dish){method.value='';fromPick=false}message.textContent='';$('#answer').classList.add('pending');picks.forEach(b=>b.setAttribute('aria-pressed','false'))};
const picks=[...document.querySelectorAll('[data-pick]')];
function pick(i){
 const [title,methodName]=[['Kızartma','Kızartma'],['Mezeler','Soğuk kullanım'],['Banmalık lezzetler','Ekmek banma'],['Mücver','Tava']][i];
 fromPick=true;dish.value=title;method.value=methodName;
 match(null,i);
}
picks.forEach((b,i)=>b.onclick=()=>pick(i));
const methods=$('.oil-methods'),methodList=methods.querySelector('[role=group]'),oilResult=$('#oil-result');
const selectedMethod={};
const oilMethods={
 aycicek:[
  ['Kızartma','isi',0],
  ['Tavada pişirme','klasik',3],
  ['Soteleme','omega',-1,'assets/images/tarif-tencere.webp'],
  ['Tencerede pişirme','vitamin',-1],
  ['Fırında pişirme','klasik',-1,'assets/images/tarif-firin.webp']
 ],
 zeytin:[
  ['Salata','dengeli',-1,'assets/images/tarif-zeytinyaglilar.webp'],
  ['Meze','yumusak',1],
  ['Ekmek banma','zengin',2],
  ['Tencerede pişirme','riviera',-1],
  ['Fırında pişirme','riviera',-1,'assets/images/tarif-firin.webp']
 ]
};
function showOil(){
 const family=oil(),options=oilMethods[family];
 function choose(index){
  selectedMethod[family]=index;
  const [label,id,pickIndex,image]=options[index];
  [...methodList.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
  recommend(id,label,'',pickIndex,oilResult,image);
 }
 methodList.replaceChildren(...options.map(([label],i)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=label;button.setAttribute('aria-controls','oil-result');
  button.onclick=()=>choose(i);
  return button;
 }));
 choose(selectedMethod[family]??0);
}
function switchMode(){
 const byOil=$('.ask-mode input:checked').value==='oil';
 for(const el of [$('#match'),$('#answer'),picks[0].parentElement])el.hidden=byOil;
 for(const el of [$('.oil-choice'),oilResult,methods])el.hidden=!byOil;
 if(byOil)showOil();
}
$('.ask-mode').addEventListener('change',switchMode);
$('.oil-choice').addEventListener('change',showOil);
recommend('isi','Kızartma','Çıtır',0);
switchMode();
})();
