// ҳар атрибут дар нохунак, ҳар тег баста
import {chromium} from 'file:///D:/kitobi-man/node_modules/playwright/index.mjs';import fs from 'node:fs';const b=await chromium.launch();const p=await b.newPage();let n=0;
for(const f of fs.readdirSync('project').filter(x=>x.endsWith('.dc.html'))){const q='project/'+f,s=fs.readFileSync(q,'utf8');const i=s.indexOf('</helmet>')+9,j=s.indexOf('</x-dc>');const h=await p.evaluate(t=>{const d=new DOMParser().parseFromString('<body>'+t+'</body>','text/html');return d.body.innerHTML},s.slice(i,j));fs.writeFileSync(q,s.slice(0,i)+'\n'+h.trim()+'\n'+s.slice(j));n++}
console.log(n);await b.close();
