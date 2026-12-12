import asyncio
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file://" + __import__("os").environ.get("PK_PLAY", __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "..", "..", "pk_build", "play_full.html"))))
        for _ in range(60):
            await pg.mouse.click(400,300); await pg.wait_for_timeout(500)
            if await pg.evaluate("typeof game!=='undefined' && !game.boot && game.state==='title'"): break
        shots=[]
        for ban,pop in [("FINAL LAP!",0.5),("NEW RECORD!",0),("LAP 2",0.1),(None,0.5)]:
            r=await pg.evaluate("""(async([ban,pop])=>{var g=game,E=()=>({menu:new Controls(),nav:[{},{},{},{}],p:[new Controls(),new Controls()]});
              if(!g.race){ g.mode='vs'; g.players=1; g.loadTrack(themeByName('PHANTOM PIER'),'race'); while(g.state==='loading'){ g.update(1/60,E()); await new Promise(r=>setTimeout(r,0)); } g.race.skipIntro(); for(var n=0;n<200;n++) g.update(1/60,E()); }
              var rc=g.race,h=rc.humans[0],v=rc.views[0]; v.banner=ban; v.bannerT=ban?1:0; rc.t=0.2; h.trickPop=pop; h.comboT=1; h.trickN=2; h.comboN=2; g.t=0.01; g.render(); return {px:Array.from(fb),w:FBW,h:H};})""",[ban,pop])
            im=Image.new('RGB',(r['w'],r['h'])); im.putdata([(v&255,(v>>8)&255,(v>>16)&255) for v in r['px']]); shots.append(im.crop((0,0,r['w'],90)))
        W,H=shots[0].size; c=Image.new('RGB',(W*2,H*2))
        for i,im in enumerate(shots): c.paste(im,((i%2)*W,(i//2)*H))
        c.resize((c.width*3,c.height*3),Image.NEAREST).save('/tmp/trickban.png'); print(errs)
        await b.close()
asyncio.run(main())
