# Builds the whole game into one file: ../pk_build/play_full.html (beside the repo, not in it).
# Every sound is embedded in that file, so it can be played on its own.
# Run from anywhere:  python3 src/tools/build.py   (then sitebuild.py makes the GitHub-site files)
import os, subprocess, sys
TOOLS = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(TOOLS); ROOT = os.path.dirname(SRC)
OUT = os.path.join(os.path.dirname(ROOT), "pk_build"); os.makedirs(OUT, exist_ok=True)
if not os.path.exists(os.path.join(SRC, "p9_sfx_data.js")):      # (too big for the repo: rebuilt from sfx.js + the mp3s)
    subprocess.check_call([sys.executable, os.path.join(TOOLS, "make_sfx_data.py")])
head = open(os.path.join(SRC, "head.html")).read()
parts = ['p0_consts.js','themes_old.js','p0_themes_new.js','r1_helpers.js','r2_font.js','r3_sprites.js','r4_models.js','p2_sprites.js','r5_curves.js','p3_track.js','p4_kart.js','p5_race.js','p6_render.js','p6b_backdrop.js','p7_game.js','p7b_profile.js','p7c_cosmetics.js','p7d_hud.js','p9_sfx_data.js','p9_audio.js','p8_input.js','p8d_binds.js','p8b_net.js','p8c_friends.js','p8e_presence.js','p8f_chat.js','p5b_hazards.js','p9b_replay.js','p5c_mission.js']
out = head + "\n".join(open(os.path.join(SRC, p)).read().rstrip() + "\n" for p in parts) + "</script>\n</body>\n</html>\n"
open(os.path.join(OUT, "play_full.html"), "w").write(out); print("built", len(out))
