<?php
// K-MOTOR cliente PHP: php cliente.php https://exemplo.com
$url = $argv[1] ?? "https://example.com";
$ctx = stream_context_create(["http" => [
  "method" => "POST", "header" => "Content-Type: application/json",
  "content" => json_encode(["url" => $url, "modo" => "auto", "maxPaginas" => 12]),
]]);
echo file_get_contents("http://localhost:4317/clonar", false, $ctx), PHP_EOL;
