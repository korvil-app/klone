/* K-LONE extrator em C: baixa via curl do sistema */
#include <stdio.h>
#include <stdlib.h>
int main(int argc,char**argv){char cmd[1024];snprintf(cmd,sizeof cmd,"curl -s https://r.jina.ai/%s",argc>1?argv[1]:"https://example.com");return system(cmd);}
