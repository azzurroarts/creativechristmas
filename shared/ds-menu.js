/* DS-style menu. Reads buttons.csv (label,url[,icon[,newtab]]) from the page's folder. */
(()=>{
const SAMPLE=[['Sample button 1','https://example.com'],['Sample button 2','https://example.org'],['Sample button 3','https://example.net']];
function parseCSV(text){
  const rows=[];let row=[],cell='',q=false;text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true; else if(c===','){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
    else cell+=c}
  if(cell!==''||row.length){row.push(cell);rows.push(row)}
  return rows.map(r=>r.map(x=>x.trim())).filter(r=>r.some(x=>x!==''))
}
const okUrl=u=>!/^\s*(javascript|data|vbscript):/i.test(u);
let overlay,grid,note,lastFocus;
function build(){
  overlay=document.createElement('div');overlay.id='ds-menu';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Menu');
  overlay.innerHTML='<div class="ds-panel"><div class="ds-top"><span>MENU</span><button class="ds-x" aria-label="Close menu">&times;</button></div><div class="ds-grid"></div><p class="ds-note" hidden></p></div>';
  document.body.appendChild(overlay);grid=overlay.querySelector('.ds-grid');note=overlay.querySelector('.ds-note');
  overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)close()});
  overlay.querySelector('.ds-x').addEventListener('click',close);
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  if(window.SCENE&&SCENE.fab){const b=document.createElement('button');b.className='ds-fab';b.textContent='MENU';b.addEventListener('click',open);document.body.appendChild(b)}
}
function render(rows,sample){
  if(rows.length&&/^(label|name|button)$/i.test(rows[0][0]))rows=rows.slice(1);
  grid.textContent='';
  rows.forEach(([label,url,icon,newtab])=>{
    if(!label||!url||!okUrl(url))return;
    const a=document.createElement('a');a.className='ds-tile';a.href=url;
    if(/^(1|yes|true|y|new)$/i.test(newtab||'')){a.target='_blank';a.rel='noopener'}
    const ic=document.createElement('span');ic.className='ico';if(icon&&okUrl(icon))ic.style.backgroundImage=`url("${icon.replace(/"/g,'%22')}")`;
    const tx=document.createElement('span');tx.textContent=label;a.append(ic,tx);grid.appendChild(a)});
  note.hidden=!sample;if(sample)note.textContent='Showing sample buttons. Edit buttons.csv, and view the site through a web server (or GitHub Pages) to load it.';
}
function open(){if(!overlay)return;lastFocus=document.activeElement;overlay.classList.add('open');document.body.classList.add('menu-open');const f=grid.querySelector('a')||overlay.querySelector('.ds-x');f&&f.focus()}
function close(){if(!overlay||!overlay.classList.contains('open'))return;overlay.classList.remove('open');document.body.classList.remove('menu-open');lastFocus&&lastFocus.focus&&lastFocus.focus()}
const toggle=()=>overlay&&overlay.classList.contains('open')?close():open();
window.DSMenu={open,close,toggle};
const init=()=>fetch('buttons.csv',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{
  let rows=parseCSV(t);if(rows.length&&/^(label|name|button)$/i.test(rows[0][0]))rows=rows.slice(1);
  rows=rows.filter(r=>r[0]&&r[1]&&okUrl(r[1]));if(!rows.length)return;build();render(rows,false)}).catch(()=>{});
document.readyState==='loading'?addEventListener('DOMContentLoaded',init):init();
})();
