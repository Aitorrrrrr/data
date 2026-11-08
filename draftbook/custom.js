(()=>{
const add=b=>{if(!BRAWLERS.some(x=>x.name.toLowerCase()===b.name.toLowerCase()))BRAWLERS.push(b);BRAWLERS.sort((a,b)=>a.name.localeCompare(b.name));};
const K='db_shared_brawlers';
try{JSON.parse(localStorage.getItem(K)||'[]').forEach(add);}catch{}
const ph=n=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#2a1f3d';x.fillRect(0,0,128,128);x.fillStyle='#a855f7';x.font='bold 56px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(n.slice(0,2).toUpperCase(),64,68);return c.toDataURL();};
const shrink=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128);r(c.toDataURL('image/jpeg',.85));};im.src=fr.result;};fr.readAsDataURL(f);});
const btn=document.createElement('button');btn.id='addbrawler';btn.type='button';btn.textContent='＋ Add brawler manually';btn.hidden=true;
document.getElementById('clear').before(btn);
window.loadSharedBrawlers=async(isOwner)=>{btn.hidden=!isOwner;try{const {data,error}=await cloud.from('custom_brawlers').select('id,name,image');if(error)return;localStorage.setItem(K,JSON.stringify(data));data.forEach(b=>add({...b,custom:true}));}catch{}};
btn.onclick=async()=>{const name=(prompt('Brawler name')||'').trim();if(!name)return;if(BRAWLERS.some(b=>b.name.toLowerCase()===name.toLowerCase())){alert(name+' already exists');return;}
const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
const image=await new Promise(res=>{inp.onchange=async()=>res(inp.files[0]?await shrink(inp.files[0]):ph(name));inp.oncancel=()=>res(ph(name));if(confirm('Add a picture for '+name+'? (Cancel = no picture)'))inp.click();else res(ph(name));});
const b={id:String(Date.now()),name,image};const {error}=await cloud.from('custom_brawlers').insert(b);if(error){alert('Could not save brawler: '+error.message);return;}
add({...b,custom:true});document.getElementById('search').value=name;choices();};
})();
