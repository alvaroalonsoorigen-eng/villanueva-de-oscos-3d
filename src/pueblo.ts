import type { Lugar } from './entrada';

type Acera = { ancho: number; alto: number; color: string; mat: 'hormigon' | 'adoquin' | 'baldosa'; firme: number };
type Firme = { color: string; mat: 'asfalto' | 'hormigon' | 'adoquin' | 'tierra'; sobre: number };
/** Todo lo que cambia de un pueblo a otro. El resto del motor es común. */
export const PUEBLO: {
  nombre: string; clave: string; sub: string; escudo: string; creditoEscudo: string; saltos: string;
  inicio: { x: number; z: number; yaw: number; pitch: number } | null; lugares: Lugar[];
  /** Calles o puntos que se cargan en 2K al acercarse. */
  fino: { calles: RegExp; puntos: [number, number][] };
  firmes: [RegExp, Firme][]; aceras: [RegExp, Acera][];
  /** Zonas donde la calle llega lisa a la pared aunque el resto lleve acera. */
  sinAcera?: (x: number, z: number) => boolean;
  /** Página de texto con lo que se puede visitar. */
  guia?: string;
} = {
  nombre: 'Villanueva de Oscos', clave: 'villanueva-de-oscos', sub: 'Los Oscos, Asturias', escudo: 'Escudo de Villanueva de Oscos', creditoEscudo: 'Escudo de Villanueva de Oscos: SanchoPanzaXXI, Wikimedia Commons, CC BY-SA 4.0.',
  guia: './que-ver-en-villanueva-de-oscos/',
  saltos: 'el monasterio, la iglesia, el Ayuntamiento y otras calles',
  inicio: { x: 8, z: -3, yaw: -34, pitch: 8 },
  lugares: [
    { nombre: 'Monasterio de Santa María', que: 'El corazón del pueblo', x: 17, z: -22.5, yaw: -50, pitch: 14 },
    { nombre: 'Iglesia de Santa María', que: 'Junto al monasterio', x: 13, z: -52, yaw: -62, pitch: 10 },
    { nombre: 'Ayuntamiento', que: 'En el centro', x: -34.2, z: -20.5, yaw: 124, pitch: 21 },
  ],
  fino: { calles: /^$/, puntos: [[8, -3], [27, -77], [-40, -32]] },
  firmes: [],
  aceras: [],
};
