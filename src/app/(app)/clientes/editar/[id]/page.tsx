
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, User, Phone, Mail, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { Client, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditarClientePage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const clientId = Array.isArray(id) ? id[0] : id;

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const clientDocRef = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId || !clientId) return null;
    return doc(firestore, `organizations/${userProfile.organizationId}/clients`, clientId);
  }, [firestore, userProfile, clientId]);

  const { data: client, isLoading: isLoadingClient } = useDoc<Client>(clientDocRef);

  useEffect(() => {
    if (client) {
      setName(client.name);
      setPhone(client.phone || '');
      setEmail(client.email || '');
    }
  }, [client]);

  const handleSave = async () => {
    if (!firestore || !userProfile?.organizationId || !clientDocRef || isSaving) return;

    if (!name.trim()) {
        toast({
            variant: "destructive",
            title: 'Nome é obrigatório',
            description: 'Por favor, insira o nome do cliente.',
        });
        return;
    }

    setIsSaving(true);
    try {
      await updateDoc(clientDocRef, {
        name,
        phone,
        email,
      });

      toast({
        title: 'Cliente Atualizado!',
        description: `${name} foi atualizado(a) com sucesso.`,
      });

      router.push('/clientes');
    } catch (error) {
      console.error("Erro ao atualizar cliente: ", error);
      toast({
        variant: "destructive",
        title: 'Erro ao Salvar',
        description: 'Não foi possível atualizar o cliente.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name && (phone || email);
  
  const isLoading = isLoadingProfile || isLoadingClient;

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

  if (!client) {
      return (
        <div className="p-4 md:p-6 text-center">
            <h1 className="text-2xl font-bold">Cliente não encontrado</h1>
            <p className="text-muted-foreground">O cliente que você está tentando editar não existe.</p>
             <Button asChild className="mt-4">
                <Link href="/clientes">Voltar para Clientes</Link>
            </Button>
        </div>
      )
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/clientes">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Cliente</h1>
          <p className="text-muted-foreground">
            Altere as informações do cliente.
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
          <Label htmlFor="email" className="flex items-center gap-2 text-muted-foreground">
            <Mail size={16} />
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="email@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid || isSaving}>
          {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
}

    