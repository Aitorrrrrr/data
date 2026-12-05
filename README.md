# LusPikK Data — panel para GitHub Pages

Proyecto estático completo del panel, sin Draftbook. Incluye la identidad azul eléctrico/cian, los recursos locales, los mapas y personajes de Brawlify, y todas las secciones del panel.

## Publicarlo

1. Descomprime el ZIP.
2. Sube **el contenido** a la raíz de tu repositorio de GitHub (incluido `.nojekyll`).
3. En GitHub: Settings → Pages → Deploy from a branch → selecciona tu rama y `/ (root)`.
4. Abre la dirección que muestra GitHub Pages. No requiere npm ni compilar.

## Análisis actualizados

- **Bans** destaca bans habituales (70% o más), bans que podrías ahorrar y amenazas poco baneadas. Las conclusiones de rendimiento requieren al menos 10 partidas y usan resultados ajustados para evitar muestras engañosas.
- **Sin banear** conserva When left open en una pantalla independiente y usa solo partidas con bans registrados en ambos equipos. No incluye Ban X → play Y.
- Se han retirado Brawlers y Brawler Info; las estadísticas por mapa y equipo siguen disponibles.
- **Ban For** combina a partes iguales el impacto negativo ajustado sobre el winrate del personaje elegido y el pickrate del rival en ese mapa. El pickrate se calcula sobre todas las alineaciones del mapa, no solo sus enfrentamientos.
- El impacto y el pickrate se normalizan respecto a los candidatos válidos; la puntuación se multiplica por la confianza de la muestra (`partidas / (partidas + 10)`). El WR de cada enfrentamiento se suaviza hacia el WR del personaje en el mapa con ocho partidas de referencia. No recomienda rivales con menos de tres enfrentamientos o sin impacto negativo.
- Semáforo: rojo menos de 10 partidas, amarillo 10–29, verde desde 30.

## Datos y acceso

Conserva las conexiones públicas de Py Excel Magic y el acceso de cuentas del panel existente. Los resultados incluyen las correcciones verificadas de PEM. Las imágenes de equipos y la map pool siguen usando el servicio compartido existente; el ZIP no crea un servicio nuevo ni contiene contraseñas o credenciales privilegiadas.

Los análisis protegidos siguen necesitando una cuenta existente. No se incluye el gestor de usuarios de Draftbook. Brawlify, las fuentes web y las conexiones de datos requieren Internet. Los mapas compartidos requieren que la tabla `map_pool` ya esté configurada, como en la versión anterior.

## Comprobación

Pruebas de cálculo: `node --test tests/*.test.mjs`. Se comprobaron los cálculos y la visualización con partidas reales de PEM en escritorio y móvil, invocando directamente las pantallas para estas comprobaciones. No se verificó el recorrido de acceso a los análisis protegidos con una sesión de miembro. El acceso con una cuenta real del servicio externo no pudo comprobarse en este entorno; sus restricciones no se han modificado.
