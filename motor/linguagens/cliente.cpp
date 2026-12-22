/* K-MOTOR cliente CPP: g++ cliente.cpp -o cliente && ./cliente https://exemplo.com (saúde do motor) */
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
int main(int argc, char **argv) {
  const char *alvo = argc > 1 ? argv[1] : "https://example.com";
  char corpo[512], pedido[1024], resposta[4096];
  int tam = snprintf(corpo, sizeof corpo,
    "{\"url\":\"%s\",\"modo\":\"auto\",\"maxPaginas\":12}", alvo);
  int plen = snprintf(pedido, sizeof pedido,
    "POST /clonar HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\n"
    "Content-Length: %d\r\nConnection: close\r\n\r\n%s", tam, corpo);
  int s = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in end = {0};
  end.sin_family = AF_INET; end.sin_port = htons(4317);
  inet_pton(AF_INET, "127.0.0.1", &end.sin_addr);
  if (connect(s, (struct sockaddr *)&end, sizeof end) < 0) {
    printf("K-MOTOR desligado\n"); return 1;
  }
  send(s, pedido, plen, 0);
  int n; while ((n = recv(s, resposta, sizeof resposta - 1, 0)) > 0) {
    resposta[n] = 0; printf("%s", resposta);
  }
  close(s); return 0;
}
