
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { mockAppointments, mockClients } from '@/lib/placeholder-data';
import type { Appointment as AppointmentType } from "@/lib/placeholder-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { formatISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';

type EnrichedAppointment = AppointmentType & { client?: string };

const allAppointments: EnrichedAppointment[] = mockAppointments.map(appt => {
    const client = mockClients.find(c => c.id === appt.clientId);
    return { ...appt, client: client?.name || 'Cliente desconhecido' };
});

export default function ControlePage() {
  const [selectedClientId, setSelectedClientId] = useState<string | 'all'>('all');
  const [date, setDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    // Set the initial date only on the client to avoid hydration mismatch
    setDate(new Date());
  }, []);

  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);

  const filteredAppointments = useMemo(() => {
    // If date is not set yet (on server or initial client render), show all appointments to prevent mismatch.
    if (!date) {
      return allAppointments;
    }
    return allAppointments.filter(appt => {
      const isClientMatch = selectedClientId === 'all' || appt.clientId === selectedClientId;
      const isDateMatch = !selectedDateString || appt.date === selectedDateString;
      return isClientMatch && isDateMatch;
    });
  }, [selectedClientId, selectedDateString, date]);
  
  if (!date) {
    return (
      <div className="p-4 md:p-6">
        <header className="mb-6 space-y-4">
          <div>
            <Skeleton className="h-9 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <Select onValueChange={setSelectedClientId} defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por cliente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Clientes</SelectItem>
              {mockClients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
                            <CardTitle className="text-base">{appt.client}</CardTitle>
                            <p className="text-sm text-muted-foreground">{appt.service}</p>
                        </div>
                        <Badge variant={isPaid ? 'default' : 'destructive'} className={cn(
                            isPaid ? 'bg-green-500/20 text-green-700 border-green-500/30' : 'bg-red-500/10 text-red-700 border-red-500/20'
                        )}>
                            {appt.paymentStatus}
                        </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="flex items-center gap-4 text-sm pt-0">
                        <div className="flex-1 space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Forma de Pagamento</p>
                          <p className="font-semibold">{appt.paymentMethod}</p>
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
