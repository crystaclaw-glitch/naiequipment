(function(){
const API='/api/rnk',KEY='naie_rnk_v2',PER=6;
let list=[],page=1,local=false,sort='new';
const $=id=>document.getElementById(id);
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
let rating=0;
const rate=$('rate');
for(let i=1;i<=5;i++){const b=document.createElement('button');b.type='button';b.textContent='★';b.setAttribute('role','radio');b.setAttribute('aria-label',i+' bintang');b.onclick=()=>{rating=i;paint()};rate.appendChild(b)}
function paint(){[...rate.children].forEach((b,i)=>{b.classList.toggle('on',i<rating);b.setAttribute('aria-checked',i+1===rating)})}
$('rnk').oninput=e=>$('cnt').textContent=e.target.value.length;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2400)}
function readLocal(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}}
async function load(){
  try{const r=await fetch(API);if(!r.ok)throw 0;list=await r.json()}
  catch(e){local=true;list=readLocal()||[]}
  list.sort((a,b)=>b.at-a.at);
  render();
}
function rel(t){
  const s=Math.floor((Date.now()-t)/1000),m=Math.floor(s/60),h=Math.floor(m/60);
  if(s<60)return 'Baru saja';
  if(m<60)return m+' menit lalu';
  if(h<24)return h+' jam lalu';
  if(h<48)return 'Kemarin';
  return new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
}
function pages(c,t){if(t<=7)return[...Array(t)].map((_,i)=>i+1);const s=new Set([1,t,c,c-1,c+1]);const a=[...s].filter(x=>x>=1&&x<=t).sort((a,b)=>a-b),o=[];a.forEach((x,i)=>{if(i&&x-a[i-1]>1)o.push('…');o.push(x)});return o}
function render(){
  const n=list.length;
  $('total').textContent=n;
  const tp=Math.max(1,Math.ceil(n/PER));if(page>tp)page=tp;
  const rows=$('rows');rows.textContent='';
  (sort==='old'?list.slice().reverse():list).slice((page-1)*PER,page*PER).forEach((x,i)=>{
    const tr=document.createElement('tr');
    const c=(cls,txt)=>{const td=document.createElement('td');td.className=cls;td.textContent=txt;tr.appendChild(td);return td};
    c('no',(page-1)*PER+i+1);c('nm',x.nama);c('tx',x.rnk);c('rt',stars(x.rating));
    c('dt',rel(x.at)).title=new Date(x.at).toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
    rows.appendChild(tr);
  });
  $('empty').hidden=n>0;
  const pg=$('pager');pg.textContent='';
  if(tp>1){
    const b=(t,p,o={})=>{const e=document.createElement('button');e.type='button';e.textContent=t;if(o.dis)e.disabled=true;if(o.cur){e.className='cur';e.setAttribute('aria-current','page')}if(p)e.onclick=()=>{page=p;render();$('rows').scrollIntoView({behavior:'smooth',block:'center'})};pg.appendChild(e)};
    b('‹',page-1,{dis:page===1});
    pages(page,tp).forEach(p=>p==='…'?b('…',0,{dis:1}):b(p,p,{cur:p===page}));
    b('›',page+1,{dis:page===tp});
  }
}
$('form').onsubmit=async e=>{
  e.preventDefault();
  const nama=$('nama').value.trim(),rnk=$('rnk').value.trim(),er=$('err');
  if(!nama||!rnk||!rating){er.textContent=!nama?'Isi nama dulu.':!rnk?'Isi kritsar dulu.':'Pilih rate bintang dulu.';return}
  er.textContent='';const btn=$('send');btn.disabled=true;
  const item={nama,rnk,rating,at:Date.now()};
  try{
    if(!local){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)});if(!r.ok)throw 0;const j=await r.json();if(j&&j.item)Object.assign(item,j.item)}
    list.unshift(item);if(local)saveLocal();
    page=sort==='old'?Math.ceil(list.length/PER):1;render();$('form').reset();$('cnt').textContent=0;rating=0;paint();toast('Rate n Kritsar terkirim. Terima kasih!');
  }catch(x){er.textContent='Belum terkirim. Coba lagi sebentar lagi.'}
  btn.disabled=false;
};
document.querySelectorAll('.sortbar button').forEach(b=>b.onclick=()=>{
  sort=b.dataset.s;page=1;
  document.querySelectorAll('.sortbar button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  render();
});
setInterval(render,60000);
load();
})();
