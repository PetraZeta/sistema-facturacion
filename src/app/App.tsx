import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { InvoiceForm } from './components/InvoiceForm';
import { ClientManager } from './components/ClientManager';
import { InvoiceList } from './components/InvoiceList';
import { IssuerSettings } from './components/IssuerSettings';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Client, Invoice, IssuerData } from './types/invoice';
import { Toaster } from './components/ui/sonner';
import { FileText, Users, Receipt, Settings } from 'lucide-react';

export default function App() {
  const [clients, setClients] = useLocalStorage<Client[]>('invoicing_clients', []);
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoicing_invoices', []);
  const [issuer, setIssuer] = useLocalStorage<IssuerData>('invoicing_issuer', {
    name: '',
    nif: '',
    address: '',
    email: '',
    invoicePrefix: 'F',
  });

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

  const handleUpdateIssuer = (updatedIssuer: IssuerData) => {
    setIssuer(updatedIssuer);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Receipt className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900">Sistema de Facturación</h1>
              <p className="text-sm text-gray-600">Gestiona tus facturas de forma profesional</p>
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
              <h2 className="font-semibold text-gray-900 mb-2">Crear Nueva Factura</h2>
              <p className="text-sm text-gray-600 mb-6">
                Genera facturas profesionales con cálculos automáticos de IVA e IRPF
              </p>
            </div>
            
            {!issuer.name || !issuer.nif ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                <Settings className="h-12 w-12 text-yellow-600 mx-auto mb-3" />
                <h3 className="font-semibold text-yellow-900 mb-2">Configura tus datos primero</h3>
                <p className="text-sm text-yellow-800 mb-4">
                  Antes de crear facturas, necesitas configurar tus datos fiscales en la pestaña de Configuración.
                </p>
              </div>
            ) : clients.length === 0 ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <Users className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-blue-900 mb-2">Añade tu primer cliente</h3>
                <p className="text-sm text-blue-800 mb-4">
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
            <InvoiceList invoices={invoices} clients={clients} issuer={issuer} />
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
                <h2 className="font-semibold text-gray-900 mb-2">Configuración del Sistema</h2>
                <p className="text-sm text-gray-600 mb-6">
                  Gestiona los datos de tu empresa o actividad profesional
                </p>
              </div>
              <IssuerSettings issuer={issuer} onUpdate={handleUpdateIssuer} />
              
              <div className="bg-gray-100 rounded-lg p-6 text-sm text-gray-700">
                <h3 className="font-semibold mb-2">💡 Información</h3>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Todos los datos se guardan en el navegador (localStorage)</li>
                  <li>Los PDFs se generan en tu dispositivo, no se envían a ningún servidor</li>
                  <li>Puedes exportar facturas por rango de fechas desde la pestaña "Facturas"</li>
                  <li>Los números de factura son correlativos y automáticos</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Sistema de Facturación • Diseñado para freelancers y pequeños negocios
          </p>
        </div>
      </footer>
    </div>
  );
}
