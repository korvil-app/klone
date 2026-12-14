// K-LONE extrator em C#
using System; using System.Net.Http;
var url=args.Length>0?args[0]:"https://example.com";
Console.WriteLine((await new HttpClient().GetStringAsync("https://r.jina.ai/"+url))[..4000]);
