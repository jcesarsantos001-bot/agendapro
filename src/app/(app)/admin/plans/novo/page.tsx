
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Package, DollarSign, Calendar, Users, Loader2, Clock } from 'lucide-react';
import Link from 'next/link';
import { useFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Plan } from '@/lib/types';

export default function NovoPlanoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { firestore } = useFirebase();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState<Plan['duration']>('Mensal');
  const [appointmentLimit, setAppointmentLimit] = useState('');
  const [clientLimit, setClientLimit] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!firestore || isSaving) return;

    if (!name.trim() || price.trim() === '' || !appointmentLimit || !clientLimit || !duration) {
        toast({
            variant: "destructive",
            title: 'Campos obrigatórios',
            description: 'Por favor, preencha todos os campos.',
        });
        return;
    }

    setIsSaving(true);
    try {
        const plansCollection = collection(firestore, 'plans');
        await addDoc(plansCollection, {
            name,
            price: Number(price),
            duration,
            appointmentLimit: Number(appointmentLimit),
            clientLimit: Number(clientLimit),
            createdAt: serverTimestamp()
        });

        toast({
          title: 'Plano Salvo!',
          description: `O plano "${name}" foi criado com sucesso.`,
        });

        router.push('/admin/plans');
    } catch (error) {
        console.error("Erro ao salvar plano: ", error);
        toast({
            variant: "destructive",
            title: 'Erro ao Salvar',
            description: 'Não foi possível salvar o plano. Verifique as permissões do Firestore.',
        });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name.trim() !== '' && price.trim() !== '' && appointmentLimit.trim() !== '' && clientLimit.trim() !== '' && duration;

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin/plans">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Novo Plano</h1>
          <p className="text-muted-foreground">
            Defina os detalhes do novo plano de assinatura.
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
            <Package size={16} />
            Nome do Plano
          </Label>
          <Input
            id="name"
            placeholder="Ex: Plano Básico"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price" className="flex items-center gap-2 text-muted-foreground">
                <DollarSign size={16} />
                Preço (R$)
              </Label>
              <Input
                id="price"
                type="number"
                placeholder="Ex: 29.90 ou 0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
             <div className="space-y-2">
                <Label htmlFor="duration" className="flex items-center gap-2 text-muted-foreground">
                    <Clock size={16} />
                    Duração
                </Label>
                <Select value={duration} onValueChange={(value: Plan['duration']) => setDuration(value)}>
                    <SelectTrigger id="duration">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Mensal">Mensal</SelectItem>
                        <SelectItem value="Trimestral">Trimestral</SelectItem>
                        <SelectItem value="Semestral">Semestral</SelectItem>
                        <SelectItem value="Anual">Anual</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="appointmentLimit" className="flex items-center gap-2 text-muted-foreground">
            <Calendar size={16} />
            Limite de Agendamentos/Mês
          </Label>
          <Input
            id="appointmentLimit"
            type="number"
            placeholder="Ex: 100"
            value={appointmentLimit}
            onChange={(e) => setAppointmentLimit(e.target.value)}
          />
        </div>

         <div className="space-y-2">
          <Label htmlFor="clientLimit" className="flex items-center gap-2 text-muted-foreground">
            <Users size={16} />
            Limite de Clientes
          </Label>
          <Input
            id="clientLimit"
            type="number"
            placeholder="Ex: 50"
            value={clientLimit}
            onChange={(e) => setClientLimit(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid || isSaving}>
          {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Salvando...</> : 'Salvar Plano'}
        </Button>
      </div>
    </div>
  );
}
