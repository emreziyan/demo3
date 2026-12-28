(() => {
const main=document.querySelector('#content');
const series=window.Yudum.data.products.filter(p=>p.family);
const info=window.Yudum.path;
const pack=p=>`<img class="pack" src="${p.image}" alt="${p.title}">`;
const params=new URLSearchParams(location.search);
let family=params.get('grup')==='zeytin'?'zeytin':'aycicek', type='all', meal='';
function render(){
 const olive=family==='zeytin', title=olive?'Zeytinyağları':'Ayçiçek Yağları';
 const list=series.filter(p=>p.family===family);
 const options=olive?[['all','Tüm Ürünler'],['sizma','Natürel Sızma Zeytinyağı'],['riviera','Riviera Zeytinyağı']]:[['all','Tüm Ürünler'],...list.map(p=>[p.id,p.flavor])];
 const meals=[...new Set(list.flatMap(p=>p.uses))];
 const shown=list.filter(p=>(type==='all'||(type==='sizma'?p.id!=='riviera':p.id===type))&&(!meal||p.uses.includes(meal)));
 document.title=title+' | Yudum';
 main.innerHTML=`<div class="catalogIntro"><h1>Her sofraya<br>bir Yudum iyilik.</h1><a class="box" href="index.html#sor">YUDUM’A SOR</a></div><aside><div class="familyTabs"><button class="sun" data-family="aycicek" aria-pressed="${!olive}">Ayçiçek Yağları</button><button class="olive" data-family="zeytin" aria-pressed="${olive}">Zeytinyağları</button></div>
 <div class="types">${options.map(([id,label])=>`<button data-type="${id}" aria-pressed="${type===id&&!meal}">${label}</button>`).join('')}</div>
 <h3>YEMEĞE GÖRE SEÇ</h3><div class="meals">${meals.map(m=>`<button data-meal="${m}" aria-pressed="${meal===m}">${m}</button>`).join('')}</div></aside>
 <div class="results"><div class="titleLine"><h2>${title}</h2><small role="status">${shown.length} ürün</small></div>
 <div class="products">${shown.map(p=>`<a class="product" href="${info(p.id)}"><div class="productPic ${olive?'olive':'sun'}">${pack(p)}</div><h3>${p.name}</h3><p>${p.flavor}</p><small>${p.uses.join(' · ')}</small><span class="box">ÜRÜNE GİT</span></a>`).join('')}</div></div>`;
}
function restore(){
 const url=new URLSearchParams(location.search);
 family=url.get('grup')==='zeytin'?'zeytin':'aycicek';
 const list=series.filter(p=>p.family===family);
 const m=list.flatMap(p=>p.uses).find(v=>v===url.get('yemek'));
 meal=m||'';type=!meal&&[...(family==='zeytin'?['sizma','riviera']:list.map(p=>p.id))].includes(url.get('tur'))?url.get('tur'):'all';render();
}
main.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const k=b.dataset;family=k.family||family;type=k.type||'all';meal=k.meal&&k.meal!==meal?k.meal:'';
 const q=new URLSearchParams({grup:family});if(meal)q.set('yemek',meal);if(type!=='all')q.set('tur',type);
 history.pushState(null,'','?'+q);const focus=[...main.querySelectorAll('button')].indexOf(b);
 render();main.querySelectorAll('button')[focus]?.focus({preventScroll:true});
};
window.addEventListener('popstate',restore);restore();
})();
