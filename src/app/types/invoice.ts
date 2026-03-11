export interface Client {
  id: string;
  name: string;
  nif: string;
  address: string;
  email: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hours: number;
  pricePerHour: number;
  subtotal: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  period: string;
  clientId: string;
  items: InvoiceItem[];
  baseAmount: number;
  vatRate: number;
  vatAmount: number;
  irpfRate: number;
  irpfAmount: number;
  totalAmount: number;
  notes: string;
  iban: string;
  paymentMethod: string;
  createdAt: string;
}

export interface IssuerData {
  name: string;
  nif: string;
  address: string;
  email: string;
  logo?: string;
  /** Prefijo de la serie de factura (ej. "F" → F25001). Por defecto "F". */
  invoicePrefix?: string;
  /** IBAN por defecto del emisor (aparece en facturas si no se indica otro). */
  iban?: string;
}
