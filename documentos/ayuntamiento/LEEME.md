# Ayuntamiento de Villanueva de Oscos

Parcela del Catastro D01500400PH69G, tres plantas, 1890. La confirmé con el plano del Catastro, con OpenStreetMap (edificio rotulado «Ayuntamiento de Villanueva de Oscos») y con las fotos. Antes era un volumen liso con teja.

## Fotos usadas
- **2025**: Street View de julio de 2025, varios puntos de la AS-33. Manda en lo que se ve de la calle, el lado suroeste y el orden de las banderas.
- **2019**: fotoesfera de usuario en Google, mayo de 2019, para la plaza de delante.
- **2014**: `foto.jpg`, «Villanueva de Oscos town hall.JPG», de Asturkian, 3 de marzo de 2014, Wikimedia Commons, CC BY-SA 3.0. De ahí salen los detalles del frente. Solo es referencia: no está dentro de la web.
- Ortofoto PNOA y altura láser del IGN, y planta del Catastro.

## Qué he puesto
- **Edificio**: muros de laja de pizarra, cornisa crema moldurada, cubierta de pizarra a cuatro aguas, canalones y bajantes, ventanas de dos hojas con recercado crema, dinteles de lajas en abanico.
- **Frente**: puerta de dos hojas con montante, balcón de forja con anillas, balconcillo de arriba, lápida, placa de la puerta y torre del reloj con campana, veleta y rótulo «AYUNTAMIENTO VILLANUEVA DE OSCOS».
- **Banderas**, de izquierda a derecha según se mira: Asturias, España con escudo y Unión Europea. Tres mástiles blancos que salen del balcón, tela con caída calculada y doble cara. No hay bandera municipal ni la he inventado.
- **Lado de la carretera**: tres columnas de huecos, dos puertas acristaladas rehundidas, pilastra crema, caja eléctrica, farol y cable.
- **Lado suroeste**: dos columnas, rejas en la planta baja, armario de contadores y tubo.
- **Cinco metros alrededor**: terraza de losas, balaustrada con bolas, escalera de piedra, bola suelta, plaza enlosada, peldaños laterales, muro con poyo, farola, conífera, arce rojo con grava, acera con bordillo y terraza clara con bandas de pizarra en rombos.

## Estimado
- Alturas de los huecos: proporción sobre las fotos, ajustada al láser (alero a unos 8 m del umbral).
- Medidas de la torre, la campana y la veleta; número y fondo de los peldaños.
- Sitio exacto de la farola, los dos árboles, el muro de la plaza y las tapas de registro.
- Cotas del suelo: la rejilla del terreno es de 5 m y cae más de lo que se ve en las fotos. He retocado 12 nudos junto al edificio; dos caen a 5,5 o 6 m de la fachada.
- La plaza baja hacia el sureste hasta encontrar el terreno del modelo. En la foto parece más llana.
- Lápida: «CASA CONSISTORIAL DE VILLANUEVA DE OSCOS AÑO DE 1955». La primera línea está gastada y la última cifra del año no es segura.
- La conífera usa el modelo de abeto que ya tenía la web; en la foto parece un tejo, de copa más cerrada.

## Falta y por qué
- **Cara sureste**: no sale en ninguna foto. Va en pizarra lisa, sin huecos inventados.
- Barandilla, muro y ancho del paso de detrás: el paso se ve en la ortofoto, su acabado es estimado.
- El papel de la puerta va en blanco porque no se lee. He quitado la marca del relojero de la esfera, que es un comercio.
- El cable aéreo que cruza a la casa vecina y su poste: el poste queda fuera de los 5 m y no quería un cable sin apoyo.
- La casa vecina de enfrente queda a más de 6 m: no la he tocado.

## Huecos revisados (`huecos.jpg`)
| Hueco | Estado | Con qué |
|---|---|---|
| Remate del murete oscuro contra el bordillo, esquina de la carretera | Cerrado: el bordillo sigue hasta el muro de la plaza | Estimado |
| Franja de tierra entre bordillo y calzada | Cerrada con asfalto | Street View 2025 |
| Barandilla de detrás con la balaustrada | Cerrada: acaba en el poste | Estimado |
| Barandilla de detrás en la esquina de la terraza suroeste | Cerrada: los dos tramos comparten poste | Estimado |
| Balaustrada, lado sureste | Paso abierto de unos 1,25 m hacia el paso de detrás | Ortofoto |
| Balaustrada, lado de la carretera | Paso abierto a la acera | Foto de 2019 y Street View |
| Final de la barandilla suroeste, a 5 m | Acaba en poste, sin nada detrás: es el límite de mi zona | Queda abierto |
| Dos arbolillos de detrás que metían la copa por la barandilla | Apartados unos 0,5 m y con menos copa | Ortofoto: matas bajas |

No hay casas pegadas al Ayuntamiento, así que no hay medianeras. Lo he revisado con capturas desde la calle y desde arriba, no andando con el muñeco.

## Peso
| | Antes | Después | Cambio |
|---|---|---|---|
| Triángulos de toda la escena, vista de frente | 674.700 | 693.700 | +2,8 % |
| Triángulos dibujados de frente | 217.309 | 236.902 | +9 % |
| Tamaño de dist | 20,17 MB | 20,35 MB | +0,9 % |

La escena total cumple el 3 %. Lo que se dibuja en pantalla junto al edificio sube entre un 7 y un 9 %, porque antes ahí no había nada. En las capturas de este Mac sigue a 60 imágenes por segundo; no lo he probado en un móvil.

## Para integrarlo
Aplicar `cambios.patch` sobre 993d860 y ejecutar `npm run build`, que rehace `public/cocido` y `src/mundo/sello.json` (no van en el parche). La fecha de última actualización se pone al publicar.

## Licencias
- Banderas, de Wikimedia Commons, dominio público: `Flag_of_Asturias.svg` (Banderas), `Flag_of_Spain.svg` (RelShot 263, Echando una mano, Pedro A. Gracia Fajardo; escudo del Manual de Imagen Institucional de la AGE) y `Flag_of_Europe.svg` (Verdy p, -xfi-, Paddu, Nightstallion, Funakoshi, Jeltz, Dbenbenn, Zscout370).
- Escudo de la placa: el que ya usaba la web, de SanchoPanzaXXI, CC BY-SA 4.0.
- Reloj, placa y lápida: redibujados por mí. La lámina se rehace con `scripts/banderas.py`.
