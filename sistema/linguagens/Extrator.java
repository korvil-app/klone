// K-LONE extrator em Java
import java.net.*; import java.nio.charset.*;
public class Extrator{public static void main(String[] a)throws Exception{String url=a.length>0?a[0]:"https://example.com";System.out.println(new String(new URL("https://r.jina.ai/"+url).openStream().readAllBytes(),StandardCharsets.UTF_8).substring(0,4000));}}
