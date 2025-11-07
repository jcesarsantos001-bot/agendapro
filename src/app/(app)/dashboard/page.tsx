
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { ArrowRight, CalendarPlus, DollarSign, User, UserPlus } from 'lucide-react';
import { format, formatISO } from 'date-fns';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Appointment, Client, Service, UserProfile } from '@/lib/types';

type EnrichedAppointment = Appointment & {
  clientName: string;
  clientAvatar: string;
  serviceName: string;
  price: number;
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
};

export default function DashboardPage() {
    const { firestore, user } = useFirebase();
    const [isClient, setIsClient] = useState(false);
    const [todayString, setTodayString] = useState<string | null>(null);

    const userProfileDoc = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, `users/${user.uid}`);
    }, [firestore, user]);
    
    const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

    useEffect(() => {
        setIsClient(true);
        // Generate today's date string on the client to avoid hydration mismatch
        setTodayString(formatISO(new Date(), { representation: 'date' }));
    }, []);

    const appointmentsQuery = useMemoFirebase(() => {
        if (!firestore || !userProfile || !todayString) return null;
        return query(
            collection(firestore, `organizations/${userProfile.organizationId}/appointments`),
            where('date', '==', todayString)
        );
    }, [firestore, userProfile, todayString]);

    const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);

    const clientsCollection = useMemoFirebase(() => {
        if(!firestore || !userProfile) return null;
        return collection(firestore, `organizations/${userProfile.organizationId}/clients`);
    }, [firestore, userProfile]);
    const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

    const servicesCollection = useMemoFirebase(() => {
        if(!firestore || !userProfile) return null;
        return collection(firestore, `organizations/${userProfile.organizationId}/services`);
    }, [firestore, userProfile]);
    const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

    const { upcomingAppointments, dailyRevenue } = useMemo(() => {
        if (!appointments || !clients || !services) {
            return { upcomingAppointments: [], dailyRevenue: 0 };
        }

        const now = new Date();
        const enriched = appointments.map(appt => {
            const client = clients.find(c => c.id === appt.clientId);
            const service = services.find(s => s.id === appt.serviceId);
            return {
                ...appt,
                clientName: client?.name || 'Cliente desconhecido',
                clientAvatar: client?.avatar || '',
                serviceName: service?.name || 'Serviço desconhecido',
                price: service?.price || 0,
            };
        }).sort((a, b) => a.time.localeCompare(b.time));
        
        const upcoming = enriched.filter(appt => {
             const [hour, minute] = appt.time.split(':').map(Number);
             const apptTime = new Date();
             apptTime.setHours(hour, minute, 0, 0);
             return apptTime >= now;
        });

        const revenue = enriched
            .filter(appt => appt.paymentStatus === 'Pago')
            .reduce((sum, appt) => sum + appt.price, 0);

        return { upcomingAppointments: upcoming.slice(0, 3), dailyRevenue: revenue };
    }, [appointments, clients, services]);

    const isLoading = !isClient || isLoadingAppointments || isLoadingClients || isLoadingServices || !todayString || isLoadingProfile;
    
    if (isLoading) {
        return (
            <div className="p-4 md:p-6 space-y-6">
                <header className="mb-6">
                    <Skeleton className="h-9 w-3/4 mb-2" />
                    <Skeleton className="h-5 w-1/2" />
                </header>
                <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                </div>
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6">
            <header className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">Resumo do seu dia, {format(new Date(), "dd 'de' MMMM")}.</p>
            </header>

            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-muted-foreground">Receita de Hoje</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-green-100 rounded-md">
                                    <DollarSign className="h-6 w-6 text-green-600" />
                                </div>
                                <p className="text-2xl font-bold">{formatCurrency(dailyRevenue)}</p>
                            </div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-muted-foreground">Próximos Clientes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-100 rounded-md">
                                    <User className="h-6 w-6 text-blue-600" />
                                </div>
                                <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Button asChild className="h-20" size="lg">
                        <Link href="/agendamento">
                            <CalendarPlus className="mr-2"/>
                            Novo Agendamento
                        </Link>
                    </Button>
                     <Button asChild className="h-20" size="lg" variant="outline">
                        <Link href="/clientes/novo">
                            <UserPlus className="mr-2"/>
                            Novo Cliente
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Próximos Agendamentos</CardTitle>
                        <CardDescription>Seus próximos compromissos para hoje.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {upcomingAppointments.length > 0 ? (
                             <div className="space-y-4">
                                {upcomingAppointments.map(appt => (
                                    <div key={appt.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent">
                                        <Avatar>
                                            <AvatarImage src={appt.clientAvatar} data-ai-hint="person portrait"/>
                                            <AvatarFallback><User size={16}/></AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <p className="font-semibold">{appt.clientName}</p>
                                            <p className="text-sm text-muted-foreground">{appt.serviceName}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold">{appt.time}</p>
                                            <p className="text-sm text-primary font-semibold">{formatCurrency(appt.price)}</p>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">Sem mais agendamentos para hoje.</p>
                        )}
                    </CardContent>
                </Card>
                 <Button asChild variant="outline" className="w-full">
                    <Link href="/agenda">
                        Ver Agenda Completa <ArrowRight className="ml-2 h-4 w-4"/>
                    </Link>
                </Button>
            </div>
        </div>
    )
}
