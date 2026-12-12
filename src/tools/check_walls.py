import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        await pg.goto("file://"+(sys.argv[1] if len(sys.argv)>1 else "/home/claude/v8/play.html"))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        r=await pg.evaluate("""(async()=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var tr=g.race.track, S=tr.railSegs, N=tr.N;
          // distance from each map cell to the nearest drawn rail, by stamping the rails into a grid
          var near=new Uint8Array(MAP*MAP);
          S.forEach(function(s){ var L=Math.hypot(s[2]-s[0],s[3]-s[1]), n=Math.max(1,Math.ceil(L*2)); for(var k=0;k<=n;k++){ var x=s[0]+(s[2]-s[0])*k/n, y=s[1]+(s[3]-s[1])*k/n; for(var oy=-4;oy<=4;oy++)for(var ox=-4;ox<=4;ox++){ var qx=Math.round(x)+ox,qy=Math.round(y)+oy; if(qx>=0&&qy>=0&&qx<MAP&&qy<MAP&&ox*ox+oy*oy<=16) near[qy*MAP+qx]=1; } } });
          var bad=[]; for(var y=0;y<MAP;y++)for(var x=0;x<MAP;x++){ var i=y*MAP+x; if(tr.kind[i]===K_WALL && !near[i]) bad.push([x,y]); }
          // cluster
          var cl=[]; bad.forEach(function(p){ for(var c of cl){ if(Math.abs(c.x-p[0])<10&&Math.abs(c.y-p[1])<10){ c.n++; c.x=(c.x*(c.n-1)+p[0])/c.n; c.y=(c.y*(c.n-1)+p[1])/c.n; return; } } cl.push({x:p[0],y:p[1],n:1}); });
          cl=cl.filter(c=>c.n>=3).map(c=>{ var j=tr.near[(c.y|0)*MAP+(c.x|0)]; return [c.x|0,c.y|0,c.n, j<0?-1:+(j/N).toFixed(4)]; });
          // the other way: drawn rail with no wall under it
          var wallNear=function(x,y){ for(var oy=-3;oy<=3;oy++)for(var ox=-3;ox<=3;ox++){ var qx=Math.round(x)+ox,qy=Math.round(y)+oy; if(qx>=0&&qy>=0&&qx<MAP&&qy<MAP&&tr.kind[qy*MAP+qx]===K_WALL) return true;} return false; };
          var ghost=[]; S.forEach(function(s){ var mx=(s[0]+s[2])/2,my=(s[1]+s[3])/2; if(!wallNear(mx,my)){ var j=tr.near[(my|0)*MAP+(mx|0)]; ghost.push([mx|0,my|0, j<0?-1:+(j/N).toFixed(4)]); } });
          var gc=[]; ghost.forEach(function(p){ for(var c of gc){ if(Math.abs(c[0]-p[0])<12&&Math.abs(c[1]-p[1])<12){ c[3]++; return; } } gc.push([p[0],p[1],p[2],1]); });
          return {invisibleWalls:cl, railsWithoutWall:gc};})()""")
        print("invisible walls (x,y,cells,f):"); [print(" ",c) for c in r['invisibleWalls']]
        print("rails you'd pass through (x,y,f,pieces):"); [print(" ",c) for c in r['railsWithoutWall']]
        await b.close()
asyncio.run(main())
