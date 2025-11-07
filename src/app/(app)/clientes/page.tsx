

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Mail, Phone, Plus, Search, User, Users, MoreHorizontal, Edit, Trash } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import type { Client, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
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


export default function ClientesPage() {
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const clientsCollection = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/clients`);
  }, [firestore, userProfile]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

  const filteredClients = clients?.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (clientId: string) => {
    router.push(`/clientes/editar/${clientId}`);
  };

  const handleDeleteClient = async () => {
    if (!firestore || !userProfile?.organizationId || !clientToDelete) return;

    try {
      const clientRef = doc(firestore, `organizations/${userProfile.organizationId}/clients`, clientToDelete.id);
      await deleteDoc(clientRef);
      toast({
        title: "Cliente Excluído",
        description: `${clientToDelete.name} foi removido(a) com sucesso.`,
      });
    } catch (error) {
      console.error("Error deleting client: ", error);
      toast({
        variant: "destructive",
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o cliente.",
      });
    } finally {
      setClientToDelete(null);
    }
  };
  
  const isLoading = isLoadingProfile || isLoadingClients;


  return (
    <>
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Seus Clientes</h1>
              <p className="text-muted-foreground">Gerencie seus contatos.</p>
            </div>
            <Button asChild size="icon" className="rounded-full h-12 w-12">
              <Link href="/clientes/novo">
                <Plus className="h-6 w-6" />
                <span className="sr-only">Novo Cliente</span>
              </Link>
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Buscar cliente..." 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <section>
          <div className="space-y-4">
            {isLoading && (
              <>
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </>
            )}
            {filteredClients && filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <Card key={client.id} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <Avatar className="h-12 w-12 border-2 border-primary/20">
                      <AvatarImage src={client.avatar} alt={client.name} data-ai-hint="person portrait" />
                      <AvatarFallback>
                        <User size={24} />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-base">{client.name}</h3>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                    <MoreHorizontal className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(client.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    <span>Editar</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setClientToDelete(client)} className="text-destructive focus:text-destructive">
                                    <Trash className="mr-2 h-4 w-4" />
                                    <span>Excluir</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      {client.email && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Mail size={14} />
                          <span>{client.email}</span>
                        </div>
                      )}
                      {client.phone && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Phone size={14} />
                          <span>{client.phone}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : !isLoading && (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                  <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Nenhum cliente encontrado</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                      Comece adicionando um novo cliente.
                  </p>
                  <Button asChild className="mt-4">
                      <Link href="/clientes/novo">Adicionar Cliente</Link>
                  </Button>
              </div>
            )}
          </div>
        </section>
      </div>

       <AlertDialog open={!!clientToDelete} onOpenChange={(open) => !open && setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o cliente "{clientToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteClient} className="bg-destructive hover:bg-destructive/90">
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    