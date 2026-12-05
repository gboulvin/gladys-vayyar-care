# Vayyar Care

Detección de caídas sin cámara con los sensores de radar de Vayyar Care.

## Instalación

En Gladys, abre **Integraciones**, luego la tienda de integraciones externas, busca **Vayyar Care** y haz clic en **Instalar**.

## Configuración

Abre la pestaña **Configuración** e introduce el correo y la contraseña de tu cuenta de Vayyar Care. La dirección de la API en la nube y el intervalo de actualización (mínimo un minuto) pueden quedar por defecto. **Probar la conexión** comprueba tus credenciales.

## Uso

Cada sensor de la cuenta se convierte en un dispositivo con una **alerta de caída**, un estado de **presencia** y un nivel de **batería**. La integración usa solo la nube de Vayyar: no hay conexión local.

## Escenas y paneles

- Disparadores: **Caída detectada** (una vez por alerta) y **Sensor sin conexión**, filtrables por sensor, con la habitación como variable.
- Acción: **Actualizar los sensores**, que devuelve el número de sensores, si hay una alerta de caída activa y los sensores sin conexión.
- Widget: **Estado de sensores** muestra cada sensor (caída, sin conexión, todo en orden) con un botón de actualización.

## Ayuda

¿Dudas o problemas? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-vayyar-care/issues). No es un producto sanitario: nunca confíes solo en él para la seguridad de una persona.
