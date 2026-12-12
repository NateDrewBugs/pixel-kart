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
        r=await pg.evaluate("""(async()=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var tr=g.race.track, S=tr.railSegs, out=[];
          var cr=function(A,B){var rx=A[2]-A[0],ry=A[3]-A[1],sx=B[2]-B[0],sy=B[3]-B[1],den=rx*sy-ry*sx; if(Math.abs(den)<1e-9) return null; var t=((B[0]-A[0])*sy-(B[1]-A[1])*sx)/den,u=((B[0]-A[0])*ry-(B[1]-A[1])*rx)/den; return t>0.01&&t<0.99&&u>0.01&&u<0.99?[A[0]+rx*t,A[1]+ry*t]:null;};
          for(var i=0;i<S.length;i++) for(var k=i+2;k<S.length;k++){ var X=cr(S[i],S[k]); if(X){ var j=tr.near[(X[1]|0)*MAP+(X[0]|0)]; out.push([i,k,S[i][4],S[k][4],X[0]|0,X[1]|0, j<0?-1:+(j/tr.N).toFixed(4)]); } }
          // also: near-parallel overlaps (two rails within 1.5 units, different chains)
          return [S.length,out.slice(0,40),out.length];})()""")
        print(r[0], r[2]); 
        for o in r[1]: print(o)
        await b.close()
asyncio.run(main())
