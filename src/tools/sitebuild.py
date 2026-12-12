# builds the GitHub-site files from ../pk_build/play_full.html:  python3 src/tools/sitebuild.py <BUILD number>
# (also writes ../pk_build/play_unlocked.html, the everything-unlocked test copy)
#  site/play.html (sound keys that ship as mp3 stripped, SFX_DATA moved out),
#  site/sfx.js (the sound effects), site/sw.js (cache version + file list)
import re, sys, os
TOOLS = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(TOOLS)); OUT = os.path.join(os.path.dirname(ROOT), "pk_build")
ver = sys.argv[1]
s = open(os.path.join(OUT, 'play_full.html')).read()
for k in ['race','menu','star','lap2','finallap','win','races','lose','achieve']:
    s = re.sub(r'\n\s*%s: "[^"]*",?' % k, '', s)
a = s.index('var SFX_DATA = {'); b = s.index('\n};', a) + 3
sfx = s[a:b]
s = s[:a] + 'var SFX_DATA = window.SFX_DATA || {};   // (the sounds come from sfx.js beside the page)' + s[b:]
i = s.index('<script>')
s = s[:i] + '<script src="sfx.js"></script>\n' + s[i:]
open(os.path.join(ROOT, 'play.html'), 'w').write(s)
open(os.path.join(OUT, 'play_unlocked.html'), 'w').write(s.replace('var TEST_UNLOCKS = false; ', 'var TEST_UNLOCKS = true;  ').replace('var TEST_CUPS = false;', 'var TEST_CUPS = true;'))   # (test copy: everything unlocked - never put on the site)
open(os.path.join(ROOT, 'sfx.js'), 'w').write('// Pixel Kart GP sound effects (c) 2026 NateDrew. All rights reserved.\nwindow.' + sfx.replace('var SFX_DATA', 'SFX_DATA', 1) + '\n')
w = open(os.path.join(ROOT, 'sw.js')).read()
w = re.sub(r'pixel-kart-v\d+', 'pixel-kart-v%s' % ver, w)
if '"sfx.js"' not in w: w = w.replace('"play.html", ', '"play.html", "sfx.js", ', 1)
open(os.path.join(ROOT, 'sw.js'), 'w').write(w)
print('play.html', len(s.encode()), 'room', 2*1024*1024 - len(s.encode()), 'sfx.js', len(sfx))
