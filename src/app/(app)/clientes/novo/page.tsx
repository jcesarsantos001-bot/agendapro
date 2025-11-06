
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, User, Phone } from 'lucide-react';
import Link from 'next/link';

export default function NovoClientePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSave = () => {
    // Here you would typically save the client to your database
    console.log({ name, phone });

    toast({
      title: 'Cliente Salvo!',
      description: `${name} foi adicionado(a) à sua lista de clientes.`,
    });

    router.push('/clientes');
  };

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/clientes">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Novo Cliente</h1>
          <p className="text-muted-foreground">
            Adicione as informações do cliente.
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
            <User size={16} />
            Nome do Cliente
          </Label>
          <Input
            id="name"
            placeholder="Nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="flex items-center gap-2 text-muted-foreground">
            <Phone size={16} />
            Número de Telefone
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="(00) 90000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!name || !phone}>
          Salvar Cliente
        </Button>
      </div>
    </div>
  );
}
