#!/usr/bin/env python3
"""K-LONE recriar recriar-personalizado: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-LONE","categoria":"recriar","funcao":"recriar-personalizado","resultado":"recriar-personalizado: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
