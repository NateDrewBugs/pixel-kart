# Rebuilds src/p9_sfx_data.js (too big for the repo as one file) from:
#   the repo's sfx.js (the sound effects), the music mp3s at the top of the repo,
#   and src/music/race_embedded.mp3 (the in-game race loop, a different cut from race.mp3).
# Run from the repo root:  python3 src/tools/make_sfx_data.py
import re, base64, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORDER = ['finallap', 'lap2', 'star', 'a10', 'achieve', 'alarm', 'boom', 'buzz', 'cometgo', 'cometspin', 'count', 'engine', 'glass', 'hititem', 'hop', 'hover', 'idle', 'intro', 'lose', 'roll', 'menu', 'pass', 'race', 'races', 'ready', 'screech', 'select', 'shock', 'sparks', 'splash', 'splat', 'thud', 'whoosh', 'win', 'impact', 'leaves', 'metal']
MUSIC = {"race": "src/music/race_embedded.mp3", "menu": "menu.mp3", "star": "star.mp3", "lap2": "lap2.mp3",
         "finallap": "finallap.mp3", "win": "win.mp3", "races": "races.mp3", "lose": "lose.mp3", "achieve": "achieve.mp3"}
sfx = open(os.path.join(ROOT, "sfx.js")).read()
val = dict(re.findall(r'\n  ([A-Za-z0-9_]+): "([^"]*)"', sfx))
for k, f in MUSIC.items():
    val[k] = base64.b64encode(open(os.path.join(ROOT, f), "rb").read()).decode()
out = "// ---------------------------------------------------------------- sound data (embedded)\nvar SFX_DATA = {\n"
out += "".join('  %s: "%s",\n' % (k, val[k]) for k in ORDER) + "};\n"
open(os.path.join(ROOT, "src", "p9_sfx_data.js"), "w").write(out)
print("p9_sfx_data.js", len(out))
