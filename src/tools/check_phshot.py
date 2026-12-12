import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        r=await pg.evaluate("""(async()=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          var rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N,shots=[],tex=[];
          for(var y=0;y<MAP;y+=2)for(var x=0;x<MAP;x+=2) tex.push(tr.tex[y*MAP+x]);
          var segs=(tr.boundSegs||[]).map(b=>[b[0],b[1],b[2],b[3]]); var bad=[]; segs.forEach(b=>{var mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2,d=tr.dist[(my|0)*MAP+(mx|0)]; if(d<tr.boundB-4) bad.push([mx|0,my|0,d|0]);}); var trees=tr.trees.map(t=>[t[0],t[1],t[3]||'']);
          rc.skipIntro(); for(var n=0;n<200;n++) g.update(1/60,E());
          var place=function(x,y,a,tm){ if(tm!==undefined){rc.time=tm; rc.hazT=-1;} h.x=x;h.y=y;h.heading=a;h.v=0; var v=rc.views[0]; v.camAng=a; v.camX=x-Math.cos(a)*26; v.camY=y-Math.sin(a)*26; for(var q=0;q<3;q++){ g.update(1/60,E()); if(tm!==undefined){rc.time=tm; rc.hazT=-1;} } h.x=x;h.y=y;h.heading=a; g.render(); shots.push(Array.from(fb)); };
          var P2=function(f,back,tm){var j=Math.floor(f*N), jj=(j-back+N)%N; place(tr.px[jj],tr.py[jj],tr.ang[jj],tm);};
          P2(0.002,12); P2(0.075,14); P2(0.0886,3); P2(0.29,14); P2(0.30,3); P2(0.9048,10); P2(0.5,14); P2(0.83,10);
          var place2=function(x,y,x2,y2){ place(x,y,Math.atan2(y2-y,x2-x)); }; place2(680,605,616,541); place2(600,541,470,541);
          return {segs:segs,bad:bad,bb:tr.boundB,fly:0,fly2:0,s:shots,w:FBW,h:H,tex:tex,m:MAP,trees:trees};})()""")
        ims=[]
        for px in r['s']:
            im=Image.new('RGB',(r['w'],r['h'])); im.putdata([(v&255,(v>>8)&255,(v>>16)&255) for v in px]); ims.append(im)
        W,Hh=r['w'],r['h']; c=Image.new('RGB',(W*2,Hh*((len(ims)+1)//2)))
        for i,im in enumerate(ims): c.paste(im,((i%2)*W,(i//2)*Hh))
        c.resize((c.width*2,c.height*2),Image.NEAREST).save('/tmp/cowshots.png')
        m=r['m']//2; t=Image.new('RGB',(m,m)); t.putdata([(v&255,(v>>8)&255,(v>>16)&255) for v in r['tex']]); d=ImageDraw.Draw(t)
        for a in r['segs']: d.line((a[0]/2,a[1]/2,a[2]/2,a[3]/2),fill=(255,255,255))
        print('bad',len(r['bad']),r['bad'][:20],r['bb'])
        for x,y,k in []: d.rectangle((x/2-1,y/2-1,x/2+1,y/2+1),fill=(255,0,255))
        t.save('/tmp/cowtop.png'); print(errs[:3], len(ims), r['fly'], r['fly2']); await b.close()
asyncio.run(main())
