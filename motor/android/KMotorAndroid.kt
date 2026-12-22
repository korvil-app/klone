// K-MOTOR Android (Kotlin) — parte do celular: WebView captura a página
// aberta (print K-PRINT) e manda pro K-MOTOR do PC pela rede local.
// O motor completo (cliques autônomos) roda no PC; no celular é captura+controle.
package korvil.klone

import android.graphics.Bitmap
import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.Base64
import kotlin.concurrent.thread

class KMotorAndroid : AppCompatActivity() {
    private lateinit var web: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.webViewClient = WebViewClient()
        setContentView(web)
        web.loadUrl(intent.getStringExtra("url") ?: "https://korvil-app.github.io/klone/")
    }

    /** Print K-PRINT da WebView + HTML, enviados ao K-MOTOR (PC na mesma rede). */
    fun capturarParaMotor(enderecoMotor: String) {
        val bitmap = Bitmap.createBitmap(web.width, web.height, Bitmap.Config.ARGB_8888)
        web.draw(android.graphics.Canvas(bitmap))
        val saida = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, saida)
        val printBase64 = Base64.getEncoder().encodeToString(saida.toByteArray())
        web.evaluateJavascript("document.documentElement.outerHTML") { htmlJson ->
            thread {
                val corpo = "{"url":"" + web.url + "","titulo":"" + web.title +
                    "","html":" + htmlJson + ","printBase64":"" + printBase64 + ""}"
                val conexao = URL("$enderecoMotor/captura")
                    .openConnection() as HttpURLConnection
                conexao.requestMethod = "POST"
                conexao.setRequestProperty("Content-Type", "application/json")
                conexao.doOutput = true
                conexao.outputStream.use { it.write(corpo.toByteArray()) }
                conexao.inputStream.bufferedReader().readText()
            }
        }
    }
}
