# K-MOTOR cliente Ruby: ruby cliente.rb https://exemplo.com
require "net/http"; require "json"
url = ARGV[0] || "https://example.com"
uri = URI("http://localhost:4317/clonar")
resposta = Net::HTTP.post(uri, JSON.generate({url: url, modo: "auto", maxPaginas: 12}),
                          "Content-Type" => "application/json")
puts resposta.body
