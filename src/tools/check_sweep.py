import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
LANE=float(sys.argv[1]); TAG=sys.argv[2]; F0=float(sys.argv[3]); F1=float(sys.argv[4]); STEP=float(sys.argv[5])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        await pg.evaluate("""(async()=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
          g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race');
          while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); }
          g.race.skipIntro(); for(var n=0;n<120;n++) g.update(1/60,E());})()""")
        fs=[]; f=F0
        while f<F1-1e-9: fs.append(round(f,4)); f+=STEP
        ims=[]
        for f in fs:
            px=await pg.evaluate("""(([f,lane])=>{var g=game,rc=g.race,h=rc.humans[0],tr=rc.track,N=tr.N,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
              var j=Math.floor(f*N), x=tr.px[j]-tr.ty[j]*lane, y=tr.py[j]+tr.tx[j]*lane, a=tr.ang[j];
              h.x=x;h.y=y;h.heading=a;h.v=0;h.z=0;h.fall=0; var v=rc.views[0]; v.camAng=a; v.camX=x-Math.cos(a)*26; v.camY=y-Math.sin(a)*26;
              g.update(1/60,E()); h.x=x;h.y=y;h.heading=a;h.z=0;h.fall=0; v.camAng=a; v.camX=x-Math.cos(a)*26; v.camY=y-Math.sin(a)*26; g.render(); return Array.from(fb);})""", [f,LANE])
            W=await pg.evaluate("FBW"); H=await pg.evaluate("H")
            im=Image.new('RGB',(W,H)); im.putdata([(v&255,(v>>8)&255,(v>>16)&255) for v in px]); ImageDraw.Draw(im).text((W-48,2),"%.4f"%f,fill=(255,255,0)); ims.append(im)
        W,H=ims[0].size; cols=4; rows=(len(ims)+cols-1)//cols; c=Image.new('RGB',(W*cols,H*rows))
        for i,im in enumerate(ims): c.paste(im,((i%cols)*W,(i//cols)*H))
        c.save('/tmp/sweep_%s.png'%TAG); print(TAG,len(ims),c.size)
        await b.close()
asyncio.run(main())
