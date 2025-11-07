
'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building, Users, Mail, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDoc, useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { Organization, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useMemo } from 'react';

function DetailsSkeleton() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-48" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-8 w-full" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-4 w-56" />
                        </div>
                    </div>
                     <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-4 w-56" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}


export default function OrganizationDetailsPage() {
  const params = useParams();
  const { orgId } = params;
  const { firestore } = useFirebase();

  const orgIdString = Array.isArray(orgId) ? orgId[0] : orgId;

  // Fetch organization details
  const orgDocRef = useMemoFirebase(() => {
    if (!firestore || !orgIdString) return null;
    return doc(firestore, 'organizations', orgIdString);
  }, [firestore, orgIdString]);
  const { data: organization, isLoading: isLoadingOrg } = useDoc<Organization>(orgDocRef);
  
  // Fetch all users
  const usersCollectionRef = useMemoFirebase(() => {
      if(!firestore) return null;
      return collection(firestore, 'users');
  }, [firestore]);
  const { data: allUsers, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersCollectionRef);

  // Filter users for the current organization
  const organizationUsers = useMemo(() => {
      if (!allUsers || !orgIdString) return [];
      return allUsers.filter(user => user.organizationId === orgIdString);
  }, [allUsers, orgIdString]);
  
  const isLoading = isLoadingOrg || isLoadingUsers;

  return (
    <div className="p-4 md:p-6">
        <header className="mb-6 flex items-center gap-4">
            <Button asChild variant="ghost" size="icon">
            <Link href="/admin/organizations">
                <ArrowLeft className="h-5 w-5" />
            </Link>
            </Button>
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Detalhes da Organização</h1>
            <p className="text-muted-foreground">
                Informações sobre a organização selecionada.
            </p>
            </div>
        </header>

        {isLoading ? <DetailsSkeleton /> : (
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building />
                            {organization?.name || 'Carregando...'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">ID da Organização</p>
                        <p className="text-base font-mono bg-muted p-2 rounded-md break-all">{orgIdString}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users />
                            Usuários ({organizationUsers.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {organizationUsers.length > 0 ? (
                             <div className="space-y-4">
                                {organizationUsers.map(user => (
                                    <div key={user.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent">
                                        <Avatar>
                                            <AvatarImage src={user.photoURL || undefined} data-ai-hint="person portrait"/>
                                            <AvatarFallback><User size={16}/></AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <p className="font-semibold">{user.name}</p>
                                            <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                                                <Mail size={12}/>
                                                <span>{user.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">
                                Nenhum usuário encontrado para esta organização.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        )}
    </div>
  );
}
