
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building, User, Key } from 'lucide-react';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Organization } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminOrganizationsPage() {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      user.getIdTokenResult().then((idTokenResult) => {
        const isAdminClaim = !!idTokenResult.claims.admin;
        setIsAdmin(isAdminClaim);
        if (!isAdminClaim) {
          router.replace('/dashboard');
        }
      });
    } else if (!isUserLoading && !user) {
        router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const organizationsCollection = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return collection(firestore, 'organizations');
  }, [firestore, isAdmin]);

  const { data: organizations, isLoading: isLoadingOrganizations } = useCollection<Organization>(organizationsCollection);

  const isLoading = isUserLoading || !isAdmin || isLoadingOrganizations;

  if (!isAdmin) {
    return (
        <div className="p-4 md:p-6 flex justify-center items-center h-full">
            <p className="text-muted-foreground">Verificando permissões...</p>
        </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Organizações</h1>
        <p className="text-muted-foreground">Visualize e gerencie todas as empresas cadastradas.</p>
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
          {organizations && organizations.length > 0 ? (
            organizations.map((org) => (
              <Card key={org.id} className="shadow-sm">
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

