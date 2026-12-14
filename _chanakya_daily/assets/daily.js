const dailyKey='daily.prefs',listKey='daily.lists'
function readLocal(k,fallback){try{return JSON.parse(localStorage.getItem(k))||fallback}catch{return fallback}}
const prefs=readLocal(dailyKey,{}),lists=readLocal(listKey,[[],[],[]])
let dailyPage='Home',questionNo=0,readOffset=0
const tabsByPage={Home:'Home',Coach:'Talk',Vision:'Vision',Life:'My Life',Profile:'Profile'}
for(const k in tabsByPage){
 const b=$('tab'+k);b.innerHTML=icon(screens[k])+tabsByPage[k];b.setAttribute('aria-label',tabsByPage[k]);$('tabs').append(b)
}
$('tabFocus').hidden=$('tabProgress').hidden=true
$('permissions').append($('auto'),$('running').closest('details'))
$('network').append($('cloudSetup'))
$('Coach').append($('quick'),$('hero'))
$('Coach').insertBefore($('feed').closest('section'),$('voiceBox'))
$('Life').prepend($('shortcuts'))
$('homeStats').previousElementSibling.remove()
$('Home').insertBefore($('homeStats'),$('homeLabel'))
$('Home').querySelectorAll('h2').forEach(h=>{if(h.id!=='homeLabel')h.remove()})
$('lens').append($('cameraActions'))
$('tabs').setAttribute('role','navigation')
const vp=$('speechLanguage')
vp.innerHTML=lang.innerHTML
function syncLanguage(){
 vp.value=lang.value
 $('profileLink').textContent=lang.options[lang.selectedIndex]?.textContent.replace(' India','')||'Setup'
}
vp.onchange=()=>{stopVoice();lang.value=vp.value;lang.onchange();syncLanguage()}
lang.addEventListener('change',syncLanguage)
syncLanguage()
const previousVision=plusResult
plusResult=(type,text)=>{
 if(['read','objects','colour','scene','error'].includes(type))$('visionResult').textContent=text
 previousVision(type,text)
}
const previousPart=readPart
readPart=()=>{$('visionResult').textContent=pages[idx]||'';previousPart()}
$('prevPart').onclick=()=>plusRoute('previous')
$('againPart').onclick=()=>{if(!busyPlus)answerNow($('visionResult').textContent)}
function blankVision(){pages=[];idx=0;$('visionResult').textContent='No scan to read.'}
$('clearScan').onclick=()=>{stopVoice();blankVision();prevLine='';$('spoken').textContent='Scan cleared.'}
document.addEventListener('visibilitychange',()=>{if(document.hidden){blankVision();prevLine='';$('spoken').textContent='Microphone off.'}})
window.showPage=name=>{
 dailyPage=name
 $('intro').hidden=name!=='Home'
 $('voiceBar').classList.toggle('compact',name!=='Home')
 const k=['Progress','Focus'].includes(name)?'Life':name
 const b=$('tab'+k);b.className='on';b.setAttribute('aria-current','page')
 for(const other of Object.keys(screens))if(other!==name)$(other).setAttribute('aria-hidden','true')
 $(name).removeAttribute('aria-hidden')
 if(name==='Profile')syncLanguage()
 if(name==='Home')home()
}
const quickActions={
 agenda:['Daily briefing','Hear today’s plan','M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7',()=>answerNow(briefing())],
 vision:['Vision','Read or identify',screens.Vision,()=>go('Vision')],
 study:['Study','Timer and tutor',screens.Focus,()=>go('Focus')],
 money:['Spending','Budget and report',screens.Progress,()=>go('Progress')],
 tasks:['My tasks','Plan and complete','M4 6L6 8L10 3M13 6H21M4 16L6 18L10 13M13 16H21',()=>openList(0)],
 shop:['Shopping','My shopping list','M3 4H6L9 16H19L22 8H7M10 20H11M17 20H18',()=>openList(1)],
 work:['Follow-ups','To do next','M3 7H21V20H3ZM9 7V4H15V7M3 12H21',()=>openList(2)],
 cost:['Estimate','Quantity × rate','M5 2H19V22H5ZM8 6H16M9 12H10M14 12H15M9 17H10M14 17H15',()=>panel('bill')],
 prep:['Interview','Practise answers',screens.Coach,()=>panel('practice')],
 mood:['Check in','How are you?',screens.Life,()=>showCheck()],
 talk:['Talk','Listen and reflect',screens.Coach,()=>go('Coach')],
 schedule:['Schedule','Calendar reminders','M12 3A9 9 0 1 1 11.99 3M12 7V12L15 14',()=>panel('schedulePanel')]
}
const layouts=['agenda tasks vision mood','study prep agenda tasks','agenda tasks work study','work cost money agenda','vision talk agenda schedule','talk vision schedule agenda','shop money schedule tasks','tasks cost work schedule','prep work study agenda','schedule shop tasks mood']
$('slots').closest('details').id='schedulePanel'
function panel(k){go('Life');$(k).open=true;$(k).scrollIntoView()}
function showCheck(){go('Life');$('moods').closest('section').scrollIntoView()}
function home(){
 const dt=new Date(),h=dt.getHours()
 $('todayLine').textContent=dt.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})+' · '+$('preset').value
 $('salute').textContent=h<12?'Good morning':h<17?'Good afternoon':'Good evening'
 $('homeRows').replaceChildren()
 for(const k of layouts[Math.max(0,$('preset').selectedIndex)].split(' ')){
  const [title,sub,path,fn]=quickActions[k],b=document.createElement('button')
  b.innerHTML=icon(path)+'<b>'+title+'</b><small>'+sub+'</small>';b.onclick=fn;$('homeRows').append(b)
 }
 $('homeStats').hidden=!!prefs.hideNumbers
 $('startGuide').hidden=!!prefs.started
}
function setPrefs(){
 document.body.classList.toggle('large',!!prefs.largeText)
 document.body.classList.toggle('light',!!prefs.lightTheme)
 document.body.classList.toggle('still',!!prefs.still)
 home()
 try{localStorage.setItem(dailyKey,JSON.stringify(prefs))}catch{}
}
for(const key of ['largeText','lightTheme','still','hideNumbers']){
 $(key).checked=!!prefs[key];$(key).onchange=()=>{prefs[key]=$(key).checked;setPrefs()}
}
$('preset').value=prefs.preset||'Everyday'
$('preset').onchange=()=>{
 prefs.preset=$('preset').value;prefs.started=true
 if(['Voice first','Senior'].includes(prefs.preset)){prefs.largeText=prefs.still=true;$('largeText').checked=$('still').checked=true}
 setPrefs()
}
$('skip').onclick=()=>{prefs.started=true;setPrefs()}
$('setup').onclick=$('profileLink').onclick=()=>go('Profile')
$('clockApp').onclick=()=>{
 const time=$('when').value
 if(!time){$('when').focus();$('when').reportValidity();return}
 if(confirm('Open the Clock app to set an alarm for '+time+'?'))act('clock',time)
}
const doneSetup=document.createElement('button');doneSetup.className='primary';doneSetup.textContent='Done · Go home'
doneSetup.onclick=()=>{prefs.started=true;setPrefs();go('Home')};$('preset').closest('section').append(doneSetup)
$('openFocus').onclick=()=>go('Focus');$('openProgress').onclick=()=>go('Progress');$('openCheck').onclick=showCheck
$('dayLink').onclick=showCheck
$('openTasks').onclick=()=>openList(0)
function openList(i){go('Life');$('listType').selectedIndex=i;drawList();$('tasks').scrollIntoView()}
function selectedList(){return lists[$('listType').selectedIndex]}
$('persist').checked=!!readLocal(listKey,null)
function drawList(){
 const arr=selectedList();$('items').replaceChildren()
 arr.forEach((entry,i)=>{
  const row=document.createElement('div'),l=document.createElement('label'),b=document.createElement('input'),remove=document.createElement('button')
  b.type='checkbox';b.checked=entry.done;b.onchange=()=>{entry.done=b.checked;storeLists()}
  l.append(b,(i+1)+'. '+entry.text);if(entry.done)l.style.textDecoration='line-through'
  remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+entry.text)
  remove.onclick=()=>{arr.splice(i,1);storeLists()};row.append(l,remove);$('items').append(row)
 })
 $('listState').textContent=arr.length?arr.filter(x=>!x.done).length+' remaining':'List is empty'
}
function storeLists(){
 drawList()
 try{if($('persist').checked)localStorage.setItem(listKey,JSON.stringify(lists));else localStorage.removeItem(listKey)}catch{$('listState').textContent='Device storage unavailable.'}
}
function addTo(n,s){
 s=s.trim().slice(0,100)
 if(!s||lists[n].length>=50)return false
 lists[n].push({text:s,done:false});$('listType').selectedIndex=n;storeLists();return true
}
$('addItem').onsubmit=e=>{e.preventDefault();if(addTo($('listType').selectedIndex,$('item').value))$('item').value='';else $('listState').textContent='Enter text or remove items. Limit 50.'}
$('listType').onchange=drawList;$('persist').onchange=storeLists
const interviews=[
 ['Tell me about yourself.','Link one recent achievement to the role. Keep it under a minute.'],
 ['Tell me about a difficult decision.','Describe the situation, your choices and the result.'],
 ['What did you learn from a mistake?','Take responsibility and show how your approach changed.'],
 ['How would you handle a tight deadline?','Explain priorities, communication and tradeoffs.'],
 ['Why do you want this position?','Connect a specific responsibility with a skill you have used.']
]
function question(step=0){
 questionNo=(questionNo+step)%interviews.length
 $('question').textContent=interviews[questionNo][0];$('qHint').textContent=''
 return $('question').textContent
}
$('nextQ').onclick=()=>answerNow(question(1));$('askQ').onclick=()=>answerNow(question());$('hintQ').onclick=()=>answerNow($('qHint').textContent=interviews[questionNo][1])
function estimate(){
 const r=$('rate').value,n=+$('units').value
 const valid=r!==''&&n>0&&$('units').validity.valid&&$('rate').validity.valid
 const total=n*Math.round(+r*100)/100
 $('amount').textContent=valid?($('product').value||'Estimate')+' · '+n+' × ₹'+r+' = ₹'+total.toFixed(2):'Enter a quantity and price.'
 $('quoteShare').disabled=!valid
 return $('amount').textContent
}
for(const k of ['product','units','rate'])$(k).oninput=estimate
$('quoteShare').onclick=()=>act('share',estimate()+' · Excludes taxes and delivery.')
$('share').onclick=()=>act('share','Chanakya Daily feedback · '+$('rating').value+' · '+$('comment').value)
$('eraseLocal').onclick=()=>{if(confirm('Erase this app’s saved plans, lists, memory, lock settings, voice template and check-ins? This cannot be undone.')){stopVoice();Phone.feature('erase','',false)}}
const pack={
 'hi-IN':['नमस्ते। होम, बातचीत, कैमरा, दिनचर्या, प्रोफ़ाइल, समय या सूची बोलें। बंद करने के लिए रुको कहें।','होम','बातचीत','कैमरा','दिनचर्या','प्रोफ़ाइल','समय','सूची','रुको','सूची खाली है','जोड़ो','जोड़ दिया','मदद'],
 'ta-IN':['வணக்கம். முகப்பு, பேச்சு, கேமரா, தினசரி, சுயவிவரம், நேரம் அல்லது பட்டியல் என்று சொல்லுங்கள். நிறுத்த நிறுத்து என்று சொல்லுங்கள்.','முகப்பு','பேச்சு','கேமரா','தினசரி','சுயவிவரம்','நேரம்','பட்டியல்','நிறுத்து','பட்டியல் காலியாக உள்ளது','சேர்','சேர்த்தேன்','உதவி'],
 'kn-IN':['ನಮಸ್ಕಾರ. ಮನೆ, ಮಾತು, ಕ್ಯಾಮೆರಾ, ದಿನಚರಿ, ಪ್ರೊಫೈಲ್, ಸಮಯ ಅಥವಾ ಪಟ್ಟಿ ಎಂದು ಹೇಳಿ. ನಿಲ್ಲಿಸಲು ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಿ.','ಮನೆ','ಮಾತು','ಕ್ಯಾಮೆರಾ','ದಿನಚರಿ','ಪ್ರೊಫೈಲ್','ಸಮಯ','ಪಟ್ಟಿ','ನಿಲ್ಲಿಸು','ಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ','ಸೇರಿಸು','ಸೇರಿಸಲಾಗಿದೆ','ಸಹಾಯ']
}
function briefing(){
 render();const count=lists.flat().filter(x=>!x.done).length
 return tr('ఈ రోజు '+data.minutes+' నిమిషాల చదువు. మిగిలిన పనులు '+count+'. ','Today, '+data.minutes+' focus minutes and '+count+' open items. ')+(data.goal||'')+(data.when?' · '+data.when:'')
}
function readList(i,offset=0){
 $('listType').selectedIndex=i;drawList();readOffset=offset
 const p=pack[lang.value],a=lists[i]
 if(!a.length)return p?.[9]||tr('లిస్ట్ ఖాళీగా ఉంది.','This list is empty.')
 const rest=a.length>offset+4
 return a.slice(offset,offset+4).map((v,j)=>(offset+j+1)+'. '+v.text+(v.done?' ✓':'')).join('. ')+(rest?tr(' తర్వాతి పనులు అనండి.',' Say more items.'):'')
}
function dailyRoute(t,input){
 const respond=x=>{answerNow(x);return true}
 const langs={'hindi':'hi-IN','हिंदी':'hi-IN','हिन्दी':'hi-IN','హిందీ':'hi-IN','tamil':'ta-IN','தமிழ்':'ta-IN','తమిళం':'ta-IN','kannada':'kn-IN','ಕನ್ನಡ':'kn-IN','కన్నడ':'kn-IN','english':'en-IN','अंग्रेजी':'en-IN','इंग्लिश':'en-IN','ஆங்கிலம்':'en-IN','ಇಂಗ್ಲಿಷ್':'en-IN','తెలుగు':'te-IN','telugu':'te-IN'}
 if(Object.hasOwn(langs,t)){
  localOff();cloudMode=false;cloudHistory=[];pendingPlus=null;stage='';follow=null;lang.value=langs[t];lang.onchange();syncLanguage()
  return respond(pack[lang.value]?.[0]||tr('తెలుగులో మాట్లాడుదాం.','English selected. Say help.'))
 }
 const p=pack[lang.value]
 if(p){
  const i=p.indexOf(t)
  if(i>=1&&i<=5){moveTo(Object.keys(tabsByPage)[i-1]);return respond(p[i])}
  if(i===6)return respond(p[6]+' '+new Date().toLocaleTimeString(lang.value,{hour:'numeric',minute:'2-digit'}))
  if(i===7)return respond(readList(0))
  if(i===8){endSession('Mic off');return true}
  if(t.startsWith(p[10]+' '))return respond(addTo(0,t.slice(p[10].length))?p[11]:'List full')
  if(!/^(stop|stop listening|repeat|help)$/.test(t))return respond(p[0])
 }
 if(pendingPlus||follow||stage)return false
 if(/^(phone alarm|set alarm|alarm|అలారం|అలారమ్)/.test(t)){
  const x=t.match(/(?:^|\s)(\d{1,2})(?:[:.](\d\d))?\s*([ap])\.?\s*m\b/)
  if(!x||+x[1]<1||+x[1]>12||+x[2]>59)return respond(tr('అలారం కోసం సమయం ఏ ఎం లేదా పి ఎం తో చెప్పండి.','Say set alarm at 7 AM.'))
  const time=String(+x[1]%12+(x[3]==='p'?12:0)).padStart(2,'0')+':'+(x[2]||'00')
  return confirmPlus(()=>act('clock',time),tr(time+' కి ఫోన్ అలారం తెరవనా?', 'Open Clock for '+time+'? Check the alarm there.'))
 }
 if(/^(daily briefing|briefing|నా రోజు|డైలీ బ్రీఫింగ్)$/.test(t))return respond(briefing())
 if(/^(open )?(profile|vision|talk|my life|ప్రొఫైల్|విజన్|టాక్|మై లైఫ్)$/.test(t)){
  const k=/vision|విజన్/.test(t)?'Vision':/profile|ప్రొఫైల్/.test(t)?'Profile':/talk|టాక్/.test(t)?'Coach':'Life'
  moveTo(k);return respond(tabsByPage[k])
 }
 const entry=input.trim().match(/^(add task|add follow up|add shopping|పని జోడించు|షాపింగ్ జోడించు)\s+(.+)$/i)
 if(entry){
  const i=/shopping|షాపింగ్/i.test(entry[1])?1:/follow/i.test(entry[1])?2:0
  return respond(addTo(i,entry[2])?tr('జోడించాను. ','Added. ')+entry[2].slice(0,100):'List full')
 }
 if(/^(my tasks|read tasks|shopping list|follow ups|నా పనులు|షాపింగ్ లిస్ట్)$/.test(t))return respond(readList(/shopping|షాపింగ్/.test(t)?1:/follow/.test(t)?2:0))
 if(/^(more items|తర్వాతి పనులు)$/.test(t))return respond(readList($('listType').selectedIndex,readOffset+4<selectedList().length?readOffset+4:0))
 const done=t.match(/^(complete item|complete task|పని పూర్తి) (\d{1,2}|one|two|three)$/)
 if(done){
  const i=done[2],row=(done[0].includes('task')?lists[0]:selectedList())[(({'one':1,'two':2,'three':3})[i]||Number(i))-1]
  if(!row)return respond('Say the item number in digits.')
  return confirmPlus(()=>{row.done=true;storeLists();answerNow(tr('పూర్తయింది.','Completed.'))},tr('పూర్తయిందా? ','Mark complete? ')+row.text)
 }
 if(/^(interview practice|next question|answer tips|ఇంటర్వ్యూ)$/.test(t))return respond(t==='answer tips'?interviews[questionNo][1]:question(t==='next question'?1:0))
 if(/^(planner help|ప్లానర్ హెల్ప్)$/.test(t))return respond(tr('నా పనులు, పని జోడించు, షాపింగ్ లిస్ట్ లేదా నా రోజు అనండి.','Say add task then the task, my tasks, complete item one, shopping list, add shopping, interview practice or daily briefing.'))
 return false
}
drawList();question();estimate();setPrefs();go('Home')

window.extraVoice=t=>pack[lang.value]&&/^[0-9]/.test(t)?lang.value:null
