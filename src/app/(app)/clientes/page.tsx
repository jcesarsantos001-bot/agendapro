
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Mail, Phone, Plus, Search, User, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Client } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';


export default function ClientesPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');

  const clientsCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, `users/${user.uid}/clients`);
  }, [firestore, user]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

  const filteredClients = clients?.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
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
          {isLoadingClients && (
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
                    <h3 className="font-semibold text-base">{client.name}</h3>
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
          ) : !isLoadingClients && (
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
  );
}
