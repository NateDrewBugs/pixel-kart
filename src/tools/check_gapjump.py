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
        r=await pg.evaluate("""(async()=>{var g=game,E=(gas)=>{var c=new Controls(); c.gas=gas; return {menu:new Controls(),nav:[{},{},{},{}],p:[c,new Controls()]};};
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro(); for(var n=0;n<100;n++) g.update(1/60,E(false));
          var fOf=(x,y)=>{var j=tr.near[(y|0)*MAP+(x|0)]; return j<0?-1:+(j/N).toFixed(4);};
          var drive=function(f,lane,v,steps){var j=Math.floor(f*N); h.x=tr.px[j]-tr.ty[j]*lane; h.y=tr.py[j]+tr.tx[j]*lane; h.heading=tr.ang[j]; h.v=v; h.z=0; h.vz=0; h.airV=0; h.fall=0; h.boost=0; h.absIdx=j;
            var mz=0,fell=false,up=null,land=null,vmax=0,vTake=0; for(var n=0;n<steps;n++){ g.update(1/60,E(true)); var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; if(jn>=0) h.heading=tr.ang[jn]; if(h.fall>0) fell=true; if(h.z>3&&!up){up=fOf(h.x,h.y); vTake=h.v|0;} if(up&&h.z<=0.01&&!land&&!fell) land=fOf(h.x,h.y); mz=Math.max(mz,h.z);} return {lane:lane,v0:v,take:up,vTake:vTake,land:land,fell:fell,mz:+mz.toFixed(0)}; };
          var out=[]; [[0.075,'gap1 0.0898-0.1107'],[0.133,'gap2 0.1469-0.1678']].forEach(function(s){ [0,-20,20].forEach(function(l){ [100,140].forEach(function(v){ var o=drive(s[0],l,v,240); o.g=s[1]; out.push(o); }); }); });
          return out;})()""")
        for o in r: print(o)
        await b.close()
asyncio.run(main())
