/** Edificios singulares hechos a mano. Vacío hasta que se modelen; un archivo por edificio. */
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { mallaAyuntamiento } from './ayuntamiento';
import { mallaMonasterio } from './lugares/monasterio';
import { mallaIglesia } from './lugares/iglesia';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['D01500400PH69G', 'D01502000PH69G', 'D01502300PH69G']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);
type Hace = (m: Malla, d: Malla, suelo: (x: number, z: number) => number) => Segmento[];
const HECHOS: Hace[] = [mallaAyuntamiento, mallaMonasterio, mallaIglesia];
export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number, fino?: Malla): Segmento[] { return HECHOS.flatMap((hace) => hace(m, fino ?? d, suelo)); }
