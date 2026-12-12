import asyncio, sys
from playwright.async_api import async_playwright
TR=["COLOR ROAD","TEMPLE GARDEN","RUNWAY RUSH","SKY RINGWAY","STAR DONUT","PHANTOM PIER"]
async def one(p,name):
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = await b.new_page()
    await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
    for _ in range(60):
        await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
        if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
    r=await pg.evaluate("""(async(name)=>{var g=game,E=()=>{var c=new Controls(); c.gas=true; return {menu:new Controls(),nav:[{},{},{},{}],p:[c,new Controls()]};};
      g.mode='vs'; g.players=1; g.loadTrack(themeByName(name),'race');
      while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
      var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N; rc.skipIntro();
      for(var n=0;n<200;n++){ g.update(1/60,E()); g.render(); }
      var R=(tr.rampGeo||[]).map(o=>o.j); if(!R.length) return 'no ramps';
      var out=[];
      for (var pass=0; pass<2; pass++) for (var ri=0; ri<Math.min(R.length,3); ri++) {
        var j=(R[ri]-Math.floor(0.012*N)+N)%N; h.x=tr.px[j]; h.y=tr.py[j]; h.heading=tr.ang[j]; h.v=150; h.absIdx=j; h.z=0; h.vz=0; h.airV=0; h.fall=0;
        var mx=0, air=0, ground=[], airT=[];
        for(var n=0;n<110;n++){ var t0=performance.now(); g.update(1/60,E()); g.render(); var dt=performance.now()-t0;
          var jn=tr.near[(h.y|0)*MAP+(h.x|0)]; if(jn>=0&&!h.airV) h.heading=tr.ang[jn]; if(h.z>3){air++; airT.push(dt);} else ground.push(dt); }
        var mxA=airT.length?Math.max(...airT):0, mxG=Math.max(...ground);
        out.push('p'+pass+' r'+ri+' air'+air+' maxAir '+mxA.toFixed(1)+' maxGnd '+mxG.toFixed(1));
      }
      return out;})("""+repr(name)+")")
    await b.close(); return r
async def main():
    async with async_playwright() as p:
        for t in TR:
            print(t, await one(p,t), flush=True)
asyncio.run(main())
