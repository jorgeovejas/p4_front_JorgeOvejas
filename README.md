# Práctica 4 Front Jorge Ovejas Ramos

## Ejectuar:
- npm install

- npm run dev

## Sobre la navegación:

- La aplicación se ha montado con app router de next

- Rutas dinamicas para post y perfil

- Navegación con links para cambios de página y navegación

- Control de acceso con proxy.ts si no hay token, redirige a login, si ya hay token redirige al inicio.

## Sobre los datos anidados de la API:

- Se creó una capa única para todas las peticiones (api.ts) con headers comunes, token y el parseo de los errores, así evitamos duplicados.

- Para el anidamiento normalizamos listas que piedan venir como string u objeto, convirtiendolas a id antes de contar, etc.

- En UI se usan accesos seguros para evitar roturas si faltas nodos anidados.

- Cuando se modifican datos anidados (como like o retweet, etc.) se recarga el recurso para mantener la consistencia visual.