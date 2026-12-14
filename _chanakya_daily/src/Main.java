package app.chanakya.pilot;
import android.app.*;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.speech.*;
import android.speech.tts.*;
import android.hardware.biometrics.*;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import org.json.*;
public class Main extends Activity {
 static volatile boolean visible;
 WebView page;SpeechRecognizer stt;TextToSpeech tts;boolean greeted,asked,initFailed,grantPending,ready,loaded,authed,pendingCoach,receiving;
 String request="",language="";int token;
 SharedPreferences settings;
 final BroadcastReceiver events=new BroadcastReceiver(){public void onReceive(Context c,Intent i){
  String s=i.getStringExtra("msg");if("AWAKE".equals(s)){if(visible&&authed)js("nativeHello()");}else status(s);
 }};
 String quote(String s){return JSONObject.quote(s);}
 void js(String s){runOnUiThread(()->{if(page!=null&&loaded)page.evaluateJavascript(s,null);});}
 void status(String s){js("nativeStatus("+quote(s)+","+Wake.running+","+settings.getBoolean("lock",false)+")");}
 protected void onCreate(Bundle b){
  super.onCreate(b);settings=getSharedPreferences("local",0);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
  pendingCoach="coach".equals(getIntent().getAction());
  if(Build.VERSION.SDK_INT>=33)registerReceiver(events,new IntentFilter("app.chanakya.pilot.STATUS"),RECEIVER_NOT_EXPORTED);
  else registerReceiver(events,new IntentFilter("app.chanakya.pilot.STATUS"),"app.chanakya.pilot.INTERNAL",null);
  tts=new TextToSpeech(this,x->{ready=x==0;initFailed=!ready;runOnUiThread(()->begin());if(ready)tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
   public void onStart(String id){}
   public void onDone(String id){js("ttsEnd("+id+",true)");}
   public void onError(String id){js("ttsEnd("+id+",false)");}
  });});
  page=new WebView(this);page.setVisibility(View.INVISIBLE);
  page.setOnApplyWindowInsetsListener((view,ins)->{android.graphics.Insets x=ins.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());view.setPadding(x.left,x.top,x.right,x.bottom);return ins;});
  setContentView(page);
  WebSettings s=page.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(false);
  page.setWebChromeClient(new WebChromeClient());
  page.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String url=r.getUrl().toString(),prefix="https://appassets.androidplatform.net/";
    if(url.startsWith(prefix)){
     String name=url.substring(prefix.length());
     if(name.matches("[a-zA-Z0-9]+[.](html|js|png|webmanifest)"))try{
      String type=name.endsWith("html")?"text/html":name.endsWith("js")?"application/javascript":name.endsWith("png")?"image/png":"application/json";
      return new WebResourceResponse(type,"UTF-8",getAssets().open(name));
     }catch(Exception ignore){}
    }
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
   public void onPageFinished(WebView v,String url){loaded=true;sync();}
  });
  page.addJavascriptInterface(new Bridge(),"Phone");page.loadUrl("https://appassets.androidplatform.net/index.html");
 }
 void begin(){
  if(page==null||!visible||!authed||!loaded||greeted||permissionCam||Wake.running||grantPending)return;
  if(!settings.contains("handsFree")){
   if(asked)return;
   asked=true;
   new AlertDialog.Builder(this).setTitle("Start Chanakya Voice hands-free?")
   .setMessage("With voice mode on, each launch speaks a greeting and listens after replies for up to ten minutes. Android speech services may use cloud processing. Say Stop listening to end. You can also choose manual mode.")
   .setCancelable(false)
   .setPositiveButton("Enable voice mode",(d,w)->{settings.edit().putBoolean("handsFree",true).apply();begin();})
   .setNegativeButton("Manual mode",(d,w)->{settings.edit().putBoolean("handsFree",false).apply();sync();}).show();
   return;
  }
  boolean hands=settings.getBoolean("handsFree",false);
  js("handsEnabled("+hands+")");
  if(!hands)return;
  if(!ready){if(initFailed)js("voiceProblem('Android speech output unavailable. Check text to speech settings.')");return;}
  if(checkSelfPermission("android.permission.RECORD_AUDIO")!=0){
   grantPending=true;requestPermissions(new String[]{"android.permission.RECORD_AUDIO"},8);return;
  }
  greeted=true;
  page.postDelayed(()->{if(visible&&authed&&greeted&&!Wake.running)js("voiceLaunch()");},700);
 }
 void sync(){if(!loaded||!authed)return;page.setVisibility(View.VISIBLE);begin();status(Wake.running?"Wake microphone on":new File(getFilesDir(),"wake.bin").exists()?"Phrase saved":"Train a phrase to begin");if(pendingCoach){pendingCoach=false;js("go('Coach')");}}
 protected void onNewIntent(Intent i){super.onNewIntent(i);if(Intent.ACTION_MAIN.equals(i.getAction()))greeted=false;pendingCoach="coach".equals(i.getAction());sync();}
 protected void onResume(){super.onResume();visible=true;if(settings.getBoolean("lock",false)&&!authed)authenticate(false);else{authed=true;sync();}}
 void authenticate(boolean change){
  if(receiving)return;receiving=true;
  new BiometricPrompt.Builder(this).setTitle("Chanakya app lock").setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG|BiometricManager.Authenticators.DEVICE_CREDENTIAL).build().authenticate(new CancellationSignal(),getMainExecutor(),new BiometricPrompt.AuthenticationCallback(){
    public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r){receiving=false;if(change)settings.edit().putBoolean("lock",!settings.getBoolean("lock",false)).apply();authed=true;sync();}
    public void onAuthenticationError(int code,CharSequence msg){receiving=false;Toast.makeText(Main.this,msg,Toast.LENGTH_LONG).show();if(!authed)finish();}
  });
 }
 protected void onPause(){visible=false;generation++;releaseBrain();vision.close();cancel();if(tts!=null)tts.stop();js("stopVoice();lockVault()");super.onPause();}
 protected void onStop(){if(!grantPending&&!permissionCam&&!receiving)greeted=false;if(settings.getBoolean("lock",false)){authed=false;page.setVisibility(View.INVISIBLE);}super.onStop();}
 protected void onDestroy(){releaseBrain();executor.shutdown();unregisterReceiver(events);cancel();if(tts!=null)tts.shutdown();if(page!=null)page.destroy();page=null;super.onDestroy();}
 void cancel(){if(stt!=null){stt.destroy();stt=null;}}
 void permission(String action,String lang,int id){
  if(!visible||!authed)return;
  request=action;language=lang;token=id;
  ArrayList<String> list=new ArrayList<>();
  if(checkSelfPermission("android.permission.RECORD_AUDIO")!=0)list.add("android.permission.RECORD_AUDIO");
  if(!action.equals("voice")&&Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)list.add("android.permission.POST_NOTIFICATIONS");
  if(!list.isEmpty()){requestPermissions(list.toArray(new String[0]),4);return;}
  perform();
 }
 public void onRequestPermissionsResult(int c,String[] p,int[] r){
  super.onRequestPermissionsResult(c,p,r);
  if(c==19){
   greeted=true;
   page.postDelayed(()->{permissionCam=false;if(!visible||!authed)return;
    if(r.length>0&&r[0]==0)js("cameraGranted("+quote(camMode)+")");
    else result("error","Camera permission declined. You can still use voice commands.");
   },600);return;
  }
  if(c==8){
   grantPending=false;
   if(r.length==0||r[0]!=0){settings.edit().putBoolean("handsFree",false).apply();js("handsEnabled(false);voiceProblem('Microphone permission declined. Manual mode is on.')");}
   else page.postDelayed(()->begin(),400);
   return;
  }
  if(c!=4)return;
  for(int result:r)if(result!=0){status("Permission declined. Use text instead.");return;}
  if(r.length>0)page.postDelayed(()->{if(!visible||!authed)return;if(request.equals("voice"))status("Permission ready · tap Talk again");else perform();},400);
 }
 void perform(){
  if(request.equals("voice")){
   if(Wake.running){status("Stop background wake before talking.");js("heard("+token+",null)");return;}
   recognize(language,token);return;
  }
  if(!getSystemService(NotificationManager.class).areNotificationsEnabled()){status("Enable notifications so Stop is visible.");return;}
  try{cancel();startForegroundService(new Intent(this,Wake.class).setAction(request));}catch(Exception e){status("Could not start. Keep app visible and check permissions.");}
 }
 void recognize(String lang,int id){
  cancel();
  if(!SpeechRecognizer.isRecognitionAvailable(this)){js("heard("+id+",null)");return;}
  stt=SpeechRecognizer.createSpeechRecognizer(this);
  stt.setRecognitionListener(new RecognitionListener(){
   public void onReadyForSpeech(Bundle b){if(visible&&authed){try{getSystemService(Vibrator.class).vibrate(VibrationEffect.createOneShot(60,100));}catch(Exception ignored){}}}
   public void onBeginningOfSpeech(){}
   public void onRmsChanged(float v){}
   public void onBufferReceived(byte[] b){}
   public void onEndOfSpeech(){}
   public void onPartialResults(Bundle b){}
   public void onEvent(int e,Bundle b){}
   public void onError(int e){js("heard("+id+",null,"+e+")");}
   public void onResults(Bundle b){ArrayList<String> lines=b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);js("heard("+id+","+(lines==null||lines.isEmpty()?"null":quote(lines.get(0)))+")");}
  });
  Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE,lang).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
  try{stt.startListening(i);}catch(Exception e){js("heard("+id+",null,5)");}
 }
 void textFallback(int id){
  if(tts.speak("That speech language is not installed. Switched to English. Say help.",0,null,Integer.toString(id))<0)js("ttsEnd("+id+",false)");
 }
 final Vision vision=new Vision(this);
 String camMode="",address="",credential="";
 boolean camTe,permissionCam;
 volatile int generation;
 final java.util.concurrent.ExecutorService executor=java.util.concurrent.Executors.newSingleThreadExecutor();
 Brain brain;
 void releaseBrain(){
  if(executor.isShutdown())return;
  executor.execute(()->{if(brain!=null){try{brain.close();}catch(Exception ignore){}brain=null;}});
 }
 void tutor(String q){
  final int ticket=++generation;
  executor.execute(()->{
   try{
    if(brain==null){
     File f=new File(getFilesDir(),"study.onnx");
     if(f.length()!=182068553){
      File tmp=new File(getFilesDir(),"model.partial");
      try(InputStream in=getAssets().open("model_q4.onnx");OutputStream out=new FileOutputStream(tmp)){
       byte[] block=new byte[131072];int n;
       while((n=in.read(block))>0){if(ticket!=generation)return;out.write(block,0,n);}
      }
      if(tmp.length()!=182068553||!tmp.renameTo(f))throw new IOException();
     }
     if(ticket!=generation)return;
     brain=new Brain(getAssets().open("tokens.bin"),f.getAbsolutePath());
    }
    if(ticket!=generation)return;
    String r=brain.reply(q,()->ticket!=generation);
    runOnUiThread(()->{if(ticket==generation)result("local",r);});
   }catch(Throwable e){runOnUiThread(()->{if(ticket==generation)result("error","Offline tutor unavailable. Check free space. Guided mode resumed.");});}
  });
 }

 void result(String type,String text){if(visible&&authed)js("plusResult("+quote(type)+","+quote(text)+")");}
 void shoot(String type,boolean telugu){
  if(!visible||!authed)return;
  if(type.equals("scene")&&address.isEmpty()){result("error","Cloud AI is not connected. Try read document or colour.");return;}
  if(checkSelfPermission("android.permission.CAMERA")!=0){
   camMode=type;camTe=telugu;permissionCam=true;
   requestPermissions(new String[]{"android.permission.CAMERA"},19);return;
  }
  vision.capture(type,telugu);
 }
 void pair(){
  LinearLayout box=new LinearLayout(this);box.setOrientation(1);box.setPadding(36,0,36,0);
  EditText url=new EditText(this),pass=new EditText(this);
  url.setHint("Your HTTPS server URL");url.setSingleLine(true);url.setText(address);
  pass.setHint("Server access token, not API key");pass.setInputType(129);pass.setSingleLine(true);
  box.addView(url);box.addView(pass);
  new AlertDialog.Builder(this).setTitle("Optional private AI server").setMessage("Use only a server you control. Never enter an OpenAI key here. Connection is held in memory. AI chat sends messages to your server and OpenAI. Scene mode sends one image per confirmation.").setView(box)
  .setNegativeButton("Disconnect",(d,w)->{generation++;credential=address="";js("paired(false)");})
  .setPositiveButton("Set server",(d,w)->{
   String u=url.getText().toString().trim(),p=pass.getText().toString().trim();
   if(!u.matches("https://[A-Za-z0-9.-]+(:[0-9]+)?(/[A-Za-z0-9/_-]*)?")||p.length()<24||p.startsWith("sk-")){result("error","Invalid server or token.");return;}
   address=u;credential=p;js("paired(true)");
  }).show();
 }
 void cloud(String mode,String message,byte[] image,boolean telugu){
  if(!visible||!authed)return;
  if(address.isEmpty()){result("error","No private server set. Guided mode is available.");return;}
  int v=++generation;String url=address,auth=credential;
  new Thread(()->{
   javax.net.ssl.HttpsURLConnection c=null;
   try{
    c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(url).openConnection();
    c.setInstanceFollowRedirects(false);c.setConnectTimeout(10000);c.setReadTimeout(35000);c.setRequestMethod("POST");c.setDoOutput(true);
    c.setRequestProperty("Content-Type","application/json");c.setRequestProperty("Authorization","Bearer "+auth);
    JSONObject payload=new JSONObject().put("mode",mode).put("language",telugu?"Telugu":"English").put("text",message);
    if(image!=null)payload.put("image",android.util.Base64.encodeToString(image,2));
    try(OutputStream o=c.getOutputStream()){o.write(payload.toString().getBytes("UTF-8"));}
    if(c.getResponseCode()!=200)throw new IOException();
    ByteArrayOutputStream buf=new ByteArrayOutputStream();
    try(InputStream in=c.getInputStream()){byte[] part=new byte[4096];int n;while((n=in.read(part))>0){if(buf.size()+n>32768)throw new IOException();buf.write(part,0,n);}}
    String ans=new JSONObject(buf.toString("UTF-8")).getString("answer");
    runOnUiThread(()->{if(v==generation)result(mode,ans);});
   }catch(Exception e){runOnUiThread(()->{if(v==generation)result("error","AI unavailable. Check server settings. Guided mode resumed.");});}
   finally{if(c!=null)c.disconnect();}
  }).start();
 }
 class Bridge {
  @JavascriptInterface public void feature(String task,String value,boolean telugu){runOnUiThread(()->{
   if(!visible||!authed)return;
   if(task.equals("share")){
    if(value.length()<1000)try{startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,value),"Share via"));}catch(Exception ignored){}
    return;
   }
   if(task.equals("erase")){
    new AlertDialog.Builder(Main.this).setTitle("Remove all app data?").setMessage("Android will close Chanakya Daily and remove all its local data. Files exported to Downloads are not removed.").setNegativeButton("Keep data",null).setPositiveButton("Erase all",(d,w)->getSystemService(ActivityManager.class).clearApplicationUserData()).show();return;
   }
   if(task.equals("rate")){settings.edit().putFloat("speed",value.equals("slow")?.72f:value.equals("fast")?1.24f:1f).apply();return;}
   if(task.equals("cancel")){generation++;releaseBrain();vision.close();return;}
   if(task.equals("pair")){pair();return;}
   if(task.equals("local")&&value.length()<=400){tutor(value);return;}
   if(task.equals("forgetLocal")){generation++;releaseBrain();return;}
   if(task.equals("objects")||task.equals("read")||task.equals("colour")||task.equals("scene")){shoot(task,telugu);return;}
   if(task.equals("chat")&&value.length()<=6000){cloud(task,value,null,telugu);return;}
   if(task.equals("battery")){
    int n=getSystemService(BatteryManager.class).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
    result("battery",n>=0&&n<=100?(telugu?"బ్యాటరీ "+n+" శాతం.":"Battery "+n+" percent."):"Battery level unavailable.");return;
   }
   try{
    if(task.equals("external")){Intent launch=getPackageManager().getLaunchIntentForPackage("com.openai.chatgpt");if(launch==null)launch=new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://chatgpt.com/"));startActivity(launch);return;}
    if(task.equals("clock")&&value.matches("([01][0-9]|2[0-3]):[0-5][0-9]")){
     startActivity(new Intent(android.provider.AlarmClock.ACTION_SET_ALARM)
      .putExtra(android.provider.AlarmClock.EXTRA_HOUR,Integer.parseInt(value.substring(0,2)))
      .putExtra(android.provider.AlarmClock.EXTRA_MINUTES,Integer.parseInt(value.substring(3)))
      .putExtra(android.provider.AlarmClock.EXTRA_MESSAGE,"Chanakya Daily")
      .putExtra(android.provider.AlarmClock.EXTRA_SKIP_UI,false));return;
    }
    if(task.equals("maps"))startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("geo:0,0?q=my%20location")));
    if(task.equals("dial")&&value.matches("[0-9]{3,15}"))startActivity(new Intent(Intent.ACTION_DIAL,android.net.Uri.parse("tel:"+value)));
   }catch(Exception e){result("error","This phone has no compatible app.");}
  });}

  @JavascriptInterface public void hands(boolean enabled){runOnUiThread(()->{
   if(!visible||!authed)return;
   settings.edit().putBoolean("handsFree",enabled).apply();
   greeted=false;begin();
  });}
  @JavascriptInterface public void mode(String action){runOnUiThread(()->{
   if(!authed||!visible)return;
   if(action.equals("lock")){authenticate(true);return;}
   if(action.equals("off")||action.equals("forget")){stopService(new Intent(Main.this,Wake.class));if(action.equals("forget")){new File(getFilesDir(),"wake.bin").delete();status("Phrase removed");}return;}
   if(action.equals("train")||action.equals("start"))permission(action,"",0);
  });}
  @JavascriptInterface public void hear(String l,int i){runOnUiThread(()->permission("voice",l,i));}
  @JavascriptInterface public void silence(){runOnUiThread(()->{cancel();if(tts!=null)tts.stop();});}
  @JavascriptInterface public void speak(String text,String lang,int id){runOnUiThread(()->{
   if(!ready||!visible||!authed){js("ttsEnd("+id+",false)");return;}
   tts.setSpeechRate(settings.getFloat("speed",1f));if(tts.setLanguage(Locale.forLanguageTag(lang))<0){
    if(tts.setLanguage(Locale.US)<0){js("ttsEnd("+id+",false)");return;}
    js("fallbackEnglish()");
    textFallback(id);return;
   }
   if(tts.speak(text,0,null,Integer.toString(id))<0)js("ttsEnd("+id+",false)");
  });}
  @JavascriptInterface public void calendar(String raw){runOnUiThread(()->{
   if(!visible||!authed||raw.length()>10000||!raw.startsWith("BEGIN:VCALENDAR"))return;
   try{ContentValues v=new ContentValues();v.put("_display_name","Chanakya.ics");v.put("mime_type","text/calendar");android.net.Uri u=getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,v);try(OutputStream o=getContentResolver().openOutputStream(u)){o.write(raw.getBytes("UTF-8"));}status("Saved in Downloads");}catch(Exception e){status("Calendar save failed");}
  });}
 }
}
