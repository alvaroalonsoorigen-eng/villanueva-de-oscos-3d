/** Sitios de una parcela edificada en los que sí se puede estar: el patio del monasterio y el zaguán que lleva a él. */
export function paso(x: number, z: number): boolean {
  const a = x - 18, b = z + 39.2, s = a * 0.5448 + b * 0.8386, t = a * 0.8386 - b * 0.5448;
  return (s > 3 && s < 16.3 && t > 13.2 && t < 26.3) || (s > 8.7 && s < 15.6 && t > 0.9 && t < 12.35);
}
