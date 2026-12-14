// K-LONE extrator em Swift
import Foundation
let url=CommandLine.arguments.dropFirst().first ?? "https://example.com"
print(String(data:try Data(contentsOf:URL(string:"https://r.jina.ai/"+url)!),encoding:.utf8)!.prefix(4000))
