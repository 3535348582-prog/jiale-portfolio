"""Build a small interactive entry page and losslessly extract original maps."""
import base64
import json
import re
import shutil
from pathlib import Path


def build_voyage(voyage_bytes: bytes, target: Path, preview_path: Path) -> None:
    previews = json.loads(preview_path.read_text(encoding='utf-8'))
    page = voyage_bytes.decode('utf-8')
    texture_dir = target.parent / 'voyage-textures'
    texture_dir.mkdir(parents=True, exist_ok=True)
    medium = texture_dir / 'medium'
    medium.mkdir(exist_ok=True)
    source_medium = preview_path.parent / 'voyage-medium'
    files = {'earth': 'earth.jpg', 'jupiter': 'jupiter.jpg',
             'clouds': 'clouds.jpg', 'water': 'water.png', 'ice': 'ice.jpg'}
    for name, filename in files.items():
        pattern = re.compile(r"(" + name + r":')(data:[^']+)(')")
        matches = list(pattern.finditer(page))
        if len(matches) != 1:
            raise ValueError(f'Expected exactly one {name} texture')
        original = matches[0].group(2)
        data = base64.b64decode(original.split(',', 1)[1], validate=True)
        (texture_dir / filename).write_bytes(data)
        shutil.copyfile(source_medium / filename, medium / filename)
        page = pattern.sub(lambda m: m.group(1) + previews[name] + m.group(3), page, count=1)

    # Decode and upload one detailed texture at a time. Existing preview maps
    # remain usable if a high-resolution resource cannot be fetched.
    marker = '    textureLimit(span){'
    upgrade = '''    async loadDetailedPhotos(urls) {
      const names = ['earth', 'weather', 'hydro', 'frozen', 'jupiter'];
      for (const name of names) {
        try {
          const detailed = await loadMap(urls[name]);
          await new Promise(resolve => {
            const schedule = window.requestIdleCallback ? window.requestIdleCallback.bind(window) : (fn => setTimeout(fn, 40));
            schedule(resolve, {timeout: 1000});
          });
          this.photos[name] = detailed;
          if (this.mode === 'webgl' && !this.gl.isContextLost()) {
            const previous = this.textures[name];
            this.upload(name);
            if (previous) this.gl.deleteTexture(previous);
          }
          if (typeof window.render === 'function') window.render();
        } catch (error) {
          console.warn('A detailed planet texture was unavailable:', name);
        }
      }
      return this;
    }
'''
    if page.count(marker) != 1:
        raise ValueError('The planet painter could not be updated')
    page = page.replace(marker, upgrade + marker)
    draw_marker = '        const limit=this.textureLimit(Math.max(cw,ch,earth?.preferredMapSpan||0));'
    draw_update = '''        if ((Math.min(cw,ch) >= 1600 || (earth?.preferredMapSpan||0) >= 1100)
            && typeof window.upgradeVoyageTextures === 'function') window.upgradeVoyageTextures();
'''
    if page.count(draw_marker) != 1:
        raise ValueError('The close-up texture trigger could not be updated')
    page = page.replace(draw_marker, draw_update + draw_marker)
    ready = "update();Promise.all([sky.ready,painter.whenReady]).then(()=>{mediaReady=true;$('#start-voyage').disabled=false;$('.play').disabled=false;update()});"
    updated = """update();
const detailedMaps = {
  earth: 'voyage-textures/earth.jpg', jupiter: 'voyage-textures/jupiter.jpg',
  weather: 'voyage-textures/clouds.jpg', hydro: 'voyage-textures/water.png',
  frozen: 'voyage-textures/ice.jpg'
};
const mediumMaps = {
  earth: 'voyage-textures/medium/earth.jpg', jupiter: 'voyage-textures/medium/jupiter.jpg',
  weather: 'voyage-textures/medium/clouds.jpg', hydro: 'voyage-textures/medium/water.png',
  frozen: 'voyage-textures/medium/ice.jpg'
};
const needsMasterQuality = new URLSearchParams(location.search).get('quality') === '4k';
const mediumReady = painter.whenReady.then(() => new Promise(resolve => {
  setTimeout(() => resolve(needsMasterQuality ? painter : painter.loadDetailedPhotos(mediumMaps)), needsMasterQuality ? 0 : 1500);
}));
let detailedReady;
window.upgradeVoyageTextures = () => detailedReady || (detailedReady = mediumReady.then(() => painter.loadDetailedPhotos(detailedMaps)));
if (needsMasterQuality) window.upgradeVoyageTextures();
Promise.all([sky.ready, painter.whenReady, needsMasterQuality ? detailedReady : Promise.resolve()]).then(() => {
  mediaReady=true;$('#start-voyage').disabled=false;$('.play').disabled=false;update();
});"""
    if page.count(ready) != 1:
        raise ValueError('The voyage ready handler could not be updated')
    page = page.replace(ready, updated)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(page, encoding='utf-8', newline='')
