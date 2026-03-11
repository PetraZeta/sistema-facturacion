import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice, Client, IssuerData } from '../types/invoice';
import { ThemeConfig } from '../types/theme';
import { parseColorToRgb } from './color';

function getPrimaryRgb(theme?: ThemeConfig): [number, number, number] {
  if (theme?.primary) return parseColorToRgb(theme.primary);
  if (typeof document !== 'undefined') {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    if (value) return parseColorToRgb(value);
  }
  return parseColorToRgb('#030213');
}

function getPrimaryForegroundRgb(theme?: ThemeConfig): [number, number, number] {
  if (theme?.primaryForeground) return parseColorToRgb(theme.primaryForeground);
  if (typeof document !== 'undefined') {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim();
    if (value) return parseColorToRgb(value);
  }
  return [255, 255, 255];
}

export const generateInvoicePDF = (
  invoice: Invoice,
  client: Client,
  issuer: IssuerData,
  options?: { theme?: ThemeConfig }
) => {
  const doc = new jsPDF();
  const primaryColor = getPrimaryRgb(options?.theme);
  const primaryForegroundColor = getPrimaryForegroundRgb(options?.theme);
  const textColor: [number, number, number] = [31, 41, 55]; // Gray-800
  
  let yPosition = 20;

  // Encabezado - Título "FACTURA"
  doc.setFontSize(28);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', 20, yPosition);
  
  // Número de factura y fecha
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nº: ${invoice.invoiceNumber}`, 150, yPosition);
  doc.text(`Fecha: ${new Date(invoice.date).toLocaleDateString('es-ES')}`, 150, yPosition + 6);
  
  yPosition += 20;

  // Línea divisoria
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(20, yPosition, 190, yPosition);
  
  yPosition += 10;

  // Datos del emisor (izquierda)
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('Emisor:', 20, yPosition);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text(issuer.name, 20, yPosition + 6);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`NIF: ${issuer.nif}`, 20, yPosition + 12);
  
  const issuerAddressLines = doc.splitTextToSize(issuer.address, 80);
  doc.text(issuerAddressLines, 20, yPosition + 18);
  
  const addressHeight = issuerAddressLines.length * 5;
  doc.text(issuer.email, 20, yPosition + 18 + addressHeight);

  // Datos del cliente (derecha)
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('Cliente:', 110, yPosition);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text(client.name, 110, yPosition + 6);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`NIF/CIF: ${client.nif}`, 110, yPosition + 12);
  
  const clientAddressLines = doc.splitTextToSize(client.address, 80);
  doc.text(clientAddressLines, 110, yPosition + 18);
  
  const clientAddressHeight = clientAddressLines.length * 5;
  doc.text(client.email, 110, yPosition + 18 + clientAddressHeight);
  
  yPosition += Math.max(40, 18 + Math.max(addressHeight, clientAddressHeight) + 10);

  // Periodo facturado
  if (invoice.period) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Periodo facturado: ${invoice.period}`, 20, yPosition);
    yPosition += 10;
  }

  // Tabla de conceptos
  const tableData = invoice.items.map(item => [
    item.description,
    item.hours.toString(),
    `${item.pricePerHour.toFixed(2)} €`,
    `${item.subtotal.toFixed(2)} €`
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Concepto', 'Horas', 'Precio/Hora', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      textColor: primaryForegroundColor,
      fontStyle: 'bold',
      fontSize: 10
    },
    bodyStyles: {
      fontSize: 9,
      textColor: textColor
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251]
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' }
    },
    margin: { left: 20, right: 20 }
  });

  // Obtener posición Y después de la tabla
  const finalY = (doc as any).lastAutoTable.finalY || yPosition + 40;
  yPosition = finalY + 10;

  // Cálculos en la derecha
  const calculationsX = 120;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textColor);

  doc.text('Base Imponible:', calculationsX, yPosition);
  doc.text(`${invoice.baseAmount.toFixed(2)} €`, 180, yPosition, { align: 'right' });
  yPosition += 6;

  if (invoice.vatRate > 0) {
    doc.text(`IVA (${invoice.vatRate}%):`, calculationsX, yPosition);
    doc.text(`${invoice.vatAmount.toFixed(2)} €`, 180, yPosition, { align: 'right' });
    yPosition += 6;
  }

  if (invoice.irpfRate > 0) {
    doc.text(`IRPF (${invoice.irpfRate}%):`, calculationsX, yPosition);
    doc.text(`-${invoice.irpfAmount.toFixed(2)} €`, 180, yPosition, { align: 'right' });
    yPosition += 6;
  }

  // Línea antes del total
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.3);
  doc.line(calculationsX, yPosition, 190, yPosition);
  yPosition += 5;

  // Total a pagar
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('TOTAL A PAGAR:', calculationsX, yPosition);
  doc.text(`${invoice.totalAmount.toFixed(2)} €`, 180, yPosition, { align: 'right' });
  
  yPosition += 15;

  // Forma de pago
  const displayIban = invoice.iban || issuer.iban;
  if (invoice.paymentMethod || displayIban) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...textColor);
    doc.text('Forma de pago:', 20, yPosition);
    yPosition += 6;
    
    doc.setFont('helvetica', 'normal');
    if (invoice.paymentMethod) {
      doc.text(invoice.paymentMethod, 20, yPosition);
      yPosition += 5;
    }
    if (displayIban) {
      doc.text(`IBAN: ${displayIban}`, 20, yPosition);
      yPosition += 5;
    }
    yPosition += 5;
  }

  // Notas
  if (invoice.notes) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    const notesLines = doc.splitTextToSize(invoice.notes, 170);
    doc.text('Notas:', 20, yPosition);
    doc.text(notesLines, 20, yPosition + 5);
  }

  // Pie de página
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(156, 163, 175);
  doc.text(
    `Factura generada el ${new Date().toLocaleDateString('es-ES')} a las ${new Date().toLocaleTimeString('es-ES')}`,
    105,
    285,
    { align: 'center' }
  );

  return doc;
};

export const downloadInvoicePDF = (
  invoice: Invoice,
  client: Client,
  issuer: IssuerData,
  options?: { theme?: ThemeConfig }
) => {
  const doc = generateInvoicePDF(invoice, client, issuer, options);
  const fileName = `Factura_${invoice.invoiceNumber}_${client.name.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
};

export const previewInvoicePDF = (
  invoice: Invoice,
  client: Client,
  issuer: IssuerData,
  options?: { theme?: ThemeConfig }
) => {
  const doc = generateInvoicePDF(invoice, client, issuer, options);
  const pdfBlob = doc.output('blob');
  const pdfUrl = URL.createObjectURL(pdfBlob);
  window.open(pdfUrl, '_blank');
};
