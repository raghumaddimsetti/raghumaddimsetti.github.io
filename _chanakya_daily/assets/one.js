let tutoring=false,previousLang='',localStarted=false
function localOff(){
 if(!tutoring)return
 tutoring=false;localStarted=false
 if(previousLang)lang.value=previousLang
 previousLang=''
 $('mode').textContent='GUIDED'
 Phone.feature('forgetLocal','',false)
}
function oneCommand(t){
 if(/^(offline tutor|offline ai|study tutor|ఆఫ్లైన్ ట్యూటర్|ఆఫ్లైన్ ఏఐ|ట్యూటర్|ఆఫ్ లైన్ ట్యూటర్)$/.test(t)){
  if(!access){answerNow('Start voice mode first. Then say offline tutor.');return true}
  if(tutoring){answerNow('Offline tutor is ready. Ask a short study question.');return true}
  return confirmPlus(()=>{
   previousLang=lang.value;lang.value='en-IN';cloudMode=false;cloudHistory=[];tutoring=true
   $('mode').textContent='OFFLINE TUTOR'
   answerNow('Ask a short study question in English. Answers can be wrong. Say stop tutor to return.')
  },tr('ఇంగ్లీష్ లో ఆఫ్ లైన్ ట్యూటర్ మొదలుపెట్టనా? మోడల్ ఫోన్ లో పని చేస్తుంది. వాయిస్ సేవలకు ఇంటర్నెట్ అవసరం కావచ్చు.','Start offline English tutor? The model runs on this phone. Android voice services may still use the internet.'))
 }
 if(/^(stop tutor|end tutor|stop offline|ట్యూటర్ ఆపు|guided mode|stop ai)$/.test(t)&&tutoring){
  localOff();answerNow(tr('ట్యూటర్ ఆగింది.','Tutor stopped. Back to guided mode.'));return true
 }
 if(/^(find objects|scan objects|object scan|what objects|వస్తువులు|వస్తువులు చెప్పు|వస్తువులు గుర్తించు|ఆబ్జెక్ట్స్)$/.test(t)){
  follow=null;stage='';pendingPlus=null;photo('objects');return true
 }
 if(/^(slow down|speak slower|నెమ్మదిగా|నెమ్మదిగా చెప్పు|normal speed|సాధారణ వేగం|faster|speak faster)$/.test(t)){
  const speed=/slow|నెమ్మది/.test(t)?'slow':/faster/.test(t)?'fast':'normal'
  Phone.feature('rate',speed,false);answerNow(tr('వేగం మార్చాను.','Speaking speed updated.'));return true
 }
 if(/^(open chatgpt|ai chat|start ai|english|telugu|switch to telugu|తెలుగు|ఏఐ చాట్)$/.test(t))localOff()
 return false
}
function localQuestion(input){
 if(!tutoring||!access||busyPlus||follow||stage)return false
 if(/hurt|suicid|kill|harm|revenge|angry|anger|sex|lonely|anxi|worr|sad|grief|depress|afraid|scared|alone|stress|kottali|chachipo|champ|kopam|టెన్షన్|బాధ|చంప|చావ|కోప|timer|budget|record|spent|remind|progress|report|pause|repeat|breath|calm|call|message|dial|bank|diagnos|medicine|dosage|emergency|danger/i.test(input)){localOff();return false}
 if(/[^\x20-\x7e]/.test(input)||input.length>250){answerNow('Use a shorter English question, or say stop tutor.');return true}
 say(input,true)
 if(!localStarted){localStarted=true;afterSpeech=()=>act('local',input);answerNow('Loading the model. This can take a moment.')}
 else act('local',input)
 return true
}
$('objectScan').onclick=()=>{stopVoice();photo('objects')}
$('tutorLaunch').onclick=()=>{
 if(!launchPref){$('beginVoice').click();return}
 stopVoice();voiceLaunch()
}
