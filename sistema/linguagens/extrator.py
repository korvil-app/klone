# K-LONE extrator em Python
import sys, urllib.request
url=sys.argv[1] if len(sys.argv)>1 else 'https://example.com'
print(urllib.request.urlopen('https://r.jina.ai/'+url).read().decode()[:4000])
