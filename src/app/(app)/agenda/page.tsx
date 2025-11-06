
'use client';

import { useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import { mockAppointments, mockClients } from "@/lib/placeholder-data";
import { format, formatISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Clock, Plus, User, Calendar as CalendarIcon } from "lucide-react";
import Link from 'next/link';

export default function AgendaPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);

  const filteredAppointments = useMemo(() => {
    if (!selectedDateString) return [];
    return mockAppointments.filter(appt => appt.date === selectedDateString).map(appt => {
      const client = mockClients.find(c => c.id === appt.clientId);
      return {
        ...appt,
        client: client?.name || 'Cliente desconhecido',
        avatar: client?.avatar || '',
      }
    });
  }, [selectedDateString]);

  const getDayGreeting = () => {
    if (!date) return 'Selecione uma data';
    const today = new Date();
    if (format(today, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) {
        return 'Hoje';
    }
    return format(date, "eeee, d 'de' MMMM", { locale: ptBR });
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-muted-foreground">
              {getDayGreeting()}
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
          Agendamentos de {date ? format(date, "d 'de' MMMM", { locale: ptBR }) : '...'}
        </h2>
        <div className="space-y-4">
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appt) => (
              <Card key={appt.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <p className="font-bold text-lg">{appt.time}</p>
                    <Separator orientation="vertical" className="h-16 my-1 bg-primary/20 w-[2px]" />
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-base">{appt.service}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-accent px-2 py-1 rounded-full">
                            <Clock size={12}/>
                            <span>{appt.duration}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={appt.avatar} alt={appt.client} data-ai-hint="person portrait" />
                        <AvatarFallback><User size={16}/></AvatarFallback>
                      </Avatar>
                      <p className="text-sm">{appt.client}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">{appt.title}</p>
                  </div>

                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">Nenhum agendamento para este dia.</p>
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
