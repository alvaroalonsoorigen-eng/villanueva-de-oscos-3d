/** Herramientas para dibujar a mano: textos, señales, suelos, cables y vegetación. Lo propio del pueblo se añade al final de `detalles`. */
import { anotaCable, faldonCerrado } from './bordes';
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { arbusto, hojas, poste } from './piezas';
import { Pared } from './pared';
import LETRAS from './letras.json';
import type { Segmento } from './edificios';

export type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], GRIS = '#9aa0a4', NEGRO = '#22252a';
const FIRME = 0.175, PINTURA = 0.2;

/** Letras de verdad para las señales: contornos de Inter Bold (licencia libre OFL), con la altura de la mayúscula igual a 1. */
export const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>;
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
const TRIS: Record<string, P2[][]> = {};
export function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), huecos = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  const caben = (c: Vector2[], h: Vector2[]) => { const X = c.map((v) => v.x), Y = c.map((v) => v.y); return h.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y)); };
  for (const c of fuera) { const h = huecos.filter((q) => caben(c, q)), T = ShapeUtils.triangulateShape(c, h), v = [...c, ...h.flat()]; for (const f of T) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
export const anchoTexto = (t: string, h: number, max = Infinity) => Math.min(max, [...t].reduce((s, c) => s + (GLIFOS[c]?.[0] ?? 0.4), 0) * h * 0.84);

export function detalles(suelo: Suelo, m: Malla, segs: Segmento[], enCalle: (x: number, z: number) => boolean) {
  /** Pared mirando a un lado: s de izquierda a derecha vista desde fuera. */
  const frente = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };
  /** Panel centrado en (x, z) cuya cara mira al punto h. */
  const hacia = (x: number, z: number, h: P2) => { const l = Math.hypot(h[0] - x, h[1] - z), nx = (h[0] - x) / l, nz = (h[1] - z) / l, p = new Pared(x, z, nz, -nx, 1); p.nx = nx; p.nz = nz; return p; };
  const texto = (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro = true, max = t.length * h * 0.95) => {
    const w = anchoTexto(t, h, max), e = w / ([...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0) || 1); let x0 = centro ? s - w / 2 : s;
    m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([u, v]) => P.en(x0 + u * e, y + v * h, d)); m.tri(a, b, q, c, [P.nx, 0, P.nz]); } x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
  };
  const disco = (P: Pared, s: number, y: number, r: number, d: number, c: string, n = 24) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; m.tri(P.en(s, y, d), P.en(s + Math.cos(a) * r, y + Math.sin(a) * r, d), P.en(s + Math.cos(b) * r, y + Math.sin(b) * r, d), c, [P.nx, 0, P.nz]); } };
  const poli = (P: Pared, q: P2[], d: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(P.en(q[i][0], q[i][1], d), P.en(q[j][0], q[j][1], d), P.en(q[k][0], q[k][1], d), c, [P.nx, 0, P.nz]); };
  const palo = (x: number, z: number, h: number, g = 0.06, c = GRIS, y0 = -0.3) => { m.con(MAT.metal, () => poste(m, x, z, suelo(x, z) + y0, suelo(x, z) + h, g, c)); segs.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]); };

  // ---- suelos ----
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  /** Suelo recortado por un contorno cualquiera, en triángulos pequeños que siguen el terreno. */
  const firme = (r: P2[], sobre: number, mat: number, c: string, C = 2) => m.con(mat, () => {
    if (sobre > 0.075 && sobre <= FIRME + 0.005) faldonCerrado(m, r, suelo, sobre, c, mat); else if (sobre > FIRME + 0.05) faldonCerrado(m, r, suelo, sobre, c, mat, true);
    for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
        for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false); for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), c, ARRIBA); } } }
  });
  const parte = (l: P2[], paso: number) => { const o: { p: P2; u: P2; s: number }[] = []; let s = 0; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / paso)), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < n + (k + 2 === l.length ? 1 : 0); i++) o.push({ p: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], u, s: s + (d * i) / n }); s += d; } return o; };
  const cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso = 1.5, v = 0.04) => m.con(mat, () => { const f = parte(l, paso).map(({ p, u }) => [-1, -0.5, 0, 0.5, 1].map((t): V3 => { const x = p[0] - u[1] * t * w * 0.5, z = p[1] + u[0] * t * w * 0.5; return [x, suelo(x, z) + sobre, z]; })); for (let k = 0; k + 1 < f.length; k++) for (let i = 0; i < 4; i++) m.quad(f[k][i], f[k][i + 1], f[k + 1][i + 1], f[k + 1][i], matiz(c, azar(k + l[0][0]), v), ARRIBA); });
  const raya = (a: P2, b: P2, w: number, sobre = PINTURA) => cinta([a, b], w, sobre, MAT.enfoscado, '#d9d6cc', 0.8, 0.03);
  const trazos = (l: P2[], w: number, on: number, off: number) => { const q = parte(l, 0.25); let ini = -1; q.forEach((e, k) => { const den = e.s % (on + off) < on && k + 1 < q.length; if (den && ini < 0) ini = k; if (!den && ini >= 0) { raya(q[ini].p, e.p, w); ini = -1; } }); };
  /** Paso de cebra: cruza de a a b, con bandas de largo `lar`. */
  const cebra = (a: P2, b: P2, lar: number, sobre = PINTURA) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let s = 0.25; s + 0.5 < d; s += 1) { const c: P2 = [a[0] + u[0] * (s + 0.25), a[1] + u[1] * (s + 0.25)]; raya([c[0] - u[1] * lar * 0.5, c[1] + u[0] * lar * 0.5], [c[0] + u[1] * lar * 0.5, c[1] - u[0] * lar * 0.5], 0.5, sobre); } };
  /** Acera de losas u hormigón con bordillo por el lado de la calle. borde: línea exterior; muro: línea de fachada en el mismo sentido. */
  const acera = (borde: P2[], muro: P2[], c = '#8f8a80', mat: number = MAT.hormigon, cb = '#a9a294', ALTO = 0.13) => {
    firme([...borde, ...[...muro].reverse()], FIRME + ALTO, mat, c, 1.2);
    const [cx, cz] = [muro[0], muro[muro.length - 1]].reduce((s, p) => [s[0] + p[0] / 2, s[1] + p[1] / 2], [0, 0]);
    // El bordillo dobla en los dos extremos, para que la acera no acabe en un corte abierto.
    for (const linea of [borde, [borde[0], muro[0]], [borde[borde.length - 1], muro[muro.length - 1]]] as P2[][]) m.con(MAT.piedra, () => { const f = parte(linea, 1); for (let k = 0; k + 1 < f.length; k++) { const a = f[k].p, b = f[k + 1].p, u = f[k].u; let n: P2 = [-u[1], u[0]]; if ((cx - a[0]) * n[0] + (cz - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
      const j = 0.012, A: P2 = [a[0] + u[0] * j, a[1] + u[1] * j], B: P2 = [b[0] - u[0] * j, b[1] - u[1] * j], v = (p: P2, o: number, h: number): V3 => [p[0] + n[0] * o, suelo(...p) + FIRME + h, p[1] + n[1] * o], t = matiz(cb, azar(k * 3 + a[0]), 0.1);
      m.quad(v(A, 0, ALTO + 0.01), v(B, 0, ALTO + 0.01), v(B, 0.17, ALTO), v(A, 0.17, ALTO), t, ARRIBA); m.quad(v(A, 0.17, ALTO), v(B, 0.17, ALTO), v(B, 0.19, -0.3), v(A, 0.19, -0.3), t, [n[0], 0, n[1]]); } });
    // Taco de esquina: cierra el hueco entre el bordillo y su vuelta.
    for (const [p, q, r] of [[borde[0], borde[1], muro[0]], [borde[borde.length - 1], borde[borde.length - 2], muro[muro.length - 1]]] as [P2, P2, P2][]) m.con(MAT.piedra, () => {
      const uni = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, a = uni(p, q), b = uni(p, r), sn = Math.abs(a[0] * b[1] - a[1] * b[0]);
      // k e i: cuánto sale hacia fuera de la vuelta y hacia fuera del bordillo.
      const v = (k: number, i: number, h: number): V3 => [p[0] - (a[0] * k + b[0] * i) / sn, suelo(...p) + FIRME + h, p[1] - (a[1] * k + b[1] * i) / sn], t = matiz(cb, azar(p[0]), 0.1);
      m.quad(v(-0.012, -0.012, ALTO + 0.01), v(0.17, -0.012, ALTO), v(0.17, 0.17, ALTO), v(-0.012, 0.17, ALTO), t, ARRIBA);
      m.quad(v(0.17, -0.012, ALTO), v(0.17, 0.17, ALTO), v(0.19, 0.19, -0.3), v(0.19, -0.012, -0.3), t, [-a[0], 0, -a[1]]); m.quad(v(-0.012, 0.17, ALTO), v(0.17, 0.17, ALTO), v(0.19, 0.19, -0.3), v(-0.012, 0.19, -0.3), t, [-b[0], 0, -b[1]]); });
  };
  const tapa = (x: number, z: number, r = 0.34) => m.con(MAT.metal, () => { const y = suelo(x, z) + PINTURA; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, e = (t: number, q: number, h = 0): V3 => [x + Math.cos(t) * q, y + h, z + Math.sin(t) * q]; m.quad(e(a, r), e(b, r), e(b, r - 0.05), e(a, r - 0.05), '#6d6a66', ARRIBA); m.tri(e(a, r - 0.05), e(b, r - 0.05), [x, y, z], k % 2 ? '#47474a' : '#525256', ARRIBA); } });

  // ---- mobiliario ----
  /** Señal de dirección blanca en flecha, sobre dos postes. */
  const direccion = (x: number, z: number, cam: P2, y: number, l1: string, l2: string, km: string, izq: boolean, via = '', w = 1.45) => {
    const P = hacia(x, z, cam), b = suelo(x, z) + y, H = via ? 0.52 : 0.4, a = w / 2, k = izq ? -1 : 1, f = (d: number, e: number): P2[] => [[-a * k + e * k, b + e], [(a - 0.2) * k - e * 0.4 * k, b + e], [a * k - e * k, b + H / 2], [(a - 0.2) * k - e * 0.4 * k, b + H - e], [-a * k + e * k, b + H - e]].map((q) => [q[0], q[1] + d * 0] as P2);
    m.con(MAT.plastico, () => { poli(P, f(0, 0), 0.03, NEGRO); poli(P, f(0, 0.018), 0.036, '#f3f2ee'); }); m.con(MAT.metal, () => { const q = f(0, 0); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; m.quad(P.en(p[0], p[1], 0.03), P.en(n[0], n[1], 0.03), P.en(n[0], n[1], 0), P.en(p[0], p[1], 0), '#8d9296'); }); const Q = new Pared(P.x, P.z, P.ux, P.uz, 1); Q.nx = -P.nx; Q.nz = -P.nz; poli(Q, q, 0, '#a5a9ab'); });
    const c = -0.06 * k; if (via) { P.plano(m, c - 0.3, c + 0.3, b + 0.36, b + 0.49, 0.038, '#e6b422'); texto(P, via, c, b + 0.39, 0.07, 0.041, NEGRO); }
    texto(P, l1, c, b + 0.2, 0.11, 0.041, NEGRO); texto(P, l2, c, b + 0.07, 0.07, 0.041, NEGRO); texto(P, km, (a - 0.3) * k, b + 0.13, 0.13, 0.041, NEGRO);
  };
  const patas = (x: number, z: number, cam: P2, h: number, s = 0.45) => { const P = hacia(x, z, cam); for (const q of [-s, s]) { const [a, , b] = P.en(q, 0, -0.04); palo(a, b, h, 0.07); } };
  /** Cuadrado azul con triángulo blanco y peatón (S-13). */
  const figura = (P: Pared, y: number, v: number) => { m.con(MAT.plastico, () => { P.caja(m, -0.3, 0.3, y - 0.3, y + 0.3, v - 0.02, v, '#1f56a8'); poli(P, [[-0.21, y - 0.19], [0.21, y - 0.19], [0, y + 0.2]], v + 0.004, '#f2f2ee'); disco(P, 0, y + 0.075, 0.03, v + 0.008, NEGRO, 10); poli(P, [[-0.03, y + 0.04], [0.03, y + 0.04], [0.025, y - 0.05], [-0.025, y - 0.05]], v + 0.008, NEGRO); poli(P, [[-0.025, y - 0.05], [0, y - 0.05], [-0.05, y - 0.15], [-0.08, y - 0.15]], v + 0.008, NEGRO); poli(P, [[0, y - 0.05], [0.025, y - 0.05], [0.08, y - 0.15], [0.05, y - 0.15]], v + 0.008, NEGRO); for (let k = 0; k < 4; k++) P.plano(m, -0.15 + k * 0.08, -0.11 + k * 0.08, y - 0.185, y - 0.165, v + 0.008, NEGRO); }); };
  /** Barandilla de barrotes con pilastras de hormigón. */
  const barandilla = (l: P2[], c: string, h = 1, pil = 0, pasoB = 0.13) => { for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), g = (s: number) => { const [x, , z] = P.en(s, 0, 0); return suelo(x, z) + FIRME + (pil ? 0.18 : 0); }, n = Math.max(1, Math.round(P.L / 2.6));
    segs.push([...l[k], ...l[k + 1]]);
    for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n, q = (s: number, y: number, d: number) => P.en(s, g(a) + ((g(b) - g(a)) * (s - a)) / (b - a) + y, d); m.con(MAT.metal, () => { for (const [y0, y1] of [[0.08, 0.12], [h - 0.05, h]]) { m.quad(q(a, y0, 0.02), q(b, y0, 0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, [P.nx, 0, P.nz]); m.quad(q(a, y0, -0.02), q(b, y0, -0.02), q(b, y1, -0.02), q(a, y1, -0.02), c, [-P.nx, 0, -P.nz]); m.quad(q(a, y1, -0.02), q(b, y1, -0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, ARRIBA); }
      for (let s = a + pasoB / 2; s < b; s += pasoB) for (const v of [-1, 1]) { m.quad(q(s - 0.01, 0.1, 0), q(s + 0.01, 0.1, 0), q(s + 0.01, h - 0.04, 0), q(s - 0.01, h - 0.04, 0), c, [P.nx * v, 0, P.nz * v]); m.quad(q(s, 0.1, -0.01), q(s, 0.1, 0.01), q(s, h - 0.04, 0.01), q(s, h - 0.04, -0.01), c, [P.ux * v, 0, P.uz * v]); } }); }
    for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; if (pil) m.con(MAT.hormigon, () => { P.caja(m, s - pil / 2, s + pil / 2, g(s) - 1.2, g(s) + h + 0.06, -pil / 2, pil / 2, '#a8a49a'); P.caja(m, s - pil / 2 - 0.04, s + pil / 2 + 0.04, g(s) + h + 0.06, g(s) + h + 0.13, -pil / 2 - 0.04, pil / 2 + 0.04, '#b5b1a6'); }); else m.con(MAT.metal, () => P.caja(m, s - 0.025, s + 0.025, g(s) - 0.2, g(s) + h + 0.04, -0.025, 0.025, c)); }
    if (pil) m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n; P.caja(m, a, b, Math.min(g(a), g(b)) - 1.2, (g(a) + g(b)) / 2 + 0.05, -0.17, 0.17, '#9d998f'); } }); } };
  const cable = (a: V3, b: V3, flecha: number, g = 0.018) => { anotaCable(a, b, flecha); m.con(MAT.plastico, () => { const n = 14, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * flecha * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { const q = p(k / n), r = p((k + 1) / n), s = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]]; for (const v of [-1, 1]) m.quad(s(q, -g), s(r, -g), s(r, g), s(q, g), '#1c1c1e', [v * (b[2] - a[2]), 0, -v * (b[0] - a[0])]); const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * g, nz = ((b[0] - a[0]) / l) * g; for (const v of [-1, 1]) m.quad([q[0] - nx, q[1], q[2] - nz], [q[0] + nx, q[1], q[2] + nz], [r[0] + nx, r[1], r[2] + nz], [r[0] - nx, r[1], r[2] - nz], '#1c1c1e', [0, v, 0]); } }); };
  /** Farola alta con brazo hacia un punto; de madera o de metal. */
  const farola = (x: number, z: number, cam: P2, h: number, madera: boolean) => { const P = hacia(x, z, cam), y = suelo(x, z), c = madera ? '#6d5643' : '#a3a8ab'; m.con(madera ? MAT.madera : MAT.metal, () => poste(m, x, z, y - 0.4, y + h, madera ? 0.2 : 0.13, c)); m.con(MAT.metal, () => { P.caja(m, -0.03, 0.03, y + h - 0.45, y + h - 0.39, 0, 1.1, GRIS); P.caja(m, -0.13, 0.13, y + h - 0.44, y + h - 0.37, 0.95, 1.5, '#5b6064'); P.caja(m, -0.1, 0.1, y + h - 0.45, y + h - 0.44, 1, 1.45, '#f4efda'); }); segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); };
  /** Linterna fernandina: cuerpo de vidrio que se abre hacia arriba y sombrerete. */
  const fernandina = (x: number, y: number, z: number, e = 1) => { const an = (y0: number, y1: number, r0: number, r1: number, c: string, mat: number) => m.con(mat, () => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, b = a + Math.PI / 2, v = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r * e, y + h * e, z + Math.sin(t) * r * e]; m.quad(v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r1, y1), c, [Math.cos((a + b) / 2), 0.2, Math.sin((a + b) / 2)]); if (mat === MAT.vidrio) m.con(MAT.metal, () => { const w = 0.05; m.quad(v(a - w, r0 + 0.004, y0), v(a + w, r0 + 0.004, y0), v(a + w, r1 + 0.004, y1), v(a - w, r1 + 0.004, y1), NEGRO, [Math.cos(a), 0, Math.sin(a)]); }); } }); an(0, 0.06, 0.08, 0.17, NEGRO, MAT.metal); an(0.06, 0.5, 0.17, 0.29, '#e9e4d2', MAT.vidrio); an(0.5, 0.54, 0.33, 0.33, NEGRO, MAT.metal); an(0.54, 0.72, 0.33, 0.1, NEGRO, MAT.metal); an(0.72, 0.86, 0.05, 0.02, NEGRO, MAT.metal); };
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => P.caja(m, a, b, y0, y1, d0, d1, c));

  // ---- naturaleza ----
  /** Canto irregular de veinte caras. */
  const roca = (x: number, y: number, z: number, r: number, c: string, alto = 0.75) => m.con(MAT.piedra, () => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v, k): V3 => { const e = (r / 1.9) * (0.75 + 0.5 * azar(x * 17 + z * 5 + k)), g = azar(x + z) * 6.28; return [x + (v[0] * Math.cos(g) - v[2] * Math.sin(g)) * e * 1.15, y + v[1] * e * alto, z + (v[0] * Math.sin(g) + v[2] * Math.cos(g)) * e]; });
    for (const [a, b, q] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) { const n: V3 = [(V[a][0] + V[b][0] + V[q][0]) / 3 - x, (V[a][1] + V[b][1] + V[q][1]) / 3 - y, (V[a][2] + V[b][2] + V[q][2]) / 3 - z]; m.tri(V[a], V[b], V[q], matiz(c, azar(a * 7 + b + x), 0.12), n); } });
  /** Mata de monte: hojas sobre un volumen irregular pegado al suelo. */
  const mata = (x: number, z: number, r: number, h: number, t: string[], n = 190) => m.con(MAT.hoja, () => { const y = suelo(x, z); hojas(m, Math.round(n * r), x * 13 + z * 7, 0.24, t, (a, b) => { const g = a * 6.283, s = Math.pow(b, 0.6), k = Math.sqrt(Math.max(0, 1 - s * s)) * 0.9 + 0.1, e = 0.8 + 0.35 * azar(Math.floor(a * 7) + x); return { p: [x + Math.cos(g) * k * r * e, y + s * h * e, z + Math.sin(g) * k * r * e], n: [Math.cos(g) * k, s + 0.2, Math.sin(g) * k] }; }); });
  /** Hierba alta y juncos: briznas en abanico. */
  const junco = (x: number, z: number, h: number, c: string, y = suelo(x, z)) => m.con(MAT.hoja, () => { for (let k = 0; k < 7; k++) { const a = azar(x * 9 + k) * 6.283, d = 0.1 + 0.28 * azar(z * 5 + k), e = h * (0.6 + 0.6 * azar(k + x + z)), w = 0.022; m.tri([x - Math.sin(a) * w, y - 0.05, z + Math.cos(a) * w], [x + Math.sin(a) * w, y - 0.05, z - Math.cos(a) * w], [x + Math.cos(a) * d, y + e, z + Math.sin(a) * d], matiz(c, azar(k * 3 + x), 0.18), [Math.cos(a), 0.6, Math.sin(a)]); } });
  const caja3 = (x: number, z: number, a: number, b: number, y0: number, y1: number, c: string, mat: number, giro = 0) => { const u: P2 = [Math.cos(giro), Math.sin(giro)], P = frente([x - u[0] * a / 2, z - u[1] * a / 2], [x + u[0] * a / 2, z + u[1] * a / 2]); caja(P, 0, a, y0, y1, -b / 2, b / 2, c, mat); };
  const choca = (x: number, z: number, r: number) => segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]);
  /** Árbol grande: tronco, ramas maestras y copa de hojas sueltas. */
  const grande = (x: number, z: number, h: number, r: number, base: number, t: string[], corteza: string, n = 3600, plana = 1) => { const y = suelo(x, z), cy = y + (h + base) / 2, ry = ((h - base) / 2) * plana;
    m.con(MAT.madera, () => { poste(m, x, z, y - 0.3, y + base + 0.8, 0.42, corteza); for (let k = 0; k < 6; k++) { const a = k * 1.05 + azar(x + k), q = r * 0.55, p0: V3 = [x, y + base * 0.8, z], p1: V3 = [x + Math.cos(a) * q, cy + ry * 0.3 * azar(k + z), z + Math.sin(a) * q], w = 0.09; for (const [ex, ez] of [[-Math.sin(a), Math.cos(a)], [Math.sin(a), -Math.cos(a)]]) m.quad([p0[0] - ex * w, p0[1], p0[2] - ez * w], [p0[0] + ex * w, p0[1], p0[2] + ez * w], [p1[0] + ex * w * 0.4, p1[1], p1[2] + ez * w * 0.4], [p1[0] - ex * w * 0.4, p1[1], p1[2] - ez * w * 0.4], corteza, [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3]); } });
    m.con(MAT.hoja, () => hojas(m, n, x * 3 + z, 0.3, t, (a, b) => { const g = a * 6.283 * 7, v = 1 - 2 * b, s = Math.sqrt(Math.max(0, 1 - v * v)), e = (0.72 + 0.3 * azar(Math.floor(a * 23) + Math.floor(b * 9) * 31 + x)) * (0.78 + 0.22 * azar(a * 999)); return { p: [x + Math.cos(g) * s * r * e, cy + v * ry * e, z + Math.sin(g) * s * r * e], n: [Math.cos(g) * s, v + 0.25, Math.sin(g) * s] }; }));
    choca(x, z, 0.28); };
  /** Muro de mampostería con albardilla, a cota de coronación dada. */
  const cerca = (l: P2[], alto: (x: number, z: number) => number, g: number, c: string, rem: string) => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.1)); segs.push([...a, ...b]);
    for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n, s1 = (P.L * (i + 1)) / n, [x, , z] = P.en((s0 + s1) / 2, 0, 0), y1 = alto(x, z), y0 = Math.min(suelo(x, z), y1) - 2.4;
      m.con(MAT.piedra, () => { for (const v of [1, -1]) { m.marco = { ox: a[0], oz: a[1], ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; m.quad(P.en(s0, y0, (v * g) / 2), P.en(s1, y0, (v * g) / 2), P.en(s1, y1, (v * g) / 2), P.en(s0, y1, (v * g) / 2), c, [P.nx * v, 0, P.nz * v]); } m.marco = null; P.caja(m, s0 + 0.008, s1 - 0.008, y1, y1 + 0.12, -g / 2 - 0.06, g / 2 + 0.06, matiz(rem, azar(i * 7 + a[0]), 0.1).getStyle()); if (i === 0 || i === n - 1) { P.caja(m, i ? s1 - 0.05 : 0, i ? s1 : 0.05, y0, y1, -g / 2, g / 2, c); } }); } } };

  void trazos; void cebra; void acera; void tapa; void direccion; void patas; void barandilla; void farola; void fernandina; void roca; void mata; void junco; void caja3; void choca; void grande; void cerca; void arbusto; void enCalle;
  return { hacia, texto, disco, poli, palo, cable, frente, caja, figura, firme, cinta, raya, cebra, acera, tapa, barandilla, roca, mata, junco, grande, cerca, choca };
}
export type Piezas = ReturnType<typeof detalles>;
