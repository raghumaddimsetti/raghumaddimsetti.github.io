package app.chanakya.pilot;
import java.io.*;
import java.nio.*;
import java.util.*;
import java.util.regex.*;
import ai.onnxruntime.*;

public final class Brain implements AutoCloseable {
 final byte[][] vocab=new byte[49152][];
 final int[] single=new int[256],merge=new int[100000];
 final HashMap<Long,Integer> ranks=new HashMap<>();
 final OrtEnvironment env=OrtEnvironment.getEnvironment();
 final OrtSession session;
 String user="",answer="";
 static final Pattern pattern=Pattern.compile("'s|'t|'re|'ve|'m|'ll|'d| ?[a-zA-Z]+|[0-9]| ?[^\\sa-zA-Z0-9]+|\\s+(?!\\S)|\\s+");
 public Brain(InputStream tokens,String path)throws Exception{
  try(DataInputStream in=new DataInputStream(new BufferedInputStream(tokens))){
   for(int i=0;i<vocab.length;i++){byte[] b=vocab[i]=new byte[in.readUnsignedShort()];in.readFully(b);if(b.length==1)single[b[0]&255]=i;}
   int n=in.readInt();
   for(int i=0;i<n;i++){int a=in.readUnsignedShort(),b=in.readUnsignedShort();ranks.put(key(a,b),i);merge[i]=in.readUnsignedShort();}
  }
  try(OrtSession.SessionOptions opts=new OrtSession.SessionOptions()){
   opts.setIntraOpNumThreads(2);opts.setInterOpNumThreads(1);opts.setMemoryPatternOptimization(false);opts.setCPUArenaAllocator(false);
   session=env.createSession(path,opts);
  }
 }
 static long key(int a,int b){return ((long)a<<16)|b;}
 void encode(String s,List<Integer> ids)throws IOException{
  Matcher m=pattern.matcher(s);
  while(m.find()){
   ArrayList<Integer> t=new ArrayList<>();
   for(byte c:m.group().getBytes("UTF-8"))t.add(single[c&255]);
   while(t.size()>1){
    int best=Integer.MAX_VALUE,p=-1;
    for(int i=1;i<t.size();i++){Integer rank=ranks.get(key(t.get(i-1),t.get(i)));if(rank!=null&&rank<best){best=rank;p=i;}}
    if(p<0)break;
    t.set(p-1,merge[best]);t.remove(p);
   }
   ids.addAll(t);
  }
 }
 void msg(List<Integer> ids,String role,String content)throws IOException{
  ids.add(1);encode(role+"\n"+content,ids);ids.add(2);encode("\n",ids);
 }
 public interface Check {boolean cancelled();}
 public String reply(String input,Check check)throws Exception{
  List<Integer> ids=new ArrayList<>();
  msg(ids,"system","You are a friendly study assistant. Answer in one short, simple sentence.");
  if(!user.isEmpty()){msg(ids,"user",user);msg(ids,"assistant",answer);}
  msg(ids,"user",input);ids.add(1);encode("assistant\n",ids);
  if(ids.size()>180){user=answer="";return "Please ask a shorter question.";}
  int past=0;OrtSession.Result result=null;
  ByteArrayOutputStream text=new ByteArrayOutputStream();
  ArrayList<Integer> generated=new ArrayList<>();
  try(OnnxTensor empty=OnnxTensor.createTensor(env,FloatBuffer.allocate(0),new long[]{1,3,0,64})){
   for(int step=0;step<54&&!check.cancelled();step++){
    int n=ids.size();long[][] x=new long[1][n],mask=new long[1][past+n],pos=new long[1][n];Arrays.fill(mask[0],1);
    for(int i=0;i<n;i++){x[0][i]=ids.get(i);pos[0][i]=past+i;}
    try(OnnxTensor a=OnnxTensor.createTensor(env,x);OnnxTensor b=OnnxTensor.createTensor(env,mask);OnnxTensor c=OnnxTensor.createTensor(env,pos)){
     Map<String,OnnxTensor> feed=new HashMap<>();
     feed.put("input_ids",a);feed.put("attention_mask",b);feed.put("position_ids",c);
     for(int j=0;j<60;j++){
      String suffix=(j/2)+(j%2==0?".key":".value");
      feed.put("past_key_values."+suffix,result==null?empty:(OnnxTensor)result.get("present."+suffix).get());
     }
     OrtSession.Result next=session.run(feed);if(result!=null)result.close();result=next;
    }
    past+=n;
    FloatBuffer scores=((OnnxTensor)result.get(0)).getFloatBuffer();
    int offset=scores.limit()-vocab.length,best=2;float high=-Float.MAX_VALUE;
    for(int k=0;k<vocab.length;k++){float score=scores.get(offset+k);if(score>high){high=score;best=k;}}
    if(best<=16)break;
    text.write(vocab[best]);generated.add(best);
    String part=text.toString("UTF-8").trim();
    if(part.length()>28&&part.matches("(?s).*[.!?]$"))break;
    if(step>=7&&generated.subList(step-5,step-2).equals(generated.subList(step-2,step+1)))break;
    ids.clear();ids.add(best);
   }
  }finally{if(result!=null)result.close();}
  if(check.cancelled())return "";
  String out=text.toString("UTF-8").trim();
  if(out.isEmpty())return "Could you rephrase that?";
  user=input;answer=out;return out;
 }
 public void close()throws OrtException{session.close();}
}
