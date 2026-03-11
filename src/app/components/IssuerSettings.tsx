import { useEffect, useState } from 'react';
import { IssuerData } from '../types/invoice';
import { validateNifNie, validateIban } from '../utils/validation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

interface IssuerSettingsProps {
  issuer: IssuerData;
  onUpdate: (issuer: IssuerData) => void;
}

export function IssuerSettings({ issuer, onUpdate }: IssuerSettingsProps) {
  const [formData, setFormData] = useState<IssuerData>(issuer);

  useEffect(() => {
    setFormData(issuer);
  }, [issuer]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.nif) {
      toast.error('El nombre y NIF son obligatorios');
      return;
    }
    const nifResult = validateNifNie(formData.nif);
    if (!nifResult.valid) {
      toast.error(nifResult.error);
      return;
    }
    if (formData.iban?.trim()) {
      const ibanResult = validateIban(formData.iban);
      if (!ibanResult.valid) {
        toast.error(ibanResult.error);
        return;
      }
    }

    onUpdate(formData);
    toast.success('Datos actualizados correctamente');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos del Emisor</CardTitle>
        <CardDescription>
          Configura tus datos fiscales que aparecerán en todas las facturas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="issuerName">Nombre / Razón Social *</Label>
              <Input
                id="issuerName"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Tu nombre o empresa"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="issuerNif">NIF / CIF *</Label>
              <Input
                id="issuerNif"
                value={formData.nif}
                onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                placeholder="12345678A"
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="issuerAddress">Dirección</Label>
              <Textarea
                id="issuerAddress"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Calle, número, código postal, ciudad"
                rows={3}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="issuerEmail">Email</Label>
              <Input
                id="issuerEmail"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="tu@email.com"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="issuerIban">IBAN</Label>
              <Input
                id="issuerIban"
                value={formData.iban ?? ''}
                onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                placeholder="ES00 0000 0000 0000 0000 0000"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="invoicePrefix">Serie de factura (prefijo)</Label>
              <Input
                id="invoicePrefix"
                value={formData.invoicePrefix ?? 'F'}
                onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value || 'F' })}
                placeholder="F"
              />
              <p className="text-xs text-muted-foreground">
                Prefijo del número (ej. F → F25001, INV → INV25001). Año en 2 dígitos + 5 dígitos de secuencia, como en el backup.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Guardar configuración
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
