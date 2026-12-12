import asyncio, json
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
          var tr=g.race.track, S=tr.railSegs.map(s=>['rail'].concat(s.slice(0,5))), B=(tr.boundSegs||[]).map(s=>['fence'].concat(s.slice(0,4)));
          var all=S.concat(B);
          var pd=function(px,py,s){var dx=s[3]-s[1],dy=s[4]-s[2],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-s[1])*dx+(py-s[2])*dy)/l)); return Math.hypot(px-s[1]-dx*t,py-s[2]-dy*t);};
          var sd=function(a,b){return Math.min(pd(a[1],a[2],b),pd(a[3],a[4],b),pd(b[1],b[2],a),pd(b[3],b[4],a));};
          var conn=function(a,b){return (Math.hypot(a[3]-b[1],a[4]-b[2])<0.05)||(Math.hypot(b[3]-a[1],b[4]-a[2])<0.05);};
          var out=[];
          for(var i=0;i<all.length;i++){ var a=all[i]; for(var k=i+1;k<all.length;k++){ var c=all[k];
            if (Math.abs(a[1]-c[1])>8||Math.abs(a[2]-c[2])>8) continue;
            if (conn(a,c)) continue;
            // neighbours along one chain (share via one segment in between)
            if (k-i<=2 && a[0]===c[0]) { var m=all[i+1]; if (conn(a,m)&&(k===i+1||conn(m,c))) continue; }
            var d=sd(a,c); if (d<2.5){ var mx=(a[1]+a[3])/2,my=(a[2]+a[4])/2,j=tr.near[(my|0)*MAP+(mx|0)]; out.push([i,k,a[0]+(a[5]||''),c[0]+(c[5]||''),+d.toFixed(2),mx|0,my|0,j<0?-1:+(j/tr.N).toFixed(4)]); } } }
          var ends=[]; // chain ends: where a rail stops
          for (var i=0;i<S.length;i++){ var s=S[i], hasPrev=false, hasNext=false; for(var k=0;k<S.length;k++){ if(k===i) continue; var c=S[k]; if(Math.hypot(c[3]-s[1],c[4]-s[2])<0.05) hasPrev=true; if(Math.hypot(c[1]-s[3],c[2]-s[4])<0.05) hasNext=true; }
            if(!hasPrev||!hasNext){ var j=tr.near[(s[2]|0)*MAP+(s[1]|0)]; ends.push([i,hasPrev?'end':'start',s[5],+(j/tr.N).toFixed(4),s[1]|0,s[2]|0]); } }
          var E2=ends.map(e=>{var s=S[e[0]]; return e[1]==='start'?[s[1],s[2],e]:[s[3],s[4],e];}); var near=[];
            for(var a=0;a<E2.length;a++) for(var b=a+1;b<E2.length;b++){ var d=Math.hypot(E2[a][0]-E2[b][0],E2[a][1]-E2[b][1]); if(d<14) near.push([+d.toFixed(1),E2[a][2],E2[b][2],E2[a][0]|0,E2[a][1]|0,E2[b][0]|0,E2[b][1]|0]); }
            return {n:S.length,nb:B.length,out:out,ends:ends,near:near};})()""")
        print('rails',r['n'],'fence',r['nb'],'close pairs',len(r['out']))
        for o in r['out']: print(o)
        print('near ends'); [print(x) for x in r['near']]
        print('rail ends', len(r['ends']))
        for e in sorted(r['ends'],key=lambda e:e[3]): print(e)
        json.dump(r,open('/tmp/railall.json','w'))
        await b.close()
asyncio.run(main())
