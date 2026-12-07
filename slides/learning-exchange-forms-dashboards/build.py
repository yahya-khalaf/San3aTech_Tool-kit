import sys,re,json,base64,urllib.request
tpl=sys.argv[1]
doc=json.load(open('/home/claude/deckgen/doc.json'))
logo=open('/home/claude/san3atech_tool-kit/app/public/brand/san3a-academy-logo-480.png','rb').read()
assets={'logo':'data:image/png;base64,'+base64.b64encode(logo).decode()}
fonts=[]; UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'}
for fam,spec,key,w in [('Montserrat','Montserrat:wght@600..800','f-montserrat','600 800'),('Source Sans 3','Source+Sans+3:wght@400..700','f-sourcesans','400 700'),('JetBrains Mono','JetBrains+Mono:wght@400..700','f-jbmono','400 700')]:
    css=urllib.request.urlopen(urllib.request.Request('https://fonts.googleapis.com/css2?family='+spec+'&display=swap',headers=UA)).read().decode()
    blk=[b for b in css.split('@font-face') if 'U+0000-00FF' in b][0]
    url=re.search(r'url\((https:[^)]+\.woff2)\)',blk).group(1)
    assets[key]='data:font/woff2;base64,'+base64.b64encode(urllib.request.urlopen(urllib.request.Request(url,headers=UA)).read()).decode()
    fonts.append({'family':fam,'asset':key,'weight':w})
doc={"$schema":"https://bento.page/schema/slides.json",**doc,"modified":"2026-12-07T11:00:00.000Z","fonts":fonts}
d='/mnt/project-files/learning-exchange-slides/'
json.dump({**doc,'assets':assets},open(d+'learning-exchange-deck.bento.json','w'),ensure_ascii=False)
body=(json.dumps(doc,ensure_ascii=False,separators=(',',':'))[:-1]+',\n"assets":'+json.dumps(assets,separators=(',',':'))+'}').replace('<','\\u003c')
s=open(tpl,encoding='utf-8').read()
m=re.search(r'(<script type="application/bento\+json" id="bento-doc">)(.*?)(</script>)',s,re.S)
i=s.find('<div data-bento-preview="1">'); k=s.find('<script data-bento-preview="1">')
ph='<div data-bento-preview="1"><div style="position:fixed;inset:0;z-index:2147483000;background:#240D18;color:#F7F3F4;display:flex;align-items:center;justify-content:center;font:700 20px/1.4 Arial,sans-serif;letter-spacing:2px">SAN3A ACADEMY · LEARNING EXCHANGE</div></div>\n'
out=s[:m.start(2)]+'\n'+body+'\n'+s[m.end(2):i]+ph+s[k:]
out=out.replace('<title>Bento Slides Showcase — bento/slides</title>','<title>Learning Exchange: Google Forms Dashboards — bento/slides</title>')
assert 'ownerPriv' not in out and 'Bento Slides Showcase' not in out
open(d+'San3a_Learning_Exchange_Forms_Dashboards.bento.html','w',encoding='utf-8').write(out); print(len(out))
