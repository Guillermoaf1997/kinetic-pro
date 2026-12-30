# Una cuenta creada con Google que pide contraseña nueva: ¿sigue siendo la misma cuenta, con sus datos?
import json,urllib.request
B='http://127.0.0.1:9099';ID=B+'/identitytoolkit.googleapis.com/v1/'
def post(u,b):
    q=urllib.request.Request(u+'?key=x',data=json.dumps(b).encode(),headers={'Content-Type':'application/json'})
    try:return json.loads(urllib.request.urlopen(q).read())
    except urllib.error.HTTPError as e:return {'error':e.read().decode()[:300]}
g={'postBody':'id_token='+json.dumps({'sub':'g-123','email':'alguien@gmail.com','email_verified':True})+'&providerId=google.com','requestUri':'http://localhost','returnSecureToken':True,'returnIdpCredential':True}
a=post(ID+'accounts:signInWithIdp',g);print('Google 1',a.get('localId'),a.get('error'))
print('pide clave',post(ID+'accounts:sendOobCode',{'requestType':'PASSWORD_RESET','email':'alguien@gmail.com'}))
c=json.loads(urllib.request.urlopen(B+'/emulator/v1/projects/demo-kinetic/oobCodes').read())['oobCodes'][-1]['oobCode']
print('pone clave',post(ID+'accounts:resetPassword',{'oobCode':c,'newPassword':'secreto123'}))
b=post(ID+'accounts:signInWithPassword',{'email':'alguien@gmail.com','password':'secreto123','returnSecureToken':True});print('correo',b.get('localId'),b.get('error'))
d=post(ID+'accounts:signInWithIdp',g);print('Google 2',d.get('localId'),d.get('error'))
print('MISMA CUENTA' if a.get('localId') and a.get('localId')==b.get('localId')==d.get('localId') else 'DISTINTA')
