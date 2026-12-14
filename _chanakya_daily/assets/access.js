let proposed=null,access=false,launchPref=false,deadline=0,misses=0,stage='',prevLine='',readBack='',navByVoice=false
const te=()=>lang.value==='te-IN'
const tr=(a,b)=>te()?a:b
const places=['Home','Coach','Focus','Life','Progress','Vision','Profile']
function handsEnabled(b){
 launchPref=b
 $('auto').textContent=b?'Voice launch on · switch off':'Enable voice launch'
 $('auto').setAttribute('aria-pressed',b)
}
function voiceProblem(s){$('spoken').textContent=s}
function fallbackEnglish(){lang.value='en-IN';localStorage.setItem('cv.lang',lang.value)}
function finishVoice(){
 access=false;clearTimeout(deadline);stage='';proposed=null;follow=null;misses=0
 $('halt').hidden=true;$('beginVoice').hidden=false
}
function announce(line){
 if(!line)return
 voiceTurn=false;loop=false
 $('spoken').textContent=line
 speak(line)
}
function endSession(line){
 stopVoice()
 if(line&&!document.hidden)announce(line)
}
function voiceLaunch(){
 if(document.hidden)return
 stopVoice();access=true;allowed=true;loop=true;misses=0
 $('halt').hidden=false;$('beginVoice').hidden=true
 deadline=setTimeout(()=>endSession(tr('సమయం ముగిసింది. మైక్ ఆఫ్.','Session ended. Microphone off.')),600000)
 answerNow(pack[lang.value]?.[0]||tr('హాయ్. నేను చాణక్య. వస్తువులు చెప్పు, ఆఫ్ లైన్ ట్యూటర్, హెల్ప్, ఇంగ్లీష్, లేదా మీకు ఎలా అనిపిస్తుందో చెప్పండి. ఆపడానికి మైక్ ఆపు అనండి.','Hi, Chanakya Daily. Say offline tutor, find objects, help, or Telugu. Say stop listening to finish.'))
}
function answerNow(s){
 prevLine=s;voiceTurn=false;loop=access
 $('spoken').textContent=s
 speak(s)
}
function noSpeech(code){
 if(!access)return false
 recording=null;active=null;clearTimeout(watch)
 if([6,7].includes(code)&&misses++<1)answerNow(tr('వినిపించలేదు. మళ్ళీ చెప్పండి లేదా హెల్ప్ అనండి.','I missed that. Say help or try again.'))
 else endSession(code===9?tr('మైక్ అనుమతి లేదు.','Microphone permission is missing.'):tr('మైక్ ఆగింది. మళ్లీ మొదలు పెట్టడానికి చాణక్య డైలీ తెరవండి.','Listening stopped. Reopen Chanakya Daily to retry. Check microphone access and speech settings.'))
 return true
}
function moveTo(k){
 navByVoice=true
 try{go(k)}finally{navByVoice=false}
}
function listCommands(){
 return tr('కెమెరా కోసం వస్తువులు చెప్పు అనండి. వేగం తగ్గించడానికి నెమ్మదిగా అనండి. హోమ్, కోచ్, ఫోకస్, లేదా ప్రోగ్రెస్ తెరువు అనండి. టైమర్ కోసం ఐదు నిమిషాల టైమర్ అనండి. బాధ లేదా కోపం ఉంటే చెప్పండి. ఇతర కమాండ్ల కోసం ఇంకా అనండి.','Say planner help for lists and daily briefing, offline tutor for study questions, find objects for the camera, or slow down. Say open Home, Coach, Focus, Life or Progress. Try five minute timer, I feel lonely, or I am angry. Say more for more commands.')
}
function routeSpeech(input){
 if(/hurt myself|\bkill\b|suicid|చంప|చావాలి|చనిపోవా|ఆత్మహత్య|చచ్చిపో|harm myself|kottali|chachipo|kodatha|champ/i.test(input)){stage='';proposed=null;return false}
 misses=0
 const t=input.toLowerCase().trim().replace(/[!?।.]+$/g,'').replace(/^(hey chanakya|hi chanakya|చాణక్య)\s+/,'')
 if(/^(stop listening|stop talking|stop|exit|mic off|ఆపు|ఆపండి|మైక్ ఆపు|వినడం ఆపు|స్టాప్)$/.test(t)){endSession(tr('మైక్ ఆఫ్.','Microphone off.'));return true}
 if(dailyRoute(t,input)||oneCommand(t)||plusRoute(t))return true
 if(!access)return false
 if(follow&&!/^(yes|no|ok|okay|confirm|avunu|sare|అవును|సరే|ఓకే|ఎస్|చేయి|స్టార్ట్|వద్దు|లేదు|repeat|మళ్ళీ|మళ్లీ)$/.test(t))follow=null
 const reply=(a,b)=>{answerNow(tr(a,b));return true}
 if(/^(repeat|again|మళ్లీ|మళ్ళీ|మళ్ళీ చెప్పు|మళ్లీ చెప్పు|రిపీట్)$/.test(t)){answerNow(prevLine);return true}
 if(/^(english|switch to english|ఇంగ్లీష్|ఇంగ్లీషు|తెలుగు|తెలుగులో|telugu|switch to telugu)$/.test(t)){
  lang.value=/తెలుగు|telugu/.test(t)?'te-IN':'en-IN';localStorage.setItem('cv.lang',lang.value)
  return reply('తెలుగులో మాట్లాడుదాం. హెల్ప్ అనండి.','English selected. Say help for commands.')
 }
 if(/^(help|commands|menu|హెల్ప్|సహాయం|కమాండ్స్)$/.test(t)){answerNow(listCommands());return true}
 if(/^(more|more help|ఇంకా|మోర్)$/.test(t))return reply('టైం, మిగిలిన సమయం, ఖర్చు, రిమైండర్, డైలీ చెక్ ఇన్, నిర్ణయం, మళ్ళీ చెప్పు, లేదా మైక్ ఆపు అనండి. అలవాట్ల కోసం ఆప్షన్స్ అనండి.','Try time, time left, record an expense, set a reminder, daily check in, help me decide, repeat or stop listening. Say options for goals and habits.')
 if(/^(manual mode|మాన్యువల్ మోడ్)$/.test(t)){Phone.hands(false);endSession(tr('ఆటో వాయిస్ ఆఫ్.','Voice launch turned off.'));return true}
 if(/^(cancel|రద్దు|కాన్సిల్|క్యాన్సిల్)$/.test(t)){stage='';resetTalk();return reply('సరే. రద్దు చేశాను.','Cancelled. What next?')}
 if(/^(read goal|my goal|నా లక్ష్యం|నా గోల్)$/.test(t)){
  if(!data.goal)return reply('లక్ష్యం లేదు. గోల్ సెట్ అని చెప్పండి.','No goal yet. Say set goal.')
  return reply('మీ లక్ష్యం '+data.goal,'Your goal is '+data.goal)
 }
 if(/^(weekly report|week report|వారం రిపోర్ట్|వీక్లీ రిపోర్ట్)$/.test(t)){
  render()
  const a=Object.values(data.days),sum=i=>a.reduce((n,v)=>n+Number(v[i]),0)
  return reply('గత ఏడు రోజుల్లో '+sum(0)+' నిమిషాలు చదివారు. ఖర్చు '+sum(2).toFixed(2)+' రూపాయలు.','In the last seven days, '+sum(0)+' study minutes and '+sum(2).toFixed(2)+' rupees spent.')
 }
 if(/^(set goal|change goal|గోల్ సెట్|లక్ష్యం పెట్టు)$/.test(t)){
  resetTalk();stage='goal';return reply('మీ లక్ష్యం చెప్పండి. ప్రైవేట్ వివరాలు వద్దు.','Say your goal. Avoid sensitive details.')
 }
 if(/^(log sleep|sleep hours|నిద్ర|స్లీప్)$/.test(t)){
  resetTalk();stage='sleep';return reply('నిన్న ఎన్ని గంటలు నిద్రపోయారు?','How many hours did you sleep?')
 }
 if(/^(habits|హాబిట్స్|అలవాట్లు)$/.test(t)){
  resetTalk();stage='habit';return reply('ఒకటి, స్పందించే ముందు ఆగాను. రెండు, బడ్జెట్ పాటించాను. మూడు, పని పూర్తి చేశాను. ఒక సంఖ్య చెప్పండి.','One, paused before reacting. Two, kept to budget. Three, completed a task. Say a number to log it.')
 }
 if(/^(stop breathing|end breathing|శ్వాస ఆపు)$/.test(t)&&timer){$('pause').click();return reply('శ్వాస వ్యాయామం ఆపాను.','Breathing exercise stopped.')}
 if(/^(where is help|options|ఆప్షన్స్|వివరాలు)$/.test(t))return reply('గోల్ సెట్, నా గోల్, అలవాట్లు, నిద్ర, వీక్లీ రిపోర్ట్, ఫ్రెండ్, లేదా మెంటర్ అనండి.','Say set goal, read goal, habits, log sleep, weekly report, friend, mentor or listener.')
 if(/^(saveGoal|saveSleep|saveHabit)/.test(stage)){
  const op=stage;stage=''
  if(/^(yes|అవును|సరే|ఎస్)$/.test(t)){
   if(op==='saveGoal'){$('goal').value=proposed;data.goal=proposed;render()}
   else {if(op==='saveSleep')$('sleepHours').value=proposed;else{checks[proposed].checked=true;pace()}$('logDay').click()}
   proposed=null
   return reply('నమోదు చేశాను.','Recorded.')
  }
  proposed=null
  if(/^(no|వద్దు|లేదు)$/.test(t))return reply('నమోదు చేయలేదు.','Not recorded.')
 }
 if(stage==='goal'&&!/hurt|kill|suicid|చంప|చావ|ఆత్మహత్య|కోప/.test(t)){
  proposed=input.slice(0,100);stage='saveGoal'
  return reply('మీ లక్ష్యం '+proposed+'. నమోదు చేయనా?', 'Your goal is '+proposed+'. Confirm?')
 }
 if(stage==='sleep'||stage==='habit'){
  const numbers={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'ఒకటి':1,'రెండు':2,'మూడు':3,'నాలుగు':4,'ఐదు':5,'ఆరు':6,'ఏడు':7,'ఎనిమిది':8,'తొమ్మిది':9,'పది':10}
  const val=t.split(' ')[0],n=Object.hasOwn(numbers,val)?numbers[val]:Number(val)
  if(stage==='sleep'&&Number.isFinite(n)&&n>=0&&n<=24&&Number.isInteger(n*2)){
   proposed=n;stage='saveSleep';return reply(n+' గంటలు నమోదు చేయనా?','Log '+n+' hours of sleep?')
  }
  if(stage==='habit'&&[1,2,3].includes(n)){
   proposed=n-1;stage='saveHabit';return reply(n+' వ అలవాటు నమోదు చేయనా?','Mark habit '+n+' complete?')
  }
  stage=''
 }
 if(/^(where am i|where am i now|నేను ఎక్కడ ఉన్నాను|ఏ పేజీ)$/.test(t)){
  const k=places.find(x=>!$(x).hidden);return reply('మీరు '+k+' పేజీలో ఉన్నారు.','You are on '+k)
 }
 if(/^(what time is it|time|current time|టైం|సమయం|టైమ్|ఎంత టైం)$/.test(t)){answerNow(new Date().toLocaleTimeString(te()?'te-IN':'en-IN',{hour:'numeric',minute:'2-digit'}));return true}
 if(/^(time left|how much time is left|timer status|మిగిలిన సమయం|ఎంత సమయం ఉంది)$/.test(t)){
  const m=Math.floor(left/60),s=left%60
  if(!until&&left===duration*60)return reply('టైమర్ మొదలవలేదు.','No timer started.')
  return reply(m+' నిమిషాలు '+s+' సెకన్లు మిగిలాయి.',m+' minutes '+s+' seconds remaining.'+(!until?' Paused.':''))
 }
 const maps=[/^(open |go to )?home$|^హోమ్( తెరువు)?$/, /^(open |go to )?coach$|^కోచ్( తెరువు)?$/, /^(open |go to )?focus$|^ఫోకస్( తెరువు)?$/, /^(open |go to )?life$|^లైఫ్( తెరువు)?$/, /^(open |go to )progress$|^ప్రోగ్రెస్ తెరువు$/]
 const ix=maps.findIndex(r=>r.test(t))
 if(ix>=0){stage='';resetTalk();moveTo(places[ix]);return reply(['హోమ్. ఏం కావాలో చెప్పండి.','కోచ్. ఎలా అనిపిస్తోంది?','ఫోకస్. ఎన్ని నిమిషాల టైమర్ కావాలి?','లైఫ్. డైలీ చెక్ ఇన్ లేదా నిర్ణయం అనండి.','ప్రోగ్రెస్. రిపోర్ట్ అనండి.'][ix],['Home. How can I help?','Coach. How are you feeling?','Focus. Say five minute timer.','Life. Say daily check in or help me decide.','Progress. Say report to hear your summary.'][ix])}
 if(/^(daily check[ -]?in|check in|చెక్ ఇన్|డైలీ చెక్ ఇన్)$/.test(t)){
  moveTo('Life');resetTalk();stage='mood';return reply('ప్రశాంతం, బాధ, కోపం, భయం, లేదా ఒంటరిగా అని చెప్పండి.','How are you feeling? Calm, low, angry, worried or lonely?')
 }
 if(/^(help me decide|decision help|నిర్ణయం|డెసిషన్)$/.test(t)){
  moveTo('Life');resetTalk();stage='decide';return reply('ఖర్చు, మెసేజ్, లేదా ఉద్యోగం గురించి నిర్ణయమా?','Is this about spending, messaging or a career decision?')
 }
 if(/^(friend|mentor|discipline|listener|ఫ్రెండ్|మెంటర్|లిసనర్|డిసిప్లిన్)( mode| మోడ్)?$/.test(t)){
  const i=[/friend|ఫ్రెండ్/,/mentor|మెంటర్/,/discipline|డిసిప్లిన్/,/listener|లిసనర్/].findIndex(r=>r.test(t))
  moveTo('Coach');$('persona').selectedIndex=i;modeIntro()
  return reply(['ఫ్రెండ్','మెంటర్','డిసిప్లిన్','లిసనర్'][i]+' మోడ్. చెప్పండి.',person()+' mode. Go ahead.')
 }
 if(stage==='mood'){
  const i=[/calm|ప్రశాంత/,/low|sad|బాధ/,/angry|anger|కోప/,/worr|భయ/,/lonely|ఒంటరి/].findIndex(r=>r.test(t))
  if(i<0){stage='';return false}
  const m=Object.keys(moodMap)[i];stage='log'+m
  return reply('ఈ మూడ్ చెక్ ఇన్ నమోదు చేయనా? అవును లేదా వద్దు అనండి.', 'Log '+m+' for today? Say yes or no.')
 }
 if(stage.startsWith('log')){
  const m=stage.slice(3);stage=''
  if(/^(yes|అవును|సరే|ఎస్)$/.test(t)){markMood(m);$('logDay').click();return reply('నమోదు చేశాను. మాట్లాడాలనుకుంటే చెప్పండి.','Check-in logged. You can tell me more.')}
  if(/^(no|లేదు|వద్దు)$/.test(t))return reply('నమోదు చేయలేదు.','Not logged.')
 }
 if(stage==='decide'){
  stage=''
  if(/message|messag|మెసేజ్/.test(t))return reply('వారు మాట్లాడవద్దంటే గౌరవించండి. ఇప్పుడు పంపకుండా మీ ఆలోచన రాసుకోండి.','If they asked for space, respect that. Draft privately and pause before deciding.')
  if(/spend|money|ఖర్చు/.test(t))return reply('అవసరం లేకపోతే ఒక రోజు ఆగండి. బడ్జెట్ కోసం రిపోర్ట్ అనండి.','If optional, wait a day. Say report to hear your budget.')
  if(/career|job|ఉద్యోగం/.test(t))return reply('మీ లక్ష్యానికి దగ్గర చేసే చిన్న అడుగు ఏమిటి?','What small reversible step would move you toward your goal?')
 }
 return false
}
$('beginVoice').onclick=()=>{if(launchPref)voiceLaunch();else if(confirm('Listen after replies for up to 10 minutes and on future launches? Android speech services may send audio to the cloud. Say manual mode to disable.'))Phone.hands(true)}
$('auto').onclick=()=>{if(launchPref){stopVoice();Phone.hands(false)}else $('beginVoice').click()}
$('halt').onclick=()=>endSession(tr('మైక్ ఆఫ్.','Microphone off.'))
lang.value=localStorage.getItem('cv.lang')||'te-IN'
lang.onchange=()=>localStorage.setItem('cv.lang',lang.value)
window.isHandsFree=()=>access
window.voiceNavigation=()=>navByVoice
window.endAccess=finishVoice
window.chime=(kind='timer')=>{
 if(!access||document.hidden)return
 if(utter){setTimeout(()=>window.chime(kind),1000);return}
 active?.abort();active=null;clearTimeout(watch)
 answerNow(kind==='timer'?tr('టైమర్ పూర్తైంది.','Timer finished.'):kind==='pause'?tr('ఒక నిమిషం పూర్తైంది. ఇప్పుడు ఎలా ఉంది?','One minute completed. How are you feeling?'):tr('మీ రిమైండర్ సమయం అయింది.','It is time for your check-in.'))
}
