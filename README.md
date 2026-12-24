# nidea · THE GAME λ

Aplicación web instalable en español para registrar hábitos, seguir hitos y organizar objetivos personales.

## Primeros pasos

1. Abrí [THE GAME · Lambda](https://setorresterrazas-oss.github.io/nidea/) en tu navegador.
2. Usá un perfil para registrar tu progreso. Si el navegador lo permite, podés instalar la app desde su menú.
3. Guardá una copia de respaldo antes de cambiar de navegador, dispositivo o dominio. Para recuperarla, elegí **Importar en un perfil nuevo**.

Los perfiles se guardan en el navegador. Borrar los datos del sitio puede eliminar el progreso local. Conservá tus respaldos en un lugar privado.

## Cómo funciona

- [index.html](index.html) contiene la interfaz y la lógica principal.
- [lambda-reminders.js](lambda-reminders.js) gestiona los recordatorios.
- [sw.js](sw.js) guarda recursos en caché para el uso sin conexión.
- [lambda-push](lambda-push/README.md) es un servicio opcional y experimental para recibir avisos con la app cerrada. Requiere un despliegue independiente.

## Licencia

Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados.

La [licencia propietaria](LICENSE) permite el uso personal no comercial de la app publicada. Consultá sus condiciones antes de reutilizar el código, distribuirlo o emplearlo para entrenar modelos de IA. Los componentes de terceros mantienen sus propias licencias.
