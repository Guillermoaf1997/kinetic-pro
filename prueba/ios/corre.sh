#!/bin/bash
# corre.sh "iPhone 17:web,instala,app|iPad mini (A17 Pro):web" — compila el robot una vez y pasa cada aparato
set -u; RAIZ=$(pwd); D=$RAIZ/prueba/ios; mkdir -p salida; export HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1
(curl -sSL -o /tmp/xg.zip https://github.com/yonaskolb/XcodeGen/releases/latest/download/xcodegen.zip && unzip -q -o /tmp/xg.zip -d /tmp/xg) ; XG=$(find /tmp/xg -name xcodegen -type f | head -1); chmod +x "$XG"
cd "$D" && "$XG" generate 2>&1 | tail -2; xcodebuild -version | tr '\n' ' '; xcrun simctl list runtimes | tee "$RAIZ/salida/runtimes.txt"; xcrun simctl list devices available > "$RAIZ/salida/aparatos.txt"
xcodebuild build-for-testing -project P.xcodeproj -scheme P -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/dd CODE_SIGNING_ALLOWED=NO > "$RAIZ/salida/compila.txt" 2>&1; tail -3 "$RAIZ/salida/compila.txt"
cd "$RAIZ"; rm -rf /tmp/web; mkdir /tmp/web; cp prueba/combo.mp4 /tmp/web/; cp -R index.html sw.js manifest.json firebase-bundle.js firebase-config.js css js data fonts icons img ia atleta /tmp/web/ 2>/dev/null
python3 - <<'P'
import json,sys;sys.path.insert(0,'prueba');import datos
p='/tmp/web/index.html';s=open(p,encoding='utf-8').read();a='<meta charset="utf-8">\n';assert s.count(a)==1
open(p,'w',encoding='utf-8').write(s.replace(a,a+open('prueba/ios/sonda.html',encoding='utf-8').read()));q=open('prueba/ios/audio.html',encoding='utf-8').read();b='<meta charset="utf-8">';assert q.count(b)==1;open('/tmp/web/audio.html','w',encoding='utf-8').write(q.replace(b,b+open('prueba/ios/sonda.html',encoding='utf-8').read()));st,w=datos.atleta();json.dump({'s':st,'w':w},open('/tmp/web/datos.json','w'))
P
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false; defaults write com.apple.iphonesimulator StartLastDeviceOnLaunch -bool false
IFS='|' read -ra L <<< "$1"
for e in "${L[@]}"; do
  N="${e%%:*}"; P="${e##*:}"; V=""; case "$N" in *@*) V="${N##*@}";; esac
  UD=$(xcrun simctl list devices available -j | python3 -c "
import json,re,sys
d=json.load(sys.stdin)['devices'];v=[]
for k in d:
    if 'iOS' in k:
        for x in d[k]:
            if x['name']==sys.argv[1].split('@')[0] and k.split('iOS-')[-1].replace('-','.').startswith(sys.argv[1].split('@')[1] if '@' in sys.argv[1] else ''):v.append((tuple(int(n) for n in re.findall(r'\d+',k.split('iOS-')[-1])[:2]),x['udid']))
v.sort();print(v[-1][1] if v else '')" "$N")
  echo "== $N $UD $P"; [ -z "$UD" ] && { echo "no hay $N" >> salida/faltan.txt; continue; }
  xcrun simctl boot $UD; xcrun simctl bootstatus $UD -b > /dev/null 2>&1
  xcrun simctl spawn $UD defaults write "Apple Global Domain" AppleLanguages -array es-ES; xcrun simctl spawn $UD defaults write "Apple Global Domain" AppleLocale es_ES
  xcrun simctl spawn $UD defaults write com.apple.keyboard.preferences DidShowContinuousPathIntroduction -bool true
  xcrun simctl shutdown $UD; sleep 2; xcrun simctl boot $UD; xcrun simctl bootstatus $UD -b > /dev/null 2>&1; sleep 5
  (xcodebuild test-without-building -project "$D/P.xcodeproj" -scheme P -destination "id=$UD" -derivedDataPath /tmp/dd CODE_SIGNING_ALLOWED=NO > "salida/xcode_$(echo $N | tr -c 'A-Za-z0-9' '_').txt" 2>&1 &)
  perl -e 'alarm shift; exec @ARGV' 4200 python3 prueba/ios/ios.py "$UD" "$N" /tmp/web "$P"
  pkill -f test-without-building; xcrun simctl shutdown $UD; sleep 2
done
