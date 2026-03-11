# FacturoLocal

**Facturación offline para autónomos conscientes: datos locales en JSON, PDFs perfectos, sin servidores ni tracking.**

## ¿Para qué sirve?

Crea facturas profesionales desde tu escritorio **sin exponer datos**.

- Importa clientes y datos desde un JSON local (`datos.json`)
- Configura tu empresa (NIF, logo, IBAN)
- Genera PDFs listos para enviar
- Guarda histórico de facturas con fecha exacta
- **100% privado**: sin nube, sin APIs, sin telemetría

**Perfecta para:** moda sostenible, formadoras independientes, cualquier autónomo que valore privacidad.

## Características principales

- **Datos locales**: JSON simple en el navegador; exporta/importa backup sin bases de datos
- **Exporta PDF**: Facturas profesionales listas para enviar
- **Histórico**: Listado de facturas y exportación a JSON con todo el histórico
- **Cumple normativa**: NIF/NIE, IVA, IRPF, numeración secuencial, validación IBAN
- **Ligera**: Funciona en cualquier PC (Windows, Mac, Linux) desde el navegador

## Estructura de archivos

Puedes organizar tus datos en una carpeta local con esta convención:

```
facturolocal/
├── datos.json      # Emisor + clientes (exportar desde la app)
├── facturas.json   # Copia del histórico de facturas (exportar desde la app)
└── mis-facturas/   # Carpeta donde guardar los PDFs que descargues
```

La app no crea esta carpeta automáticamente. Crea `facturolocal/` en tu disco, exporta desde Configuración (un único backup que incluye emisor, clientes y facturas) y guarda el JSON ahí; al descargar cada PDF, guárdalo en `mis-facturas/` si quieres tener todo junto.

## Diferenciador

**"Tu facturación, tus reglas, tu disco duro"**

## Cómo ejecutar

```bash
npm i
npm run dev
```

Abre la URL que indique Vite (por ejemplo `http://localhost:5173`).

## Mejoras futuras

Eliminar factura, duplicar factura, sincronización entre pestañas, plantillas de PDF personalizables.

---

*Stack: React, TypeScript, Vite, Tailwind, Radix UI, jsPDF.*
