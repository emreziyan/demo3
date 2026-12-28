const toggle=document.querySelector('.innerToggle');
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle.setAttribute('aria-expanded','false')});
