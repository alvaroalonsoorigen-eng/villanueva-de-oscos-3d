/** Medidas del frente del Ayuntamiento que comparten la obra (ayuntamiento.ts, se precocina) y las telas y rótulos (Banderas.tsx, se montan en la página). */
import type { V3 } from './malla';
import type { Arbol } from './verde/Arboles';
/** Cota del umbral de la puerta principal. Todas las alturas `h` se cuentan desde ella. */
export const Y0 = 5;
/** Esquinas del Catastro (parcela D01500400PH69G): este, norte, oeste y sur. */
export const E: [number, number] = [-39.9, -11.9], N: [number, number] = [-44, -18.2], O: [number, number] = [-55.8, -10.6], S: [number, number] = [-51.8, -4.3];
const L = Math.hypot(N[0] - E[0], N[1] - E[1]);
export const U: V3 = [(N[0] - E[0]) / L, 0, (N[1] - E[1]) / L], F: V3 = [-U[2], 0, U[0]];
/** Punto del frente: s desde la esquina este, h sobre el umbral y v hacia la plaza. */
export const enFrente = (s: number, h: number, v: number): V3 => [E[0] + U[0] * s + F[0] * v, Y0 + h, E[1] + U[2] * s + F[2] * v];
/** Mástiles del balcón, de izquierda a derecha según se mira: Asturias, España y Unión Europea. Pie y punta. */
export const MASTILES: { pie: V3; punta: V3 }[] = [2.5, 3.4, 4.75].map((s) => ({ pie: enFrente(s, 3.2, 0.42), punta: enFrente(s - 0.02, 5.85, 1.02) }));
export const RELOJ = { s: 3.68, h: 9.72, r: 0.6 }, TORRE = { s0: 2.73, s1: 4.63, v0: -1.9, v1: 0.02 };
/** Los dos arbolillos de la franja verde de detrás metían la copa por la barandilla: en la ortofoto son matas bajas, así que van algo más afuera y con menos copa. */
export const arbolesFuera = (l: number[][]) => l.map((a) => (a[0] === -50 && a[1] === -1 ? [-49.7, -0.6, 1.4, ...a.slice(3)] : a[0] === -54 && a[1] === 1 ? [-53.6, 1.5, 1.5, ...a.slice(3)] : a));
/** Tejo cónico a la derecha de la escalera y arce rojo de la plaza, situados con la foto. */
const plaza = (s: number, v: number): [number, number] => { const p = enFrente(s, 0, v); return [p[0], p[2]]; };
export const TEJO = plaza(6.15, 3.45), ARCE = plaza(7.05, 5.1);
export const VERDE: Arbol[] = [{ x: TEJO[0], z: TEJO[1], r: 1.15, h: 3.1, porte: 'abeto', tono: [0.62, 0.66, 0.7] }, { x: ARCE[0], z: ARCE[1], r: 0.72, h: 2, porte: 'frutal', tono: [0.72, 0.13, 0.62] }];
