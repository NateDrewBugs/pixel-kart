import asyncio, json, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        r=await pg.evaluate("""(async()=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var tr=g.race.track, tex=[]; for(var y=0;y<MAP;y++)for(var x=0;x<MAP;x++) tex.push(tr.tex[y*MAP+x]);
          return {tex:tex,m:MAP,rails:tr.railSegs.map(s=>s.slice(0,6)),pts:(function(){var o=[],N=tr.N; for(var i=0;i<N;i+=4){var d=Math.abs(wrap(tr.ang[(i+6)%N]-tr.ang[(i-6+N)%N])); if(d>0.4 && (!o.length||Math.hypot(o[o.length-1][0]-tr.px[i],o[o.length-1][1]-tr.py[i])>40)) o.push([tr.px[i],tr.py[i],+(i/N).toFixed(3)]);} return o;})(),sc:1};})()""")
        m=r['m']; t=Image.new('RGB',(m,m)); t.putdata([(v&255,(v>>8)&255,(v>>16)&255) for v in r['tex']])
        t=t.resize((m*3,m*3),Image.NEAREST); d=ImageDraw.Draw(t)
        for s in r['rails']:
            d.line((s[0]*3,s[1]*3,s[2]*3,s[3]*3),fill=(255,0,255) if s[4]<0 else (0,255,255),width=2)
            d.ellipse((s[0]*3-2,s[1]*3-2,s[0]*3+2,s[1]*3+2),outline=(255,255,0))
        t.save('/tmp/railtop.png'); json.dump({'pts':r['pts'],'sc':r['sc']},open('/tmp/railpts.json','w'))
        await b.close()
asyncio.run(main())
