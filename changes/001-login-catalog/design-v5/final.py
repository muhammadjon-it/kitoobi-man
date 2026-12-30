# файлҳои канвас: дар саҳифаи «Ҳама якҷоя» ба ҷойи садҳо расм як варақи тайёр
import re
ids=dict(l.split() for l in open('ids.txt') if l.strip())
for k,t in (('All','Веб дар компютер'),('AllPhone','Веб дар телефон'),('AllApp','Барномаи мобилӣ')):
    f=f'project/{k}.dc.html'; s=open(f,encoding='utf8').read()
    i=s.index('<div style="display: flex; gap:'); j=s.index('</x-dc>')
    s=s[:i]+f'<img src="/_blob/{ids["s-sh"+k]}" alt="Ҳамаи экранҳо: {t}" style="width: 2380px; height: auto; display: block">\n</div>\n</div>\n'+s[j:]
    open(f,'w',encoding='utf8').write(s)
