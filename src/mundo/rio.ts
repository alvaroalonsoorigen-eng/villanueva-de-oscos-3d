// Lámina de agua de los ríos sobre el trazado de OpenStreetMap. La anchura es orientativa.
import { Color } from 'three';
import { alturaTerreno, type Datos } from '../datos';
import { Malla, MAT, type V3 } from './malla';

/** Dentro de una calle (con su arcén): ahí no se dibujan ni la grava ni el agua, que en la realidad van por debajo. */
export function enCalle(d: Datos, x: number, z: number, margen = 0.6) {
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], ex = c.p[k + 3] - ax, ez = c.p[k + 5] - az; if (Math.abs(ax - x) > 200 && Math.abs(ax + ex - x) > 200) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(ax + ex * t - x, az + ez * t - z) < c.ancho / 2 + margen) return true;
  }
  return false;
}

/** Metros hasta el borde de la calle más próxima; negativo dentro. */
function aCalle(d: Datos, x: number, z: number, solo?: string) { // 'pavimento': todas menos las pistas de tierra
  let r = 1e9;
  for (const c of d.calles) if (!solo || (solo === 'pavimento' ? c.tipo !== 'track' : c.tipo === solo)) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], ex = c.p[k + 3] - ax, ez = c.p[k + 5] - az; if (Math.abs(ax - x) > 200 && Math.abs(ax + ex - x) > 200) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); r = Math.min(r, Math.hypot(ax + ex * t - x, az + ez * t - z) - c.ancho / 2);
  }
  return r;
}

export function mallaRio(d: Datos): Malla {
  const m = new Malla(), c = d.casco; m.mat = MAT.somera;
  const x1 = c.x0 + (c.nx - 1) * c.paso, z1 = c.z0 + (c.nz - 1) * c.paso;
  const dentroCasco = (x: number, z: number) => x > c.x0 + 1 && x < x1 - 1 && z > c.z0 + 1 && z < z1 - 1;
  for (const r of d.cauces) {
    if (r.tipo !== 'river') continue;
    const pts: [number, number][] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.6));
      for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
    }
    // De la orilla al centro: fuera se hunde en la grava y se deshace en manchas (lo hace el sombreador según el color); dentro gana hondura.
    const F = [-1.75, -1.15, -0.6, 0, 0.6, 1.15, 1.75], SOBRE = [-0.05, 0.14, 0.165, 0.17, 0.165, 0.14, -0.05], TONO = ['#ffffff', '#c8c0b4', '#87796a', '#565349', '#87796a', '#c8c0b4', '#ffffff'];
    // Al llegar a un camino el agua y su grava se estrechan hasta cerrarse: cortadas en recto parecían retales.
    // En el lecho ancho del centro se cierra antes: junto a la carretera quedaban cuñas de agua sueltas sobre la grava.
    // Solo hay agua en el lecho del centro: en la aérea de agosto de 2024 el resto es rambla seca de grava. Los dos extremos se apagan en veinte metros.
    const hilo = ([x, z]: [number, number]) => alLecho(x, z) > 3 ? 0 : Math.max(0, Math.min(1, (z + 137) / 20, (-24 - z) / 20));
    const cierra = pts.map(([x, z]) => Math.min(hilo([x, z]), Math.max(0, Math.min(1, (aCalle(d, x, z) - 0.7) / 7, alLecho(x, z) < 7 ? (aCalle(d, x, z, 'tertiary') - 9) / 7 : 1))));
    // La grava sigue de largo; solo se cierra ante las calles pavimentadas. Al sur de la carretera la rambla mide en la aérea de 12 a 14 m.
    const seca = pts.map(([x, z]) => Math.max(0, Math.min(1, (aCalle(d, x, z, 'pavimento') - 0.4) / 5))), ancha = pts.map(([, z]) => 1 + 0.85 * Math.max(0, Math.min(1, (z - 30) / 14, (92 - z) / 14)));
    // En la punta también baja: si no, el borde quedaba en alto como una tabla suelta.
    const alza = (k: number, h: number, q = cierra) => { const e = Math.min(1, q[k] * 1.7); return h * e - 0.07 * (1 - e); };
    const FG = [-3.4, -2.3, 0, 2.3, 3.4], SG = [-0.08, 0.05, 0.07, 0.05, -0.08], TG = ['#c9b592', '#bba78a', '#c3b295', '#b8a488', '#c9b592'];
    const grava = pts.map(([x, z], k): V3[] => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, an = seca[k] * ancha[k] * (1 + 0.16 * Math.sin(k * 0.37) + 0.1 * Math.sin(k * 0.91));
      return FG.map((f, i): V3 => { const px = x + nx * f * an, pz = z + nz * f * an; return [px, alturaTerreno(d, px, pz) + alza(k, SG[i], seca), pz]; });
    });
    m.con(MAT.tierra, () => { for (let k = 0; k + 1 < pts.length; k++) {
      if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1]) || !(seca[k] || seca[k + 1]) || alLecho(...pts[k]) < 7) continue;
      for (let f = 0; f < 4; f++) { const [p, q, t, u] = [grava[k][f], grava[k][f + 1], grava[k + 1][f + 1], grava[k + 1][f]]; m.triC(p, q, t, TG[f], TG[f + 1], TG[f + 1], [0, 1, 0]); m.triC(p, t, u, TG[f], TG[f + 1], TG[f], [0, 1, 0]); }
    } });
    const filas = pts.map(([x, z], k): V3[] => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = 1.5 * (0.85 + 0.38 * Math.sin(k * 0.31) + 0.22 * Math.sin(k * 0.83 + 1.7)) * (0.55 + 0.45 * cierra[k]), giro = (0.55 * Math.sin(k * 0.17 + 0.6) + 0.25 * Math.sin(k * 0.47)) * cierra[k];
      return F.map((f, i): V3 => { const px = x + nx * (s * f + giro), pz = z + nz * (s * f + giro); return [px, alturaTerreno(d, px, pz) + alza(k, SOBRE[i]), pz]; });
    });
    // Hacia los extremos el agua no acaba en punta: se aclara hasta el blanco, que el sombreador deshace en manchas sobre la grava.
    const TK = pts.map((_, k) => TONO.map((t) => '#' + new Color(t).lerp(new Color('#ffffff'), 1 - Math.min(1, cierra[k] * 1.25)).getHexString()));
    for (let k = 0; k + 1 < filas.length; k++) {
      if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1]) || !(cierra[k] || cierra[k + 1])) continue;
      for (let f = 0; f < 6; f++) { const [p, q, r, t] = [filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f]]; m.triC(p, q, r, TK[k][f], TK[k][f + 1], TK[k + 1][f + 1], [0, 1, 0]); m.triC(p, r, t, TK[k][f], TK[k + 1][f + 1], TK[k + 1][f], [0, 1, 0]); }
    }
  }
  return m;
}

/** Distancia al eje de un lecho dibujado a mano; sin lecho, lejos. */
export const alLecho = (_x: number, _z: number) => 1e9;
