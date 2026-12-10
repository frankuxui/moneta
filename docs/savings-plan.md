# Plan de ahorro

La página `/savings-plan`, accesible desde el menú, propone un reto de 100 casillas. Cada número del 1 al 100 representa esa cantidad en euros. Completar el tablero suma **5.050 €**.

Selecciona una casilla después de apartar el dinero y confirma el importe en el diálogo. Cancelar no registra nada. Las casillas confirmadas quedan selladas y bloqueadas. El progreso se conserva en PostgreSQL y está disponible al volver a abrir Moneta. No hay un plazo obligatorio ni reinicio del tablero.

El registro del reto es independiente: no ejecuta transferencias ni crea movimientos en Ahorros, gastos o ingresos. Las cifras del reto no se incorporan al saldo del historial de Ahorros. Si llevas también ese historial, registra allí tus aportaciones según corresponda.

`GET /api/v1/savings-plan` devuelve `cells`, `savedCents`, `remainingCents` y `targetCents` (505000), con importes en cadenas de céntimos. `POST /api/v1/savings-plan/confirm` acepta exclusivamente `{number: 55}`, con un entero entre 1 y 100. El servidor calcula el importe y la fecha actual de Europe/Madrid. La confirmación es idempotente: la clave primaria impide duplicados ante reintentos o concurrencia y conserva la fecha original. La migración Drizzle añade una tabla independiente sin modificar registros existentes; sus restricciones aseguran rango e importe exacto.
