import { useState, useEffect } from 'react';
import { Invoice, InvoiceItem, Client, IssuerData } from '../types/invoice';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Trash2, Eye, Download } from 'lucide-react';
import { toast } from 'sonner';
import { calculateTotals as calcTotals, getNextInvoiceNumber as getNextNumber } from '../utils/invoiceCalculations';
import { downloadInvoicePDF, previewInvoicePDF } from '../utils/pdfGenerator';
import { validateIban } from '../utils/validation';

interface InvoiceFormProps {
  clients: Client[];
  invoices: Invoice[];
  issuer: IssuerData;
  onCreateInvoice: (invoice: Invoice) => void;
}

export function InvoiceForm({ clients, invoices, issuer, onCreateInvoice }: InvoiceFormProps) {
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [period, setPeriod] = useState<string>('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: crypto.randomUUID(), description: '', hours: 0, pricePerHour: 0, subtotal: 0 }
  ]);
  const [vatRate, setVatRate] = useState<number>(21);
  const [irpfRate, setIrpfRate] = useState<number>(15);
  const [notes, setNotes] = useState<string>('');
  const [iban, setIban] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Transferencia bancaria');

  const getNextInvoiceNumber = (): string =>
    getNextNumber(invoices, issuer.invoicePrefix ?? 'F', date);

  const addItem = () => {
    setItems([...items, { id: crypto.randomUUID(), description: '', hours: 0, pricePerHour: 0, subtotal: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'hours' || field === 'pricePerHour') {
          updated.subtotal = updated.hours * updated.pricePerHour;
        }
        return updated;
      }
      return item;
    }));
  };

  const baseAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totals = calcTotals(baseAmount, vatRate, irpfRate);

  const handlePreview = () => {
    if (!selectedClientId) {
      toast.error('Selecciona un cliente');
      return;
    }

    const client = clients.find(c => c.id === selectedClientId);
    if (!client) return;

    const invoice: Invoice = {
      id: crypto.randomUUID(),
      invoiceNumber: getNextInvoiceNumber(),
      date,
      period,
      clientId: selectedClientId,
      items,
      baseAmount: totals.baseAmount,
      vatRate,
      vatAmount: totals.vatAmount,
      irpfRate,
      irpfAmount: totals.irpfAmount,
      totalAmount: totals.totalAmount,
      notes,
      iban,
      paymentMethod,
      createdAt: new Date().toISOString()
    };

    previewInvoicePDF(invoice, client, issuer);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClientId) {
      toast.error('Selecciona un cliente');
      return;
    }

    if (items.some(item => !item.description || item.hours <= 0 || item.pricePerHour <= 0)) {
      toast.error('Completa todos los conceptos correctamente');
      return;
    }
    if (iban.trim()) {
      const ibanResult = validateIban(iban);
      if (!ibanResult.valid) {
        toast.error(ibanResult.error);
        return;
      }
    }

    const invoice: Invoice = {
      id: crypto.randomUUID(),
      invoiceNumber: getNextInvoiceNumber(),
      date,
      period,
      clientId: selectedClientId,
      items,
      baseAmount: totals.baseAmount,
      vatRate,
      vatAmount: totals.vatAmount,
      irpfRate,
      irpfAmount: totals.irpfAmount,
      totalAmount: totals.totalAmount,
      notes,
      iban,
      paymentMethod,
      createdAt: new Date().toISOString()
    };

    onCreateInvoice(invoice);
    
    const client = clients.find(c => c.id === selectedClientId);
    if (client) {
      downloadInvoicePDF(invoice, client, issuer);
    }

    toast.success(`Factura ${invoice.invoiceNumber} creada y descargada`);

    // Reset form
    setSelectedClientId('');
    setDate(new Date().toISOString().split('T')[0]);
    setPeriod('');
    setItems([{ id: crypto.randomUUID(), description: '', hours: 0, pricePerHour: 0, subtotal: 0 }]);
    setNotes('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client">Cliente *</Label>
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} - {client.nif}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Fecha de emisión *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="period">Periodo facturado</Label>
              <Input
                id="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="Ej: Noviembre 2025, Q4 2025, etc."
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Conceptos</h3>
            <Button type="button" onClick={addItem} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Añadir línea
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-12 md:col-span-5">
                  <Label htmlFor={`desc-${item.id}`} className="text-xs">Concepto</Label>
                  <Input
                    id={`desc-${item.id}`}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    placeholder="Descripción del servicio"
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Label htmlFor={`hours-${item.id}`} className="text-xs">Horas</Label>
                  <Input
                    id={`hours-${item.id}`}
                    type="number"
                    step="0.5"
                    min="0"
                    value={item.hours || ''}
                    onChange={(e) => updateItem(item.id, 'hours', parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Label htmlFor={`price-${item.id}`} className="text-xs">€/h</Label>
                  <Input
                    id={`price-${item.id}`}
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.pricePerHour || ''}
                    onChange={(e) => updateItem(item.id, 'pricePerHour', parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>
                <div className="col-span-3 md:col-span-2">
                  <Label className="text-xs">Subtotal</Label>
                  <Input
                    value={`${item.subtotal.toFixed(2)} €`}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
                <div className="col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vatRate">IVA (%)</Label>
              <Select value={vatRate.toString()} onValueChange={(v) => setVatRate(parseFloat(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0% (Exento)</SelectItem>
                  <SelectItem value="10">10% (Reducido)</SelectItem>
                  <SelectItem value="21">21% (General)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="irpfRate">IRPF (%)</Label>
              <Select value={irpfRate.toString()} onValueChange={(v) => setIrpfRate(parseFloat(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0% (Sin retención)</SelectItem>
                  <SelectItem value="7">7%</SelectItem>
                  <SelectItem value="15">15%</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Base Imponible</Label>
              <Input
                value={`${totals.baseAmount.toFixed(2)} €`}
                readOnly
                className="bg-gray-50 font-semibold"
              />
            </div>
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">IVA ({vatRate}%):</span>
              <span className="font-medium">+{totals.vatAmount.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">IRPF ({irpfRate}%):</span>
              <span className="font-medium text-red-600">-{totals.irpfAmount.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-lg border-t pt-2">
              <span className="font-bold">Total a pagar:</span>
              <span className="font-bold text-blue-600">{totals.totalAmount.toFixed(2)} €</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Forma de pago</Label>
              <Input
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="Transferencia bancaria"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="iban">IBAN</Label>
              <Input
                id="iban"
                value={iban}
                onChange={(e) => setIban(e.target.value)}
                placeholder="ES00 0000 0000 0000 0000 0000"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notas y forma de pago</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Información adicional, condiciones de pago, etc."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" onClick={handlePreview} variant="outline" className="flex items-center gap-2">
          <Eye className="h-4 w-4" />
          Vista previa
        </Button>
        <Button type="submit" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Crear y descargar factura
        </Button>
      </div>
    </form>
  );
}
