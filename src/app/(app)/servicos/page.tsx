

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Briefcase, Clock, DollarSign, MoreHorizontal, Trash, Edit } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirebase, useMemoFirebase, useUser, useDoc } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Service, UserProfile } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function ServicosPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const servicesCollection = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/services`);
  }, [firestore, userProfile]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };
  
  const handleDeleteService = async () => {
    if (!firestore || !serviceToDelete || !userProfile?.organizationId) return;

    try {
      const serviceRef = doc(firestore, `organizations/${userProfile.organizationId}/services`, serviceToDelete.id);
      await deleteDoc(serviceRef);
      toast({
        title: "Serviço Excluído",
        description: `${serviceToDelete.name} foi removido com sucesso.`,
      });
    } catch (error) {
      console.error("Error deleting service: ", error);
      toast({
        variant: "destructive",
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o serviço.",
      });
    } finally {
      setServiceToDelete(null);
    }
  };

  const handleEdit = (serviceId: string) => {
    router.push(`/servicos/editar/${serviceId}`);
  };

  const isLoading = isLoadingProfile || isLoadingServices;

  return (
    <>
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Seus Serviços</h1>
              <p className="text-muted-foreground">Gerencie os serviços oferecidos.</p>
            </div>
            <Button asChild size="icon" className="rounded-full h-12 w-12">
              <Link href="/servicos/novo">
                <Plus className="h-6 w-6" />
                <span className="sr-only">Novo Serviço</span>
              </Link>
            </Button>
          </div>
        </header>

        <section>
          <div className="space-y-4">
            {isLoading && (
              <>
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </>
            )}
            {services && services.length > 0 ? (
              services.map((service) => (
                <Card key={service.id} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="flex items-center gap-3 text-xl">
                            <Briefcase size={22} className="text-primary"/>
                            {service.name}
                        </CardTitle>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(service.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    <span>Editar</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setServiceToDelete(service)} className="text-destructive focus:text-destructive">
                                    <Trash className="mr-2 h-4 w-4" />
                                    <span>Excluir</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock size={16}/>
                          <span>Duração: <strong>{service.durationMinutes} min</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                          <DollarSign size={16}/>
                          <span>Preço: <strong>{formatCurrency(service.price)}</strong></span>
                      </div>
                  </CardContent>
                </Card>
              ))
            ) : !isLoading && (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                  <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Nenhum serviço encontrado</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                      Comece adicionando um novo serviço para seus clientes.
                  </p>
                  <Button asChild className="mt-4">
                      <Link href="/servicos/novo">Adicionar Serviço</Link>
                  </Button>
              </div>
            )}
          </div>
        </section>
      </div>

      <AlertDialog open={!!serviceToDelete} onOpenChange={(open) => !open && setServiceToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o serviço "{serviceToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteService} className="bg-destructive hover:bg-destructive/90">
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    