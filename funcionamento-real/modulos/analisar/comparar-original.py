#!/usr/bin/env python3
"""K-LONE analisar comparar-original: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-LONE","categoria":"analisar","funcao":"comparar-original","resultado":"comparar-original: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
