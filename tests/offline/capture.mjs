// Test only. Generate fresh commands in the private temporary output directory.
import {join} from 'node:path';
import {build, cameraFor, framing} from '../../js/atlas/model.js';
import {levels} from '../../js/atlas/quality.js';
import {renderer} from '../../js/atlas/renderer.js';
import {recorder} from './record.mjs';

const scenes = ['overview','engineering','innovation','industry','memories','milestones','projects','campus'];
const [directory, mode] = process.argv.slice(2);
for (const key of scenes) {
  const world = build((await import('../../js/atlas/'+key+'.js'))[key]);
  const home = framing(world.view);
  function capture(name,width,height,level,pose,seconds) {
    const {gl,save} = recorder(width,height);
    const gpu = renderer(gl,world,levels[level].shadow);
    gpu.draw(cameraFor(pose),seconds);
    gpu.dispose();
    save(join(directory,name));
  }
  if (mode === 'proofs') {
    capture(key,2480,1600,'high',home,0);
    if (key !== 'overview') world.sites.forEach((site,index) => {
      const name = (key === 'engineering' ? 'focus' : key)+'-'+index;
      capture(name,2480,1600,'high',framing(world.view,site),1.2);
    });
  } else {
    for (const level of Object.keys(levels)) capture(key+'-'+level,930,600,level,home,1.31);
  }
}
