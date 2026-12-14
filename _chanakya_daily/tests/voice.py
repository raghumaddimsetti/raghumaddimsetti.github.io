# Run python -m http.server 8077 --directory assets first. Requires Playwright and Chromium.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 c=b.new_context(viewport={'width':360,'height':800},is_mobile=True)
 t=c.new_page();t.set_default_timeout(10000);errors=[];t.on("pageerror",lambda e:errors.append(e))
 t.add_init_script("""window.Phone={speak:(s,l,i)=>{window.reply=s;setTimeout(()=>ttsEnd(i,true),10)},hear:(l,id)=>window.hearing=id,silence:()=>{},mode:m=>window.modeCalled=m}""")
 t.on('dialog',lambda d:d.accept())
 t.goto('http://127.0.0.1:8077/')
 t.evaluate('handsEnabled(true);voiceLaunch()')
 def talk(s):
  t.wait_for_function("active!==null && window.hearing===active.id")
  t.evaluate('s=>heard(window.hearing,s)',s)
  print(s,t.evaluate('window.reply')[:43])
 t.evaluate("""window.actions=[];Phone.feature=(k,v)=>{if(k==='cancel')return;actions.push(k);if(k==='dial')return;setTimeout(()=>plusResult(k,k==='read'?'test '.repeat(100):'mock result'),20)};true""")
 for x in ['English','open profile','open vision','open talk','my life','add task Study chemistry','add shopping Rice','shopping list','complete item one','yes','my tasks','interview practice','answer tips','daily briefing','Hindi','समय','जोड़ो दूध','सूची','Tamil','பட்டியல்','Kannada','ಪಟ್ಟಿ','English','set alarm at 7 AM','no','set alarm at 8 AM','yes','read document','next','stop listening']:talk(x)
 print(t.evaluate('lists'),errors);assert t.evaluate("lists[1][0].done && lists[0][1].text==='दूध' && !access");assert t.evaluate("actions.filter(a=>a==='clock').length===1");assert not errors
