#!/usr/bin/env python3
"""K-LONE seguranca registro-origem: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-LONE","categoria":"seguranca","funcao":"registro-origem","resultado":"registro-origem: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
