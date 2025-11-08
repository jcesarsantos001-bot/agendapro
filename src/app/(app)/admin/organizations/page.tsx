
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, User, Key, Plus } from 'lucide-react';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Organization } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function AdminOrganizationsPage() {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
      return;
    }

    if (user) {
      user.getIdTokenResult(true).then((idTokenResult) => { // Force refresh token
        const claims = idTokenResult.claims;
        const userIsAdmin = !!claims.admin;
        setIsAdmin(userIsAdmin);
        if (!userIsAdmin) {
          toast({
            title: "Acesso Negado",
            description: "Você não tem permissão para ver esta página.",
            variant: "destructive"
          });
          router.replace('/dashboard');
        }
      });
    }
  }, [user, isUserLoading, router, toast]);

  const organizationsCollection = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null; // Only fetch if user is admin
    return collection(firestore, 'organizations');
  }, [firestore, isAdmin]);

  const { data: organizations, isLoading: isLoadingOrganizations } = useCollection<Organization>(organizationsCollection);

  const isLoading = isUserLoading || !isAdmin || isLoadingOrganizations;

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Organizações</h1>
                <p className="text-muted-foreground">Visualize e gerencie todas as empresas cadastradas.</p>
            </div>
            <Button asChild size="icon" className="rounded-full h-12 w-12">
              <Link href="/admin/organizations/new">
                <Plus className="h-6 w-6" />
                <span className="sr-only">Nova Organização</span>
              </Link>
            </Button>
        </div>
      </header>

      <section>
        <div className="space-y-4">
          {isLoading && (
            <>
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </>
          )}
          {!isLoading && organizations && organizations.length > 0 ? (
            organizations.map((org) => (
              <Link key={org.id} href={`/admin/organizations/${org.id}`} className="block">
                <Card className="shadow-sm transition-all hover:shadow-md hover:border-primary/50 cursor-pointer">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <Building size={22} className="text-primary" />
                      {org.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Key size={14} />
                      <span>ID da Organização: <strong>{org.id}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User size={14} />
                      <span>ID do Proprietário: <strong>{org.ownerId}</strong></span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : !isLoading && (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <Building className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">Nenhuma organização encontrada</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Ainda não há outras empresas cadastradas no sistema.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
