
'use client';

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Briefcase, Clock, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Service } from '@/lib/placeholder-data';

export default function ServicosPage() {
  const { firestore } = useFirebase();

  const servicesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'services');
  }, [firestore]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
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
          {isLoadingServices && (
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
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Briefcase size={22} className="text-primary"/>
                        {service.name}
                    </CardTitle>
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
          ) : !isLoadingServices && (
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
  );
}
