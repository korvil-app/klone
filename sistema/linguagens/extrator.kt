// K-LONE extrator em Kotlin
fun main(args:Array<String>){val url=args.firstOrNull()?:"https://example.com";println(java.net.URL("https://r.jina.ai/"+url).readText().take(4000))}
