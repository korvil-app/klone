// K-MOTOR cliente C#: dotnet script Cliente.cs -- https://exemplo.com
using System; using System.Net.Http; using System.Text;
var url = args.Length > 0 ? args[0] : "https://example.com";
using var http = new HttpClient();
var corpo = new StringContent(
  "{\"url\":\"" + url + "\",\"modo\":\"auto\",\"maxPaginas\":12}",
  Encoding.UTF8, "application/json");
Console.WriteLine(await (await http.PostAsync("http://localhost:4317/clonar", corpo))
  .Content.ReadAsStringAsync());
