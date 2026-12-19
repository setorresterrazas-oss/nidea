# THE GAME · Lambda — servicio privado Web Push (experimento personal)
Lambda puede mostrar avisos con la aplicación abierta sin infraestructura adicional. Para recibirlos con la app cerrada hay que desplegar este servicio y emparejarlo. El repositorio no incluye credenciales ni un servidor desplegado.

## Requisitos
- Node.js 20+ o contenedor Docker, proceso activo de forma continua, disco persistente privado y URL HTTPS. El puerto HTTP debe estar tras un proxy HTTPS; **no** exponerlo directamente sin TLS.
- Un único dispositivo/perfil de prueba por instancia.
- GitHub Pages de la edición personal; la beta pública no utiliza este servicio.

## Recursos y secretos
En una máquina de confianza:
```sh
cd lambda-push
npm install
npm test
npx web-push generate-vapid-keys
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Configurar las variables privadas del entorno de alojamiento (nunca en GitHub ni en el HTML):
- LAMBDA_TOKEN: código generado de 64 caracteres; se introduce exclusivamente en los ajustes de Lambda.
- VAPID_PUBLIC_KEY y VAPID_PRIVATE_KEY: las dos claves generadas. No regenerarlas en cada arranque.
- VAPID_SUBJECT: contacto válido (mailto: o URL HTTPS de contacto).
- APP_ORIGIN: origen exacto de la app, p. ej. https://setorresterrazas-oss.github.io (sin ruta ni barra final).
- DATA_FILE: ruta privada en disco persistente, p. ej. /data/lambda.json.
- PORT: puerto interno, 8080 por defecto.

Ejecutar npm start. Para Docker, montar el volumen privado en /data y asignar DATA_FILE=/data/lambda.json. El proceso debe mantenerse activo y no suspenderse por inactividad. Configurar HTTPS en el alojamiento.

## Emparejar y probar
1. Actualizar Lambda y entrar a Inicio > Ajustes > Avisos inteligentes.
2. Activar avisos y elegir el horario, guardar. Probar la notificación local y aceptar permiso.
3. Abrir Notificaciones con Lambda cerrada, introducir la URL HTTPS y el código privado, y conectar.
4. Probar push desde el servidor; comprobar la recepción con Lambda fuera de primer plano.
5. Registrar un hábito y comprobar que la advertencia desaparece si ya no corresponde.
6. Para terminar el experimento, usar Desconectar y cancelar avisos.

El navegador envía solo la suscripción cifrada por TLS y hasta siete mensajes con su hora prevista. Si se ocultan los nombres (por defecto), los textos no contienen nombres de hábitos, pero pueden contener el tamaño de una racha. No se transmiten cuentas de Google, notas ni el historial. El código privado queda en el almacenamiento local del perfil y no en las copias de Drive. No compartirlo. Los mensajes próximos se recalculan al registrar o abrir Lambda; si no hay conexión, no se puede garantizar su cancelación inmediata. Hasta seis días posteriores usan mensajes neutros, no afirmaciones de racha. Si el navegador bloquea las notificaciones, el teléfono no tiene conexión o el servicio está suspendido, puede no llegar el aviso. Se agrupa un aviso por día; se respeta el horario local del teléfono al construir el plan. El servidor expira avisos vencidos y no reintenta entregas ambiguas para evitar duplicados.

Las pruebas del servidor simulan el proveedor push, no sustituyen una prueba real en Android.
