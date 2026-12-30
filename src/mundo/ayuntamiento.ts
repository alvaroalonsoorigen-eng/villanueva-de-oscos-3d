/** Ayuntamiento de Villanueva de Oscos (parcela D01500400PH69G) y los cinco metros de su alrededor.
 *  Planta del Catastro, alero contrastado con el láser del IGN y huecos medidos sobre Street View de julio de 2025 y la foto de Asturkian de marzo de 2014 (Commons).
 *  SIN CONFIRMAR: la cara sureste, que no sale en ninguna foto y queda en muro liso. Las telas de las banderas, el reloj y las placas van en Banderas.tsx. */
import { alturaTerreno, registrarSuelo, type Datos } from '../datos';
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { anchoTexto, GLIFOS, glifo } from './detalles';
import { al, ARRIBA, cuadro, esfera, HIERRO, LABRADA, obra, type P2, Plano, tono, torno, tubo } from './obra';
import { ARCE, E, MASTILES, N, O, S, TEJO, TORRE, Y0 } from './mastiles';

type Suelo = (x: number, z: number) => number;
type Cota = (s: number, v: number) => number;
/** Tipos de aparejo.ts: muro de lajas, cubierta y enlosado de pizarra. */
const LAJA = 61, CUBIERTA = 62, ENLOSADO = 63;
const PIZARRA = '#97989a', TEJADO = '#4d5259', SUELO = '#7f7c76', ZOCALO = '#3d3c3a', CREMA = '#e6dac4', BLANCO = '#e9e4d8', NOGAL = '#5a3d2e', PELDANO = '#4b4a47', BALAUSTRE = '#ded2bd', HORMIGON = '#b3ab9c', CANALON = '#3a3533';

const FR = new Plano(E, N, Y0), RO = new Plano(N, O, Y0), SW = new Plano(O, S, Y0), SE = new Plano(S, E, Y0);
const sv = (P: Plano, x: number, z: number): P2 => { const a = x - P.a[0], b = z - P.a[1]; return [a * P.u[0] + b * P.u[2], a * P.n[0] + b * P.n[2]]; };
const xz = (P: Plano, s: number, v: number): P2 => { const p = P.en(s, 0, v); return [p[0], p[2]]; };
const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (a: number, b: number, x: number) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Terraza y escalera del frente. */
const T = { s0: -1.45, s1: 8.5, v: 2.2, e0: 2.35, e1: 4.8, alza: 0.17, huella: 0.32, n: 6 }, PLAZA = Y0 - T.alza * (T.n + 1);
type Piso = { P: Plano; s0: number; s1: number; v0: number; v1: number; y: Cota };
/** Suelos propios, del que manda al que cede. `terr` es la cota del terreno, que nunca asoma por encima. */
function pisos(terr: Suelo) {
  const sobre = (P: Plano, y: Cota, k: Cota = () => 1): Cota => (s, v) => { const g = terr(...xz(P, s, v)) + 0.07, f = k(s, v); return Math.max(g, g + (y(s, v) - g) * f); };
  const acera = (s: number) => 0.2 * lim(s / RO.L);
  const escalera: Piso = { P: FR, s0: T.e0 - 0.2, s1: T.e1 + 0.2, v0: T.v, v1: T.v + T.huella * T.n, y: (_, v) => Math.max(PLAZA, Y0 - T.alza * (0.5 + (v - T.v) / T.huella)) };
  const lateral: Piso = { P: FR, s0: 6.6, s1: T.s1, v0: T.v, v1: T.v + 1, y: (s) => lim(PLAZA + ((s - 6.6) / 1.75) * (Y0 - PLAZA), PLAZA, Y0) };
  const terraza: Piso = { P: FR, s0: T.s0, s1: T.s1, v0: 0, v1: T.v, y: () => Y0 };
  const calle: Piso = { P: RO, s0: 0, s1: RO.L + 0.05, v0: 0, v1: 1, y: (s) => Math.max(Y0 + acera(s), terr(...xz(RO, s, 1)) + 0.26) };
  const paso: Piso = { P: SE, s0: 0, s1: SE.L, v0: 0, v1: 1.25, y: (s) => Y0 - 0.15 + 0.15 * lim(s / SE.L) };
  const oeste: Piso = { P: SW, s0: -1, s1: SW.L + 1.25, v0: 0, v1: 6, y: sobre(SW, (s) => Y0 + 0.2 - 0.35 * lim(s / SW.L), (_, v) => 1 - suave(3.4, 6, v)) };
  const plaza: Piso = { P: FR, s0: -4, s1: T.s1, v0: T.v, v1: 7.6, y: sobre(FR, (s) => PLAZA + 0.15 * suave(5.5, 8.5, s), (s, v) => suave(-4, 0.2, s) * (1 - suave(4.4, 7.6, v))) };
  return { escalera, lateral, terraza, calle, paso, oeste, plaza };
}

/** Terreno pelado, sin los suelos propios encima: lo deja puesto suelosAyuntamiento, que va siempre antes que la malla. */
let terreno: Suelo = () => PLAZA;
/** Ajusta los nudos del terreno que caen junto al edificio (la rejilla es de 5 m) y registra las cotas por las que se anda. */
export function suelosAyuntamiento(d: Datos) {
  const c = d.casco;
  for (const [x, z, y] of [[-50, -15, 4.7], [-55, -15, 5.15], [-60, -15, 6.05], [-55, -10, 4.8], [-60, -10, 5.4], [-50, -10, 4.2], [-55, -5, 4.85], [-45, -20, 4.75], [-45, -15, 4], [-40, -20, 3.85], [-40, -15, 3.55], [-35, -15, 3.1]]) { const i = Math.round((x - c.x0) / c.paso), j = Math.round((z - c.z0) / c.paso); c.v[j * c.nx + i] = Math.round(y * 10); }
  terreno = (x, z) => alturaTerreno(d, x, z); const p = pisos(terreno);
  for (const q of [p.escalera, p.lateral, p.terraza, p.calle, p.paso, p.oeste, p.plaza]) {
    const e = [[q.s0, q.v0], [q.s1, q.v0], [q.s1, q.v1], [q.s0, q.v1]].map(([s, v]) => xz(q.P, s, v)), X = e.map((a) => a[0]), Z = e.map((a) => a[1]);
    registrarSuelo(d, { x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), dentro: (x, z) => { const [s, v] = sv(q.P, x, z); return s >= q.s0 && s <= q.s1 && v >= q.v0 && v <= q.v1; }, y: (x, z) => q.y(...sv(q.P, x, z)) });
  }
}

