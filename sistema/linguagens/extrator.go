// K-LONE extrator em Go
package main
import("fmt";"io";"net/http";"os")
func main(){url:="https://example.com";if len(os.Args)>1{url=os.Args[1]};r,_:=http.Get("https://r.jina.ai/"+url);b,_:=io.ReadAll(r.Body);fmt.Println(string(b[:4000]))}
