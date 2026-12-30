/** Medidas y herramientas que comparten el monasterio y la iglesia de Santa María: ejes en planta, cubiertas de pizarra que se cortan solas entre sí, muros, sillares y carpintería.
 *  Todas las alturas son absolutas, como las del terreno del modelo. Plantas del Catastro (parcelas D01502000PH69G y D01502300PH69G). */
import type { Color } from 'three';
import { MAT, type Malla, type V3 } from '../malla';
import { al, ARRIBA, cuadro, LABRADA, type P2, Plano, tono, tubo } from '../obra';

export type Suelo = (x: number, z: number) => number;
export const LAJA = 61, CUBIERTA = 62, ENLOSADO = 63;
export const PIEDRA = '#bfae8c', LAJAS = '#d0ba92', LAJAS_PATIO = '#8b8883', PIZARRA = '#5d6064', CAL = '#ded4c8', MADERA = '#6b5442', BLANCA = '#d9dcdc', AZUL = '#7fa9c4';

/** Eje del monasterio: s a lo largo de la fachada principal, de noroeste a sureste, y d hacia dentro. */
const UF: P2 = [0.5448, 0.8386], NF: P2 = [0.8386, -0.5448], OF: P2 = [18, -39.2];
export const fp = (s: number, d: number): P2 => [OF[0] + UF[0] * s + NF[0] * d, OF[1] + UF[1] * s + NF[1] * d];
export const aF = (x: number, z: number): P2 => [(x - OF[0]) * UF[0] + (z - OF[1]) * UF[1], (x - OF[0]) * NF[0] + (z - OF[1]) * NF[1]];
/** Eje de la iglesia: e hacia la cabecera y w hacia el monasterio, desde la esquina oeste. */
const UC: P2 = [0.7939, -0.6081], NC: P2 = [0.6081, 0.7939], OC: P2 = [19.5, -65];
export const cp = (e: number, w: number): P2 => [OC[0] + UC[0] * e + NC[0] * w, OC[1] + UC[1] * e + NC[1] * w];

