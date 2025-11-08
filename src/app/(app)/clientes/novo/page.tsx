
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, User, Phone, Mail } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import type { UserProfile, Client, Organization, Plan } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function NovoClientePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);
  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);
  
  const organizationId = userProfile?.organizationId;

  // Fetch organization to get planId
  const orgDocRef = useMemoFirebase(() => {
    // Aguarda até que o organizationId esteja disponível
    if (!firestore || !organizationId) return null;
    return doc(firestore, 'organizations', organizationId);
  }, [firestore, organizationId]);
  const { data: organization, isLoading: isLoadingOrg } = useDoc<Organization>(orgDocRef);
  
  const planId = organization?.planId;

  // Fetch plan to get clientLimit
  const planDocRef = useMemoFirebase(() => {
      // Aguarda até que o planId esteja disponível
      if(!firestore || !planId) return null;
      return doc(firestore, 'plans', planId);
  }, [firestore, planId]);
  const { data: plan, isLoading: isLoadingPlan } = useDoc<Plan>(planDocRef);

  // Fetch current clients to check the count
  const clientsCollectionRef = useMemoFirebase(() => {
      // Aguarda até que o organizationId esteja disponível
      if(!firestore || !organizationId) return null;
      return collection(firestore, `organizations/${organizationId}/clients`);
  }, [firestore, organizationId]);
  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollectionRef);


  const handleSave = async () => {
    if (!firestore || !user || isSaving || !userProfile || !clients) return;
    
    // Mostra um erro se o plano não foi carregado ou não existe
    if (!plan) {
         toast({
            variant: "destructive",
            title: 'Não foi possível verificar seu plano',
            description: 'Seu plano não foi encontrado ou não pôde ser carregado. Tente novamente.',
        });
        return;
    }


    if (!name.trim()) {
        toast({
            variant: "destructive",
            title: 'Nome é obrigatório',
            description: 'Por favor, insira o nome do cliente.',
        });
        return;
    }
    
    // Check client limit
    if (clients.length >= plan.clientLimit) {
        toast({
            variant: "destructive",
            title: 'Limite de Clientes Atingido',
            description: `Seu plano "${plan.name}" permite até ${plan.clientLimit} clientes.`,
        });
        return;
    }


    setIsSaving(true);
    try {
        const clientsCollection = collection(firestore, `organizations/${userProfile.organizationId}/clients`);
        // Math.random() is now called only on the client during the click event
        await addDoc(clientsCollection, {
            name,
            phone,
            email,
            organizationId: userProfile.organizationId,
            avatar: `https://picsum.photos/seed/${Math.random()}/100/100`, // Placeholder avatar
            createdAt: serverTimestamp()
        });

        toast({
          title: 'Cliente Salvo!',
          description: `${name} foi adicionado(a) à sua lista de clientes.`,
        });

        router.push('/clientes');
    } catch (error) {
        console.error("Erro ao salvar cliente: ", error);
        toast({
            variant: "destructive",
            title: 'Erro ao Salvar',
            description: 'Não foi possível salvar o cliente. Verifique as permissões do Firestore.',
        });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name && (phone || email);
  
  const isLoading = isLoadingProfile || isLoadingOrg || isLoadingPlan || isLoadingClients;

  if (isLoading) {
      return (
          <div className="p-4 md:p-6 space-y-6">
               <header className="mb-6 flex items-center gap-4">
                  <Skeleton className="h-10 w-10" />
                  <div>
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="h-5 w-56 mt-1" />
                  </div>
               </header>
               <div className="space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-10 w-full" />
               </div>
               <div className="space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-10 w-full" />
               </div>
                <div className="space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-10 w-full" />
               </div>
               <Skeleton className="h-14 w-full" />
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
          {isSaving ? 'Salvando...' : 'Salvar Cliente'}
        </Button>
      </div>
    </div>
  );
}
