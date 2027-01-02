import re,base64,os,json
import sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D='docs/'
def part(n): return open('tracker/'+n,encoding='utf-8').read()
s=open(D+'index.html',encoding='utf-8').read()
def css(path):
    c=open(D+path,encoding='utf-8').read(); base=os.path.dirname(D+path)
    def url(m):
        u=m.group(1).strip('\'"'); p=os.path.join(base,u.split('?')[0])
        if u.startswith(('data:','http','#')) or not os.path.exists(p): return m.group(0)
        mime={'png':'image/png','gif':'image/gif'}.get(p.rsplit('.',1)[-1],'application/octet-stream')
        return f'url(data:{mime};base64,{base64.b64encode(open(p,"rb").read()).decode()})'
    return re.sub(r'url\(([^)]*)\)',url,c)
def fix(js,name):
    js=re.sub(r'\blocalStorage\b','nulStore',js)
    def one(a,b,count=1):
        nonlocal js
        assert js.count(a)==count,(name,a,js.count(a)); js=js.replace(a,b)
    if name=='shared_controls':
        one('function getSrcImgPokemon(poke, alwaysFullSizeIcon) {\n','function getSrcImgPokemon(poke, alwaysFullSizeIcon) {\n\tif (poke && window.rbIcon) { var own = window.rbIcon(poke); if (own) return own; }\n')
        one('if (confirm(`Are you sure you want to reset? This will clear all imported sets and change your current trainer back to Younger Calvin. This cannot be undone.`)){','rbConfirm(`Are you sure you want to reset? This will clear all imported sets and change your current trainer back to Younger Calvin. This cannot be undone.`, function () {')
        js=re.sub(r'(zone\.innerHTML="";\s*\}\s*)\}(\s*\}\s*\n+function HideShowCCSettings)',r'\1});\2',js)
        one('var yes = confirm(`do you really want to remove ${numberPKM}?`);\n\tif (!yes) {\n\t\treturn;\n\t}\n','rbConfirm(`do you really want to remove ${numberPKM}?`, function () {\n')
        one("//switch to the next pokemon automatically\n","//switch to the next pokemon automatically\n\t});\n")
        js=js.replace('navigator.clipboard.writeText($("#mainResult").text())','rbCopy($("#mainResult").text())')
    if name=='moveset_import':
        one('var yes = confirm("Do you really wish to delete all your mons?")\n\tif (!yes){\n\t\treturn\n\t}\n','rbConfirm("Do you really wish to delete all your mons?", function () {\n')
        js=re.sub(r'(for \(let zone of document\.getElementsByClassName\("dropzone"\)\)\{\s*zone\.innerHTML="";\s*\}\s*)\}\);(\s*(?=[^{]*$|\n))',r'\1});\n});\2',js,count=0) if False else js
        i=js.index('rbConfirm("Do you really wish to delete all'); j=js.index('zone.innerHTML="";',i); k=js.index('});',j)
        js=js[:k]+'});\n'+js[k:]
    js=js.replace('navigator.clipboard.writeText($("#mainResult").text())','rbCopy($("#mainResult").text())')
    js=re.sub(r'(?<![\w.])alert\(','rbAlert(',js)
    return js.replace('</script','<\\/script')
