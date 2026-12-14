<?php // K-LONE extrator em PHP
$url=$argv[1]??"https://example.com";
echo substr(file_get_contents("https://r.jina.ai/".$url),0,4000);
