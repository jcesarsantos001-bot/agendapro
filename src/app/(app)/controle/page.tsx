
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Appointment as AppointmentType, Client, Service } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format, formatISO, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, query, where } from 'firebase/firestore';

type EnrichedAppointment = AppointmentType & { clientName?: string, serviceName?: string };
type FilterType = 'day' | 'client';

export default function ControlePage() {
  const [filterType, setFilterType] = useState<FilterType>('day');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>('all');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const { firestore } = useFirebase();
  const { user } = useUser();

  useEffect(() => {
    setDate(new Date());
    setIsLoading(false);
  }, []);

  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !user ) return null;
    
    // Query all appointments for the user
    return query(
        collection(firestore, `users/${user.uid}/appointments`),
    );
  }, [firestore, user]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<AppointmentType>(appointmentsQuery);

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

  const handleStatusChange = async (appointmentId: string, newStatus: "Pago" | "Pendente", newMethod: "Pix" | "Dinheiro" | "Cartão" | "Nenhum") => {
    if (!firestore || !user) return;
    const appointmentRef = doc(firestore, `users/${user.uid}/appointments`, appointmentId);
    try {
      await updateDoc(appointmentRef, { 
        paymentStatus: newStatus,
        paymentMethod: newMethod === "Nenhum" && newStatus === "Pago" ? "Pix" : newMethod
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };
  
  const filteredAppointments = useMemo(() => {
    if (!appointments || !clients || !services || !date) return [];
    
    const selectedMonthInterval = {
        start: startOfMonth(date),
        end: endOfMonth(date),
    };

    return appointments.filter(appt => {
        const appointmentDate = parseISO(appt.date);
        
        if (filterType === 'client') {
            const isWithinMonth = isWithinInterval(appointmentDate, selectedMonthInterval);
            if (selectedClientId === 'all') {
                return isWithinMonth;
            }
            return appt.clientId === selectedClientId && isWithinMonth;
        } else {
            // If viewing by day, filter by the selected day
            return appt.date === selectedDateString;
        }

    }).map(appt => {
      const client = clients.find(c => c.id === appt.clientId);
      const service = services.find(s => s.id === appt.serviceId);
      return { 
        ...appt, 
        clientName: client?.name || 'Cliente desconhecido',
        serviceName: service?.name || 'Serviço desconhecido',
      };
    }).sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);
        if (dateComparison !== 0) return dateComparison;
        return b.time.localeCompare(a.time);
    });
  }, [filterType, selectedClientId, date, selectedDateString, appointments, clients, services]);
  
  if (isLoading || isLoadingAppointments || isLoadingClients || isLoadingServices) {
    return (
      <div className="p-4 md:p-6">
        <header className="mb-6 space-y-4">
          <div>
            <Skeleton className="h-9 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </div>
          <Card>
            <CardContent className="p-0 flex justify-center">
              <Skeleton className="w-full h-[320px]" />
            </CardContent>
          </Card>
        </header>
         <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
         </div>
      </div>
    )
  }


  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Pagamentos</h1>
          <p className="text-muted-foreground">
            Gerencie o status de pagamento dos seus atendimentos.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select onValueChange={(value: FilterType) => {
                setFilterType(value);
                if (value === 'client') {
                    setSelectedClientId('all'); // Default to all clients when switching to client filter
                } else {
                    setSelectedClientId(undefined);
                }
            }} defaultValue={filterType}>
                <SelectTrigger>
                    <SelectValue placeholder="Filtrar por" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="day">Filtrar por Dia</SelectItem>
                    <SelectItem value="client">Filtrar por Cliente</SelectItem>
                </SelectContent>
            </Select>

          {filterType === 'client' && (
            <Select onValueChange={setSelectedClientId} value={selectedClientId}>
                <SelectTrigger>
                <SelectValue placeholder="Selecione o cliente" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">Todos os Clientes</SelectItem>
                {clients && clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                    {client.name}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
          )}
        </div>
        <Card>
            <CardContent className="p-0 flex justify-center">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="p-0"
                    locale={ptBR}
                     classNames={{
                        months: "w-full",
                        month: "w-full",
                        table: "w-full",
                        head_row: "w-full",
                        row: "w-full justify-around",
                    }}
                />
            </CardContent>
        </Card>
      </header>

      <div className="space-y-4">
        {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appt) => {
              const isPaid = appt.paymentStatus === 'Pago';
              return (
                <Card key={appt.id}>
                    <CardHeader className="pb-4">
                        <div className="flex justify-between items-start">
                          <div>
                              <CardTitle className="text-base">{appt.clientName}</CardTitle>
                              <p className="text-sm text-muted-foreground">{appt.serviceName}</p>
                          </div>
                          <Select 
                            value={appt.paymentStatus}
                            onValueChange={(value: "Pago" | "Pendente") => handleStatusChange(appt.id, value, appt.paymentMethod)}
                          >
                            <SelectTrigger className={cn("w-28 text-xs font-bold", isPaid ? 'bg-green-500/20 text-green-700 border-green-500/30' : 'bg-red-500/10 text-red-700 border-red-500/20')}>
                               <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pendente">Pendente</SelectItem>
                                <SelectItem value="Pago">Pago</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                    </CardHeader>
                    <CardContent className="flex items-center gap-4 text-sm pt-0">
                      <div className="flex-1 space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Forma de Pagamento</p>
                           <Select 
                            value={appt.paymentMethod}
                            onValueChange={(value: "Pix" | "Dinheiro" | "Cartão" | "Nenhum") => handleStatusChange(appt.id, appt.paymentStatus, value)}
                            disabled={!isPaid}
                          >
                            <SelectTrigger className="w-32 h-8 text-xs">
                               <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Nenhum">Nenhum</SelectItem>
                                <SelectItem value="Pix">Pix</SelectItem>
                                <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                                <SelectItem value="Cartão">Cartão</SelectItem>
                            </SelectContent>
                          </Select>
                      </div>
                       <div className="flex-1 space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Data e Hora</p>
                          <p className="font-semibold">{format(parseISO(appt.date), 'dd/MM/yy')} às {appt.time}</p>
                        </div>
                    </CardContent>
                </Card>
              );
            })
        ) : (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Nenhum atendimento encontrado para os filtros selecionados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