/** Plano inclinado: cota `y` en la recta que pasa por `p`, y sube `k` por metro hacia `n`. */
type Agua = { p: P2; n: P2; y: number; k: number };
export type Tejado = { aguas: Agua[]; borde: P2[] };
const f = (s: number): P2 => [UF[0] * s, UF[1] * s], g = (s: number): P2 => [NF[0] * s, NF[1] * s], gc = (s: number): P2 => [NC[0] * s, NC[1] * s];
/** Cota de los aleros del monasterio y de los de la iglesia. */
export const ALERO = 12.28, NAVE = 12.75, LATERAL = 9.15, O = 0.45;
const K = 0.36, KP = 0.27;
/** Cubiertas del conjunto. El orden decide quién manda cuando dos planos coinciden. */
export const TEJADOS: Record<string, Tejado> = {
  frente: { borde: [fp(-8.8 - O, -O), fp(39.9 + O, -O), fp(39.9 + O, 13.2 + O), fp(-8.8 - O, 13.2 + O)], aguas: [{ p: fp(0, -O), n: g(1), y: ALERO, k: K }, { p: fp(39.9 + O, 0), n: f(-1), y: ALERO, k: K }, { p: fp(0, 13.2 + O), n: g(-1), y: ALERO, k: K }, { p: fp(-8.8 - O, 0), n: f(1), y: ALERO, k: K }] },
  ala: { borde: [fp(-8.8 - O, -10.9 - O), fp(O, -10.9 - O), fp(O, 15.74), fp(-8.8 - O, 15.74)], aguas: [{ p: fp(-8.8 - O, 0), n: f(1), y: ALERO, k: K }, { p: fp(O, 0), n: f(-1), y: ALERO, k: K }, { p: fp(0, -10.9 - O), n: g(1), y: ALERO, k: K }] },
  norte: { borde: [fp(-6, 6), fp(3 + O, 6), fp(3 + O, 30.4), fp(-2.6, 30.4), fp(-2.6, 15.74), fp(-6, 15.74)], aguas: [{ p: fp(3 + O, 0), n: f(-1), y: ALERO, k: KP }, { p: fp(0, 12.5), n: g(1), y: ALERO, k: 0.5 }, { p: fp(-8.8 - O, 0), n: f(1), y: ALERO, k: K }] },
  nave: { borde: [cp(-0.3, 5.4 - O), cp(26, 5.4 - O), cp(26, 18.7), cp(-0.3, 18.7)], aguas: [{ p: cp(0, 5.4 - O), n: gc(1), y: NAVE, k: 0.325 }, { p: fp(3 + O, 0), n: f(-1), y: ALERO, k: KP }] },
  sacristia: { borde: [fp(-6, 30.4), fp(5.55, 30.4), fp(5.55, 39.8 + O), fp(-3.7, 39.8 + O), fp(-6, 38)], aguas: [{ p: fp(0, 39.8 + O), n: g(-1), y: ALERO, k: 0.28 }, { p: fp(0, 27.9), n: g(1), y: ALERO, k: 0.28 }] },
  lateral: { borde: [cp(-0.3, -O), cp(25.75, -O), cp(25.75, 5.4), cp(-0.3, 5.4)], aguas: [{ p: cp(0, -O), n: gc(1), y: LATERAL, k: 0.27 }] },
  capillaN: { borde: [cp(25.75, -O), cp(29.6 + 0.3, -O), cp(29.6 + 0.3, 5.1), cp(25.75, 5.1)], aguas: [{ p: cp(0, -O), n: gc(1), y: LATERAL - 0.28, k: 0.27 }] },
  capillaS: { borde: [cp(26, 13.7), cp(29.4 + 0.3, 13.7), cp(29.4 + 0.3, 18.9 + 0.35), cp(26, 18.9 + 0.35)], aguas: [{ p: cp(0, 18.9 + 0.35), n: gc(-1), y: 9.2, k: 0.27 }] },
  presbiterio: { borde: [cp(26, 5.1 - 0.4), cp(29.5, 5.1 - 0.4), cp(29.5, 13.7 + 0.4), cp(26, 13.7 + 0.4)], aguas: [{ p: cp(0, 4.7), n: gc(1), y: 11.35, k: 0.36 }, { p: cp(0, 14.1), n: gc(-1), y: 11.35, k: 0.36 }] },
};
const cota = (a: Agua, [x, z]: P2) => a.y + a.k * ((x - a.p[0]) * a.n[0] + (z - a.p[1]) * a.n[1]);
export const alturaTejado = (t: Tejado, p: P2) => Math.min(...t.aguas.map((a) => cota(a, p)));
type Semi = (p: P2) => number;
/** Parte un polígono convexo: lo que cumple q >= 0 y lo que no. */
function parte(l: P2[], q: Semi): [P2[], P2[]] {
  const u: P2[] = [], v: P2[] = [], s = l.map(q);
  l.forEach((a, i) => { const j = (i + 1) % l.length, b = l[j]; if (s[i] >= 0) u.push(a); if (s[i] <= 0) v.push(a); if (s[i] * s[j] < 0) { const t = s[i] / (s[i] - s[j]), c: P2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; u.push(c); v.push(c); } });
  return [u, v];
}
const areaDe = (l: P2[]) => Math.abs(l.reduce((s, a, i) => { const b = l[(i + 1) % l.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const lados = (b: P2[]): Semi[] => { const sg = Math.sign(b.reduce((s, a, i) => { const c = b[(i + 1) % b.length]; return s + a[0] * c[1] - c[0] * a[1]; }, 0)); return b.map((a, i) => { const c = b[(i + 1) % b.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return (p) => (sg * ((c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]))) / L; }); };

/** Dibuja las cubiertas `mias` dejando solo lo que asoma por encima de las demás. */
export function cubiertas(m: Malla, d: Malla, mias: string[]) {
  const orden = Object.keys(TEJADOS);
  for (const n of mias) {
    const T = TEJADOS[n], yo = orden.indexOf(n), L = lados(T.borde);
    T.aguas.forEach((a, i) => {
      // `norte` tiene un entrante: se dibuja en dos trozos convexos.
      const base: P2[][] = n === 'norte' ? [[fp(-6, 6), fp(3 + O, 6), fp(3 + O, 15.74), fp(-6, 15.74)], [fp(-2.6, 15.74), fp(3 + O, 15.74), fp(3 + O, 30.4), fp(-2.6, 30.4)]] : [T.borde];
      let trozos = base.map((b) => T.aguas.reduce((l, o, j) => (j === i || l.length < 3 ? l : parte(l, (p) => cota(o, p) - cota(a, p))[0]), b)).filter((l) => l.length > 2);
      for (const o of orden) {
        if (o === n) continue; const Q = TEJADOS[o], antes = orden.indexOf(o) < yo, eps = antes ? 1e-4 : -1e-4;
        const partes = o === 'norte' ? [[fp(-6, 6), fp(3 + O, 6), fp(3 + O, 15.74), fp(-6, 15.74)] as P2[], [fp(-2.6, 15.74), fp(3 + O, 15.74), fp(3 + O, 30.4), fp(-2.6, 30.4)] as P2[]] : [Q.borde];
        for (const b of partes) { const semis: Semi[] = [...lados(b), ...Q.aguas.map((w): Semi => (p) => cota(w, p) - cota(a, p) + eps)];
          trozos = trozos.flatMap((l) => { const fuera: P2[][] = []; let r = l; for (const q of semis) { if (r.length < 3) break; const [u, v] = parte(r, q); if (v.length > 2 && areaDe(v) > 1e-3) fuera.push(v); r = u; } return fuera; }); }
      }
      const e: P2 = [-a.n[1], a.n[0]], y = (p: P2, b = 0): V3 => [p[0], cota(a, p) + b, p[1]], sen = a.k / Math.hypot(1, a.k);
      for (const l of trozos) {
        if (areaDe(l) < 2e-3) continue;
        m.marco = { ox: a.p[0], oz: a.p[1], ux: e[0], uz: e[1], tipo: CUBIERTA, L: 1 / sen }; for (let k = 1; k + 1 < l.length; k++) m.tri(y(l[0]), y(l[k]), y(l[k + 1]), PIZARRA, ARRIBA); m.marco = null;
        l.forEach((p, k) => { const q = l[(k + 1) % l.length], w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (w < 0.05) return; const c: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          const borde = L.findIndex((b) => Math.abs(b(p)) < 2e-3 && Math.abs(b(q)) < 2e-3);
          if (borde >= 0) { // Canto de las losas y su vuelo por debajo.
            let nx = (q[1] - p[1]) / w, nz = -(q[0] - p[0]) / w; if (L[borde]([c[0] + nx, c[1] + nz]) > 0) { nx = -nx; nz = -nz; }
            m.con(MAT.piedra, () => { m.quad(y(p, -0.07), y(q, -0.07), y(q), y(p), '#4a4c4e', [nx, 0, nz]); const r = (v: P2, h: number): V3 => [v[0] - nx * 0.5, cota(a, v) + h, v[1] - nz * 0.5]; m.quad(y(p, -0.07), y(q, -0.07), r(q, -0.07), r(p, -0.07), '#3c3d3f', [0, -1, 0]); });
            // Bordes irregulares: losas que asoman unos centímetros.
            d.con(MAT.piedra, () => { const N = Math.floor(w / 0.42); for (let t = 0; t < N; t++) { const r = al(t * 7.3 + p[0] * 3), u0 = (t + 0.06) / N, u1 = (t + 0.94) / N, s = 0.02 + 0.05 * r, x = (u: number, v: number, h: number): V3 => { const X: P2 = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; return [X[0] + nx * v, cota(a, X) + h, X[1] + nz * v]; }, co = tono('#5b5d60', r, 0.3); d.quad(x(u0, -0.2, 0.03), x(u1, -0.2, 0.03), x(u1, s, 0.012), x(u0, s, 0.012), co, ARRIBA); d.quad(x(u0, s, -0.02), x(u1, s, -0.02), x(u1, s, 0.012), x(u0, s, 0.012), co, [nx, 0, nz]); d.quad(x(u0, s, -0.02), x(u1, s, -0.02), x(u1, -0.02, -0.02), x(u0, -0.02, -0.02), co, [0, -1, 0]); } });
          } else if (T.aguas.some((o, j) => j > i && Math.abs(cota(o, p) - cota(a, p)) < 2e-3 && Math.abs(cota(o, q) - cota(a, q)) < 2e-3)) m.con(MAT.piedra, () => tubo(m, [y(p, 0.01), y(q, 0.01)], 0.07, '#55585b', 5));
        });
      }
    });
  }
}

export type Vano = { s: number; w: number; h0: number; h1: number; t?: 'blanca' | 'oscura' | 'azul' | 'reja' | 'hueco' | 'puerta' | 'tapiado' | 'nada'; g?: number; /** Hueco por el que se pasa andando: sin fondo. */ paso?: boolean };
export const rect = (v: Vano) => cuadro(v.s - v.w / 2, v.s + v.w / 2, v.h0, v.h1);
export function herramientas(m: Malla, d: Malla) {
  const caja = (M: Malla, mat: number, P: Plano, l: number[][], c: string, b = 0) => P.con(M, mat, () => { for (const [a, e, h0, h1, v0, v1] of l) P.caja(M, a, e, h0, h1, v0, v1, c, b); });
  /** Sillares sueltos alrededor de un hueco, dintel en abanico y alféizar. */
  const recerco = (P: Plano, v: Vano, abanico = true, c = PIEDRA) => { const a = v.s - v.w / 2, b = v.s + v.w / 2, n = Math.max(2, Math.round((v.h1 - v.h0) / 0.34)), sem = P.a[0] + v.s * 3 + v.h0; P.con(m, LABRADA, () => {
    for (let k = 0; k < n; k++) for (const l of [-1, 1]) { const y0 = v.h0 + ((v.h1 - v.h0) * k) / n, y1 = v.h0 + ((v.h1 - v.h0) * (k + 1)) / n - 0.008, g = (k + (l > 0 ? 1 : 0)) % 2 ? 0.2 + 0.08 * al(sem + k) : 0.36 + 0.12 * al(sem + k * 2.3), co = tono(c, al(sem + k * 5.1 + l), 0.16); P.caja(m, l < 0 ? a - g : b, l < 0 ? a : b + g, y0, y1, -0.02, 0.018, co); }
    if (abanico) { const N = Math.max(3, Math.round(v.w / 0.24)) | 1, A = 0.34; for (let k = 0; k < N; k++) { const f = (t: number) => a - 0.16 + (v.w + 0.32) * t, F = (t: number) => v.s + (f(t) - v.s) * 1.22, t0 = k / N + 0.004, t1 = (k + 1) / N - 0.004, co = tono(c, al(sem + k * 3.3), 0.16), y1 = v.h1 + A + 0.05 * al(sem + k); m.quad(P.en(f(t0), v.h1, 0.018), P.en(f(t1), v.h1, 0.018), P.en(F(t1), y1, 0.018), P.en(F(t0), y1, 0.018), co, P.n); } } else P.caja(m, a - 0.3, b + 0.3, v.h1, v.h1 + 0.3, -0.02, 0.018, tono(c, al(sem), 0.1));
    P.caja(m, a - 0.22, b + 0.22, v.h0 - 0.2, v.h0, -0.02, 0.03, tono(c, al(sem + 9), 0.1)); }); };
  const carpinteria = (P: Plano, v: Vano, prof: number) => {
    const a = v.s - v.w / 2, b = v.s + v.w / 2, x = -prof, c = v.t === 'azul' ? AZUL : v.t === 'puerta' ? MADERA : BLANCA, l = 0.06, med = v.s;
    if (v.t === 'hueco' || v.t === 'oscura' || v.t === 'reja') { P.con(m, MAT.liso, () => P.rect(m, a, b, v.h0, v.h1, x, '#17181a')); if (v.t === 'reja') m.con(MAT.metal, () => { for (let k = 1; k < 6; k++) { const s = a + ((b - a) * k) / 6; tubo(m, [P.en(s, v.h0, x + 0.1), P.en(s, v.h1, x + 0.1)], 0.012, '#2a2a2b', 4); } for (const h of [0.3, 0.7]) P.caja(m, a, b, v.h0 + (v.h1 - v.h0) * h - 0.012, v.h0 + (v.h1 - v.h0) * h + 0.012, x + 0.09, x + 0.11, '#2a2a2b'); }); return; }
    if (v.t === 'tapiado') { P.con(m, LAJA, () => P.rect(m, a, b, v.h0, v.h1, x, LAJAS)); return; }
    if (v.t === 'puerta') { P.con(m, MAT.madera, () => { P.rect(m, a, b, v.h0, v.h1, x, c); for (const s of [a + 0.04, med + 0.02]) for (let k = 0; k < 4; k++) P.caja(m, s + 0.06, s + (b - a) / 2 - 0.12, v.h0 + 0.1 + (k * (v.h1 - v.h0 - 0.1)) / 4, v.h0 + ((k + 1) * (v.h1 - v.h0 - 0.1)) / 4, x, x + 0.03, tono(c, al(k + s), 0.1), 0.012); P.caja(m, med - 0.02, med + 0.02, v.h0, v.h1, x, x + 0.045, '#4e3a2c'); }); return; }
    const zoc = v.t === 'azul' ? 0.75 : 0; m.con(MAT.vidrio, () => P.rect(m, a, b, v.h0 + zoc, v.h1, x, '#343c42'));
    caja(m, MAT.madera, P, [[a, a + l, v.h0, v.h1, x, x + 0.06], [b - l, b, v.h0, v.h1, x, x + 0.06], [a + l, b - l, v.h1 - l, v.h1, x, x + 0.06], [a + l, b - l, v.h0, v.h0 + l, x, x + 0.06], [med - 0.055, med + 0.055, v.h0, v.h1, x, x + 0.07], ...(zoc ? [[a + l, b - l, v.h0, v.h0 + zoc, x, x + 0.045]] : [])], c);
    const n = Math.max(1, Math.round((v.h1 - v.h0 - zoc) / 0.42)); caja(d, MAT.madera, P, Array.from({ length: n - 1 }, (_, k) => { const h = v.h0 + zoc + ((k + 1) * (v.h1 - v.h0 - zoc)) / n; return [a + l, b - l, h - 0.014, h + 0.014, x, x + 0.045]; }), c);
  };
  /** Muro de lajas con sus huecos, recercos y carpintería. */
  const muro = (P: Plano, borde: P2[], huecos: Vano[], o: { c?: string; prof?: number; abanico?: boolean; pie?: number; piedra?: string } = {}) => { P.cota = o.pie ?? 3; const prof = o.prof ?? 0.32; P.con(m, LAJA, () => P.pano(m, borde, huecos.map(rect), 0, o.c ?? LAJAS, huecos.map((h) => h.g ?? prof), PIEDRA, LABRADA)); for (const v of huecos) { if (v.t !== 'nada') { recerco(P, v, o.abanico !== false, o.piedra); if (!v.paso) carpinteria(P, v, v.g ?? prof); } } };
  /** Cadena de sillares en una esquina: `s` es el canto y `l` el lado hacia el que entra. */
  const cadena = (P: Plano, s: number, l: 1 | -1, h0: number, h1: number, c = PIEDRA) => P.con(m, LABRADA, () => { const n = Math.round((h1 - h0) / 0.42); for (let k = 0; k < n; k++) { const g = k % 2 ? 0.42 : 0.78, y0 = h0 + ((h1 - h0) * k) / n, y1 = h0 + ((h1 - h0) * (k + 1)) / n - 0.008; P.caja(m, l > 0 ? s : s - g, l > 0 ? s + g : s, y0, y1, -0.05, 0.02, tono(c, al(k * 3.7 + s + P.a[0]), 0.16)); } });
  const PERFIL: Record<string, P2[]> = { imposta: [[0, 0], [0.07, 0.03], [0.07, 0.2], [0, 0.23]], cornisa: [[0, 0], [0.08, 0.02], [0.08, 0.1], [0.17, 0.17], [0.17, 0.24], [0.32, 0.36], [0.32, 0.46]], fina: [[0, 0], [0.05, 0.03], [0.05, 0.13], [0, 0.15]] };
  /** Moldura corrida. `e0` y `e1` la alargan para que doble la esquina. */
  const corrida = (P: Plano, tipo: keyof typeof PERFIL, h: number, s0 = 0, s1 = P.L, c = PIEDRA) => { const N = Math.max(1, Math.round((s1 - s0) / 1.1)); P.con(m, LABRADA, () => { for (let k = 0; k < N; k++) P.imposta(m, [[s0 + ((s1 - s0) * k) / N, 0], [s0 + ((s1 - s0) * (k + 1)) / N, 0]], PERFIL[tipo], h, tono(c, al(k * 2.9 + P.a[1] + h), 0.1)); const q = PERFIL[tipo]; for (const s of [s0, s1]) P.con(m, LABRADA, () => { for (let i = 1; i + 1 < q.length; i++) m.tri(P.en(s, h + q[0][1], 0), P.en(s, h + q[i][1], q[i][0]), P.en(s, h + q[i + 1][1], q[i + 1][0]), c, P.dir(s === s0 ? -1 : 1, 0, 0)); if (q[q.length - 1][0] > 0) m.tri(P.en(s, h, 0), P.en(s, h + q[q.length - 1][1], q[q.length - 1][0]), P.en(s, h + q[q.length - 1][1], 0), c, P.dir(s === s0 ? -1 : 1, 0, 0)); }); }); };
  /** Silueta recortada con grueso: para escudos, volutas y remates. */
  const relieve = (P: Plano, l: P2[], v0: number, v1: number, c: string | Color, tipo = LABRADA) => P.con(m, tipo, () => { P.fondo(m, l, v1, c); let cs = 0, ch = 0; for (const p of l) { cs += p[0] / l.length; ch += p[1] / l.length; } l.forEach((a, k) => { const b = l[(k + 1) % l.length]; let ns = b[1] - a[1], nh = a[0] - b[0]; if (ns * (a[0] - cs) + nh * (a[1] - ch) < 0) { ns = -ns; nh = -nh; } m.quad(P.en(...a, v0), P.en(...b, v0), P.en(...b, v1), P.en(...a, v1), c, P.dir(ns, nh, 0)); }); });
  return { caja, recerco, carpinteria, muro, cadena, corrida, relieve };
}
export type Herramientas = ReturnType<typeof herramientas>;
