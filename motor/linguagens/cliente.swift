// K-MOTOR cliente Swift: swift cliente.swift https://exemplo.com
import Foundation
let alvo = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "https://example.com"
var pedido = URLRequest(url: URL(string: "http://localhost:4317/clonar")!)
pedido.httpMethod = "POST"
pedido.setValue("application/json", forHTTPHeaderField: "Content-Type")
pedido.httpBody = "{\"url\":\"\(alvo)\",\"modo\":\"auto\",\"maxPaginas\":12}".data(using: .utf8)
let semaforo = DispatchSemaphore(value: 0)
URLSession.shared.dataTask(with: pedido) { dados, _, _ in
  if let dados { print(String(decoding: dados, as: UTF8.self)) }
  semaforo.signal()
}.resume()
semaforo.wait()
