// Every pathway passes through the parts it names, its cortical stations sit on the right area, and it stays inside the brain.
// The fluid spaces (ventricles) sit inside the brain, each in its place among its neighbours.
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
  // the fluid spaces: inside the brain, in the right place relative to their neighbours
  problems.push(...await p.evaluate(() => {
    const T = window.__t, o: string[] = []; T.brain.updateMatrixWorld(true);
    const tm = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), dir = new THREE.Vector3(0.97, 0.13, 0.17).normalize();
    const inside = (mesh: any, pt: any) => { tm.geometry = mesh.geometry; tm.matrixWorld.copy(mesh.matrixWorld); rc.set(pt, dir); const h: any[] = []; tm.raycast(rc, h); return h.length % 2 === 1; };
    const pts = (id: string) => { const out: any[] = []; T.R[id].meshes.forEach((m: any) => { const a = m.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < a.count; i += 7) out.push(v.fromBufferAttribute(a, i).clone().applyMatrix4(m.matrixWorld)); }); return out; };
    const box = (id: string) => { const b = new THREE.Box3(); T.R[id].meshes.forEach((m: any) => b.expandByObject(m)); return b; };
    const brainBody = [].concat(T.cortexMeshes, T.R.midbrain.meshes, T.R.pons.meshes, T.R.medulla.meshes);
    // the model's two halves leave a thin gap at the midline (where the real midline tissue is), so a point in that gap is tested just beside it
    const inBrain = (pt: any) => { const q = Math.abs(pt.x) < 0.04 ? pt.clone().setX(pt.x < 0 ? -0.045 : 0.045) : pt; return brainBody.some((m: any) => inside(m, q)); };
    // (the choroid plexus of the fourth ventricle sits in the gap behind the brainstem, so it is checked below, with the ventricles)
    ['lat_vent', 'third_vent', 'aqueduct', 'choroid'].forEach(id => { const P = pts(id).filter(pt => id !== 'choroid' || pt.y > -0.25), out = P.filter(pt => !inBrain(pt)).length;
      if (out > P.length * 0.02) o.push(`${id}: ${out} of ${P.length} points lie outside the brain`); });
    // the choroid plexus lies within the ventricles it makes fluid for
    const vents = ['lat_vent', 'third_vent', 'fourth_vent'].flatMap(id => T.R[id].meshes), cp = pts('choroid'), cpOut = cp.filter(pt => !vents.some((m: any) => inside(m, pt))).length;
    if (cpOut > cp.length * 0.25) o.push(`choroid plexus: ${cpOut} of ${cp.length} points lie outside the ventricles`);
    const third = box('third_vent'), lat = box('lat_vent'), cc = box('callosum'), th = box('thalamus'), hip = box('hippocampus'), am = box('amygdala'), aq = box('aqueduct'), mb = box('midbrain'), fv = box('fourth_vent'), cb = box('cerebellum');
    if (Math.abs(third.max.x + third.min.x) > 0.01 || third.max.x - third.min.x > 0.04) o.push('third ventricle: not a thin space on the midline');
    if (lat.max.y > cc.max.y) o.push('lateral ventricles: rise above the corpus callosum');
    if (lat.min.y > hip.max.y + 0.02) o.push('lateral ventricles: the lower horns do not reach down to the hippocampus');
    if (lat.max.z > cc.max.z) o.push('lateral ventricles: reach in front of the corpus callosum');
    // the lower (temporal) horn ends just behind the amygdala
    const tip = pts('lat_vent').filter(v => v.y < 0).sort((a, b) => b.z - a.z)[0];
    if (!tip || tip.z > am.min.z + 0.02 || tip.z < am.min.z - 0.12) o.push('lateral ventricles: the lower horn does not end just behind the amygdala');
    const mc = mb.getCenter(new THREE.Vector3());
    if (!(aq.max.y > mc.y && aq.min.y < mc.y && aq.max.y < th.max.y)) o.push('cerebral aqueduct: does not run down through the midbrain');
    // the fourth ventricle lies behind the pons and medulla, in front of the middle of the cerebellum
    const fc = fv.getCenter(new THREE.Vector3()), pc = box('pons').getCenter(new THREE.Vector3());
    if (!(fc.z < pc.z && fc.z > cb.getCenter(new THREE.Vector3()).z)) o.push('fourth ventricle: not between the brainstem and the cerebellum');
    return o; }));
  problems.push(...p.errs); await p.context().close();
  return problems;
}
