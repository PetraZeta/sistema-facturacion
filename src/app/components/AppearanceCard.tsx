import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { ThemeConfig } from '../types/theme';

const DEFAULT_PRIMARY = '#030213';
const DEFAULT_PRIMARY_FOREGROUND = '#ffffff';

function getCssPrimary(): string {
  if (typeof document === 'undefined') return DEFAULT_PRIMARY;
  const value = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
  if (/^#[0-9A-Fa-f]{3,8}$/.test(value)) return value;
  if (value.startsWith('rgb')) return value;
  return DEFAULT_PRIMARY;
}

function getCssPrimaryForeground(): string {
  if (typeof document === 'undefined') return DEFAULT_PRIMARY_FOREGROUND;
  const value = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim();
  if (/^#[0-9A-Fa-f]{3,8}$/.test(value)) return value;
  if (value.startsWith('rgb')) return value;
  return DEFAULT_PRIMARY_FOREGROUND;
}

interface AppearanceCardProps {
  theme: ThemeConfig;
  onThemeChange: (theme: ThemeConfig) => void;
}

export function AppearanceCard({ theme, onThemeChange }: AppearanceCardProps) {
  const [primary, setPrimary] = useState(theme.primary ?? getCssPrimary());
  const [primaryForeground, setPrimaryForeground] = useState(theme.primaryForeground ?? getCssPrimaryForeground());

  useEffect(() => {
    setPrimary(theme.primary ?? getCssPrimary());
    setPrimaryForeground(theme.primaryForeground ?? getCssPrimaryForeground());
  }, [theme.primary, theme.primaryForeground]);

  const handleSave = () => {
    onThemeChange({ primary: primary || undefined, primaryForeground: primaryForeground || undefined });
  };

  const handleReset = () => {
    onThemeChange({});
    setPrimary(getCssPrimary());
    setPrimaryForeground(getCssPrimaryForeground());
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apariencia</CardTitle>
        <CardDescription>
          Personaliza el color principal de la aplicación y de las facturas en PDF. Los cambios se aplican al instante.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label htmlFor="primary-color">Color principal</Label>
            <div className="flex items-center gap-2">
              <input
                id="primary-color"
                type="color"
                value={primary}
                onChange={(e) => setPrimary(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent p-0"
              />
              <Input
                type="text"
                value={primary}
                onChange={(e) => setPrimary(e.target.value)}
                placeholder="#030213"
                className="font-mono max-w-[8rem]"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="primary-fg">Texto sobre color principal</Label>
            <div className="flex items-center gap-2">
              <input
                id="primary-fg"
                type="color"
                value={primaryForeground}
                onChange={(e) => setPrimaryForeground(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent p-0"
              />
              <Input
                type="text"
                value={primaryForeground}
                onChange={(e) => setPrimaryForeground(e.target.value)}
                placeholder="#ffffff"
                className="font-mono max-w-[8rem]"
              />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={handleSave}>
            Guardar
          </Button>
          <Button type="button" variant="outline" onClick={handleReset}>
            Restablecer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
