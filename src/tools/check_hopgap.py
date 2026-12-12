import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        r=await pg.evaluate("""(async()=>{var g=game,E=(gas,hop)=>{var c=new Controls(); c.gas=gas; c.drift=!!hop; c.hop=!!hop; return {menu:new Controls(),nav:[{},{},{},{}],p:[c,new Controls()]};};
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro(); for(var n=0;n<100;n++) g.update(1/60,E(false));
          // find, along lane L, a stretch of void (a notch) and how long it is
          var probe=function(f0,f1,lane){ var a=-1,b2=-1; for(var j=Math.floor(f0*N);j<Math.floor(f1*N);j++){ var x=tr.px[j]-tr.ty[j]*lane,y=tr.py[j]+tr.tx[j]*lane; var v=tr.surface(x,y)===K_VOID; if(v&&a<0)a=j; if(v) b2=j; } return [a,b2]; };
          var run=function(j0,lane,hopAt){ h.x=tr.px[j0]-tr.ty[j0]*lane; h.y=tr.py[j0]+tr.tx[j0]*lane; h.heading=tr.ang[j0]; h.v=130; h.z=0; h.vz=0; h.fall=0; h.airV=0; h.hop=0; h.boost=0; h.drift=0;
            var fellAt=null; for(var n=0;n<120;n++){ var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; var hp = hopAt!==null && jn>=hopAt && jn<hopAt+3 && !(h.hop>0);
              g.update(1/60,E(true,hp)); if(jn>=0){h.heading=tr.ang[jn];} if(h.fall>0&&!fellAt){ fellAt=jn; break; } } return fellAt; };
          var out={N:N};
          [[0.94,0.975,-24],[0.94,0.975,-30],[0.895,0.915,-24],[0.895,0.915,-30],[0.945,0.96,24],[0.945,0.96,30]].forEach(function(t){ var pr=probe(t[0],t[1],t[2]); var len=pr[0]<0?0:Math.hypot(tr.px[pr[1]]-tr.px[pr[0]],tr.py[pr[1]]-tr.py[pr[0]]);
            var j0=pr[0]-60; out[t[0]+"@"+t[2]]={void:pr,len:+len.toFixed(1),noHop:run(j0,t[2],null),hopEarly:run(j0,t[2],pr[0]-4),hopLate:run(j0,t[2],pr[0]+2)}; });
          var side=function(hopNow){ var j=Math.floor(0.02*N), lane=-28; h.x=tr.px[j]-tr.ty[j]*lane;h.y=tr.py[j]+tr.tx[j]*lane;h.heading=tr.ang[j]-0.9;h.v=120;h.z=0;h.vz=0;h.fall=0;h.hop=0;h.airV=0;h.drift=0;
            var x0=h.x,y0=h.y, overAt=-1; for(var n=0;n<60;n++){ g.update(1/60,E(true, hopNow&&n===3)); if(overAt<0&&tr.surface(h.x,h.y)===K_VOID) overAt=n; if(h.fall>0) return {over:overAt,fell:n,dist:+Math.hypot(h.x-x0,h.y-y0).toFixed(1)}; } return {over:overAt,fell:-1}; };
          out.sideNoHop=side(false); out.sideHop=side(true);
          return out;})()""")
        print(r); print(errs[:3]); await b.close()
asyncio.run(main())
