-- Ampliación de alcance autorizada: seguimiento por etapas de producción.
-- Ver CLAUDE.md secciones 3, 4 y 9 (actualizadas).
--
-- No se puede usar un valor nuevo de enum en la misma transacción en que se
-- crea, así que esta migración solo agrega los valores; la tabla de pagos
-- que los acompaña queda en 0005_quote_payments_table.sql.
alter type urdi.quote_status add value if not exists 'en_produccion' after 'aceptada';
alter type urdi.quote_status add value if not exists 'lista_para_entregar' after 'en_produccion';
alter type urdi.quote_status add value if not exists 'entregada' after 'lista_para_entregar';
