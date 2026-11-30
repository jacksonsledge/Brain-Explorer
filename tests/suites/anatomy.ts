// Every pathway passes through the parts it names, its cortical stations sit on the right area, and it stays inside the brain.
import { openApp } from '../lib.ts';
import type { Browser } from 'playwright';
export const name = 'anatomy';
const EXPECT = {
  bp_motor: { cortex: { 0: 'motor' }, through: ['midbrain', 'pons', 'medulla'] },
  bp_touch: { cortex: { 2: 'sensory' }, through: ['medulla', 'pons', 'midbrain', 'thalamus'] },
  bp_pain: { cortex: { 1: 'sensory' }, through: ['medulla', 'pons', 'midbrain', 'thalamus', 'insula', 'cingulate'] },
  bp_memory: { cortex: {}, through: ['hippocampus', 'hypothalamus', 'thalamus', 'cingulate'] },
  bp_reward: { cortex: { 2: 'prefrontal' }, through: ['midbrain', 'basal'] },
  bp_bg: { cortex: { 3: ['motor', 'premotor'] }, through: ['snigra', 'basal', 'thalamus'] },
  bp_language: { cortex: { 0: 'auditory', 1: 'wernicke', 2: 'broca', 3: 'motor' }, through: [] },
  bp_fear: { cortex: { 1: 'auditory' }, through: ['thalamus', 'amygdala', 'hypothalamus', 'pituitary', 'midbrain', 'medulla'], outside: 8 } // the model's hypothalamus leaves a small gap above the pituitary stalk
};
export default async function (browser: Browser): Promise<string[]> {
  const p = await openApp(browser);
  const problems = await p.evaluate(EXPECT => {
    const T = window.__t, o: string[] = [], V = a => new THREE.Vector3(a[0], a[1], a[2]); T.brain.updateMatrixWorld(true);
    const tm = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), dir = new THREE.Vector3(0.97, 0.13, 0.17).normalize();
    const inside = (mesh, pt) => { tm.geometry = mesh.geometry; tm.matrixWorld.copy(mesh.matrixWorld); rc.set(pt, dir); const h: any[] = []; tm.raycast(rc, h); return h.length % 2 === 1; };
    const nearCortex = pt => { let best = 1e9, reg: string | null = null; T.cortexMeshes.forEach(m => { const pa = m.geometry.attributes.position, fr = m.userData.faceReg, v = new THREE.Vector3();
      for (let i = 0; i < pa.count; i += 3) { v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); const d = v.distanceToSquared(pt); if (d < best) { best = d; reg = T.CORTEX_IDS[fr[Math.floor(i / 3)]]; } } }); return [reg, Math.sqrt(best)] as const; };
    const body: any[] = [].concat(T.cortexMeshes, ...['cerebellum', 'midbrain', 'pons', 'medulla', 'thalamus', 'hippocampus', 'amygdala', 'hypothalamus', 'basal', 'cingulate', 'insula', 'callosum', 'pituitary', 'snigra'].map(id => T.R[id].meshes));
    Object.keys(EXPECT).forEach(id => { const B = T.BP[id], E = EXPECT[id];
      Object.keys(E.cortex).forEach(k => { const want: string[] = [].concat(E.cortex[k]), [reg, d] = nearCortex(V(B.s[k])); if (!reg || want.indexOf(reg) < 0) o.push(`${id}: station ${k} is on ${reg}, expected ${want.join('/')}`); if (d > 0.2) o.push(`${id}: station ${k} is ${d.toFixed(2)} deep`); });
      const samples: any[] = []; B.segs.forEach(seg => { const c = new THREE.CatmullRomCurve3(seg.map(V), false, 'centripetal'); for (let i = 0; i <= 60; i++) samples.push(c.getPointAt(i / 60)); });
      E.through.forEach(rid => { if (!samples.some(pt => T.R[rid].meshes.some(m => inside(m, pt)))) o.push(`${id}: does not pass through ${rid}`); });
      const out = samples.filter(pt => !body.some(m => inside(m, pt)) && pt.y > -1.05).length; if (out > (E.outside || 0)) o.push(`${id}: ${out} points outside the brain`); });
    return o; }, EXPECT);
  problems.push(...p.errs); await p.context().close();
  return problems;
}
