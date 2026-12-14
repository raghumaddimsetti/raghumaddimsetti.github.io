const modes={
 Friend:['Friendly, warm and conversational','Cheppu, ee roju ela gadichindi?'],
 Mentor:['Explore options and long-term goals','Neeku ippudu mukhyamaina goal enti?'],
 Discipline:['Kind but direct accountability','Ippudu 5 minutes lo cheyagalige pani okati cheppu.'],
 Listener:['Listen without unsolicited advice','Nenu vintanu. Neeku cheppalanipinchinantha cheppu.']
}
function person(){return $('persona').value}
function modeIntro(){
 resetTalk()
 const m=person()
 if(m==='Listener')chooseSupport('listen')
 $('personaHint').textContent=modes[m][0]
 say(modes[m][1])
}
$('persona').onchange=modeIntro
$('personaHint').textContent=modes.Friend[0]
function localConversation(text){
 const m=person(),te=/[ఀ-౿]/.test(text)
 if(m==='Mentor')return te?'ఇది నీ లక్ష్యానికి ఎలా సహాయపడుతుంది? మరో దారి ఏదైనా ఉందా?':'Idi nee goal ki ela help avutundi? Inko option emundi?'
 if(m==='Discipline')return te?'ఇప్పుడు ఒక్క చిన్న పని ఎంచుకో. ఎన్ని నిమిషాలు కేటాయించగలవు?':'Oka chinna pani enchuko. Daaniki enni minutes ketayinchagalavu?'
 return te?'దీని గురించి ఇంకొంచెం చెప్పగలవా?':'Daani gurinchi inka konchem cheppagalava?'
}
function voices(){
 const el=$('speaker'),old=el.value
 el.replaceChildren(new Option('Automatic voice',''))
 for(const v of window.speechSynthesis?.getVoices()||[])if(/^(te|en)/i.test(v.lang))el.add(new Option(v.name+' · '+v.lang,v.voiceURI))
 el.value=old||''
}
voices();window.speechSynthesis?.addEventListener('voiceschanged',voices)
const moodMap={
 Calm:['I feel calm','Em help ayyindo gurthupettuko.'],
 Low:['Naku badhaga undi','Cheppalanipisthe, mundu vintanu.'],
 Angry:['Naku kopam vastondi','Reply pampemundu konchem dooranga velli aagu.'],
 Worried:['Naku tension ga undi','Nee control lo unna oka chinna step enti?'],
 Lonely:['Ontariga anipistondi','Nammakam unna evaritho maatladagalavu?']
}
let mood='',logs={},todayKey='',checks=[]
const logKey='chanakya.days.v1'
try{const stored=localStorage.getItem(logKey);if(stored){logs=JSON.parse(stored);$('retain').checked=true}}catch{}
function markMood(m){
 mood=m;for(let b of $('moods').children)b.setAttribute('aria-pressed',String(m===b.textContent))
 $('tip').textContent=moodMap[m]?.[1]||'Choose a feeling, or just track your habits.'
}
for(const m of Object.keys(moodMap)){
 const b=document.createElement('button');b.textContent=m;b.onclick=()=>markMood(m);$('moods').append(b)
}
function pace(){
 const count=checks.filter(b=>b.checked).length
 $('pace').value=count;$('paceLabel').textContent=count+' of 3 habits today'
}
for(const name of ['Paused before reacting','Kept to my spending plan','Completed a focused task']){
 let l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';checks.push(b);b.onchange=pace;l.append(b,' '+name);$('habits').append(l)
}
function report(){
 const dates=Array.from({length:30},(_,i)=>{let d=new Date();d.setDate(d.getDate()-i);return d.toLocaleDateString('en-IN')})
 logs=Object.fromEntries(dates.filter(d=>logs[d]).map(d=>[d,logs[d]]))
 const entries=Object.values(logs)
 for(const n of [7,30]){
  const rows=dates.slice(0,n).map(d=>logs[d]).filter(Boolean)
  const sleep=rows.filter(r=>r.sleep!=='')
  const score=rows.reduce((a,r)=>a+r.habits.filter(Boolean).length,0)
  $('trend'+n).textContent=rows.length?rows.length+' days logged · '+score+'/'+rows.length*3+' habits'+(sleep.length?' · '+(sleep.reduce((a,r)=>a+Number(r.sleep),0)/sleep.length).toFixed(1)+'h average sleep':''):'No check-ins yet'
 }
 $('moodReport').textContent=Object.keys(moodMap).map(k=>[k,entries.filter(r=>r.mood===k).length]).filter(x=>x[1]).map(x=>x.join(' × ')).join(' · ')
}
function fillDay(){
 todayKey=day();const r=logs[todayKey];markMood(r?.mood||'');$('sleepHours').value=r?.sleep??''
 checks.forEach((b,i)=>b.checked=!!r?.habits[i]);pace();report();$('logged').textContent=''
}
function keepDays(){
 try{
  if($('retain').checked)localStorage.setItem(logKey,JSON.stringify(logs))
  else localStorage.removeItem(logKey)
  $('logged').textContent=$('retain').checked?'Saved on this browser':'Session only'
 }catch{$('logged').textContent='Browser storage unavailable. Check your settings.'}
}
$('retain').onchange=keepDays
$('logDay').onclick=()=>{if(!$('sleepHours').reportValidity())return;logs[day()]={mood,sleep:$('sleepHours').value,habits:checks.map(b=>b.checked)};report();keepDays()}
$('eraseDays').onclick=()=>{if(confirm('Clear all mood, sleep and habit logs?')){logs={};$('retain').checked=false;fillDay();keepDays()}}
$('chatMood').onclick=()=>{go('Coach');resetTalk();if(mood)send(moodMap[mood][0]);else modeIntro()}
fillDay();setInterval(()=>{if(day()!==todayKey)fillDay()},10000)
$('dayLink').onclick=()=>go('Life')
$('decideLink').onclick=()=>{go('Life');$('choicePanel').open=true;$('choicePanel').scrollIntoView()}
$('review').onclick=()=>{
 if(!$('price').reportValidity())return
 render()
 const price=Number($('price').value),margin=Number(data.limit)-data.spent-price,k=$('kind').value
 const lines=[$('idea').value.trim()||k]
 if($('boundary').checked)lines.push('Respect their request. Do not contact them directly or through others. Write a private note instead.')
 else if($('hot').checked||k==='Message')lines.push('Pause for 20 minutes before deciding. Draft privately. How might this feel tomorrow?')
 if(k==='Spending'||price)lines.push((data.limit?(margin<0?'₹'+(-margin).toFixed(2)+' over today’s limit.':'₹'+margin.toFixed(2)+' would remain today.'):'No daily limit set. Check essentials first.')+' For an optional purchase, wait a day and compare a lower-cost option.')
 if(k==='Career'||k==='Other')lines.push('Try a small, reversible step first. Compare time, cost and the effect on your main goal.')
 lines.push($('future').value?'Your one-month outlook — '+$('future').value:'What could change in a month if you wait?')
 $('outcome').textContent=lines.join('\n\n')
}
$('discard').onclick=()=>{for(const id of ['idea','price','future','outcome']){if(id==='outcome')$(id).textContent='';else $(id).value=''}$('hot').checked=$('boundary').checked=false;$('kind').selectedIndex=0}
const schedule=['Morning plan','Study check','Midday break','Evening review','Daily reflection','Wind down']
schedule.forEach((s,i)=>{
 const label=document.createElement('label');label.className='row'
 const checkbox=document.createElement('input');checkbox.type='checkbox'
 const time=document.createElement('input');time.type='time';time.value=['04:00','09:00','13:00','18:00','21:00','22:00'][i];time.setAttribute('aria-label',s+' time')
 label.append(checkbox,s,time);$('slots').append(label)
})
$('calendar').onclick=()=>{
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chanakya//Daily//EN']
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 for(let [i,l] of [...$('slots').children].entries()){
  const [check,time]=l.querySelectorAll('input')
  if(!check.checked||!time.value)continue
  const d=new Date(),[h,m]=time.value.split(':');d.setHours(+h,+m,0,0);if(d<Date.now())d.setDate(d.getDate()+1)
  const date=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')
  lines.push('BEGIN:VEVENT','UID:daily-'+i+'@chanakya.local','DTSTAMP:'+stamp,'DTSTART:'+date+'T'+h+m+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:'+schedule[i],'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Daily check-in','END:VALARM','END:VEVENT')
 }
 if(lines.length===3){$('calState').textContent='Select at least one time.';return}
 lines.push('END:VCALENDAR','')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}));a.download='Chanakya.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);$('calState').textContent='Import once. Verify alerts in your calendar.'
}
const vaultKey='chanakya.vault.v1',enc=new TextEncoder()
let secretKey=null,salt,epoch=0
function lockVault(message){
 epoch++;secretKey=null;$('phrase').value='';$('secret').value='';$('inside').hidden=true;$('phrase').disabled=false;$('unlock').disabled=false;$('vaultState').textContent=message||'Locked'
}
$('unlock').onclick=async()=>{
 const pass=$('phrase').value
 if(pass.length<12){$('vaultState').textContent='Use at least 12 characters.';return}
 const v=++epoch;$('unlock').disabled=true;$('phrase').disabled=true;$('phrase').value=''
 try{
  const entry=localStorage.getItem(vaultKey),obj=entry?JSON.parse(entry):null
  salt=obj?new Uint8Array(obj.salt):crypto.getRandomValues(new Uint8Array(16))
  const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
  const derived=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const text=obj?new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(obj.iv)},derived,new Uint8Array(obj.bytes))):''
  if(v!==epoch)return
  secretKey=derived;$('secret').value=text;$('inside').hidden=false;$('vaultState').textContent=obj?'Unlocked':'New note. Save to create it.'
 }catch{if(v===epoch)lockVault('Cannot unlock. Check passphrase or browser storage.')}
}
$('encrypt').onclick=async()=>{
 if(!secretKey)return
 const v=epoch
 try{
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const bytes=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},secretKey,enc.encode($('secret').value)))
  if(v!==epoch)return
  localStorage.setItem(vaultKey,JSON.stringify({salt:[...salt],iv:[...iv],bytes:[...bytes]}));lockVault('Saved and locked')
 }catch{if(v===epoch)$('vaultState').textContent='Save failed. Keep a copy before leaving.'}
}
$('removeSecret').onclick=()=>{if(secretKey&&confirm('Permanently delete encrypted note?')){localStorage.removeItem(vaultKey);lockVault('Deleted')}}
$('lock').onclick=()=>lockVault()
document.addEventListener('visibilitychange',()=>{if(document.hidden)lockVault()})
window.addEventListener('pagehide',()=>lockVault())
$('vault').ontoggle=()=>{if(!$('vault').open)lockVault()}
