let seq=0,recording=null,reading=null
class PhoneSpeech{
 start(){recording=this;this.id=++seq;Phone.hear(this.lang,this.id)}
 abort(){recording=null;Phone.silence()}
 stop(){recording=null}
}
function heard(id,text,code){
 let r=recording;if(!r||r.id!==id)return
 recording=null
 if(!text&&noSpeech(code))return
 if(text)r.onresult({results:[[{transcript:text}]]});else r.onerror({error:'speech'})
}
function ttsEnd(id,good){
 const r=reading;if(!r||r.id!==id)return;reading=null
 if(good&&afterSpeech){const fn=afterSpeech;afterSpeech=null;utter=null;fn();return}
 if(good)r.onend();else r.onerror()
}
const nativeSpeak={getVoices:()=>[],cancel(){reading=null;Phone.silence()},speak(u){reading=u;u.id=++seq;Phone.speak(u.text,u.lang,u.id)}}
function nativeStatus(msg,on,locked){
 $('running').textContent=msg==='OFF'?'Microphone stopped':msg
 $('protect').textContent=locked?'Disable app lock':'Enable app lock'
 for(let b of [$('trainVoice'),$('armVoice')])b.disabled=on
}
function nativeHello(){
 go('Coach');stopVoice();loop=false;armed=true;awaitingCommand=true;waiting=false;allowed=true
 voiceTurn=true;say(lang.value==='te-IN'?'చెప్పు, వింటున్నాను.':'Hi, I am listening.')
}
$('trainVoice').onclick=()=>{stopVoice();if(confirm('Train in a quiet room. Wait for the prompt, say Hi Chanakya once and pause. A voice pattern stays on this phone. No recording is saved.'))Phone.mode('train')}
$('armVoice').onclick=()=>{stopVoice();if(confirm('Listen locally for up to 30 minutes, including when locked? A match stops listening and plays a greeting. While the app is visible your next words go to Android speech recognition, which may use the cloud. Use Stop in notifications anytime.'))Phone.mode('start')}
$('offVoice').onclick=()=>{stopVoice();Phone.mode('off')}
$('forgetVoice').onclick=()=>{if(confirm('Delete your voice pattern?'))Phone.mode('forget')}
$('protect').onclick=()=>Phone.mode('lock')
