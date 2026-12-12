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
          var acc={}; var wrap=function(obj,name,lab){ var f=obj[name]; obj[name]=function(){ var t0=performance.now(); var r=f.apply(this,arguments); acc[lab]=(acc[lab]||0)+performance.now()-t0; return r; }; };
          wrap(Renderer.prototype,'world','world'); wrap(Renderer.prototype,'sprites','sprites'); wrap(Race.prototype,'update','raceUpd');
          ['drawKart','kart','hud','drawHud','particles','drawParticles','backdrop','sky'].forEach(function(n){ if(Renderer.prototype[n]) wrap(Renderer.prototype,n,n); });
          if (Game.prototype.drawHud) wrap(Game.prototype,'drawHud','ghud');
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro();
          for(var n=0;n<200;n++) { g.update(1/60,E()); g.render(); }
          var j=Math.floor(0.075*N); h.x=tr.px[j]; h.y=tr.py[j]; h.heading=tr.ang[j]; h.v=150; h.absIdx=j;
          var rows=[];
          for(var n=0;n<120;n++){ acc={}; var t0=performance.now(); g.update(1/60,E()); g.render(); var t1=performance.now(); var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; if(jn>=0&&!h.airV) h.heading=tr.ang[jn];
            var o={n:n,tot:+(t1-t0).toFixed(1),air:h.airV?1:0}; for(var k in acc) o[k]=+acc[k].toFixed(1); rows.push(o); }
          rows.sort((a,b)=>b.tot-a.tot); return rows.slice(0,8);})()""")
        for x in r: print(x)
        await b.close()
asyncio.run(main())
