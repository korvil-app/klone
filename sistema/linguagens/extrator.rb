# K-LONE extrator em Ruby
require "open-uri"
url=ARGV[0]||"https://example.com"
puts URI.open("https://r.jina.ai/"+url).read[0,4000]
