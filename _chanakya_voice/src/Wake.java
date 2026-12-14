package app.chanakya.voice;
import android.app.*;
import android.content.*;
import android.media.*;
import android.os.*;
import java.io.*;
public class Wake extends Service {
 static volatile boolean running=false;
 volatile boolean done=false;
 final Handler h=new Handler(Looper.getMainLooper());
 public IBinder onBind(Intent i){return null;}
 Notification alert(String text){
  PendingIntent open=PendingIntent.getActivity(this,1,new Intent(this,Main.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
  PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,Wake.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE);
  return new Notification.Builder(this,"wake").setSmallIcon(android.R.drawable.ic_btn_speak_now).setContentTitle("Chanakya · microphone on").setContentText(text).setContentIntent(open).setOngoing(true).addAction(new Notification.Action.Builder(null,"Stop",stop).build()).build();
 }
 public int onStartCommand(Intent intent,int flags,int id){
  if(intent==null||"stop".equals(intent.getAction())){done=true;stopSelf();return START_NOT_STICKY;}
  if(running)return START_NOT_STICKY;
  boolean train="train".equals(intent.getAction());
  getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("wake","Wake microphone",NotificationManager.IMPORTANCE_LOW));
  startForeground(61,alert(train?"Training · say Hi Chanakya":"Waiting for your wake phrase · 30 min"));
  running=true;h.postDelayed(()->{done=true;stopSelf();},train?12000:1800000);
  new Thread(()->capture(train)).start();return START_NOT_STICKY;
 }
 void capture(boolean train){
  AudioRecord mic=null;
  String outcome="Stopped";
  try{
   File file=new File(getFilesDir(),"wake.bin");
   float[][] pattern=train?null:Match.load(file);
   mic=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,16000,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(8192,AudioRecord.getMinBufferSize(16000,16,2)));
   mic.startRecording();
   short[] chunk=new short[320],speech=new short[48000];
   int count=0,quiet=0,blocks=0;double noise=80;
   signal(train?"Stay quiet briefly…":"Listening locally · 30 min max");
   while(!done){
    int n=mic.read(chunk,0,320);if(n<=0)throw new IOException();
    double e=0;for(int j=0;j<n;j++)e+=(double)chunk[j]*chunk[j];e=Math.sqrt(e/n);
    if(blocks++<50){noise=.86*noise+.14*e;if(blocks==25&&train)signal("Say Hi Chanakya now, then pause");continue;}
    boolean loud=e>Math.max(140,noise*3.0);
    if(count==0&&!loud){noise=.97*noise+.03*e;continue;}
    System.arraycopy(chunk,0,speech,count,n);count+=n;quiet=loud?0:quiet+1;
    if(quiet>=17||count>=44800){
     int len=count-quiet*320;count=quiet=0;
     if(len<7200||len>40000)continue;
     float[][] features=Match.feature(speech,len);
     if(train){if(!done)Match.save(file,features);outcome="Phrase saved · tap Start to listen";break;}
     if(Match.distance(pattern,features)<.24){outcome="match";break;}
    }
   }
  }catch(Exception e){outcome=train?"Mic unavailable. Try again.":"Train your phrase first or check microphone access.";}
  finally{if(mic!=null)mic.release();}
  final String result=outcome;
  h.post(()->{if(!done){if(result.equals("match"))greet();else signal(result);stopSelf();}});
 }
 void signal(String msg){sendBroadcast(new Intent("app.chanakya.voice.STATUS").setPackage(getPackageName()).putExtra("msg",msg));}
 void greet(){
  KeyguardManager kg=getSystemService(KeyguardManager.class);
  if(Main.visible&&!kg.isKeyguardLocked()){signal("AWAKE");return;}
  PendingIntent tap=PendingIntent.getActivity(this,9,new Intent(this,Main.class).setAction("coach").setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
  NotificationManager nm=getSystemService(NotificationManager.class);
  nm.createNotificationChannel(new NotificationChannel("answer","Wake reply",NotificationManager.IMPORTANCE_HIGH));
  nm.notify(72,new Notification.Builder(this,"answer").setSmallIcon(android.R.drawable.ic_btn_speak_now).setContentTitle("Chanakya · Hi!").setContentText("Tap to open Coach").setAutoCancel(true).setContentIntent(tap).build());
  android.speech.tts.TextToSpeech[] t=new android.speech.tts.TextToSpeech[1];
  t[0]=new android.speech.tts.TextToSpeech(getApplicationContext(),status->{if(status==0&&t[0]!=null){t[0].setLanguage(java.util.Locale.US);t[0].speak("Hi. Open Chanakya to talk.",0,null,"hi");}});
  h.postDelayed(()->t[0].shutdown(),7000);
 }
 public void onDestroy(){done=true;running=false;signal("OFF");super.onDestroy();}
}
