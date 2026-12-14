import app.chanakya.one.Brain;
public class Demo{public static void main(String... a)throws Exception{
try(Brain b=new Brain(new java.io.FileInputStream("tokens.bin"),"model_q4.onnx")){
for(String s:a)System.out.println(b.reply(s,()->false));
}}}
