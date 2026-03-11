# Sistema de Facturación

Aplicación web local para crear y gestionar facturas. Pensada para freelancers y pequeños negocios. Los datos se guardan en el navegador (localStorage) y puedes exportar/importar un backup en JSON sin usar base de datos externa.

## Ejecutar el proyecto

```bash
npm i
npm run dev
```

Abre la URL que indique Vite (por ejemplo `http://localhost:5173`).

## Funcionalidades

- **Configuración del emisor**: datos fiscales (nombre, NIF, dirección, email) y **serie de factura configurable** (prefijo + año en 2 dígitos + 5 dígitos de secuencia, coherente con el backup JSON).
- **Clientes**: alta, edición y eliminación de clientes con confirmación. **Validación NIF/NIE** en formularios.
- **Facturas**: crear facturas con conceptos (horas × precio), IVA e IRPF; numeración automática según serie; **validación IBAN** (ES, módulo 97); vista previa y descarga en PDF.
- **Listado de facturas**: filtros por texto, fechas y total facturado.
- **Copia de seguridad**: en la pestaña Configuración puedes exportar todos los datos a un archivo JSON e importarlos después (reemplazo completo). Todo local, sin enviar nada a servidores.

Stack: React 18, TypeScript, Vite, Tailwind, Radix UI, componentes estilo shadcn, jsPDF + jspdf-autotable, sonner.

## Próximos pasos

- **Eliminar factura**: añadir acción "Eliminar" en la lista de facturas, con confirmación (AlertDialog), y callback `onDeleteInvoice` en App.
- **Sincronización entre pestañas**: en `useLocalStorage` escuchar el evento `storage` del navegador para que los cambios en una pestaña se reflejen en otras.
- **Duplicar factura**: en la lista, botón "Duplicar" que cree una nueva factura con los mismos conceptos y cliente, nueva fecha y número.
- **Tests**: pruebas unitarias para cálculos (totales, IVA, IRPF), generación de número de factura y hook `useLocalStorage`.


## Datos y backup

La app **no usa** un archivo `data.json` en el proyecto. Los datos se guardan en el navegador (localStorage).

- **Exportar**: En Configuración, "Exportar datos (JSON)" descarga un archivo tipo `facturacion-backup-YYYY-MM-DD.json`. Guárdalo donde quieras (no está en el repo).
- **Importar**: "Importar datos" permite elegir ese archivo y reemplazar clientes, facturas y datos del emisor. El formato es el mismo que el exportado.

Si quieres **datos de prueba** (por ejemplo para desarrollo o demos), exporta desde la app con Configuración y algunos clientes/facturas y guarda el JSON como `data.json` en la raíz del proyecto. Luego puedes usar "Importar datos" y seleccionar ese archivo. No hace falta tener `data.json` para que la app funcione.