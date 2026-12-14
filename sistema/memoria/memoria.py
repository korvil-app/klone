# Memória K-LONE em Python: histórico em JSON
import json, os, datetime
ARQ='memoria-k-lone.json'
def registrar(acao, detalhe=''):
    m=json.load(open(ARQ)) if os.path.exists(ARQ) else {'historico':[]}
    m['historico'].insert(0,{'quando':str(datetime.datetime.now()),'acao':acao,'detalhe':detalhe})
    json.dump(m,open(ARQ,'w'),ensure_ascii=False,indent=1)
    return m
