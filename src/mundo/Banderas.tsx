/** Telas de las tres banderas del Ayuntamiento, esfera del reloj y placas: lo único del pueblo con dibujo propio. Baja al acercarse. */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import LAMINA from './ayuntamiento.webp';
import { enFrente, F, MASTILES, RELOJ, U } from './mastiles';

type V3 = [number, number, number];
const T = 2048, NU = 17, NV = 9, ALTO = 0.95, LARGO = 1.42;
/** Viento de cada tela: a lo largo de la fachada (negativo, hacia la izquierda de quien mira) y hacia la plaza. */
const VIENTO = [[-7.5, 1.6], [3.4, 2.2], [-0.9, 1.1]];

/** Deja caer la tela desde su mástil hasta que se posa: nodos unidos por hilos, con peso y viento. Sale siempre igual. */
function tela(k: number): Float32Array {
  const { pie, punta } = MASTILES[k], eje = punta.map((v, i) => v - pie[i]), LE = Math.hypot(...eje), n = (NU + 1) * (NV + 1), p = new Float32Array(n * 3), q = new Float32Array(n * 3), [a, b] = VIENTO[k], du = LARGO / NU, dv = ALTO / NV, id = (i: number, j: number) => j * (NU + 1) + i, sg = a < 0 ? -1 : 1;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) for (let c = 0; c < 3; c++) p[id(i, j) * 3 + c] = punta[c] - (eje[c] / LE) * (0.06 + j * dv) + U[c] * sg * (0.02 + i * du * 0.8) + F[c] * (0.02 + 0.05 * Math.sin(i * 0.9 + j * 0.25 + k)) - (c === 1 ? i * du * 0.5 : 0);
  q.set(p);
  const hilos: [number, number, number][] = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { if (i < NU) hilos.push([id(i, j), id(i + 1, j), du]); if (j < NV) hilos.push([id(i, j), id(i, j + 1), dv]); if (i < NU && j < NV) { const d = Math.hypot(du, dv); hilos.push([id(i, j), id(i + 1, j + 1), d], [id(i + 1, j), id(i, j + 1), d]); } if (i + 2 <= NU) hilos.push([id(i, j), id(i + 2, j), du * 1.94]); }
  for (let t = 0; t < 260; t++) {
    const raf = 1 + 0.35 * Math.sin(t * 0.11 + k);
    for (let m = 0; m < n; m++) { if (m % (NU + 1) === 0) continue; const u = (m % (NU + 1)) / NU, o = Math.sin(u * 9 + m * 0.013 - t * 0.12); for (let c = 0; c < 3; c++) { const i = m * 3 + c, v = p[i], g = (c === 1 ? -9.8 : 0) + (U[c] * a + F[c] * (b + 2.2 * o)) * raf; p[i] += (v - q[i]) * 0.965 + g * 0.00026; q[i] = v; } }
    for (let r = 0; r < 7; r++) for (const [A, B, l] of hilos) { const x = p[B * 3] - p[A * 3], y = p[B * 3 + 1] - p[A * 3 + 1], z = p[B * 3 + 2] - p[A * 3 + 2], d = Math.hypot(x, y, z) || 1e-6, fa = A % (NU + 1) === 0, fb = B % (NU + 1) === 0; if (fa && fb) continue; const e = ((d - l) / d) * (fa || fb ? 1 : 0.5); if (!fa) { p[A * 3] += x * e; p[A * 3 + 1] += y * e; p[A * 3 + 2] += z * e; } if (!fb) { p[B * 3] -= x * e; p[B * 3 + 1] -= y * e; p[B * 3 + 2] -= z * e; } }
    // Ni atraviesa la fachada ni la barandilla.
    for (let m = 0; m < n; m++) { const o = enFrente(0, 0, 0), v = (p[m * 3] - o[0]) * F[0] + (p[m * 3 + 2] - o[2]) * F[2], tope = p[m * 3 + 1] < o[1] + 4.22 ? 0.82 : 0.1; if (v < tope) { p[m * 3] += F[0] * (tope - v); p[m * 3 + 2] += F[2] * (tope - v); } }
  }
  return p;
}

function monta(): BufferGeometry {
  const p: number[] = [], uv: number[] = [], x: number[] = [];
  MASTILES.forEach((_, k) => { const t = tela(k), b = p.length / 3; p.push(...t); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) uv.push((4 + (i / NU) * 1016) / T, 1 - (4 + k * 682 + (j / NV) * 676) / T); for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b + j * (NU + 1) + i, c = a + NU + 1; x.push(a, c, a + 1, a + 1, c, c + 1); } });
  const plano = (s0: number, s1: number, h0: number, h1: number, v: number, x0: number, y0: number, w: number, h: number) => { const b = p.length / 3; for (const [s, q, i, j] of [[s0, h0, 0, 1], [s1, h0, 1, 1], [s1, h1, 1, 0], [s0, h1, 0, 0]]) { p.push(...(enFrente(s, q, v) as V3)); uv.push((x0 + i * w) / T, 1 - (y0 + j * h) / T); } x.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  // Esfera del reloj, en disco para que no asome el fondo de la lámina.
  { const b = p.length / 3, n = 48; for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2, r = k === n ? 0 : 1; p.push(...enFrente(RELOJ.s + Math.cos(a) * RELOJ.r * r, RELOJ.h + Math.sin(a) * RELOJ.r * r, 0.06)); uv.push((1536 + Math.cos(a) * 497 * r) / T, 1 - (502 - Math.sin(a) * 497 * r) / T); } for (let k = 0; k < n; k++) x.push(b + n, b + k, b + ((k + 1) % n)); }
  plano(4.4, 4.64, 1.38, 1.725, 0.028, 1037, 1011, 478, 688); plano(3.32, 4.02, 5.3, 5.78, 0.05, 1037, 1711, 478, 328);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(x); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

export function Banderas() {
  const { gl, camera, invalidate } = useThree(), [foto, setFoto] = useState<Texture | null>(null), estado = useRef({ t: 1, pide: false });
  useFrame((_, dt) => {
    const e = estado.current; if (e.pide || (e.t += dt) < 0.5) return; e.t = 0; const o = enFrente(3.5, 0, 0);
    if (Math.hypot(camera.position.x - o[0], camera.position.z - o[2]) > 75) return;
    e.pide = true; new TextureLoader().load(LAMINA, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); setFoto(t); gl.shadowMap.needsUpdate = true; invalidate(); }, undefined, () => setTimeout(() => { e.pide = false; }, 8000));
  });
  const g = useMemo(() => (foto ? monta() : null), [foto]), mat = useMemo(() => (foto ? new MeshStandardMaterial({ map: foto, color: '#d6d6d6', roughness: 0.92, side: DoubleSide }) : null), [foto]);
  useEffect(() => () => { g?.dispose(); mat?.dispose(); foto?.dispose(); }, [g, mat, foto]);
  return g && mat ? <mesh name="banderas" geometry={g} material={mat} castShadow receiveShadow /> : null;
}
