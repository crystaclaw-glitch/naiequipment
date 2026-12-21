(function(){
const $=id=>document.getElementById(id),SK='naie_admin_pw';
let pw='',list=[];
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2400)}
async function login(p){
  const r=await fetch('/api/admin',{method:'POST',headers:{'x-admin-key':p}});
  if(r.status===503)throw new Error('Password admin belum diatur di Cloudflare.');
  if(!r.ok)throw new Error('Password salah.');
  pw=p;try{sessionStorage.setItem(SK,p)}catch(e){}
  $('login').style.display='none';$('panel').style.display='block';
  await load();
}
async function load(){
  const r=await fetch('/api/rnk');if(!r.ok){toast('Gagal memuat data.');return}
  list=await r.json();render();
}
function render(){
  $('count').textContent='Semua Rate n Kritsar ('+list.length+')';
  $('none').hidden=list.length>0;
  const box=$('items');box.textContent='';
  list.forEach(x=>{
    const d=document.createElement('div');d.className='item';
    const m=document.createElement('div');m.className='meta';
    const n=document.createElement('b');n.textContent=x.nama;
    const s=document.createElement('span');s.textContent=stars(x.rating);
    m.append(n,s);
    const p=document.createElement('p');p.textContent=x.rnk;
    const row=document.createElement('div');row.className='row';
    const dt=document.createElement('span');dt.className='dt';
    dt.textContent=new Date(x.at).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const b=document.createElement('button');b.type='button';b.className='del';b.textContent='Hapus';
    let armed=false,t;
    b.onclick=async()=>{
      if(!armed){armed=true;b.textContent='Yakin hapus?';b.classList.add('sure');t=setTimeout(()=>{armed=false;b.textContent='Hapus';b.classList.remove('sure')},3500);return}
      clearTimeout(t);b.disabled=true;
      try{
        const r=await fetch('/api/rnk',{method:'DELETE',headers:{'Content-Type':'application/json','x-admin-key':pw},body:JSON.stringify({at:x.at})});
        if(!r.ok&&r.status!==404)throw 0;
        list=list.filter(y=>y.at!==x.at);render();toast('Dihapus.');
      }catch(e){b.disabled=false;toast('Gagal menghapus. Coba lagi.')}
    };
    row.append(b,dt);d.append(m,p,row);box.appendChild(d);
  });
}
$('lf').onsubmit=async e=>{
  e.preventDefault();$('lerr').textContent='';
  try{await login($('pw').value)}catch(x){$('lerr').textContent=x.message||'Tidak bisa terhubung ke server.'}
};
(function(){
  const b=$('wipe');let armed=false,t;
  b.onclick=async()=>{
    if(!armed){armed=true;b.textContent='Yakin hapus SEMUA?';b.classList.add('sure');t=setTimeout(()=>{armed=false;b.textContent='Hapus semua';b.classList.remove('sure')},4000);return}
    clearTimeout(t);armed=false;b.disabled=true;
    try{
      const r=await fetch('/api/rnk',{method:'DELETE',headers:{'Content-Type':'application/json','x-admin-key':pw},body:JSON.stringify({all:true})});
      if(!r.ok)throw 0;list=[];render();toast('Semua dihapus.');
    }catch(e){toast('Gagal menghapus. Coba lagi.')}
    b.disabled=false;b.textContent='Hapus semua';b.classList.remove('sure');
  };
})();
$('out').onclick=()=>{try{sessionStorage.removeItem(SK)}catch(e){}location.reload()};
try{const s=sessionStorage.getItem(SK);if(s)login(s).catch(()=>{})}catch(e){}
})();
