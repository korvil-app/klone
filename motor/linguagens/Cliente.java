// K-MOTOR cliente Java: java Cliente.java https://exemplo.com
import java.net.URI;
import java.net.http.*;
public class Cliente {
  public static void main(String[] args) throws Exception {
    String url = args.length > 0 ? args[0] : "https://example.com";
    var pedido = HttpRequest.newBuilder(URI.create("http://localhost:4317/clonar"))
      .header("Content-Type", "application/json")
      .POST(HttpRequest.BodyPublishers.ofString(
        "{\"url\":\"" + url + "\",\"modo\":\"auto\",\"maxPaginas\":12}"))
      .build();
    System.out.println(HttpClient.newHttpClient()
      .send(pedido, HttpResponse.BodyHandlers.ofString()).body());
  }
}
