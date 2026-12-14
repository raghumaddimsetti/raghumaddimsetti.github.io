package app.chanakya.plus;
import android.graphics.*;
import android.hardware.Camera;
import android.os.*;
import java.io.*;
import java.util.*;
import com.googlecode.tesseract.android.TessBaseAPI;
@SuppressWarnings("deprecation")
final class Vision {
 final Main host;
 Camera device;
 SurfaceTexture surface;
 int serial;
 final Handler h=new Handler(Looper.getMainLooper());
 Vision(Main m){host=m;}
 void close(){
  serial++;
  if(device!=null){try{device.release();}catch(Exception ignored){}device=null;}
  if(surface!=null){surface.release();surface=null;}
 }
 void error(String msg){close();host.result("error",msg);}
 void capture(String mode,boolean telugu){
  close();final int id=serial;
  try{
   Camera.CameraInfo info=new Camera.CameraInfo();
   int num=0;
   for(;num<Camera.getNumberOfCameras();num++){Camera.getCameraInfo(num,info);if(info.facing==Camera.CameraInfo.CAMERA_FACING_BACK)break;}
   if(num==Camera.getNumberOfCameras())throw new IOException();
   device=Camera.open(num);
   Camera.Parameters p=device.getParameters();
   Camera.Size best=null;
   for(Camera.Size s:p.getSupportedPictureSizes())if(s.width<=2600&&(best==null||s.width>best.width))best=s;
   if(best!=null)p.setPictureSize(best.width,best.height);
   List<String> focus=p.getSupportedFocusModes();
   if(focus!=null&&focus.contains("continuous-picture"))p.setFocusMode("continuous-picture");
   p.setRotation(0);
   device.setParameters(p);
   surface=new SurfaceTexture(0);device.setPreviewTexture(surface);device.startPreview();
   int angle=(info.orientation+360-host.getWindowManager().getDefaultDisplay().getRotation()*90)%360;
   h.postDelayed(()->{
    if(id!=serial)return;
    try{device.takePicture(null,null,(bytes,c)->{
     if(serial!=id)return;
     close();int job=serial;
     new Thread(()->{
      try{
       BitmapFactory.Options opt=new BitmapFactory.Options();opt.inJustDecodeBounds=true;
       BitmapFactory.decodeByteArray(bytes,0,bytes.length,opt);
       opt.inJustDecodeBounds=false;opt.inSampleSize=1;
       while(opt.outWidth/opt.inSampleSize>2700)opt.inSampleSize*=2;
       Bitmap image=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opt);
       Matrix matrix=new Matrix();matrix.postRotate(angle);
       Bitmap b=Bitmap.createBitmap(image,0,0,image.getWidth(),image.getHeight(),matrix,true);
       if(b!=image)image.recycle();
       if(mode.equals("scene")){
        ByteArrayOutputStream stream=new ByteArrayOutputStream();
        int side=Math.max(b.getWidth(),b.getHeight());
        Bitmap thumb=Bitmap.createScaledBitmap(b,Math.max(1,960*b.getWidth()/side),Math.max(1,960*b.getHeight()/side),true);
        thumb.compress(Bitmap.CompressFormat.JPEG,85,stream);if(thumb!=b)thumb.recycle();b.recycle();
        h.post(()->{if(job==serial)host.cloud("scene","",stream.toByteArray(),telugu);});return;
       }
       String answer=mode.equals("colour")?colour(b,telugu):read(b,telugu);b.recycle();
       h.post(()->{if(job==serial)host.result(mode,answer);});
      }catch(Throwable e){h.post(()->{if(job==serial)error("Image processing failed. Try again with better light.");});}
     }).start();
    });}catch(Exception e){error("Camera capture failed. Try again.");}
   },1800);
   h.postDelayed(()->{if(serial==id)error("Camera timed out.");},10000);
  }catch(Exception e){error("Rear camera unavailable. Close other camera apps and retry.");}
 }
 String colour(Bitmap b,boolean te){
  long r=0,g=0,blue=0;
  for(int i=-25;i<25;i++)for(int j=-25;j<25;j++){
   int px=b.getPixel(b.getWidth()/2+i,b.getHeight()/2+j);
   r+=Color.red(px);g+=Color.green(px);blue+=Color.blue(px);
  }
  float[] hsv=new float[3];Color.RGBToHSV((int)(r/2500),(int)(g/2500),(int)(blue/2500),hsv);
  float h=hsv[0],s=hsv[1],v=hsv[2];
  int i=v<.15?0:s<.16?(v>.83?1:2):h<15||h>=345?3:h<45?(v<.62?4:5):h<70?6:h<165?7:h<195?8:h<255?9:h<290?10:11;
  String[] names=(te?"నలుపు తెలుపు బూడిద ఎరుపు గోధుమ నారింజ పసుపు ఆకుపచ్చ ఆకాశనీలం నీలం ఊదా గులాబీ":"black white grey red brown orange yellow green cyan blue purple pink").split(" ");
  return te?"మధ్యలో సుమారుగా "+names[i]+" రంగు.":"Approximate centre colour is "+names[i]+".";
 }
 synchronized String read(Bitmap image,boolean telugu)throws Exception{
  File home=new File(host.getFilesDir(),"ocr"),dir=new File(home,"tessdata");dir.mkdirs();
  for(String l:new String[]{"eng","tel"}){
   File dest=new File(dir,l+".traineddata");
   if(!dest.isFile()){
    File tmp=new File(dir,l+".tmp");
    try(InputStream in=host.getAssets().open(dest.getName());OutputStream out=new FileOutputStream(tmp)){
     byte[] buf=new byte[32768];int n;while((n=in.read(buf))>0)out.write(buf,0,n);
    }
    if(!tmp.renameTo(dest))throw new IOException();
   }
  }
  TessBaseAPI api=new TessBaseAPI();
  try{
   if(!api.init(home.getAbsolutePath()+"/",telugu?"tel+eng":"eng+tel"))throw new IOException();
   api.setImage(image);
   String s=api.getUTF8Text();
   if(s==null||s.trim().isEmpty()||api.meanConfidence()<35)return telugu?"అక్షరాలు స్పష్టంగా లేవు. వెలుతురులో మళ్ళీ ప్రయత్నించండి.":"I cannot read that clearly. Try even light and hold steady.";
   return s.substring(0,Math.min(12000,s.length())).trim();
  }finally{api.recycle();}
 }
}
