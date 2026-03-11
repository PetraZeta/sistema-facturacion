// carga facturas y clientes desde un archivo json

import type { Client, Invoice, IssuerData } from '../types/invoice';
import type { ThemeConfig } from '../types/theme';

const EXPORT_VERSION = 1;

export interface ExportData {
  version: number;
  exportedAt: string;
  clients: Client[];
  invoices: Invoice[];
  issuer: IssuerData;
  theme?: ThemeConfig;
}

export function parseExportFile(jsonString: string): ExportData | null {
  try {
    const raw = JSON.parse(jsonString);

    if (!raw || typeof raw !== 'object') return null;
    if (!Array.isArray(raw.clients) || !Array.isArray(raw.invoices)) return null;
    if (!raw.issuer || typeof raw.issuer !== 'object') return null;

    return {
      version: typeof raw.version === 'number' ? raw.version : EXPORT_VERSION,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
      clients: raw.clients as Client[],
      invoices: raw.invoices as Invoice[],
      issuer: raw.issuer as IssuerData,
    };
  } catch {
    return null;
  }
}

export function exportToJson(
  clients: Client[],
  invoices: Invoice[],
  issuer: IssuerData,
  theme?: ThemeConfig
): void {
  const data: ExportData = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    clients,
    invoices,
    issuer,
    ...(theme && Object.keys(theme).length > 0 ? { theme } : {}),
  };
  const json = JSON.stringify(data, null, 2); // null, 2 para que sea legible
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `facturacion-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}