package app.chanakya.dailycoach;
import java.io.*;
final class Match {
 // 25ms windows, 10ms stride. Log Mel bands mapped to 12 cepstral coefficients.
 static final double[][] cosine=new double[12][24];
 static final double[] w=new double[400],tw=new double[256],ti=new double[256];
 static final int[] edge=new int[26];
 static {
  for(int k=0;k<12;k++)for(int j=0;j<24;j++)cosine[k][j]=Math.cos(Math.PI*(j+.5)*(k+1)/24);
  for(int j=0;j<400;j++)w[j]=.54-.46*Math.cos(2*Math.PI*j/399);
  for(int j=0;j<256;j++){tw[j]=Math.cos(Math.PI*j/256);ti[j]=-Math.sin(Math.PI*j/256);}
  for(int j=0;j<26;j++)edge[j]=(int)(700*(Math.pow(11,j/25.)-1)*512/16000);
 }
 static float[][] feature(short[] pcm,int size){
  int frames=(size-400)/160+1;
  if(frames<30||frames>260)throw new IllegalArgumentException();
  float[][] out=new float[frames][12];
  double[] re=new double[512],im=new double[512];
  for(int f=0;f<frames;f++){
   for(int j=0;j<512;j++){
    int p=f*160+j,b=Integer.reverse(j)>>>23;
    re[b]=j<400?w[j]*(pcm[p]-.97*(p>0?pcm[p-1]:0)):0;im[b]=0;
   }
   for(int n=2;n<=512;n*=2)for(int a=0;a<512;a+=n)for(int j=0;j<n/2;j++){
    int b=a+j,c=b+n/2,h=j*512/n;
    double x=re[c]*tw[h]-im[c]*ti[h],y=re[c]*ti[h]+im[c]*tw[h];
    re[c]=re[b]-x;im[c]=im[b]-y;re[b]+=x;im[b]+=y;
   }
   for(int j=0;j<24;j++){
    double energy=1;
    for(int u=edge[j];u<edge[j+2];u++){
     double weight=u<edge[j+1]?(u-edge[j])/(double)(edge[j+1]-edge[j]):(edge[j+2]-u)/(double)(edge[j+2]-edge[j+1]);
     energy+=weight*(re[u]*re[u]+im[u]*im[u]);
    }
    for(int k=0;k<12;k++)out[f][k]+=Math.log(energy)*cosine[k][j];
   }
  }
  for(int k=0;k<12;k++){double avg=0;for(float[] v:out)avg+=v[k];for(float[] v:out)v[k]-=avg/frames;}
  for(float[] v:out){double norm=1;for(float s:v)norm+=s*s;for(int k=0;k<12;k++)v[k]/=Math.sqrt(norm);}
  return out;
 }
 static double distance(float[][] a,float[][] b){
  if(a.length>1.8*b.length||b.length>1.8*a.length)return 1;
  double[] prev=new double[b.length+1],now=new double[b.length+1];
  java.util.Arrays.fill(prev,1e5);prev[0]=0;
  for(int i=1;i<=a.length;i++){
   now[0]=1e5;
   for(int j=1;j<=b.length;j++){
    double d=1;for(int k=0;k<12;k++)d-=a[i-1][k]*b[j-1][k];
    now[j]=Math.min(prev[j-1]+2*d,Math.min(prev[j],now[j-1])+d+.05);
   }
   double[] t=prev;prev=now;now=t;
  }
  return prev[b.length]/(a.length+b.length);
 }
 static void save(File file,float[][] v)throws IOException{
  try(DataOutputStream o=new DataOutputStream(new FileOutputStream(file))){o.writeInt(v.length);for(float[] row:v)for(float s:row)o.writeFloat(s);}
 }
 static float[][] load(File file)throws IOException{
  try(DataInputStream in=new DataInputStream(new FileInputStream(file))){int n=in.readInt();if(n<30||n>260)throw new IOException();float[][] v=new float[n][12];for(float[] row:v)for(int k=0;k<12;k++)row[k]=in.readFloat();return v;}
 }
}
