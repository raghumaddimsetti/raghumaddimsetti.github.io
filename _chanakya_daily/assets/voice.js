const wakeButton=$('wake')
let awaitingCommand=false,armed=false,waiting=false,expiry=0
const wakePattern=/^(?:hi|hey|hello|హాయ్|హాయి|హే|హలో|హై)[\s,!.]*(?:cha+na+k(?:ya+|ia|iya)|చాణక్యా?|చానక్యా?)(?=$|[\s,.!?।])/iu
function disarm(){
 awaitingCommand=false;clearTimeout(expiry);armed=false;waiting=false
 wakeButton.textContent='Enable “Hi Chanakya”';wakeButton.setAttribute('aria-pressed','false')
}
function standby(){
 if(!armed||document.hidden)return stopVoice()
 clearTimeout(watch);active=null;waiting=true;voiceTurn=false
 voice.textContent='■ Stop';state.textContent='Wake mode · restarting mic…'
 watch=setTimeout(listen,500)
}
wakeButton.onclick=()=>{
 if(armed)return stopVoice()
 stopVoice()
 if(!confirm('For up to 10 minutes while Coach is visible, the microphone will listen for Hi Chanakya. Your browser may send all nearby speech, including before the phrase, to its speech provider. Replies play aloud. Tap Stop or leave Coach to end. Enable?'))return
 allowed=true;armed=waiting=true;loop=$('loop').checked
 wakeButton.textContent='■ Stop wake mode';wakeButton.setAttribute('aria-pressed','true')
 expiry=setTimeout(()=>{stopVoice();state.textContent='Wake session ended · mic off'},600000)
 listen()
}
function processSpeech(text){
 if(routeSpeech(text)||localQuestion(text)||cloudTurn(text))return
 if(access){
  text=text.replace(/^(five|twenty five|ten|fifteen|ఐదు|పది|పదిహేను|ఇరవై ఐదు) (?=minutes?|నిమిష)/i,(s,n)=>({'five':5,'ten':10,'fifteen':15,'twenty five':25,'ఐదు':5,'పది':10,'పదిహేను':15,'ఇరవై ఐదు':25}[n.toLowerCase()]+' '))
 }
 if(/^(stop listening|stop talking|stop|ఆపు|వినడం ఆపు)[.!?]*$/i.test(text)){stopVoice();return}
 if(armed&&waiting){
  const match=text.match(wakePattern)
  if(!match)return standby()
  waiting=false
  text=text.slice(match[0].length).replace(/^[\s,.!?।]+/,'')
  if(!text){
   awaitingCommand=true;voiceTurn=true
   say(lang.value==='te-IN'?'చెప్పు, వింటున్నాను. ఎలా సహాయం చేయాలి?':'Hi! I am listening. How can I help?')
   return
  }
 }
 if(!text)return armed?standby():stopVoice()
 voiceTurn=true;state.textContent='Thinking · mic off';voice.className='primary';send(text)
}
const voice=$('voice'),state=$('status'),lang=$('lang')
let active=null,utter=null,follow=null,voiceTurn=false,allowed=false,loop=false,watch=0
function stopVoice(){
 window.endAccess?.();window.resetPlus?.()
 disarm()
 clearTimeout(watch);loop=false;voiceTurn=false
 const r=active;active=null;r?.abort();utter=null;nativeSpeak.cancel()
 state.textContent='Mic off';voice.textContent='● Talk';voice.className='primary'
}
function speak(text){
 ring("Speaking")
 if(!window.Phone){stopVoice();state.textContent='Voice output unavailable. Read the reply below.';return}
 nativeSpeak.cancel()
 const u=utter={text}
 u.lang=/[ఀ-౿]/.test(text)?'te-IN':/[ऀ-ॿ]/.test(text)?'hi-IN':/[஀-௿]/.test(text)?'ta-IN':/[ಀ-೿]/.test(text)?'kn-IN':(window.extraVoice?.(text)||'en-IN')
 const chosen=nativeSpeak.getVoices().find(v=>v.voiceURI===$('speaker').value&&v.lang.slice(0,2)===u.lang.slice(0,2))||nativeSpeak.getVoices().find(v=>v.lang===u.lang)
 if(chosen)u.voice=chosen
 state.textContent='Speaking · mic off';voice.textContent='■ Stop'
 u.onend=()=>{if(utter!==u)return;utter=null;if((access||loop||(armed&&!waiting&&(awaitingCommand||follow)))&&!document.hidden){state.textContent='Next turn…';awaitingCommand=false;watch=setTimeout(listen,650)}else {ring('Ready');voice.textContent='● Talk';state.textContent='Mic off'}}
 u.onerror=()=>{if(utter===u){stopVoice();state.textContent='Voice unavailable. Check phone speech settings.'}}
 nativeSpeak.speak(u)
}
function listen(){
 if(document.hidden||active)return
 const R=PhoneSpeech
 if(!R){stopVoice();state.textContent='Speech input unavailable. Use keyboard mic and Send.';return}
 if(!allowed&&!confirm('Android may send speech to its voice service. Replies play aloud. Conversation mode reopens the microphone after each reply until you stop or leave. Continue?')){stopVoice();return}
 allowed=true
 ring("Listening");const r=active=new R()
 r.lang=lang.value;r.continuous=false;r.interimResults=false
 state.textContent=waiting?'Mic on · say “Hi Chanakya”':'Listening…';voice.textContent='■ Stop';voice.className='live'
 const fail=()=>{if(r===active){if(access){r.abort();noSpeech(6);return}stopVoice();state.textContent='Mic stopped. Check permission and connection or type below.'}}
 r.onerror=e=>{fail()}
 r.onend=()=>{if(active===r){stopVoice()}}
 r.onresult=e=>{
  if(active!==r)return
  active=null;clearTimeout(watch);r.stop()
  const text=e.results[0][0].transcript.trim()
  processSpeech(text)
 }
 try{r.start();watch=setTimeout(()=>{if(active!==r)return;fail()},18000)}catch{fail()}
}
voice.onclick=()=>{if(armed||active||utter||loop||voiceTurn)return stopVoice();loop=$('loop').checked;listen()}
$('loop').onchange=()=>{if(!$('loop').checked)loop=false}
$('talk').onclick=()=>{go('Coach');voice.click()}
$('mic').onclick=()=>{scrollTo(0,0);voice.click()}
$('read').onclick=()=>{stopVoice();speak(last)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()})
function replyVoice(t){
 if(!voiceTurn)return
 if(access){prevLine=t;$('spoken').textContent=t}
 voiceTurn=false
 if(!document.hidden)speak(t)
}
function command(raw){
 const t=raw.toLowerCase().replace(/[!?।,]/g,'').replace(/\.$/,'').replace(/^((hey )?chanakya|చాణక్య|bro)\s*/,'').trim()
 const num=t.match(/\d+(?:\.\d+)?/),n=num?Number(num[0]):null
 const answer=(te,en)=>{say(lang.value==='te-IN'?te:en);return true}
 const yes=/^(yes|ok|okay|confirm|avunu|sare|అవును|సరే|ఓకే|ఎస్|చేయి|స్టార్ట్)$/.test(t)
 const no=/^(no|cancel|vaddu|లేదు|వద్దు|క్యాన్సిల్)$/.test(t)
 const pending=follow;follow=null
 if(pending&&pending.exp>Date.now()&&yes)return pending.run()
 if(no)return answer('సరే. ఏ మార్పూ చేయలేదు.','Okay, nothing changed.')
 function ask(te,en,run){follow={run,exp:Date.now()+60000};return answer(te,en)}
 if(/help|హెల్ప్|commands|ఏం చేయగలవు/.test(t))return answer('కోపంగా ఉంది, ఖర్చు నమోదు చేయి, లేదా పాతిక నిమిషాల టైమర్ పెట్టు అని అడుగు.','Try I am angry, record 100 rupees, start a 25 minute timer, or how is my day going?')
 if(/^(hi|hello|హాయ్|హలో)$/.test(t))return answer('చెప్పు, ఇప్పుడెలా ఉన్నావు?','I am here. How are you feeling?')
 if(/progress|summary|today.*(study|spent)|how much|report|ప్రోగ్రెస్|రిపోర్ట్|ఎంత ఖర్చు|ఎంత చదివా|ఎంత మిగిలి/.test(t)){
  render()
  let left=data.limit?(data.limit-data.spent).toFixed(2):null
  return answer('ఈ రోజు '+data.minutes+' నిమిషాలు చదివావు. ఖర్చు '+data.spent.toFixed(2)+' రూపాయలు.'+(left===null?'':left<0?' బడ్జెట్ '+Math.abs(left)+' రూపాయలు దాటింది.':' ఇంకా '+left+' రూపాయలు ఉన్నాయి.'),'Today you studied '+data.minutes+' minutes and spent '+data.spent.toFixed(2)+' rupees.'+(left===null?'':left<0?' Over budget by '+Math.abs(left):' Remaining budget '+left))
 }
 if(/pause timer|pause focus|టైమర్ ఆపు|టైమర్ పాజ్/.test(t)){if(until)$('start').click();return answer('టైమర్ ఆగింది.','Timer stopped.')}
 if(/resume|కొనసాగించు/.test(t)&&left<duration*60){if(!until)$('start').click();return answer('మళ్ళీ మొదలైంది.','Timer resumed.')}
 if(/remind|రిమైండర్/.test(t)){
  const m=t.match(/(?:^|\s)(\d{1,2})(?:[:.](\d\d))?\s*([ap])\.?\s*m\b/)
  if(!m||+m[1]<1||+m[1]>12||+m[2]>59)return answer('రోజూ గుర్తు చేయడానికి సమయం 7 PM లాగా టైప్ చెయ్యి.','For a daily check-in, say remind me at 7 PM.')
  const time=String(+m[1]%12+(m[3]==='p'?12:0)).padStart(2,'0')+':'+(m[2]||'00')
  return ask('రోజూ '+time+' కి యాప్ తెరిచి ఉంటే గుర్తు చేయనా?','Daily check-in at '+time+' while the app is active. Confirm?',()=>{$('when').value=time;$('alarm').requestSubmit();return answer('రిమైండర్ పెట్టాను.','Reminder set.')})
 }
 if(/spent|record|expense|kharch|ఖర్చు|బజెట్|బడ్జెట్|budget/.test(t)&&n!==null&&!/want|buy|should|కొనాలి|చేయాలా/.test(t)){
  if(n<=0||n>10000000||!/^\d+(\.\d{1,2})?$/.test(num[0])||t.match(/\d+(\.\d+)?/g).length!==1||/-\s*\d/.test(t))return answer('ఒక మొత్తం మాత్రమే చెప్పు.','Please give one positive amount.')
  let limit=/budget|బడ్జెట్|బజెట్/.test(t)
  return ask(n+' రూపాయలు '+(limit?'రోజువారీ బడ్జెట్ గా పెట్టనా?':'ఖర్చుగా నమోదు చేయనా?')+' అవును లేదా వద్దు అని చెప్పు.',(limit?'Set daily budget to ':'Record an expense of ')+n+' rupees? Say yes or no.',()=>{
   if(limit){data.limit=$('limit').value=String(n);render()}else add('spent',n)
   return answer('నమోదు చేశాను. ఈ రోజు ఖర్చు '+data.spent.toFixed(2)+' రూపాయలు.','Done. Today you spent '+data.spent.toFixed(2)+' rupees.')
  })
 }
 function focus(minutes){
  if(until||left!==duration*60)return answer('ఇప్పటికే టైమర్ ఉంది. ఫోకస్ పేజీ చూడండి.','You have an existing session. Check Focus.')
  duration=minutes;resetTime();$('start').click();loop=false
  return answer(minutes+' నిమిషాల టైమర్ మొదలైంది. ఫోకస్ పేజీలో చూడొచ్చు.',minutes+' minute timer started. Check the Focus tab.')
 }
 if(/timer|టైమర్|focus.*min|నిమిష.*చద/.test(t)){
  let mins=n??(/పాతిక|twenty five/.test(t)?25:null)
  if(!Number.isInteger(mins)||mins<1||mins>120||/hour|second|గంట|సెక/.test(t))return answer('ఒకటి నుంచి నూట ఇరవై నిమిషాల వరకు చెప్పు.','Say a timer length from 1 to 120 minutes.')
  return focus(mins)
 }
 function calm(){loop=false;if(!timer)$('pause').click();const result=answer('ఒక నిమిషం ఆగుదాం. నెమ్మదిగా ఊపిరి తీసుకో.','Take a minute. Breathe slowly and comfortably.');if(!utter&&!access)go('Home');return result}
 if(/breath|calm me|శ్వాస|ఊపిరి/.test(t))return calm()
 if((topic==='Anger'||topic==='Urges')&&/^(?:[0-9]|10|eight|nine|ten|ఎనిమిది|తొమ్మిది|పది)$/.test(t)){
  if(topic==='Anger'&&(n===null||n>=8))return ask('ఇప్పుడు వాళ్ళ దగ్గరికి వెళ్ళకు. నమ్మకమైన వ్యక్తికి కాల్ చెయ్యి. వెంటనే ప్రమాదం ఉంటే 112 కి కాల్ చెయ్యి. ఒక నిమిషం శ్వాస వ్యాయామం చేద్దామా?','Keep your distance and call someone you trust. For immediate danger in India call 112. Start a breathing pause?',calm)
  return ask('సరే. ఇప్పుడు ఒక నిమిషం ఆగి శ్వాస మీద దృష్టి పెడదామా?','Shall we start a one minute breathing pause?',calm)
 }
 if(/angry|anger|kopam|కోప|revenge|ప్రతీకార/.test(t)){
  topic='Anger';return answer('ఇప్పుడే మెసేజ్ పంపకు. కొంచెం దూరంగా వెళ్ళి కూర్చో. నీ కోపం ఒకటి నుంచి పది వరకు ఎంత?','Hold off on replying. Step away for now. How strong is your anger from one to ten?')
 }
 if(/urge|lust|కోరిక|కామం/.test(t)){topic='Urges';return answer('కోరిక రావడం సహజం. దాన్ని పెంచే విషయం నుంచి కాస్త దూరంగా వెళ్ళు. తీవ్రత ఒకటి నుంచి పది వరకు ఎంత?','An urge is normal. Step away from the trigger. How strong is it from one to ten?')}
 if(/message|block|మిస్ అవు|మెసేజ్|బ్లాక్/.test(t)){topic='Attachment';return ask('వాళ్ళు సంప్రదించవద్దంటే ఆ నిర్ణయాన్ని గౌరవించు. పంపకుండా నీ భావాలు రాసుకో. ఒక నిమిషం ఆగుదామా?','Respect their wish for space. Write your feelings privately without sending. Take a minute to pause?',calm)}
 if(/టెన్షన్|భయం|tension|worried|overthink/.test(t)){topic='Worry';return ask('ఇప్పుడు నీ చేతిలో ఉన్న ఒక చిన్న పని ఎంచుకో. ముందు ఒక్క నిమిషం శ్వాసపై దృష్టి పెడదామా?','Choose one thing you can control. Would you like a minute to breathe first?',calm)}
 if(/study|చదవ|చదువు|focus|చదవాలి|ఫోకస్/.test(t)){topic='Focus';return ask('చిన్న పనితో మొదలుపెడదాం. ఐదు నిమిషాల టైమర్ పెట్టనా?','Start with one small task. Shall I start a five minute timer?',()=>focus(5))}
 if(/buy|కొనాలి|spend|ఖర్చు/.test(t)){topic='Money';return answer('ఇది ఇప్పుడే అవసరమా? అవసరం లేకపోతే రేపు నిర్ణయించుకో. ఈ రోజు ఖర్చు '+data.spent.toFixed(2)+' రూపాయలు.','Is this essential today? If optional, wait a day. You have spent '+data.spent.toFixed(2)+' rupees today.')}
 return false
}
window.addEventListener('pagehide',stopVoice);window.stopMic=stopVoice;window.onReply=replyVoice
