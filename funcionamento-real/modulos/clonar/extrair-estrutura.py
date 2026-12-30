#!/usr/bin/env python3
"""K-LONE clonar extrair-estrutura: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-LONE","categoria":"clonar","funcao":"extrair-estrutura","resultado":"extrair-estrutura: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
