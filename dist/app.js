const $=q=>document.querySelector(q), el=id=>$('#'+id), modal=$('dialog'),input=$('dialog input')
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const format=(d,opts)=>d.toLocaleDateString('en-GB',opts)
const load=()=>JSON.parse(localStorage.getItem('repday')||'{"goals":{},"days":{}}')
let data=load(),today,month,selected
const goal=k=>data.goals[Object.keys(data.goals).sort().reverse().find(x=>x<=k)]||100
const sets=k=>data.days[k]||[]
const total=k=>sets(k).reduce((a,s)=>a+s.n,0)
const recordSets=new Set()
let best=0,records=new Map(),feedbackTimer
function computeRecords(){
 best=0;records.clear();recordSets.clear()
 for(const k of Object.keys(data.days).sort()){
  if(k>today)break
  for(const set of sets(k)){
   if(set.n>best){best=set.n;records.set(k,best);recordSets.add(set)}
  }
 }
 el('pr').textContent='PR '+(best||'–')
}
for(let i=0;i<24;i++){
 const ray=document.createElement('span')
 ray.className='ray'
 ray.style.setProperty('--angle',i*15+'deg')
 $('.dial').append(ray)
}
const perfectMonths=new Set()
function updateMonths(){
 const counts=new Map()
 for(const k of Object.keys(data.days)){
  if(k>today||total(k)<goal(k))continue
  const m=k.slice(0,7)
  counts.set(m,(counts.get(m)||0)+1)
 }
 perfectMonths.clear()
 for(const m of [...counts.keys()].sort().reverse()){
  const [year,num]=m.split('-').map(Number)
  if(counts.get(m)===new Date(year,num,0).getDate())perfectMonths.add(m)
 }
 const list=el('medals')
 el('collection').hidden=!perfectMonths.size
 el('wins').textContent=perfectMonths.size
 list.replaceChildren()
 for(const m of perfectMonths){
  const date=new Date(m+'-01T12:00')
  const b=document.createElement('button')
  b.textContent=format(date,{month:'short'})+' ’'+m.slice(2,4)
  b.setAttribute('aria-label','View perfect month '+format(date,{month:'long',year:'numeric'}))
  b.onclick=()=>{month=date;calendar()}
  list.append(b)
 }
}
function flyover(count){
 const fleet=el('fleet')
 fleet.replaceChildren()
 const size=count>=12?7:count>=6?5:Math.min(count,3)
 const colors=['#baff66','#84f5dc','#ffdc80','#c2afff']
 const accent=count>=12?'#ffcf65':colors[(count-1)%colors.length]
 el('victory').style.setProperty('--accent',accent)
 el('milestone').textContent='PERFECT MONTH  ·  #'+count
 for(let i=0;i<size;i++){
  const jet=document.createElement('div')
  const rank=Math.ceil(i/2)
  jet.className='jet'
  jet.style.setProperty('--lane',rank*(i%2?1:-1))
  jet.style.setProperty('--rank',rank)
  jet.style.setProperty('--ink',i===0?accent:i%2?'#baff66':count>=12?'#fff0c1':'#82e8ff')
  jet.innerHTML=`<svg viewBox="0 0 120 70">
   <path fill="#405368" d="M22 35 6 13 16 13 39 29 62 30 33 2 45 2 89 29 112 35 89 41 45 68 33 68 62 40 39 41 16 57 6 57Z"/>
   <path fill="#e1ecf6" d="M31 31 6 13 15 13 44 29 59 29 34 2 44 2 87 28 87 42 44 67 34 67 59 41 44 41 15 56 6 56 31 39Z"/>
   <path fill="currentColor" d="M34 2 44 2 57 10 42 10ZM34 67 44 67 57 59 42 59ZM6 13 15 13 24 18 13 18ZM6 56 15 56 24 51 13 51Z"/>
   <path fill="#8297ac" d="M14 30Q83 22 118 35Q83 48 14 40Z"/>
   <path fill="white" d="M14 30Q83 22 118 35H14Z"/>
   <path fill="#192d40" d="M71 35Q81 25 99 35Q81 45 71 35Z"/>
   <path fill="currentColor" d="M74 34Q82 29 94 34ZM12 32H62L20 38H12Z"/>
  </svg>`
  fleet.append(jet)
 }
}
function congratulate(m,record,n,count=perfectMonths.size){
 flyover(count)
 const date=new Date(m+'-01T12:00')
 el('victoryText').textContent=format(date,{month:'long',year:'numeric'})+' · Every goal met'+(record?' · New PR '+n:'')
 const sparks=el('sparks')
 for(let i=0;i<36;i++){
  const bit=document.createElement('span')
  bit.style.setProperty('--a',i*137.5+'deg')
  bit.style.setProperty('--d',(110+i%7*17)+'px')
  bit.style.setProperty('--lag',(i%5*45)+'ms')
  sparks.append(bit)
 }
 el('victory').className='won'
 el('medals').scrollLeft=0
}
function clearFeedback(){
 el('victory').className=''
 el('sparks').replaceChildren()
 el('fleet').replaceChildren()
 clearTimeout(feedbackTimer)
 $('main').classList.remove('pulse','champion')
 el('feedback').className=''
 el('message').textContent=''
}
function celebrate(k,n,record,won){
 clearFeedback()
 void el('feedback').offsetWidth
 if(won){
  congratulate(k.slice(0,7),record,n)
  feedbackTimer=setTimeout(clearFeedback,4900)
  return
 }
 el('message').textContent=record?'New PR · '+n+' reps':'✓  +'+n+(n===1?' push-up':' push-ups')
 el('feedback').className=record?'show gold':'show'
 if(k===today)$('main').classList.add('pulse')
 if(record)$('main').classList.add('champion')
 feedbackTimer=setTimeout(clearFeedback,record?2400:1500)
}
function save(){
 try{localStorage.setItem('repday',JSON.stringify(data))}
 catch{data=load();alert('Unable to save. Check your browser storage settings.');render();return false}
 if(typeof mirrorLog==='function')mirrorLog()
 render();return true
}
function entries(id,k){
 let box=el(id);box.replaceChildren()
 if(!sets(k).length)box.innerHTML='<div class="empty"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>No sets logged yet</div>'
 sets(k).slice().reverse().forEach(s=>{
 let row=document.createElement('div');row.className='row entry'
 const badge=recordSets.has(s)?'<span class="repPR">Rep PR</span>':''
 row.innerHTML='<strong>'+s.n+(s.n===1?' push-up':' push-ups')+badge+'</strong><small></small><button type="button" aria-label="Delete set"><svg viewBox="0 0 24 24"><path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7"/></svg></button>'
 row.querySelector('small').textContent=s.time
 row.querySelector('button').onclick=()=>{
 const box=el('deleteBox')
 const day=format(new Date(k+'T12:00'),{day:'numeric',month:'short',year:'numeric'})
 el('deleteText').textContent='Remove '+s.n+(s.n===1?' push-up':' push-ups')+' from '+day+(s.time?' at '+s.time:'')+'?'
 el('cancelDelete').onclick=()=>box.close()
 el('remove').onclick=()=>{
  box.close()
  if(!sets(k).includes(s))return
  data.days[k]=sets(k).filter(x=>x!==s);save()
  if(modal.open)details(k)
  clearFeedback()
 }
 box.showModal()
 }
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
 updateMonths();computeRecords();entries('sets',k);calendar()
}
function calendar(){
 let hits=0,days=0
 let grid=el('grid');grid.replaceChildren()
 el('month').textContent=format(month,{month:'long',year:'numeric'})
 for(let d=new Date(month);d.getMonth()===month.getMonth();d.setDate(d.getDate()+1)){
 let k=key(d),b=document.createElement('button'),n=total(k),g=goal(k)
 days++;if(k<=today&&n>=g)hits++
 b.textContent=d.getDate();b.disabled=k>today
 if(d.getDate()===1)b.style.gridColumnStart=(d.getDay()+6)%7+1
 b.className=(n>=g?'done':n?'partial':'')+(k===today?' today':'')
 if(records.has(k))b.className+=' record'
 b.title=k+' · '+n+' / '+g+' push-ups'+(records.has(k)?' · PR '+records.get(k):'');b.setAttribute('aria-label',b.title)
 b.onclick=()=>openForm(k);grid.append(b)}
 const perfect=hits===days
 el('monthly').className=perfect?'perfect':''
 el('achievement').textContent=perfect?'✓ Perfect month':'Days on target'
 el('score').textContent=hits+' / '+days
 el('fill').style.width=(100*hits/days)+'%'
}
function details(k){
 el('heading').textContent=k===today?'Today’s sets':format(new Date(k+'T12:00'),{day:'numeric',month:'long',year:'numeric'})
 el('note').textContent=total(k)+' of '+goal(k)+' push-ups'
 if(records.has(k))el('note').textContent+=' · PR '+records.get(k)+' reps'
 entries('history',k)
}
function openForm(k){
 selected=k;el('history').replaceChildren()
 if(k)details(k)
 else{el('heading').textContent='Daily goal';el('note').textContent='Push-ups per day, starting today. Past goals stay the same.'}
 input.value=k?'':goal(today);el('submit').textContent=k?'Add set':'Save goal'
 modal.showModal()
 if(k){$('.close').focus({preventScroll:true});el('history').scrollTop=0}
 else{input.focus();input.select()}
}
function add(k,n){
 const m=k.slice(0,7)
 const wasPerfect=perfectMonths.has(m)
 const record=n>best;
 (data.days[k]??=[]).push({n,time:k===key(new Date())?new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''})
 if(save())celebrate(k,n,record,!wasPerfect&&perfectMonths.has(m))
}
$('dialog form').onsubmit=e=>{
 e.preventDefault();if(!+input.value)return
 if(selected)add(selected,+input.value)
 else{data.goals[key(new Date())]=+input.value;save()}
 modal.close()
}
$('.close').onclick=()=>modal.close()

el('goal').onclick=()=>openForm(null)
const amount=el('amount'),slider=el('slider')
function updateSize(value){
 amount.value=value
 const n=Number(value)
 const valid=/^[0-9]{1,5}$/.test(value)&&n>0
 el('custom').disabled=!valid
 el('custom').textContent=valid?'Log '+n+(n===1?' push-up':' push-ups'):'Enter a set size'
 if(valid){
 slider.max=Math.max(100,n,Number(slider.max))
 slider.value=n
 }
 el('minus').disabled=n<=1
 el('plus').disabled=n>=99999
}
function lastSize(){
 const day=Object.keys(data.days).filter(k=>sets(k).length).sort().pop()
 slider.max=100
 updateSize(sets(day).at(-1)?.n||20)
}
lastSize()
amount.onclick=()=>amount.select()
amount.oninput=()=>updateSize(amount.value)
slider.oninput=()=>updateSize(slider.value)
el('minus').onclick=()=>updateSize(Math.max(1,(+amount.value||1)-1))
el('plus').onclick=()=>updateSize(Math.min(99999,(+amount.value||0)+1))
el('logger').onsubmit=e=>{
 e.preventDefault()
 if(!el('custom').disabled){add(key(new Date()),+amount.value);amount.blur()}
}
for(let id of ['next','prev'])el(id).onclick=()=>{month.setMonth(month.getMonth()+(id==='next'?1:-1));calendar()}
window.onstorage=()=>{data=load();render();if(modal.open&&selected)details(selected)}
document.onvisibilitychange=()=>{if(!document.hidden)render()}
setInterval(()=>{if(today!==key(new Date()))render()},1000)
render()

el('backup').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({repday:1,...data})],{type:'application/json'}))
 link.download='Repday-'+today+'.json'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function readBackup(text){
 const {repday,goals,days}=JSON.parse(text)
 const validDate=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(new Date(k+'T12:00'))===k
 const validNumber=n=>Number.isInteger(n)&&n>=1&&n<=99999
 const validMap=m=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).every(validDate)
 if(repday!==1||!validMap(goals)||!validMap(days)||!Object.values(goals).every(validNumber))throw Error()
 for(const list of Object.values(days)){
  if(!Array.isArray(list)||!list.every(s=>validNumber(s.n)&&typeof s.time==='string'&&s.time.length<=20))throw Error()
 }
 return {goals,days}
}
el('restore').onclick=()=>el('file').click()
el('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 const status=el('status');status.textContent=''
 try{
  const restored=readBackup(await file.text())
  const count=Object.values(restored.days).flat().length
  if(!confirm('Restore '+count+' sets and the saved goals? This replaces all sets and goals in this browser. Save a backup first if you want to keep them.'))return
  localStorage.setItem('repday',JSON.stringify(restored))
  if(typeof mirrorLog==='function')mirrorLog()
  data=restored;lastSize();render()
  status.textContent='Backup restored.'
 }catch{status.textContent='Could not restore. Check the backup file and available storage.'}
}
