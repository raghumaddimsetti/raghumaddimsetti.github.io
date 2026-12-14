let pendingPlus=null,afterSpeech=null,cloudReady=false,cloudMode=false,cloudHistory=[],pages=[],idx=0,busyPlus=false
function paired(ok){cloudReady=ok;cloudMode=false;cloudHistory=[];$('serverStatus').textContent=ok?'Server configured · say AI chat to opt in':'Guided mode · no server'}
function ring(s){$('orb').dataset.state=s;$('phase').textContent=s}
function resetPlus(){
 window.localOff?.()
 pendingPlus=null;afterSpeech=null;cloudMode=false;cloudHistory=[];pages=[];idx=0;busyPlus=false
 $('mode').textContent='GUIDED'
 if(window.Phone?.feature)Phone.feature('cancel','',false)
 ring('Ready')
}
function act(task,value=''){
 busyPlus=true;ring('Working')
 Phone.feature(task,value,te())
}
function photo(mode){
 afterSpeech=()=>act(mode)
 answerNow(tr('ఫోన్ నిలువుగా పట్టుకోండి. రెండు సెకన్లలో ఫోటో తీస్తాను.','Hold the phone upright and steady. Capturing in two seconds.'))
}
function cameraGranted(mode){
 if(launchPref&&!access){access=true;allowed=true;$('halt').hidden=false;$('beginVoice').hidden=true;deadline=setTimeout(()=>endSession('Mic off'),600000)}
 photo(mode)
}
function readPart(){
 answerNow(tr('భాగం ','Part ')+(idx+1)+' / '+pages.length+'. '+pages[idx]+(idx+1<pages.length?tr(' తర్వాతి భాగం కోసం నెక్స్ట్ అనండి.',' Say next for more.'):''))
}
function plusResult(type,text){
 busyPlus=false
 if(typeof text!=='string'||text.trim()==='')text='No result.'
 if(type==='error'){localOff();cloudMode=false;cloudHistory=[];$('mode').textContent='GUIDED'}
 if(type==='read'){
  pages=text.match(/[\s\S]{1,330}(?:\s|$)|[\s\S]{1,330}/g)||[text];idx=0;readPart();return
 }
 if(type==='chat'||type==='local'){
  if(type==='chat')cloudHistory.push({role:'assistant',text:text.slice(0,700)});cloudHistory=cloudHistory.slice(-6)
  say(text)
 }
 answerNow(text.slice(0,1400))
}
function confirmPlus(action,msg){
 pendingPlus={action,expires:Date.now()+45000};follow=null;stage='';answerNow(msg);return true
}
function plusRoute(t){
 const respond=s=>{answerNow(s);return true}
 if(pendingPlus){
  const {action,expires}=pendingPlus
  if(/^(repeat|మళ్ళీ|మళ్లీ|రిపీట్)$/.test(t))return respond(prevLine)
  pendingPlus=null
  if(/^(yes|confirm|అవును|సరే|ఎస్)$/.test(t)){
   if(Date.now()>expires)return respond('Confirmation expired. Try again.')
   action();return true
  }
  if(/^(no|cancel|వద్దు|లేదు|రద్దు)$/.test(t))return respond(tr('రద్దు చేశాను.','Cancelled.'))
 }
 if(/^(open chatgpt|open chat gpt|చాట్ జిపిటి తెరువు|చాట్ జీపీటీ తెరువు)$/.test(t))return confirmPlus(()=>act('external'),tr('చాట్ జీపిటీ తెరవనా? మీ చాట్ పంపను.','Open ChatGPT separately? Your conversation will not be transferred.'))
 if(/^(vision help|camera help|కెమెరా హెల్ప్|విజన్ హెల్ప్)$/.test(t))return respond(tr('డాక్యుమెంట్ చదువు, రంగు చెప్పు, బ్యాటరీ, మ్యాప్స్ లేదా డయల్ అని చెప్పండి.','Say read document, what colour, battery, open maps or dial followed by digits. Describe scene requires a private AI server.'))
 if(/^(battery|battery status|battery level|battery percentage|బ్యాటరీ|బ్యాటరీ ఎంత|బ్యాటరీ ఎంత ఉంది)$/.test(t)){act('battery');return true}
 if(/^(read (a |this |the )?(document|page|text)|scan text|డాక్యుమెంట్ చదువు|చదువు డాక్యుమెంట్|ఈ పేజీ చదువు|టెక్స్ట్ చదువు)$/.test(t)){
  pages=[];photo('read');return true
 }
 if(/^(what colou?r( is (this|it))?|colou?r|రంగు|రంగు చెప్పు|ఏ రంగు)$/.test(t)){photo('colour');return true}
 if(/^(next|previous|next page|previous page|నెక్స్ట్|తర్వాత|ముందు భాగం)$/.test(t)){
  if(!pages.length)return respond('Read a document first.')
  const j=idx+(/previous|ముందు/.test(t)?-1:1)
  if(!pages[j])return respond('No more parts in that direction.')
  idx=j;readPart();return true
 }
 if(/^(open maps|where am i on the map|మ్యాప్స్|మ్యాప్స్ తెరువు)$/.test(t))return confirmPlus(()=>act('maps'),tr('మ్యాప్స్ తెరవనా?','Open the maps app? Say yes or no.'))
 const number=t.match(/^(?:dial|call|డయల్|కాల్) ([0-9 -]+)$/)
 if(number){
  const digits=number[1].replace(/\D/g,'')
  if(digits.length<3||digits.length>15)return respond('Say dial followed by the number.')
  return confirmPlus(()=>act('dial',digits),tr('ఫోన్ డయలర్ తెరవనా? ','Open dialler for ')+digits.split('').join(' ')+tr(' కాల్ మీరే చేయాలి.','? You place the call.'))
 }
 if(/^(guided mode|stop ai|గైడెడ్ మోడ్|ఏఐ ఆపు)$/.test(t)){
  cloudHistory=[];cloudMode=false;$('mode').textContent='GUIDED';return respond(tr('ఏఐ చాట్ ఆఫ్.','AI chat off.'))
 }
 if(/^(ai chat|start ai|ఏఐ చాట్|ఎ ఐ చాట్|describe (the )?scene|what is in front of me|నా ముందు ఏముంది)$/.test(t)){
  if(!cloudReady)return respond(tr('ఏఐ సర్వర్ కనెక్ట్ కాలేదు. డాక్యుమెంట్ చదువు లేదా రంగు చెప్పు అనండి.','No private AI server configured. Read document and colour work locally.'))
  if(/scene|front|ముందు/.test(t))return confirmPlus(()=>photo('scene'),tr('ఒక ఫోటో మీ సర్వర్ మరియు ఓపెన్ ఏఐ కి పంపనా?','Send one photo to your server and OpenAI for a description?'))
  return confirmPlus(()=>{cloudMode=true;cloudHistory=[];$('mode').textContent='AI CHAT';answerNow(tr('చెప్పండి.','AI chat on. Go ahead.'))},tr('తర్వాతి సంభాషణ మీ సర్వర్ మరియు ఓపెన్ ఏఐ కి పంపనా? ఆపడానికి ఏఐ ఆపు అనండి.','Send subsequent conversation text to your server and OpenAI? Say stop AI to end.'))
 }
 return false
}
function cloudTurn(input){
 if(!cloudMode||!access||busyPlus||follow||stage||/hurt myself|kill|suicid|చంప|చావాలి|చనిపోవా|ఆత్మహత్య|చచ్చిపో|harm myself|kottali|chachipo|kodatha|champ|timer|టైమర్|expense|budget|remind|ఖర్చు|బడ్జెట్|రిమైండర్/i.test(input))return false
 const q=input.slice(0,600)
 say(q,true);cloudHistory.push({role:'user',text:q});cloudHistory=cloudHistory.slice(-5)
 act('chat',JSON.stringify({style:person(),turns:cloudHistory}));return true
}
$('pairAI').onclick=()=>{stopVoice();Phone.feature('pair','',false)}
for(const [id,task] of [['scanDoc','read'],['colour','colour'],['battery','battery']]){
 $(id).onclick=()=>{stopVoice();if(task==='battery')act(task);else photo(task)}
}
$('nextPart').onclick=()=>{if(!busyPlus)plusRoute('next')}
$('interrupt').onclick=()=>{if(access){stopVoice();voiceLaunch()}else stopVoice()}
