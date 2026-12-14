#!/bin/bash
# K-LONE extrator em Bash
curl -s "https://r.jina.ai/${1:-https://example.com}" | head -c 4000
