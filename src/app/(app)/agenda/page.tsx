
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Clock, Plus, User, Calendar as CalendarIcon, History } from "lucide-react";
import Link from 'next/link';
import { Calendar } from '@/components/ui/calendar';
import { format, formatISO, parseISO, isBefore } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Appointment, Client, Service } from '@/lib/types';


export default function AgendaPage() {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);

  const { firestore } = useFirebase();
  const { user } = useUser();

  useEffect(() => {
    // Set the initial date and isClient only on the client to avoid hydration mismatch
    setDate(new Date());
    setIsClient(true);
  }, []);

  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);
  
  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !user || !selectedDateString) return null;
    return query(
        collection(firestore, `users/${user.uid}/appointments`),
        where('date', '==', selectedDateString)
    );
  }, [firestore, user, selectedDateString]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  
  const allAppointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/appointments`));
  }, [firestore, user]);
  
  const { data: allAppointments, isLoading: isLoadingAllAppointments } = useCollection<Appointment>(allAppointmentsQuery);

  const clientsCollection = useMemoFirebase(() => {
    if(!firestore || !user) return null;
    return collection(firestore, `users/${user.uid}/clients`);
  }, [firestore, user]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

  const servicesCollection = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'services');
  }, [firestore]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);


  const filteredAppointments = useMemo(() => {
    if (!appointments || !clients || !services || !allAppointments || !date) return [];
    
    return appointments.map(appt => {
        const client = clients.find(c => c.id === appt.clientId);
        const service = services.find(s => s.id === appt.serviceId);

        const lastVisit = allAppointments
          .filter(a => a.clientId === appt.clientId && isBefore(parseISO(a.date), date))
          .sort((a, b) => b.date.localeCompare(a.date))
          [0];

        return {
          ...appt,
          clientName: client?.name || 'Cliente desconhecido',
          clientAvatar: client?.avatar || '',
          serviceName: service?.name || 'Serviço desconhecido',
          duration: service?.durationMinutes ? `${service.durationMinutes} min` : 'N/A',
          lastVisitDate: lastVisit ? format(parseISO(lastVisit.date), 'dd/MM/yyyy') : null,
        };
      }).sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, clients, services, allAppointments, date]);

  const formattedSelectedDate = useMemo(() => {
    if (!date) return "Carregando...";
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR });
  }, [date]);

  const isLoading = !isClient || isLoadingAppointments || isLoadingClients || isLoadingServices || isLoadingAllAppointments;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton className="h-5 w-48 mb-2" />
              <Skeleton className="h-9 w-64" />
            </div>
            <Skeleton className="h-12 w-12 rounded-full" />
          </div>
        </header>
        <Card className="mb-6">
          <CardContent className="p-0">
             <Skeleton className="w-full h-[320px]" />
          </CardContent>
        </Card>
        <section>
          <Skeleton className="h-7 w-48 mb-4" />
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-muted-foreground capitalize">
              {formattedSelectedDate}
            </p>
            <h1 className="text-3xl font-bold tracking-tight">Sua Agenda</h1>
          </div>
          <Button asChild size="icon" className="rounded-full h-12 w-12">
            <Link href="/agendamento">
              <Plus className="h-6 w-6" />
              <span className="sr-only">Novo Agendamento</span>
            </Link>
          </Button>
        </div>
      </header>

      <Card className="mb-6">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="p-0"
            locale={ptBR}
            classNames={{
              root: "w-full",
              months: "w-full",
              month: "w-full",
              table: "w-full",
              head_row: "w-full",
              row: "w-full justify-around",
            }}
          />
        </CardContent>
      </Card>

      <section>
        <h2 className="text-lg font-semibold mb-4 text-primary flex items-center gap-2">
          <CalendarIcon size={20} />
          Agendamentos do Dia
        </h2>
        <div className="space-y-4">
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appt) => (
              <Card key={appt.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <p className="font-bold text-lg">{appt.time}</p>
                    <Separator orientation="vertical" className="h-20 my-1 bg-primary/20 w-[2px]" />
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-base">{appt.serviceName}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-accent px-2 py-1 rounded-full">
                            <Clock size={12}/>
                            <span>{appt.duration}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={appt.clientAvatar} alt={appt.clientName} data-ai-hint="person portrait" />
                        <AvatarFallback><User size={16}/></AvatarFallback>
                      </Avatar>
                      <p className="text-sm">{appt.clientName}</p>
                    </div>
                    
                    {appt.lastVisitDate && (
                       <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <History size={12} />
                          <span>Última visita: {appt.lastVisitDate}</span>
                       </div>
                    )}

                    {appt.description && <p className="text-sm text-muted-foreground mt-2">{appt.description}</p>}
                  </div>

                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">Nenhum agendamento encontrado para este dia.</p>
              <Button asChild variant="link" className="mt-2">
                <Link href="/agendamento">Agendar um novo compromisso</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

    