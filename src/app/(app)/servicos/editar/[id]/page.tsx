

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Briefcase, Clock, DollarSign, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { Service, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditarServicoPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const serviceId = Array.isArray(id) ? id[0] : id;

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const serviceDocRef = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId || !serviceId) return null;
    return doc(firestore, `organizations/${userProfile.organizationId}/services`, serviceId);
  }, [firestore, userProfile, serviceId]);

  const { data: service, isLoading: isLoadingService } = useDoc<Service>(serviceDocRef);

  useEffect(() => {
    if (service) {
      setName(service.name);
      setDuration(service.durationMinutes.toString());
      setPrice(service.price.toString());
    }
  }, [service]);

  const handleSave = async () => {
    if (!firestore || !serviceId || isSaving || !serviceDocRef) return;
    
    if (!name.trim() || !duration || !price || Number(duration) <= 0 || Number(price) < 0) {
        toast({
            variant: "destructive",
            title: 'Campos inválidos',
            description: 'Por favor, preencha todos os campos corretamente.',
        });
        return;
    }

    setIsSaving(true);
    try {
      await updateDoc(serviceDocRef, {
        name,
        durationMinutes: Number(duration),
        price: Number(price),
      });

      toast({
        title: 'Serviço Atualizado!',
        description: `${name} foi atualizado com sucesso.`,
      });

      router.push('/servicos');
    } catch (error) {
      console.error("Erro ao atualizar serviço: ", error);
      toast({
        variant: "destructive",
        title: 'Erro ao Salvar',
        description: 'Não foi possível atualizar o serviço. Verifique as permissões do Firestore.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name && duration && price && Number(duration) > 0 && Number(price) >= 0;

  const isLoading = isLoadingProfile || isLoadingService;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <header className="mb-6 flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-md" />
            <div>
                <Skeleton className="h-9 w-48 mb-2" />
                <Skeleton className="h-5 w-64" />
            </div>
        </header>
        <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
             <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <Skeleton className="h-14 w-full rounded-md" />
        </div>
      </div>
    );
  }

  if (!service) {
      return (
        <div className="p-4 md:p-6 text-center">
            <h1 className="text-2xl font-bold">Serviço não encontrado</h1>
            <p className="text-muted-foreground">O serviço que você está tentando editar não existe.</p>
             <Button asChild className="mt-4">
                <Link href="/servicos">Voltar para Serviços</Link>
            </Button>
        </div>
      )
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/servicos">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Serviço</h1>
          <p className="text-muted-foreground">
            Altere os detalhes do serviço.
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

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid || isSaving}>
          {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
}

    