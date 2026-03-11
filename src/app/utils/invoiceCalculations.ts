/**
 * Cálculos puros de facturación (totales y numeración) para uso en formulario y tests.
 */

export interface InvoiceTotals {
  baseAmount: number;
  vatAmount: number;
  irpfAmount: number;
  totalAmount: number;
}

/**
 * Calcula base, IVA, IRPF y total a partir de la base imponible y los tipos.
 */
export function calculateTotals(
  baseAmount: number,
  vatRate: number,
  irpfRate: number
): InvoiceTotals {
  const vatAmount = (baseAmount * vatRate) / 100;
  const irpfAmount = (baseAmount * irpfRate) / 100;
  const totalAmount = baseAmount + vatAmount - irpfAmount;
  return { baseAmount, vatAmount, irpfAmount, totalAmount };
}

export interface InvoiceWithNumber {
  invoiceNumber: string;
}

/**
 * Devuelve el siguiente número de factura: PREFIJO + AÑO(2) + SECUENCIA(5).
 * La secuencia es la siguiente para el mismo prefijo y año (extraído de date YYYY-MM-DD).
 */
export function getNextInvoiceNumber(
  invoices: InvoiceWithNumber[],
  prefix: string,
  date: string
): string {
  const normalizedPrefix = (prefix || 'F').trim() || 'F';
  const year2 = date.slice(2, 4);
  const samePrefixYear = invoices.filter((inv) => {
    if (!inv.invoiceNumber.startsWith(normalizedPrefix)) return false;
    const rest = inv.invoiceNumber.slice(normalizedPrefix.length);
    return rest.length >= 7 && rest.slice(0, 2) === year2;
  });
  const nextSeq =
    samePrefixYear.length === 0
      ? 1
      : Math.max(
          ...samePrefixYear.map(
            (inv) =>
              parseInt(inv.invoiceNumber.slice(normalizedPrefix.length + 2), 10) || 0
          )
        ) + 1;
  return `${normalizedPrefix}${year2}${String(nextSeq).padStart(5, '0')}`;
}