export function mallaAyuntamiento(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [], K = obra(m, d), W = [FR, RO, SW, SE], p = pisos(terreno), muro = (P: Plano, s0: number, v0: number, s1: number, v1: number) => seg.push([...xz(P, s0, v0), ...xz(P, s1, v1)]);
  const caja = (M: Malla, mat: number, P: Plano, l: number[][], c: string, b = 0) => M.con(mat, () => { for (const [a, e, f, g, h, i] of l) P.caja(M, a, e, f, g, h, i, c, b); });
  /** Paño horizontal a trozos que sigue una cota. */
  const piso = (q: Piso, tipo: number, c: string, paso = 0.8, dy = 0) => q.P.con(m, tipo, () => { const n = Math.max(1, Math.round((q.s1 - q.s0) / paso)), k = Math.max(1, Math.round((q.v1 - q.v0) / paso)), e = (i: number, j: number): V3 => { const s = q.s0 + ((q.s1 - q.s0) * i) / n, v = q.v0 + ((q.v1 - q.v0) * j) / k; return q.P.en(s, q.y(s, v) - Y0 + dy, v); }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(e(i, j), e(i + 1, j), e(i + 1, j + 1), e(i, j + 1), c, ARRIBA); });
  /** Murete que baja de una cota al terreno, con sus dos caras y la coronación. */
  const murete = (P: Plano, a: P2, b: P2, g: number, top: (t: number) => number, c: string, tipo = LAJA, tapa = '#5a5a5a', baja = 0.4) => { const Q = new Plano(xz(P, ...a), xz(P, ...b), Y0, PLAZA), n = Math.max(1, Math.round(Q.L / 1.2)); for (let k = 0; k < n; k++) { const s0 = (Q.L * k) / n, s1 = (Q.L * (k + 1)) / n, t0 = top(k / n) - Y0, t1 = top((k + 1) / n) - Y0, pie = Math.min(suelo(...xz(Q, s0, 0.25)), suelo(...xz(Q, s1, 0.25)), suelo(...xz(Q, s0, -g - 0.25)), suelo(...xz(Q, s1, -g - 0.25))) - Y0 - baja; Q.con(m, tipo, () => { for (const [v, w] of [[0, 1], [-g, -1]]) m.quad(Q.en(s0, pie, v), Q.en(s1, pie, v), Q.en(s1, t1, v), Q.en(s0, t0, v), c, Q.dir(0, 0, w)); for (const [s, t, w] of [[0, t0, -1], [Q.L, t1, 1]]) if ((w < 0 && !k) || (w > 0 && k === n - 1)) m.quad(Q.en(s, pie, -g), Q.en(s, pie, 0), Q.en(s, t, 0), Q.en(s, t, -g), c, Q.dir(w, 0, 0)); }); m.con(MAT.piedra, () => { const o = 0.03, G = 0.05; m.quad(Q.en(s0, t0 + G, o), Q.en(s1, t1 + G, o), Q.en(s1, t1 + G, -g - o), Q.en(s0, t0 + G, -g - o), tapa, ARRIBA); for (const [v, w] of [[o, 1], [-g - o, -1]]) m.quad(Q.en(s0, t0, v), Q.en(s1, t1, v), Q.en(s1, t1 + G, v), Q.en(s0, t0 + G, v), tapa, Q.dir(0, 0, w)); }); } seg.push([...Q.a, ...xz(Q, Q.L, 0)]); };

  // ---------- muros y huecos ----------
  W.forEach((P) => { P.cota = P === RO || P === SW ? Y0 + 0.1 : Y0; muro(P, 0, 0, P.L, 0); });
  type V = { s: number; w: number; h0: number; h1: number };
  const alta = (s: number): V => ({ s, w: 0.84, h0: 6.2, h1: 7.2 }), media = (s: number): V => ({ s, w: 0.84, h0: 3.5, h1: 4.72 });
  const q = (v: V) => cuadro(v.s - v.w / 2, v.s + v.w / 2, v.h0, v.h1), ALTO = 7.62, EJE = 3.6;
  const puerta: V = { s: 3.56, w: 1.5, h0: 0, h1: 2.6 }, balcon: V = { s: EJE - 0.03, w: 1.14, h0: 3.2, h1: 5.02 }, arriba: V = { s: EJE + 0.03, w: 0.96, h0: 6.12, h1: 7.28 };
  const col = [2.2, 6.35, 10.15], SWc = [2.35, 5.1], baja: V = { s: 2.2, w: 0.72, h0: 0.76, h1: 2.15 }, p1: V = { s: 6.44, w: 1.32, h0: 0.12, h1: 2.13 }, p2: V = { s: 10.15, w: 1.5, h0: 0.2, h1: 2.13 }, bajas = SWc.map((s): V => ({ s, w: 0.84, h0: 0.95, h1: 2.1 }));
  const huecos = [[puerta, balcon, arriba], [...col.map(alta), ...col.map(media), baja, p1, p2], [...SWc.map(alta), ...SWc.map(media), ...bajas], []];
  W.forEach((P, k) => P.con(m, LAJA, () => P.pano(m, cuadro(0, P.L, k === 3 ? -2.6 : -1.5, ALTO), huecos[k].map(q), 0, PIZARRA, huecos[k].map((h) => (h === p1 ? 0.75 : h === p2 ? 0.45 : 0.2)))));

  /** Ventana de dos hojas con sus largueros y cristal. */
  const hojasV = (P: Plano, v: V, prof: number, zoc = 0) => { const a = v.s - v.w / 2, b = v.s + v.w / 2, x = -prof, l = 0.055, med = v.s; m.con(MAT.vidrio, () => P.rect(m, a, b, v.h0 + zoc, v.h1, x, '#39434a'));
    caja(m, MAT.madera, P, [[a, a + l, v.h0, v.h1, x, x + 0.06], [b - l, b, v.h0, v.h1, x, x + 0.06], [a + l, b - l, v.h1 - l, v.h1, x, x + 0.06], [a + l, b - l, v.h0, v.h0 + l + 0.02, x, x + 0.06], [med - 0.065, med + 0.065, v.h0, v.h1, x, x + 0.07]], NOGAL);
    if (zoc) caja(m, MAT.madera, P, [[a + l, med - 0.06, v.h0, v.h0 + zoc, x, x + 0.045], [med + 0.06, b - l, v.h0, v.h0 + zoc, x, x + 0.045]], NOGAL);
    caja(d, MAT.madera, P, [a + l, med + 0.065].flatMap((s) => [[s, s + 0.03, v.h0 + zoc, v.h1 - l, x, x + 0.045], [s + (b - a) / 2 - l - 0.095, s + (b - a) / 2 - l - 0.065, v.h0 + zoc, v.h1 - l, x, x + 0.045]]), '#664737');
    if (zoc) d.con(MAT.madera, () => { for (let i = 1; i < 9; i++) { const s = a + ((b - a) * i) / 9; if (Math.abs(s - med) > 0.08) P.caja(d, s - 0.004, s + 0.004, v.h0 + 0.06, v.h0 + zoc - 0.04, x + 0.045, x + 0.048, '#4e2c1b'); } }); };
  /** Recercado crema con orejeras y repisa. */
  const recerco = (P: Plano, v: V, g: number, top: number, pie: number, repisa = true) => { const a = v.s - v.w / 2, b = v.s + v.w / 2, z = 0.045; caja(m, MAT.enfoscado, P, [[a - g, a, pie, top, -0.2, z], [b, b + g, pie, top, -0.2, z], [a, b, v.h1, top, -0.2, z], ...(v.h0 - pie > 0.02 ? [[a, b, pie, v.h0, -0.2, z]] : [])], CREMA);
    caja(d, MAT.enfoscado, P, [[a - g * 0.42, a - 0.02, v.h1 - 0.3, v.h1 + 0.09, z, z + 0.022], [b + 0.02, b + g * 0.42, v.h1 - 0.3, v.h1 + 0.09, z, z + 0.022], [a - 0.02, b + 0.02, v.h1 + 0.01, v.h1 + 0.09, z, z + 0.022]], CREMA);
    if (repisa) caja(m, MAT.enfoscado, P, [[a - g - 0.03, b + g + 0.03, pie - 0.02, pie + 0.06, 0, 0.12], [a - g + 0.03, b + g - 0.03, pie - 0.08, pie - 0.02, 0, 0.08]], CREMA, 0.01); };
  huecos.forEach((l, k) => l.forEach((v) => { if (k && v.h0 > 3) { recerco(W[k], v, 0.26, v.h0 > 5 ? ALTO : 5.04, v.h0 - 0.14); hojasV(W[k], v, 0.17); } }));
  recerco(FR, arriba, 0.29, ALTO, 5.92); recerco(FR, balcon, 0.29, 5.28, 3.2, false); hojasV(FR, arriba, 0.17); hojasV(FR, balcon, 0.17, 0.62);
  /** Dintel de lajas puestas de canto, en abanico. */
  const dintel = (P: Plano, v: V, alto: number) => { const n = Math.round(v.w / 0.075) + 4, a = v.s - v.w / 2 - 0.12, w = v.w + 0.24; P.con(m, LABRADA, () => { for (let k = 0; k < n; k++) { const f = (t: number) => a + w * t, g = (t: number) => v.s + (f(t) - v.s) * 1.24, t0 = k / n + 0.006, t1 = (k + 1) / n - 0.006, c = tono('#696a6b', al(k * 3.7 + v.s), 0.4); m.quad(P.en(f(t0), v.h1, 0.012), P.en(f(t1), v.h1, 0.012), P.en(g(t1), v.h1 + alto, 0.012), P.en(g(t0), v.h1 + alto, 0.012), c, P.n); } }); };
  dintel(FR, puerta, 0.34); for (const v of [baja, p1, p2]) dintel(RO, v, 0.3); bajas.forEach((v) => dintel(SW, v, 0.26));

  // Puerta principal: dos hojas con montante acristalado y zócalo de tablas; tirador y aviso de papel sin texto legible.
  { const h = 2.12, v: V = { ...puerta, h1: h }; hojasV(FR, v, 0.18, 0.72); m.con(MAT.vidrio, () => FR.rect(m, 2.81, 4.31, h, 2.6, -0.18, '#2f373c')); caja(m, MAT.madera, FR, [[2.81, 4.31, h - 0.02, h + 0.09, -0.18, -0.1], [2.81, 4.31, 2.54, 2.6, -0.18, -0.11], [2.81, 2.87, h, 2.6, -0.18, -0.11], [4.25, 4.31, h, 2.6, -0.18, -0.11]], NOGAL);
    caja(d, MAT.metal, FR, [[3.61, 3.65, 0.92, 1.12, -0.11, -0.09], [3.63, 3.76, 1.03, 1.05, -0.07, -0.05]], '#1d1b1a'); caja(d, MAT.plastico, FR, [[3.78, 4.08, 1.32, 1.54, -0.178, -0.172]], '#eef0f2'); caja(m, MAT.piedra, FR, [[2.75, 4.37, -0.05, 0.02, -0.2, 0.06]], '#5b5a57'); }
  // Balcón: losa moldurada en tres escalones y barandilla de forja con anillas.
  const V1 = 0.78, b0 = 2.3, b1 = 4.86; caja(m, MAT.hormigon, FR, [[b0, b1, 3.12, 3.2, 0, V1 + 0.03], [b0 + 0.06, b1 - 0.06, 3.04, 3.12, 0, V1 - 0.05], [b0 + 0.18, b1 - 0.18, 2.96, 3.04, 0, V1 - 0.2]], '#c4b79f', 0.012);
  const baranda = (P: Plano, a: number, b: number, v: number, h0: number, alto: number) => { const tramos: [V3, V3][] = [[P.en(a, h0, 0), P.en(a, h0, v)], [P.en(a, h0, v), P.en(b, h0, v)], [P.en(b, h0, v), P.en(b, h0, 0)]]; for (const [A, B] of tramos) { const L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(1, Math.round(L / 0.095)), e = (t: number, y: number): V3 => [A[0] + (B[0] - A[0]) * t, A[1] + y, A[2] + (B[2] - A[2]) * t]; m.con(MAT.metal, () => { for (const y of [0.03, 0.14, alto - 0.12, alto]) tubo(m, [e(0, y), e(1, y)], y === alto ? 0.016 : 0.009, HIERRO, 4); }); d.con(MAT.metal, () => { for (let k = 0; k <= n; k++) tubo(d, [e(k / n, k % n ? 0.03 : 0), e(k / n, alto)], k % n ? 0.007 : 0.012, HIERRO, 3); for (let k = 0; k < n; k++) for (const y of [0.085, alto - 0.06]) for (let i = 0; i < 6; i++) { const f = (j: number, r: number) => { const w = (j / 6) * 6.283; return e((k + 0.5 + r * Math.cos(w)) / n, y + r * 0.1 * Math.sin(w)); }, fu: V3 = [B[2] - A[2], 0, A[0] - B[0]], c: V3 = [P.n[0] * 0.01 + P.u[0] * 0, 0, P.n[2] * 0.01], fr = Math.abs(fu[0] * P.n[0] + fu[2] * P.n[2]) > 0.1 * L ? c : (A === tramos[0][0] ? P.dir(-1, 0, 0) : P.dir(1, 0, 0)); d.quad(f(i, 0.5), f(i + 1, 0.5), f(i + 1, 0.36), f(i, 0.36), HIERRO, fr); } }); } };
  baranda(FR, b0 + 0.05, b1 - 0.05, V1 - 0.03, 3.2, 0.98); baranda(FR, 2.95, 4.31, 0.2, 6.12, 0.44);
  // Lápida y chapa de la placa de la puerta (el dibujo va en Banderas.tsx).
  caja(m, MAT.piedra, FR, [[3.3, 4.04, 5.29, 5.79, 0, 0.045]], '#b9c0c9'); caja(m, MAT.plastico, FR, [[4.39, 4.65, 1.37, 1.735, 0, 0.024]], '#e3e5e8');
  // Mástiles: del suelo del balcón a la punta, sujetos al pasamanos con una abrazadera.
  for (const { pie, punta } of MASTILES) { const t = 0.36, a = pie.map((v, i) => v + (punta[i] - v) * t) as V3; m.con(MAT.metal, () => { tubo(m, [pie, punta], 0.017, '#eceae4', 7); torno(m, punta, [[0.02, -0.02], [0.05, 0.005], [0.05, 0.02], [0.02, 0.05], [0.001, 0.055]], 9, '#2b2d31'); }); d.con(MAT.metal, () => { torno(d, pie, [[0.045, 0], [0.045, 0.02], [0.024, 0.03], [0.024, 0.12]], 8, '#2b2d31'); tubo(d, [a, [a[0] + FR.n[0] * (0.75 - sv(FR, a[0], a[2])[1]), Y0 + 4.18, a[2] + FR.n[2] * (0.75 - sv(FR, a[0], a[2])[1])]], 0.01, '#2b2d31', 5); }); }

  // ---------- costado de la carretera ----------
  hojasV(RO, baja, 0.17); caja(m, MAT.piedra, RO, [[1.76, 2.64, 0.67, 0.76, -0.2, 0.05]], '#8b8982', 0.01);
  hojasV(RO, p1, 0.72, 0.5); hojasV(RO, p2, 0.42, 0.5); caja(m, MAT.piedra, RO, [[5.76, 7.12, 0, 0.12, -0.75, 0.02], [9.38, 10.92, 0, 0.2, -0.45, 0.02]], '#6b6a66');
  caja(m, MAT.enfoscado, RO, [[4.68, 5.0, -0.3, ALTO, 0, 0.05]], BLANCO); caja(m, MAT.plastico, RO, [[0.2, 0.52, 3.08, 3.46, 0, 0.14]], '#dcdcd8', 0.012);
  m.con(MAT.plastico, () => tubo(m, [RO.en(0.36, 3.46, 0.04), RO.en(0.36, 5.2, 0.04)], 0.018, '#8f9193', 5)); K.farolPared(RO, 13.85, 3.2, 0.95); K.farolPared(SE, SE.L - 0.14, 3.2, 0.95);

  // ---------- costado suroeste ----------
  bajas.forEach((v) => { hojasV(SW, v, 0.17); caja(m, MAT.enfoscado, SW, [[v.s - 0.5, v.s + 0.5, 0.86, 0.95, -0.2, 0.05]], CREMA); K.reja(SW, v.s - 0.4, v.s + 0.4, 0.97, 2.08, -0.05, 0.11, [1.5]); });
  caja(m, MAT.enfoscado, SW, [[0.35, 1.25, -0.3, 1.86, 0, 0.36]], '#8f8474', 0.01); caja(m, MAT.metal, SW, [[0.42, 0.79, 0.3, 1.74, 0.36, 0.375], [0.81, 1.18, 0.3, 1.74, 0.36, 0.375]], '#7d7365'); m.con(MAT.piedra, () => { m.quad(SW.en(0.27, 1.86, 0.46), SW.en(1.33, 1.86, 0.46), SW.en(1.33, 2.02, 0), SW.en(0.27, 2.02, 0), TEJADO, SW.dir(0, 1, 0.4)); m.quad(SW.en(0.27, 1.82, 0.46), SW.en(1.33, 1.82, 0.46), SW.en(1.33, 1.86, 0.46), SW.en(0.27, 1.86, 0.46), TEJADO, SW.n); for (const s of [0.27, 1.33]) m.tri(SW.en(s, 1.84, 0.46), SW.en(s, 1.84, 0), SW.en(s, 2.02, 0), TEJADO, SW.dir(s < 1 ? -1 : 1, 0, 0)); m.quad(SW.en(0.27, 1.82, 0), SW.en(1.33, 1.82, 0), SW.en(1.33, 1.82, 0.46), SW.en(0.27, 1.82, 0.46), TEJADO, [0, -1, 0]); });
  m.con(MAT.plastico, () => tubo(m, [SW.en(6.7, 0, 0.03), SW.en(6.7, 5.2, 0.03)], 0.022, '#8f9193', 5));

  // ---------- cornisa, canalones, bajantes y cubierta ----------
  /** Esquinas del contorno desplazadas hacia fuera. */
  const fuera = (o: number): P2[] => W.map((P, k) => { const A = W[(k + 3) % 4], [ax, az] = [A.n[0], A.n[2]], [bx, bz] = [P.n[0], P.n[2]], t = 1 + ax * bx + az * bz; return [P.a[0] + ((ax + bx) * o) / t, P.a[1] + ((az + bz) * o) / t]; });
  const perfil: P2[] = [[0, 7.5], [0.06, 7.5], [0.06, 7.6], [0.17, 7.68], [0.17, 7.76], [0.36, 7.86], [0.36, 7.96], [0.46, 7.99], [0.46, 8.06]], an = perfil.map(([o]) => fuera(o));
  m.con(MAT.enfoscado, () => { for (let i = 0; i + 1 < perfil.length; i++) for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, [, a] = perfil[i], [, b] = perfil[i + 1], P = W[k], dv = perfil[i + 1][0] - perfil[i][0]; m.quad([an[i][k][0], Y0 + a, an[i][k][1]], [an[i][j][0], Y0 + a, an[i][j][1]], [an[i + 1][j][0], Y0 + b, an[i + 1][j][1]], [an[i + 1][k][0], Y0 + b, an[i + 1][k][1]], CREMA, P.dir(0, -dv, b - a)); } });
  const al0 = fuera(0.56), HA = Y0 + 8.1, pend = 0.45, medio = (a: P2, b: P2, t = 0.5): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], semi = Math.hypot(al0[1][0] - al0[0][0], al0[1][1] - al0[0][1]) / 2, HC = HA + semi * pend;
  const m1 = medio(al0[0], al0[1]), m2 = medio(al0[2], al0[3]), LC = Math.hypot(m2[0] - m1[0], m2[1] - m1[1]), c1 = medio(m1, m2, semi / LC), c2 = medio(m1, m2, 1 - semi / LC), y = (a: P2, h: number): V3 => [a[0], h, a[1]];
  const sen = pend / Math.hypot(1, pend), fald = (k: number, l: V3[]) => { const P = W[k]; m.marco = { ox: P.a[0], oz: P.a[1], ux: P.u[0], uz: P.u[2], tipo: CUBIERTA, L: 1 / sen }; for (let i = 1; i + 1 < l.length; i++) m.tri(l[0], l[i], l[i + 1], TEJADO, ARRIBA); m.marco = null; };
  fald(0, [y(al0[0], HA), y(al0[1], HA), y(c1, HC)]); fald(1, [y(al0[1], HA), y(al0[2], HA), y(c2, HC), y(c1, HC)]); fald(2, [y(al0[2], HA), y(al0[3], HA), y(c2, HC)]); fald(3, [y(al0[3], HA), y(al0[0], HA), y(c1, HC), y(c2, HC)]);
  // Vuelo de la pizarra por debajo, limas y cumbrera.
  m.con(MAT.piedra, () => { const b = fuera(0.44); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; m.quad(y(al0[k], HA), y(al0[j], HA), y(b[j], HA - 0.04), y(b[k], HA - 0.04), '#35383c', [0, -1, 0]); } const lima = (a: V3, b: V3) => tubo(m, [[a[0], a[1] + 0.012, a[2]], [b[0], b[1] + 0.012, b[2]]], 0.055, '#454a51', 5); al0.forEach((a, k) => lima(y(a, HA), y(k < 2 ? c1 : c2, HC))); lima(y(c1, HC), y(c2, HC)); });
  m.con(MAT.metal, () => { const g = fuera(0.55); for (let k = 0; k < 4; k++) tubo(m, [y(g[k], HA - 0.06), y(g[(k + 1) % 4], HA - 0.06)], 0.06, CANALON, 6);
    const baj = (P: Plano, s: number, pie: number, v = 0.06) => { tubo(m, [P.en(s, 8.02, 0.52), P.en(s, 7.86, 0.5), P.en(s, 7.42, v), P.en(s, pie + 0.12, v), P.en(s, pie + 0.04, v + 0.1)], 0.045, CANALON, 7); for (const h of [1.2, 3.4, 5.7]) P.caja(d, s - 0.065, s + 0.065, h, h + 0.035, 0, v + 0.055, CANALON); }; baj(FR, 0.12, 0); baj(RO, 4.56, 0.06); baj(SW, SW.L - 0.12, -0.15); });

  // ---------- torre del reloj ----------
  { const { s0, s1, v0, v1 } = TORRE, h1 = 10.42, vueltas = (o: number): P2[] => [[s0 - o, v1 + o], [s1 + o, v1 + o], [s1 + o, v0 - o], [s0 - o, v0 - o]], cinta = (M: Malla, a: number, ha: number, b: number, hb: number, c: string) => { const A = vueltas(a), B = vueltas(b); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, n = [[0, 1], [1, 0], [0, -1], [-1, 0]][k], e = (r: P2, h: number) => FR.en(r[0], h, r[1]); M.quad(e(A[k], ha), e(A[j], ha), e(B[j], hb), e(B[k], hb), c, FR.dir(n[0] * (hb - ha + 1e-4), a - b, n[1] * (hb - ha + 1e-4))); } };
    m.con(MAT.enfoscado, () => { cinta(m, 0, 8, 0, h1, CREMA); cinta(m, 0, h1, 0.05, h1 + 0.01, '#8a5a4b'); cinta(m, 0.05, h1 + 0.01, 0.07, h1 + 0.09, '#8a5a4b'); cinta(m, 0.07, h1 + 0.09, 0.07, h1 + 0.13, '#5d5a57'); cinta(m, 0.07, h1 + 0.13, -0.05, h1 + 0.15, '#5d5a57'); cinta(m, -0.05, h1 + 0.15, -0.05, h1 + 0.33, '#cfc5b3'); const r = vueltas(-0.05).map((a) => FR.en(a[0], h1 + 0.33, a[1])); m.quad(r[0], r[1], r[2], r[3], '#8d8778', ARRIBA); });
    const hT = h1 + 0.33, sc = (s0 + s1) / 2, vc = (v0 + v1) / 2, esq = vueltas(-0.16); d.con(MAT.piedra, () => esq.forEach(([s, v]) => torno(d, FR.en(s, hT, v), [[0.07, 0], [0.07, 0.05], [0.035, 0.09], [0.085, 0.16], [0.085, 0.22], [0.05, 0.29], [0.001, 0.34]], 10, '#8b7a64')));
    // Armazón de forja: cuatro brazos con volutas hasta la clave, campana y veleta.
    m.con(MAT.metal, () => { const K1 = FR.en(sc, hT + 1.02, vc); esq.forEach(([s, v]) => { const f = (t: number, h: number): V3 => FR.en(s + (sc - s) * t, hT + h, v + (vc - v) * t); tubo(m, [f(0.12, 0.2), f(0.3, 0.27), f(0.5, 0.42), f(0.72, 0.7), f(1, 1.02)], 0.016, HIERRO, 5); tubo(m, [f(0.6, 0), f(0.8, 0.52), f(1, 1.02)], 0.02, HIERRO, 5); for (const [t, h] of [[0.25, 0.36], [0.45, 0.5], [0.64, 0.72]]) tubo(d, Array.from({ length: 9 }, (_, i): V3 => { const w = (i / 8) * 6.283; return f(t + 0.09 * Math.cos(w), h + 0.075 * Math.sin(w)); }), 0.006, HIERRO, 4); });
      torno(m, FR.en(sc, hT + 0.3, vc), [[0.2, 0], [0.19, 0.04], [0.145, 0.14], [0.12, 0.3], [0.09, 0.38], [0.001, 0.41]], 14, '#33352f'); tubo(m, [FR.en(sc, hT + 0.7, vc), K1, FR.en(sc, hT + 1.75, vc)], 0.014, HIERRO, 5); esfera(d, K1, 0.045, HIERRO, 8);
      tubo(m, [FR.en(sc - 0.36, hT + 1.42, vc), FR.en(sc + 0.36, hT + 1.42, vc)], 0.009, HIERRO, 4); for (const l of [0.004, -0.004]) { m.tri(FR.en(sc + 0.36, hT + 1.5, vc + l), FR.en(sc + 0.36, hT + 1.34, vc + l), FR.en(sc + 0.5, hT + 1.42, vc + l), HIERRO, FR.dir(0, 0, l)); m.quad(FR.en(sc - 0.42, hT + 1.34, vc + l), FR.en(sc - 0.16, hT + 1.4, vc + l), FR.en(sc - 0.16, hT + 1.44, vc + l), FR.en(sc - 0.42, hT + 1.52, vc + l), HIERRO, FR.dir(0, 0, l)); } });
    // Letras en relieve.
    for (const [t, h, a] of [['AYUNTAMIENTO', 8.86, 0.17], ['VILLANUEVA', 8.63, 0.15], ['DE OSCOS', 8.42, 0.15]] as [string, number, number][]) { let x = sc - 0.02 - anchoTexto(t, a) / 2; for (const ch of t) { for (const [v, c] of [[v1 + 0.03, '#3d4146']] as [number, string][]) (v > v1 + 0.02 ? m : d).con(MAT.plastico, () => { for (const f of glifo(ch)) { const o = v > v1 + 0.02 ? 0 : 0.012, [A, B, C] = f.map(([u, w]) => FR.en(x + u * a * 0.84 + o, h + w * a - o, v)); (o ? d : m).tri(A, B, C, c, FR.n); } }); x += (GLIFOS[ch]?.[0] ?? 0.4) * a * 0.84; } } }

  // Cables grapados a la fachada, de esquina a esquina.
  d.con(MAT.plastico, () => { const hilo = (P: Plano, a: number, b: number, h: number, ph = 0) => { const n = Math.round((b - a) / 1.1); tubo(d, Array.from({ length: n + 1 }, (_, i) => P.en(a + ((b - a) * i) / n, h + 0.02 * Math.sin(i * 1.7 + ph), 0.02)), 0.01, '#26272a', 3); }; hilo(FR, 0.2, 2.6, 5.72); hilo(FR, 4.5, FR.L, 5.72, 1); hilo(FR, 2.6, 4.5, 5.86); hilo(RO, 0, 4.64, 5.4); hilo(RO, 5.04, RO.L, 5.4, 2); hilo(RO, 5.04, RO.L, 3.1, 1); tubo(d, [FR.en(0.2, 5.72, 0.02), FR.en(0.2, 3.2, 0.02)], 0.009, '#26272a', 4); });

  // ---------- terraza, balaustrada y escalera ----------
  piso(p.terraza, ENLOSADO, SUELO, 1.6); { const P = FR, pie = -2.6; P.cota = Y0 - 1.3; P.con(m, LAJA, () => { for (const [a, b] of [[T.s0, T.s1]]) P.rect(m, a, b, pie, 0, T.v, ZOCALO); }); for (const [a, b] of [[xz(P, T.s0, 0), xz(P, T.s0, T.v)], [xz(P, T.s1, T.v), xz(P, T.s1, 0)]]) { const Q = new Plano(a, b, Y0, Y0 - 1.3); Q.con(m, LAJA, () => Q.rect(m, 0, Q.L, pie, 0, 0, ZOCALO)); } caja(m, MAT.hormigon, P, [[T.s0, T.e0 - 0.17, 0, 0.09, T.v - 0.24, T.v + 0.02], [T.e1 + 0.17, 8.05, 0, 0.09, T.v - 0.24, T.v + 0.02]], '#a79c88', 0.01); }
  for (let k = 1; k <= T.n; k++) { const o = 0.23 * k; caja(m, MAT.piedra, FR, [[T.e0 - o, T.e1 + o, -T.alza * k - 0.075, -T.alza * k, T.v - 0.05, T.v + T.huella * k + 0.03], [T.e0 - o + 0.04, T.e1 + o - 0.04, -T.alza * (k + 1) - (k === T.n ? 0.5 : 0.02), -T.alza * k - 0.07, T.v - 0.05, T.v + T.huella * k]], PELDANO, 0); }
  caja(m, MAT.piedra, FR, [[T.e0 - 0.05, T.e1 + 0.05, -0.08, 0.004, T.v - 0.35, T.v + 0.03]], PELDANO);
  const poste = (P: Plano, s: number, v: number) => { caja(m, MAT.hormigon, P, [[s - 0.13, s + 0.13, 0, 0.86, v - 0.13, v + 0.13], [s - 0.16, s + 0.16, 0.86, 0.92, v - 0.16, v + 0.16]], BALAUSTRE, 0.012); m.con(MAT.hormigon, () => torno(m, P.en(s, 0.92, v), [[0.12, 0], [0.06, 0.06], [0.06, 0.1], [0.1, 0.14], [0.125, 0.22], [0.1, 0.3], [0.05, 0.345], [0.001, 0.355]], 12, BALAUSTRE)); };
  const balaustrada = (P: Plano, a: P2, b: P2) => { const Q = new Plano(xz(P, ...a), xz(P, ...b), Y0), n = Math.round(Q.L / 0.23); caja(m, MAT.hormigon, Q, [[0, Q.L, 0.72, 0.82, -0.09, 0.09]], BALAUSTRE, 0.015); m.con(MAT.hormigon, () => { for (let k = 0; k < n; k++) torno(m, Q.en(((k + 0.5) * Q.L) / n, 0.09, 0), [[0.06, 0], [0.036, 0.09], [0.064, 0.24], [0.033, 0.46], [0.058, 0.55], [0.055, 0.63]], 5, BALAUSTRE); }); seg.push([...Q.a, ...xz(Q, Q.L, 0)]); };
  const vb = T.v - 0.11, eI = T.e0 - 0.17, eD = T.e1 + 0.17; for (const [s, v] of [[T.s0 + 0.13, vb], [T.s0 + 0.13, 0.12], [eI, vb], [eD, vb], [8.05, vb]]) poste(FR, s, v); balaustrada(FR, [T.s0 + 0.26, vb], [eI - 0.13, vb]); balaustrada(FR, [eD + 0.13, vb], [7.92, vb]); balaustrada(FR, [T.s0 + 0.13, 0.25], [T.s0 + 0.13, vb - 0.13]);
  // Bola suelta de piedra al pie de la escalera.
  { const [x, z] = xz(FR, 0.55, T.v + 1.75); m.con(MAT.piedra, () => esfera(m, [x, suelo(x, z) + 0.2, z], 0.24, '#55544f', 10)); seg.push([x - 0.2, z, x + 0.2, z]); }

  // ---------- plaza ----------
  piso({ ...p.plaza, v0: T.v }, ENLOSADO, SUELO, 0.7);
  // Peldaños laterales que suben a la acera de la carretera.
  for (let k = 0; k < 6; k++) caja(m, MAT.piedra, FR, [[6.6 + k * 0.29, T.s1, -T.alza * (T.n + 1) - 0.4, -T.alza * (T.n - k), T.v + 0.01, T.v + 1]], k % 2 ? PELDANO : '#52514d', 0.012);
  muro(FR, 6.6, T.v + 1, T.s1, T.v + 1);
  // Muro de pizarra entre la plaza y la carretera, coronado con lajas, y poyo corrido.
  murete(FR, [T.s1 - 0.3, T.v + 1.02], [T.s1 - 0.3, 7.4], 0.32, (t) => Math.max(suelo(...xz(FR, T.s1 + 0.4, T.v + 1.02 + t * 4.2)) + 0.45, PLAZA + 0.9), '#6d6d6d');
  caja(m, MAT.piedra, FR, [[T.s1 - 0.72, T.s1 - 0.28, PLAZA - Y0 + 0.4, PLAZA - Y0 + 0.47, T.v + 1.3, 7]], '#5d5c59', 0.01); FR.con(m, LAJA, () => FR.caja(m, T.s1 - 0.66, T.s1 - 0.3, PLAZA - Y0 - 0.7, PLAZA - Y0 + 0.4, T.v + 1.35, 6.95, '#6d6d6d'));
  // Farola de la esquina.
  { const [x, z] = xz(FR, T.s1 - 0.15, 1.95); m.con(MAT.metal, () => torno(m, [x, Y0, z], [[0.13, 0], [0.13, 0.12], [0.085, 0.2], [0.075, 0.8], [0.095, 0.86], [0.05, 0.96], [0.04, 2.9], [0.07, 2.95], [0.03, 3.05], [0.03, 3.12]], 10, HIERRO)); K.farol([x, Y0 + 3.2, z], FR.u, FR.n, 1.05); seg.push([x - 0.1, z, x + 0.1, z]); }
  // Alcorque del tejo y cama de grava blanca del arce rojo; los árboles los pone Mundo.tsx con los demás.
  { const [x, z] = TEJO, g = suelo(x, z); m.con(MAT.tierra, () => torno(m, [x, g, z], [[0.5, 0], [0.45, 0.05], [0.001, 0.07]], 12, '#4a4133'));
    seg.push([x - 0.5, z, x + 0.5, z], [x, z - 0.5, x, z + 0.5]); }
  { // Grava blanca: sigue la cuesta, con el borde irregular y los cantos sueltos encima.
    const [x, z] = ARCE, N0 = 20, az = (k: number) => { const t = Math.sin(k * 127.1 + 3.7) * 43758.5453; return t - Math.floor(t); };
    const en = (a: number, r: number, h: number): V3 => { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; return [px, suelo(px, pz) + h, pz]; };
    const borde = (k: number) => 0.56 + 0.1 * az(k % N0), ang = (k: number) => (k / N0) * Math.PI * 2;
    m.con(MAT.tierra, () => { for (let k = 0; k < N0; k++) { const a = ang(k), b = ang(k + 1), ra = borde(k), rb = borde(k + 1), c = en(0, 0, 0.05), p = en(a, ra * 0.6, 0.045), q = en(b, rb * 0.6, 0.045);
      m.tri(c, p, q, '#a39f95', ARRIBA); m.quad(p, en(a, ra, 0.012), en(b, rb, 0.012), q, k % 3 ? '#a8a49a' : '#9b978c', ARRIBA); } });
    m.con(MAT.piedra, () => { for (let k = 0; k < 170; k++) { const a = az(k) * Math.PI * 2, r = Math.sqrt(az(k + 200)) * 0.62, t = 0.018 + 0.022 * az(k + 400), c = en(a, r, 0.03), g0 = az(k + 600) * 6.3, col = ['#d3cfc5', '#c2beb3', '#b1ada2', '#dedad0'][k % 4];
      const e = [0, 1, 2, 3].map((l): V3 => [c[0] + Math.cos(g0 + l * 1.57) * t * (l % 2 ? 0.7 : 1), c[1] + 0.004, c[2] + Math.sin(g0 + l * 1.57) * t * (l % 2 ? 0.7 : 1)]), up: V3 = [c[0], c[1] + t * 0.75, c[2]];
      for (let l = 0; l < 4; l++) m.tri(e[l], e[(l + 1) % 4], up, col, [(e[l][0] + e[(l + 1) % 4][0]) / 2 - c[0], 0.02, (e[l][2] + e[(l + 1) % 4][2]) / 2 - c[2]]); } });
    seg.push([x - 0.3, z, x + 0.3, z]); }
  // Tapa de registro.
  { // A ras: cada punto del aro sigue la cuesta.
    const [x, z] = xz(FR, 2.2, 5.6), aro = (k: number, r: number): V3 => { const t = (k / 18) * Math.PI * 2, px = x + Math.cos(t) * r, pz = z + Math.sin(t) * r; return [px, suelo(px, pz) + 0.012, pz]; };
    m.con(MAT.metal, () => { for (let k = 0; k < 18; k++) { m.tri([x, suelo(x, z) + 0.012, z], aro(k, 0.27), aro(k + 1, 0.27), '#4a4a49', ARRIBA); m.quad(aro(k, 0.27), aro(k, 0.32), aro(k + 1, 0.32), aro(k + 1, 0.27), '#3b3b3a', ARRIBA); } }); }

  // ---------- acera de la carretera y terraza del suroeste ----------
  piso(p.calle, ENLOSADO, SUELO, 0.9);
  const bordillo = (P: Plano, s0: number, s1: number, v: number, y: Cota, dentroV: number) => m.con(MAT.piedra, () => { const n = Math.round((s1 - s0) / 0.9); for (let k = 0; k < n; k++) { const a = s0 + ((s1 - s0) * k) / n + 0.004, b = s0 + ((s1 - s0) * (k + 1)) / n - 0.004, ya = y(a, v) - Y0 + 0.012, yb = y(b, v) - Y0 + 0.012, c = tono('#8f8c86', al(k * 7 + s0), 0.12); m.quad(P.en(a, ya, dentroV), P.en(b, yb, dentroV), P.en(b, yb, v), P.en(a, ya, v), c, ARRIBA); m.quad(P.en(a, ya - 0.5, v), P.en(b, yb - 0.5, v), P.en(b, yb, v), P.en(a, ya, v), c, P.n); } });
  bordillo(RO, -T.v - 1, RO.L + 1, 1.02, (s, v) => (s < 0 ? Y0 : s > RO.L ? p.calle.y(RO.L, v) : p.calle.y(s, v)), 0.88);
  // Franja de asfalto que junta el bordillo con la calzada: el eje de la calle quedaba corto y asomaba una lengua de tierra.
  piso({ P: RO, s0: -T.v - 1, s1: RO.L + 5, v0: 1, v1: 2.4, y: (s, v) => terreno(...xz(RO, s, v)) + 0.142 }, MAT.asfalto, '#6f6d6a', 1);
  { const Q = p.oeste; piso({ ...Q, v1: 1.2 }, ENLOSADO, SUELO, 0.9); piso({ ...Q, v0: 1.2 }, MAT.hormigon, HORMIGON, 0.7);
    // Bandas de pizarra de canto formando rombos.
    const banda = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.6)), nx = (-(b[1] - a[1]) / L) * 0.06, ny = ((b[0] - a[0]) / L) * 0.06, e = (t: number, w: number): V3 => { const s = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; return SW.en(s + nx * w, Q.y(s, v) - Y0 + 0.022, v + ny * w); }; for (let k = 0; k < n; k++) m.quad(e(k / n, -1), e((k + 1) / n, -1), e((k + 1) / n, 1), e(k / n, 1), '#5b5b5a', ARRIBA); };
    m.con(MAT.piedra, () => { const v0 = 1.2, v1 = 5.9, w = 2.35; banda([Q.s0, v0], [Q.s1, v0]); for (let k = -3; k < 5; k++) for (const o of [1, -1]) { let a: P2 = [Q.s0 + k * w * 1.2, v0], b: P2 = [a[0] + (v1 - v0), v1]; if (o < 0) { a = [a[0], v1]; b = [b[0], v0]; } const t0 = lim((Q.s0 - a[0]) / (b[0] - a[0])), t1 = lim((Q.s1 - a[0]) / (b[0] - a[0])); if (t1 - t0 > 0.02) banda([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]); } });
    for (const [s, v] of [[2.2, 2.4], [5.6, 3.1]]) { const c = SW.en(s, Q.y(s, v) - Y0 + 0.012, v); m.con(MAT.metal, () => torno(m, c, [[0.31, 0], [0.31, 0.014], [0.28, 0.016], [0.001, 0.016]], 16, '#4a4a49')); } }
  // Paso trasero, su muro de contención y la barandilla.
  piso(p.paso, ENLOSADO, SUELO, 1.2);
  const barandilla = (a: V3, b: V3) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / 0.14), e = (t: number, y: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t]; m.con(MAT.metal, () => { for (const h of [0.1, 0.9]) tubo(m, [e(0, h), e(1, h)], h > 0.5 ? 0.022 : 0.012, '#2b2c2e', 4); }); d.con(MAT.metal, () => { for (let k = 0; k <= n; k++) tubo(d, [e(k / n, k % 12 && k < n ? 0.1 : 0), e(k / n, 0.9)], k % 12 && k < n ? 0.009 : 0.02, '#2b2c2e', 3); }); };
  const vm = 1.25, yp = (t: number) => p.paso.y(t * SE.L, vm) + 0.12; murete(SE, [0, vm + 0.2], [SE.L, vm + 0.2], 0.2, yp, '#a19b8f', MAT.hormigon, '#a9a396'); barandilla(SE.en(0, yp(0) - Y0 + 0.05, vm + 0.1), SE.en(SE.L, yp(1) - Y0 + 0.05, vm + 0.1));
  { const s = SW.L + 1.25, f = (v: number) => p.oeste.y(s, v) + 0.12; murete(SW, [s + 0.2, -0.0], [s + 0.2, 5], 0.2, (t) => f(t * 5), '#a19b8f', MAT.hormigon, '#a9a396'); barandilla(SW.en(s + 0.1, f(0) - Y0 + 0.05, 0), SW.en(s + 0.1, f(3.3) - Y0 + 0.05, 3.3)); barandilla(SW.en(s + 0.1, f(3.3) - Y0 + 0.05, 3.3), SW.en(s + 0.1, f(5) - Y0 + 0.05, 5)); }
  return seg;
}
