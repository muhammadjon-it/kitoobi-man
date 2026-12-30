import { chooseLanguage, LANGUAGE_COOKIE, LANGUAGES } from "@/i18n/choose-language";
import { loadMessages } from "@/i18n/load-messages";

export const dynamic = "force-static";

// Kept in the browser by public/sw.js and shown when there is no connection, so it needs no other file
// and carries all three languages.
export async function GET(): Promise<Response> {
  const texts = Object.fromEntries(
    await Promise.all(
      LANGUAGES.map(async (language) => {
        const { appName, loadFailed, noConnection, retry } = (await loadMessages(language)).common as Record<string, string>;
        return [language, { appName, loadFailed, noConnection, retry }];
      }),
    ),
  );
  const fallback = texts[chooseLanguage({})]!;
  const html = `<!doctype html>
<html lang="tg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fallback.appName}</title>
<style>
body{margin:0;padding:24px 20px;color:#141b34;font:400 16px/1.45 Arial,sans-serif}
main{display:grid;gap:14px;justify-items:start;max-width:560px;padding:28px 24px;border-radius:16px;background:#fbeae8}
h1{margin:0;font-size:24px}p{margin:0}
button{min-height:52px;padding:0 22px;border:1.5px solid #bac3dd;border-radius:14px;background:#fff;color:inherit;font:600 16px Arial,sans-serif;cursor:pointer}
button:focus-visible{outline:3px solid #d98e04;outline-offset:2px}
</style>
</head>
<body>
<main role="alert"><h1>${fallback.loadFailed}</h1><p>${fallback.noConnection}</p><button type="button">${fallback.retry}</button></main>
<script>
var texts=${JSON.stringify(texts).replaceAll("<", "\\u003c")};
var chosen=(document.cookie.match(/(?:^|; )${LANGUAGE_COOKIE}=(\\w+)/)||[])[1]||(navigator.language||"").slice(0,2).toLowerCase();
var text=texts[chosen];
if(text){document.documentElement.lang=chosen;document.title=text.appName;document.querySelector("h1").textContent=text.loadFailed;document.querySelector("p").textContent=text.noConnection;document.querySelector("button").textContent=text.retry}
document.querySelector("button").onclick=function(){location.reload()};
</script>
</body>
</html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
