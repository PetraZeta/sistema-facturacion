import { useEffect, useRef, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { InvoiceForm } from './components/InvoiceForm';
import { ClientManager } from './components/ClientManager';
import { InvoiceList } from './components/InvoiceList';
import { IssuerSettings } from './components/IssuerSettings';
import { AppearanceCard } from './components/AppearanceCard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Client, Invoice, IssuerData } from './types/invoice';
import { ThemeConfig } from './types/theme';
import { Toaster } from './components/ui/sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog';
import { FileText, Users, Receipt, Settings, Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { exportToJson, parseExportFile } from './utils/exportImport';

export default function App() {
  const [clients, setClients] = useLocalStorage<Client[]>('invoicing_clients', []);
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoicing_invoices', []);
  const [issuer, setIssuer] = useLocalStorage<IssuerData>('invoicing_issuer', {
    name: '',
    nif: '',
    address: '',
    email: '',
    invoicePrefix: 'F',
    iban: '',
  });
  const [theme, setTheme] = useLocalStorage<ThemeConfig>('invoicing_theme', {});

  useEffect(() => {
    const root = document.documentElement;
    if (theme.primary) root.style.setProperty('--primary', theme.primary);
    else root.style.removeProperty('--primary');
    if (theme.primaryForeground) root.style.setProperty('--primary-foreground', theme.primaryForeground);
    else root.style.removeProperty('--primary-foreground');
  }, [theme]);

  const handleAddClient = (client: Client) => {
    setClients([...clients, client]);
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(clients.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const handleDeleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
  };

  const handleCreateInvoice = (invoice: Invoice) => {
    setInvoices([...invoices, invoice]);
  };

  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);

  const handleUpdateInvoice = (updatedInvoice: Invoice) => {
    setInvoices(invoices.map((inv) => (inv.id === updatedInvoice.id ? updatedInvoice : inv)));
    setEditingInvoiceId(null);
  };

  const handleUpdateIssuer = (updatedIssuer: IssuerData) => {
    setIssuer(updatedIssuer);
  };

  const importFileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    exportToJson(clients, invoices, issuer, theme);
    toast.success('Datos exportados correctamente');
  };

  const handleImportClick = () => {
    importFileInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = parseExportFile(text);
      if (!data) {
        toast.error('El archivo no es un backup válido');
        return;
      }
      if (!window.confirm('Se reemplazarán todos los clientes, facturas y datos del emisor actuales. ¿Continuar?')) {
        return;
      }
      setClients(data.clients);
      setInvoices(data.invoices);
      setIssuer(data.issuer);
      if (data.theme) setTheme(data.theme);
      toast.success('Datos importados correctamente');
    } catch {
      toast.error('Error al leer el archivo');
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <Receipt className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-foreground">Sistema de Facturación</h1>
              <p className="text-sm text-muted-foreground">Gestiona tus facturas de forma profesional</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="invoices" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="invoices" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Nueva Factura</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              <span className="hidden sm:inline">Facturas</span>
            </TabsTrigger>
            <TabsTrigger value="clients" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Clientes</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Configuración</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invoices" className="space-y-6">
            <div>
              <h2 className="font-semibold text-foreground mb-2">Crear Nueva Factura</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Genera facturas profesionales con cálculos automáticos de IVA e IRPF
              </p>
            </div>
            
            {!issuer.name || !issuer.nif ? (
              <div className="bg-muted border border-border rounded-lg p-6 text-center">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-2">Configura tus datos primero</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Antes de crear facturas, necesitas configurar tus datos fiscales en la pestaña de Configuración.
                </p>
              </div>
            ) : clients.length === 0 ? (
              <div className="bg-muted border border-border rounded-lg p-6 text-center">
                <Users className="h-12 w-12 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-2">Añade tu primer cliente</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Para crear facturas, primero necesitas añadir clientes en la pestaña de Clientes.
                </p>
              </div>
            ) : (
              <InvoiceForm
                clients={clients}
                invoices={invoices}
                issuer={issuer}
                onCreateInvoice={handleCreateInvoice}
              />
            )}
          </TabsContent>

          <TabsContent value="list">
            <InvoiceList
              invoices={invoices}
              clients={clients}
              issuer={issuer}
              theme={theme}
              onEditInvoice={(id) => setEditingInvoiceId(id)}
            />
          </TabsContent>

          <TabsContent value="clients">
            <ClientManager
              clients={clients}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onDeleteClient={handleDeleteClient}
            />
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              <div>
                <h2 className="font-semibold text-foreground mb-2">Configuración del Sistema</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Gestiona los datos de tu empresa o actividad profesional
                </p>
              </div>
              <IssuerSettings issuer={issuer} onUpdate={handleUpdateIssuer} />
              <AppearanceCard theme={theme} onThemeChange={setTheme} />

              <Card>
                <CardHeader>
                  <CardTitle>Copia de seguridad</CardTitle>
                  <CardDescription>
                    Exporta o importa todos los datos (clientes, facturas, emisor) en un archivo JSON. Todo se hace en tu dispositivo.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button type="button" variant="outline" onClick={handleExport} className="flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Exportar datos (JSON)
                  </Button>
                  <Button type="button" variant="outline" onClick={handleImportClick} className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Importar datos
                  </Button>
                  <input
                    ref={importFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImportFile}
                    aria-label="Seleccionar archivo de backup"
                  />
                </CardContent>
              </Card>
              
              <div className="bg-muted rounded-lg p-6 text-sm text-muted-foreground">
                <h3 className="font-semibold mb-2">💡 Información</h3>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Todos los datos se guardan en el navegador (localStorage)</li>
                  <li>Los PDFs se generan en tu dispositivo, no se envían a ningún servidor</li>
                  <li>Puedes exportar e importar un backup JSON desde esta pestaña</li>
                  <li>Los números de factura son correlativos y automáticos</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={editingInvoiceId != null} onOpenChange={(open) => !open && setEditingInvoiceId(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar factura</DialogTitle>
          </DialogHeader>
          {editingInvoiceId && (() => {
            const invoice = invoices.find((i) => i.id === editingInvoiceId);
            if (!invoice) return null;
            return (
              <InvoiceForm
                clients={clients}
                invoices={invoices}
                issuer={issuer}
                theme={theme}
                onCreateInvoice={handleCreateInvoice}
                initialInvoice={invoice}
                onUpdateInvoice={handleUpdateInvoice}
                onCancel={() => setEditingInvoiceId(null)}
              />
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="border-t border-border mt-12 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Sistema de Facturación • Diseñado para freelancers y pequeños negocios
          </p>
        </div>
      </footer>
    </div>
  );
}
