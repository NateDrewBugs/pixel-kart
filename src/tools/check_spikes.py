import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        r=await pg.evaluate("""(async()=>{var g=game,E=()=>{var c=new Controls(); c.gas=true; return {menu:new Controls(),nav:[{},{},{},{}],p:[c,new Controls()]};};
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro(); for(var n=0;n<200;n++) g.update(1/60,E());
          var out=[];
          for (var rep=0; rep<3; rep++) {
            var j=Math.floor(0.075*N); h.x=tr.px[j]; h.y=tr.py[j]; h.heading=tr.ang[j]; h.v=150; h.absIdx=j; h.z=0; h.airV=0; h.fall=0;
            var rows=[];
            for(var n=0;n<120;n++){ var t0=performance.now(); g.update(1/60,E()); var t1=performance.now(); g.render(); var t2=performance.now();
              var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; if(jn>=0&&!h.airV) h.heading=tr.ang[jn];
              rows.push([n,+(t1-t0).toFixed(1),+(t2-t1).toFixed(1),h.airV?1:0]); }
            var air=rows.filter(r=>r[3]), gr=rows.filter(r=>!r[3]);
            var mx=function(a,i){return Math.max.apply(null,a.map(r=>r[i]));};
            var top=rows.slice().sort((a,b)=>(b[1]+b[2])-(a[1]+a[2])).slice(0,5);
            out.push({rep:rep, groundMaxU:mx(gr,1), groundMaxR:mx(gr,2), airMaxU:mx(air,1), airMaxR:mx(air,2), worst5:top});
          }
          return out;})()""")
        for x in r: print(x)
        await b.close()
asyncio.run(main())
