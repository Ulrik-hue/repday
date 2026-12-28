const $=q=>document.querySelector(q), el=id=>$('#'+id), modal=$('dialog'),input=$('input')
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const format=(d,opts)=>d.toLocaleDateString('en-GB',opts)
const load=()=>JSON.parse(localStorage.getItem('repday')||'{"goals":{},"days":{}}')
let data=load(),today,month,selected
const goal=k=>data.goals[Object.keys(data.goals).sort().reverse().find(x=>x<=k)]||100
const sets=k=>data.days[k]||[]
const total=k=>sets(k).reduce((a,s)=>a+s.n,0)
function save(){
 try{localStorage.setItem('repday',JSON.stringify(data))}
 catch{data=load();alert('Unable to save. Check your browser storage settings.')}
 render()
}
function entries(id,k){
 let box=el(id);box.replaceChildren()
 if(!sets(k).length)box.innerHTML='<div class="empty"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>No sets logged yet</div>'
 sets(k).slice().reverse().forEach(s=>{
 let row=document.createElement('div');row.className='row entry'
 row.innerHTML='<strong>'+s.n+' push-ups</strong><small></small><button type="button" aria-label="Delete set"><svg viewBox="0 0 24 24"><path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7"/></svg></button>'
 row.querySelector('small').textContent=s.time
 row.querySelector('button').onclick=()=>{
 if(confirm('Delete this set of '+s.n+' push-ups?')){
 data.days[k]=sets(k).filter(x=>x!==s);save()
 if(modal.open)details(k)
 }}
 box.append(row)})
}
function render(){
 let now=new Date(),k=key(now)
 if(today!==k){today=k;month=new Date(now.getFullYear(),now.getMonth(),1)}
 let n=total(k),g=goal(k)
 el('date').textContent=format(now,{weekday:'long',day:'numeric',month:'short'})
 el('count').textContent=n;el('count').style.fontSize=n>=10000?'2.6rem':n>=1000?'3.6rem':''
 el('target').textContent='Goal: '+g
 el('left').textContent=n>=g?'✓ Goal met':(g-n)+' to go'
 el('arc').setAttribute('stroke-dasharray',Math.min(100,n*100/g)+' 100')
 let d=new Date(now),streak=0
 if(n<g)d.setDate(d.getDate()-1)
 while(total(key(d))>=goal(key(d))){streak++;d.setDate(d.getDate()-1)}
 el('streak').textContent=streak+'-day streak'
 let size=sets(k).length
 el('number').textContent=size+(size===1?' set':' sets')
 entries('sets',k);calendar()
}
function calendar(){
 let grid=el('grid');grid.replaceChildren()
 el('month').textContent=format(month,{month:'long',year:'numeric'})
 for(let d=new Date(month);d.getMonth()===month.getMonth();d.setDate(d.getDate()+1)){
 let k=key(d),b=document.createElement('button'),n=total(k),g=goal(k)
 b.textContent=d.getDate();b.disabled=k>today
 if(d.getDate()===1)b.style.gridColumnStart=(d.getDay()+6)%7+1
 b.className=(n>=g?'done':n?'partial':'')+(k===today?' today':'')
 b.title=k+' · '+n+' / '+g+' push-ups';b.setAttribute('aria-label',b.title)
 b.onclick=()=>openForm(k);grid.append(b)}
}
function details(k){
 el('heading').textContent=k===today?'Log push-ups':format(new Date(k+'T12:00'),{day:'numeric',month:'long',year:'numeric'})
 el('note').textContent=total(k)+' of '+goal(k)+' push-ups'
 if(k!==today)entries('history',k)
}
function openForm(k){
 selected=k;el('history').replaceChildren()
 if(k)details(k)
 else{el('heading').textContent='Daily goal';el('note').textContent='Push-ups per day, starting today. Past goals stay the same.'}
 input.value=k?'':goal(today);el('submit').textContent=k?'Add set':'Save goal'
 modal.showModal();input.focus();input.select()
}
function add(k,n){
 (data.days[k]??=[]).push({n,time:k===key(new Date())?new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''});save()
}
$('form').onsubmit=e=>{
 e.preventDefault();if(!+input.value)return
 if(selected)add(selected,+input.value)
 else{data.goals[key(new Date())]=+input.value;save()}
 modal.close()
}
$('.close').onclick=()=>modal.close()
el('custom').onclick=()=>openForm(key(new Date()))
el('goal').onclick=()=>openForm(null)
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>add(key(new Date()),+b.textContent))
for(let id of ['next','prev'])el(id).onclick=()=>{month.setMonth(month.getMonth()+(id==='next'?1:-1));calendar()}
window.onstorage=()=>{data=load();render();if(modal.open&&selected)details(selected)}
document.onvisibilitychange=()=>{if(!document.hidden)render()}
setInterval(()=>{if(today!==key(new Date()))render()},1000)
render()
