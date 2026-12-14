// K-LONE extrator em C++
#include <cstdlib>
#include <string>
int main(int argc,char**argv){std::string url=argc>1?argv[1]:"https://example.com";return system(("curl -s https://r.jina.ai/"+url).c_str());}
