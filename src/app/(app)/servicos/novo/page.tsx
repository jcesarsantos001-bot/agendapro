
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Briefcase, Clock, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';


export default function NovoServicoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const { user } = useUser();

  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileDoc);

  const handleSave = async () => {
    if (!firestore || !user || !userProfile) {
        toast({
            variant: "destructive",
            title: 'Erro de Autenticação ou Perfil',
            description: 'Você precisa estar logado e ter um perfil para salvar um serviço.',
        });
        return;
    }

    try {
        const servicesCollection = collection(firestore, `organizations/${userProfile.organizationId}/services`);
        await addDoc(servicesCollection, {
            name,
            durationMinutes: Number(duration),
            price: Number(price),
            organizationId: userProfile.organizationId,
        });

        toast({
          title: 'Serviço Salvo!',
          description: `${name} foi adicionado à sua lista de serviços.`,
        });

        router.push('/servicos');
    } catch (error) {
        console.error("Erro ao salvar serviço: ", error);
        toast({
            variant: "destructive",
            title: 'Erro ao Salvar',
            description: 'Não foi possível salvar o serviço. Verifique as permissões do Firestore.',
        });
    }
  };

  const isFormValid = name && duration && price && Number(duration) > 0 && Number(price) >= 0;

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/servicos">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Novo Serviço</h1>
          <p className="text-muted-foreground">
            Adicione os detalhes do novo serviço.
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
            <Briefcase size={16} />
            Nome do Serviço
          </Label>
          <Input
            id="name"
            placeholder="Ex: Corte de Cabelo"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration" className="flex items-center gap-2 text-muted-foreground">
            <Clock size={16} />
            Duração (em minutos)
          </Label>
          <Input
            id="duration"
            type="number"
            placeholder="Ex: 30"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price" className="flex items-center gap-2 text-muted-foreground">
            <DollarSign size={16} />
            Preço (R$)
          </Label>
          <Input
            id="price"
            type="number"
            placeholder="Ex: 50.00"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid}>
          Salvar Serviço
        </Button>
      </div>
    </div>
  );
}
