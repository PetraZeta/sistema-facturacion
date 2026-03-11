import { describe, it, expect } from 'vitest';
import {
  calculateTotals,
  getNextInvoiceNumber,
} from './invoiceCalculations';

describe('calculateTotals', () => {
  it('calcula IVA e IRPF sobre la base y el total correcto', () => {
    const result = calculateTotals(1000, 21, 15);
    expect(result.baseAmount).toBe(1000);
    expect(result.vatAmount).toBe(210);
    expect(result.irpfAmount).toBe(150);
    expect(result.totalAmount).toBe(1000 + 210 - 150);
  });

  it('con base 0 devuelve todos los totales en 0', () => {
    const result = calculateTotals(0, 21, 15);
    expect(result.baseAmount).toBe(0);
    expect(result.vatAmount).toBe(0);
    expect(result.irpfAmount).toBe(0);
    expect(result.totalAmount).toBe(0);
  });

  it('con IVA 0 e IRPF 0 el total coincide con la base', () => {
    const result = calculateTotals(500, 0, 0);
    expect(result.baseAmount).toBe(500);
    expect(result.vatAmount).toBe(0);
    expect(result.irpfAmount).toBe(0);
    expect(result.totalAmount).toBe(500);
  });

  it('con tipos decimales redondea según operaciones', () => {
    const result = calculateTotals(100, 10, 7);
    expect(result.vatAmount).toBe(10);
    expect(result.irpfAmount).toBe(7);
    expect(result.totalAmount).toBe(103);
  });
});

describe('getNextInvoiceNumber', () => {
  it('sin facturas devuelve prefijo + año + 00001', () => {
    expect(getNextInvoiceNumber([], 'F', '2025-03-15')).toBe('F250001');
    expect(getNextInvoiceNumber([], 'INV', '2026-01-01')).toBe('INV260001');
  });

  it('con facturas del mismo año devuelve la siguiente secuencia', () => {
    const invoices = [
      { invoiceNumber: 'F250001' },
      { invoiceNumber: 'F250003' },
      { invoiceNumber: 'F250002' },
    ];
    expect(getNextInvoiceNumber(invoices, 'F', '2025-06-10')).toBe('F250004');
  });

  it('ignora facturas de otro prefijo o año', () => {
    const invoices = [
      { invoiceNumber: 'F250001' },
      { invoiceNumber: 'INV250001' },
      { invoiceNumber: 'F240001' },
    ];
    expect(getNextInvoiceNumber(invoices, 'F', '2025-01-01')).toBe('F250002');
  });

  it('prefijo vacío o solo espacios usa F', () => {
    expect(getNextInvoiceNumber([], '', '2025-01-01')).toBe('F250001');
    expect(getNextInvoiceNumber([], '  ', '2025-01-01')).toBe('F250001');
  });

  it('extrae año de la fecha YYYY-MM-DD', () => {
    expect(getNextInvoiceNumber([], 'F', '2026-12-31')).toBe('F260001');
  });
});
