(()=>{const K='db_custom_brawlers';const load=()=>JSON.parse(localStorage.getItem(K)||'[]');
const add=b=>{if(!BRAWLERS.some(x=>x.name.toLowerCase()===b.name.toLowerCase()))BRAWLERS.push(b);BRAWLERS.sort((a,b)=>a.name.localeCompare(b.name));};
load().forEach(add);BRAWLERS.sort((a,b)=>a.name.localeCompare(b.name));
const ph=n=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#2a1f3d';x.fillRect(0,0,128,128);x.fillStyle='#a855f7';x.font='bold 56px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(n.slice(0,2).toUpperCase(),64,68);return c.toDataURL();};
const shrink=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128);r(c.toDataURL('image/jpeg',.85));};im.src=fr.result;};fr.readAsDataURL(f);});
const btn=document.createElement('button');btn.id='addbrawler';btn.type='button';btn.textContent='＋ Add brawler manually';
document.getElementById('clear').before(btn);
btn.onclick=async()=>{const name=(prompt('Brawler name')||'').trim();if(!name)return;if(BRAWLERS.some(b=>b.name.toLowerCase()===name.toLowerCase())){alert(name+' already exists');return;}
const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
const image=await new Promise(res=>{inp.onchange=async()=>res(inp.files[0]?await shrink(inp.files[0]):ph(name));inp.oncancel=()=>res(ph(name));if(confirm('Add a picture for '+name+'? (Cancel = no picture)'))inp.click();else res(ph(name));});
const b={name,id:Date.now(),image,custom:true};const l=load();l.push(b);localStorage.setItem(K,JSON.stringify(l));add(b);document.getElementById('search').value=name;choices();};})();
