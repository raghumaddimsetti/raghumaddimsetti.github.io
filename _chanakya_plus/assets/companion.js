// Guided conversations run locally. Only a user-written note may persist.
const noteKey='chanakya.support.note'
let feeling='',style='',turn=0,previous='',note=''
const issues=[
 ['loss',/break.?up|miss (her|him)|gurthu|gurtu|మిస్ అవు|గుర్తొ|విడిపోయ|relationship|block|బ్లాక్/i,'ఆ బంధం గురించి గుర్తొస్తోందా?','Aa bandham gurthostonda?','ఆ వ్యక్తితో మాట్లాడాలని అనిపిస్తోందా, లేక జరిగిన విషయం మళ్లీ గుర్తొస్తోందా?','Vallatho maatladalanipistonda, leka jarigina vishayam malli gurthostonda?','వాళ్ళు దూరం కోరితే గౌరవించు. పంపకుండా నీ మనసులో మాట ఒక కాగితం మీద రాసుకుందామా?','Vaallu space korithe respect cheyyi. Pampakunda nee manasulo maata paper meeda raasukundama?'],
 ['alone',/alone|lonely|ontari|ఒంటరి|ఎవరూ లే|evaru ler|ఎవరు లే/i,'ఒంటరిగా అనిపించడం కష్టమే.','Ontariga anipinchadam kashtame.','ఈ రోజు ఎప్పుడు ఆ ఫీలింగ్ ఎక్కువైంది?','Eeroju eppudu aa feeling ekkuvaindi?','నీకు నమ్మకం ఉన్న వ్యక్తిని కాసేపు మాట్లాడగలవా అని అడగగలవా?','Nammakam unna okarini kaasepu maatladagalava ani adagagalava?'],
 ['study',/exam|appsc|marks|చదవ|చదువు|పరీక్ష|study|chadav/i,'చదువు గురించి ఒత్తిడి అనిపిస్తోందా?','Chaduvu gurinchi pressure anipistonda?','మొదలు పెట్టడం కష్టంగా ఉందా, ఫలితం గురించి భయంగా ఉందా?','Start cheyadam kashtama, result gurinchi bhayama?','ఇవాళ ఒక్క ప్రశ్నతో మొదలుపెడదామా? కావాలంటే ఐదు నిమిషాల టైమర్ అడుగు.','Ivvala okka question tho start cheddama? Kavali ante 5 minutes timer adugu.'],
 ['anger',/angry|కోప|kopam|revenge|ప్రతీకార/i,'ఇప్పుడు కోపం బలంగా ఉన్నట్టుంది.','Ippudu kopam balanga unnattundi.','దూరంగా కూర్చోగలిగావా? ఏం జరిగింది?','Dooranga koorchogaligava? Em jarigindi?','ఇప్పుడు స్పందించకుండా కొంచెం దూరం వెళ్ళు. నెమ్మదిగా శ్వాస తీసుకుందామా?','Ippudu respond avvakunda dooram vellu. Slow ga breathe cheddama?'],
 ['low',/sad|hurt|badh|baadh|బాధ|ఏడుపు|cry|down|depress|upset|low|మనసు|బాలేదు|bagole|feel bad/i,'మనసు బరువుగా ఉన్నట్టుంది.','Manasu baruvuga unnattundi.','ఇందులో నిన్ను ఎక్కువగా బాధపెట్టింది ఏది?','Indulo ninnu ekkuva baadha pettindi enti?','ఒక్క నిమిషం ఆగి, ఇప్పుడు నీకు కావాల్సింది ఒక్క మాటలో చెప్పగలవా?','Oka nimisham aagi, ippudu neeku kavalsindi okka maatallo cheppagalava?'],
 ['worry',/worri|stress|tension|anxi|bhayam|bayam|ఒత్తిడి|భయం|టెన్షన్/i,'చాలా ఆలోచనలు వస్తున్నట్టున్నాయి.','Chaala alochanalu vastunnattunnayi.','మళ్ళీ మళ్ళీ వచ్చే ఆలోచన ఏది?','Malli malli vacche alochana enti?','జరిగిన విషయం ఒకటి, జరుగుతుందేమో అనిపిస్తున్న విషయం ఒకటి విడిగా చెబుదామా?','Jarigina vishayam okati, jaruguthundemo anipinche vishayam okati vidiga chebudaama?'],
 ['general',/$^/,'చెప్పు, వింటున్నాను.','Cheppu, vintunnanu.','ఈ రోజు జరిగిన దాంట్లో నీకు ముఖ్యమైనది ఏది?','Ivala jarigina daantlo neeku mukhyamainadi enti?','ఇప్పుడు నీ చేతిలో ఉన్న చిన్న పని ఏంటి?','Ippudu nee chethilo unna chinna pani enti?']
]
function resetTalk(){feeling='';style='';turn=0;previous='';follow=null;topic='';$('support').textContent='Choose what helps'}
function localNote(){
 try{note=localStorage.getItem(noteKey)||''}catch{}
 $('note').value=note;$('saved').textContent=note?'A note is saved on this browser.':'No saved note.'
}
localNote()
$('keep').onclick=()=>{try{localStorage.setItem(noteKey,$('note').value.trim());localNote()}catch{$('saved').textContent='Could not save note.'}}
$('forget').onclick=()=>{try{localStorage.removeItem(noteKey);note='';localNote();$('clear').click()}catch{$('saved').textContent='Could not remove note.'}}
$('continueNote').onclick=()=>{if(!note)return;resetTalk();style='listen';$('support').textContent='Listening';say('Last time you saved “'+note+'”. Ippudu daani gurinchi ela anipistondi?')}
function chooseSupport(s){
 style=s;turn=0;follow=null;$('support').textContent=s==='listen'?'Listening':'One small step'
}
function support(t){
 let te=/[ఀ-౿]/.test(t)||(voiceTurn&&lang.value==='te-IN')
 const line=(a,b)=>te?a:b
 const respond=x=>{say(x);return true}
 if(/^(new topic|start over|కొత్త విషయం)$/i.test(t)){resetTalk();return respond(line('సరే. ఏం మాట్లాడాలి?','Sare. Em maatladali?'))}
 let choice=/just listen|no advice|advice vad|vinu|విను|వింటే|సలహా వద్దు/i.test(t)?'listen':/next step|give advice|advice kav|సలహా|ఏం చేయాలి|em cheyali/i.test(t)?'step':''
 if(!choice&&/timer|టైమర్|remind|రిమైండర్|progress|ప్రోగ్రెస్|budget|బడ్జెట్|spent|expense|ఖర్చు చేశ|breath|శ్వాస|^\d+$|^yes$|^no$|^అవును|^వద్దు/i.test(t))return false
 const hit=issues.find(i=>i[1].test(t))
 if(!choice&&!feeling&&!style&&(!hit||hit[0]==='anger'||(hit[0]==='study'&&!/fear|stress|tension|bhayam|భయం|ఒత్తిడి|టెన్షన్|bad|sad/i.test(t))))return false
 follow=null
 if(hit&&hit[0]!==feeling){feeling=hit[0];turn=0}
 const a=issues.find(i=>i[0]===(feeling||topic.toLowerCase()))||issues.at(-1)
 const phrase=i=>a[i+(te?0:1)]
 if(choice)chooseSupport(choice)
 if(!style&&person()==='Mentor'&&feeling!=='anger')return respond(phrase(2)+' '+line('నీకు ఏ ఫలితం కావాలి?','Neeku ye result kavali?'))
 if(!style&&person()==='Discipline'&&feeling==='study')return respond(phrase(6))
 if(!style){
  chooseSupport('listen')
  return respond(phrase(2)+' '+line('ముందు వింటాను. ఏం జరిగింది? సలహా కావాలంటే చెప్పు.','Mundu vintanu. Em jarigindi? Advice kavali ante cheppu.'))
 }
 if(style==='step'){style='';feeling='';$('support').textContent='Choose what helps';return respond(phrase(6))}
 if(choice)return respond(line('సరే, ఇప్పటికి సలహా ఇవ్వను. నీకు చెప్పాలనిపించినంత చెప్పు.','Sare, ippatiki advice ivvanu. Neeku cheppalanipinchinantha cheppu.'))
 if(session&&!busy)return false
 if(/better|calm now|taggindi|తగ్గింది|బాగుంది/i.test(t)){resetTalk();return respond(line('కొంచెం తేలికగా అనిపిస్తోందా? ఏది సహాయపడింది?','Konchem thelikaga anipistonda? Edi help chesindi?'))}
 const prior=previous;previous=t.slice(0,80)
 turn++
 if(turn===1)return respond(person()==='Listener'?line('ఇంకా ఏం చెప్పాలనిపిస్తోంది?','Inka em cheppalanipistondi?'):phrase(4))
 if(turn===2&&prior&&!voiceTurn)return respond('“'+prior+'” '+line('అని చెప్పావు. దాని గురించి ఇంకా ఏమైనా చెప్పాలనుకుంటున్నావా?','ani cheppavu. Daani gurinchi inka emaina cheppalanukuntunnava?'))
 return respond(turn%2?line('వింటున్నాను. తరువాత ఏమైంది?','Vintunnanu. Tarvata emayindi?'):line('కొంచెం ఆగుదామా, ఇంకా చెప్పాలనుకుంటున్నావా?','Konchem aagudama, inka cheppalanukuntunnava?'))
}
$('listenOnly').onclick=()=>send('Just listen')
$('step').onclick=()=>send('Next step')
$('newTopic').onclick=()=>send('New topic')