s=re.sub(r'<link type="text/css" rel="stylesheet" href="\./([^"?]+)\??"( id="([^"]+)")?\s*/?>',lambda m:'<style'+(f' id="{m.group(3)}"' if m.group(3) else '')+'>'+css(m.group(1))+'</style>',s)
s=re.sub(r'<script type="text/javascript" src="\./([^"?]+)\??">\s*</script>',lambda m:'<script type="text/javascript">'+fix(open(D+m.group(1),encoding='utf-8').read(),os.path.basename(m.group(1))[:-3])+'\n</script>',s)
s=re.sub(r'\blocalStorage\b','nulStore',s[:s.index('</head>')])+s[s.index('</head>'):]
assert 'src="./js' not in s and 'href="./css' not in s
# bouton Pokédex : celui du tracker
a=s.index('<a href="./porydex/index.html"'); b=s.index('</a>',a)+4
s=s[:a]+'<button type="button" class="btn btn-small app-header-tab" id="header-dex-button">Pok&eacute;dex</button>'+s[b:]
s=s.replace('var dexButton = document.getElementById("header-dex-button");','var dexButton = null; document.getElementById("header-dex-button").addEventListener("click", rbDex); document.getElementById("header-calc-button").classList.add("app-header-tab-active");')
s=re.sub(r'<base href="[^"]*"\s*/?>','',s)
s=re.sub(r'<script[^>]*googletagmanager[^>]*></script>','',s)
# ajouts du tracker
style=part('style.html'); store=part('store.html'); couleurs=part('couleurs.html'); tables=part('tables.js'); link=part('link.html')
head=s.index('<head>')+6
s=s[:head]+'\n'+store+s[head:]
i=s.index('</head>'); s=s[:i]+style+s[i:]
i=s.index('function getSrcImgPokemon'); i=s.rfind('<script',0,i)
s=s[:i]+'<script type="text/javascript">'+tables+'\n</script>\n'+link+'\n'+s[i:]
i=s.rindex('</body>'); s=s[:i]+couleurs+s[i:]
s=re.sub(r'(?<![\w.])(?:window\.)?history\.replaceState\(([^;]*?)\);',r'try { history.replaceState(\1); } catch (e) {}',s)
s=s.replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Pokémon Null 1.2.6 Damage Calculator, projet "Null Calculator" (NathanMelons, Baat01, Porydex et contributeurs). AGPL-3.0, moteur de calcul sous licence MIT. Modifié pour le tracker : couleurs, box automatique, images, dialogues, stockage. -->',1)
s=s.replace(' src="./porydex/index.html"','')
# outils repris du calculateur de Baat01
def avant(mark,txt,n=1):
    global s
    assert s.count(mark)>=1,mark
    s=s.replace(mark,txt+mark,n)
pv,frac=part('outils-pv.html').split('<!--FRACTIONS-->')
m='<input class="percent-hp calc-trigger" value="100" />%)'
assert s.count(m)==2,s.count(m)
s=s.replace(m,m+pv+frac)
i=s.index('id="header-dex-button"'); i=s.index('</button>',i)+9
s=s[:i]+'<button type="button" class="btn btn-small app-header-tab" id="header-categories-button">Move<br>Categories</button>'+s[i:]
i=s.index('id="megas-box2-toggle"'); i=s.index('</label>',i)+8
s=s[:i]+part('outils-reglages.html')+s[i:]
i=s.index('<div class="right-side-pannel'); i=s.rindex('</div>',0,i); i=s.rindex('</div>',0,i)
s=s[:i]+part('outils-mini.html')+s[i:]
avant('</head>','<style>'+part('outils.css')+'</style>')
i=s.rindex('</body>')
s=s[:i]+'<script type="text/javascript">'+(part('outils-baat01.js')+'\n</script><script type="text/javascript">'+part('outils-pv.js')).replace('\n</script><script type="text/javascript">','\x00').replace('</script','<\\/script').replace('\x00','\n</script><script type="text/javascript">')+'</script>\n'+s[i:]
# la page du calculateur est rangée dans app/null.html
import json
page='../app/null.html'
p=open(page,encoding='utf-8').read(); k='window.CALC_DOC='; i=p.index(k)+len(k); _,n=json.JSONDecoder().raw_decode(p[i:])
p=p[:i]+json.dumps(s,ensure_ascii=False).replace('</','<\\/')+p[i+n:]
open(page,'w',encoding='utf-8').write(p)
open(sys.argv[1],'w',encoding='utf-8').write(s) if len(sys.argv)>1 else None
