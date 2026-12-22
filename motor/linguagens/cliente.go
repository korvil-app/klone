// K-MOTOR cliente Go: go run cliente.go https://exemplo.com
package main

import ("bytes"; "fmt"; "io"; "net/http"; "os")
func main() {
  url := "https://example.com"; if len(os.Args) > 1 { url = os.Args[1] }
  corpo := bytes.NewBufferString(`{"url":"` + url + `","modo":"auto","maxPaginas":12}`)
  r, err := http.Post("http://localhost:4317/clonar", "application/json", corpo)
  if err != nil { fmt.Println("K-MOTOR desligado:", err); os.Exit(1) }
  defer r.Body.Close()
  saida, _ := io.ReadAll(r.Body)
  fmt.Println(string(saida))
}
