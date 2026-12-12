import asyncio, json, collections
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        await pg.evaluate("""(async()=>{var g=game,E=()=>{var c=new Controls(); c.gas=true; return {menu:new Controls(),nav:[{},{},{},{}],p:[c,new Controls()]};}; window.E9=E;
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro(); for(var n=0;n<200;n++) g.update(1/60,E());
          var j=Math.floor(0.075*N); h.x=tr.px[j]; h.y=tr.py[j]; h.heading=tr.ang[j]; h.v=150; h.absIdx=j; })()""")
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{'interval':100}); await cdp.send('Profiler.start')
        r=await pg.evaluate("""(()=>{var g=game,rc=g.race,h=rc.humans[0],tr=rc.track,E=window.E9,rows=[];
          for(var n=0;n<120;n++){ var t0=performance.now(); g.update(1/60,E()); g.render(); var t1=performance.now(); var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; if(jn>=0&&!h.airV) h.heading=tr.ang[jn]; rows.push(+(t1-t0).toFixed(1)); }
          return rows;})()""")
        prof=(await cdp.send('Profiler.stop'))['profile']
        print('frame ms >8:', [(i,x) for i,x in enumerate(r) if x>8])
        nodes={n['id']:n for n in prof['nodes']}
        dt=collections.Counter()
        samples=prof['samples']; deltas=prof['timeDeltas']
        for s,d in zip(samples,deltas): 
            n=nodes[s]; cf=n['callFrame']; dt[(cf['functionName'] or '(anon)')+':'+str(cf['lineNumber'])]+=d
        tot=sum(dt.values())
        for k,v in dt.most_common(18): print(round(v/1000,1),'ms',k)
        await b.close()
asyncio.run(main())
