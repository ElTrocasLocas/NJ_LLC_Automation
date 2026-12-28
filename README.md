# NJ_LLC_Automation

Asistente de entrada de datos para el portal de constitución de empresas de Nueva Jersey. La navegación, las declaraciones, la firma y el pago son manuales.

## Instalación

Usa Node.js 20 o posterior y ejecuta `npm ci`. Copia `datos.example.json` a `datos.json` y sustituye los valores de ejemplo. El archivo local está excluido de Git.

## Uso

```sh
node NJ_LLC.js --config datos.json
node NJ_LLC.js --config datos.json --apply
```

Sin `--apply` solo se valida la configuración. Con `--apply` se abre el portal. Navega manualmente hasta la sección correspondiente y escribe `company`, `agent`, `member` o `contact` en la terminal para completar los campos disponibles. Escribe `salir` para cerrar.

Comprueba los datos y los campos antes de continuar. Los selectores proceden del formulario original y pueden necesitar ajustes si el portal cambió. El programa no pulsa botones de envío, firma ni pago. No introduce datos en campos de selección de estado ni agrega miembros automáticamente.

## Pruebas

`npm test` verifica la configuración sin acceder al portal.
