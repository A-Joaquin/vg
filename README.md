# Sistema Clínico

Prototipo de un sistema de gestión de mantenimiento y trazabilidad de equipos médicos, para celular y computadora.

**Demostración:** https://vge.netlify.app

## Módulos

- **Administrativo:** dashboard, equipos con su hoja de vida, calendario de preventivos, garantías y contratos, mesa de ayuda, reportes y usuarios.
- **Técnico:** servicios del día y reporte de servicio desde el celular (diagnóstico, repuestos, foto y firma), con informe al cerrar el servicio. Funciona sin conexión.
- **Portal QR:** el personal del hospital escanea el código del equipo para ver su estado o reportar una falla, sin crear una cuenta.

Los clientes, equipos y cifras que se muestran son datos de ejemplo.

## Ejecutar

```bash
npm install
npm run dev
```

Para generar la versión de producción: `npm run build`.

## Tecnologías

React, TypeScript, Vite y Tailwind CSS. Se puede instalar en el celular como aplicación web (PWA).
