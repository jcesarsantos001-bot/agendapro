
'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { mockAppointments, mockClients } from '@/lib/placeholder-data';
import type { Appointment } from "@/lib/placeholder-data";
import { Users } from 'lucide-react';

type PaymentStatus = "Pago" | "Pendente";
type PaymentMethod = "Nenhum" | "Pix" | "Dinheiro" | "Cartão";

// Componente foi movido para fora da renderização de ControlePage
// para garantir que ele seja um componente React estável e separado.
function AppointmentPaymentCard({
  appointment,
  onStatusChange,
  onMethodChange,
}: {
  appointment: Appointment;
  onStatusChange: (id: string, status: PaymentStatus) => void;
  onMethodChange: (id: string, method: PaymentMethod) => void;
}) {
  const isPaid = appointment.paymentStatus === 'Pago';

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-base">{appointment.client}</CardTitle>
            <p className="text-sm text-muted-foreground">{appointment.service}</p>
          </div>
          <Badge variant={isPaid ? 'default' : 'destructive'} className={cn(
            isPaid ? 'bg-green-500/20 text-green-700 border-green-500/30' : 'bg-red-500/10 text-red-700 border-red-500/20'
          )}>
            {appointment.paymentStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Status do Pagamento</label>
          <Select
            value={appointment.paymentStatus}
            onValueChange={(value: PaymentStatus) => onStatusChange(appointment.id, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pendente">Pendente</SelectItem>
              <SelectItem value="Pago">Pago</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Forma de Pagamento</label>
          <Select
            value={appointment.paymentMethod}
            onValueChange={(value: PaymentMethod) => onMethodChange(appointment.id, value)}
            disabled={!isPaid}
          >
            <SelectTrigger>
              <SelectValue placeholder="Forma de Pgto." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pix">Pix</SelectItem>
              <SelectItem value="Dinheiro">Dinheiro</SelectItem>
              <SelectItem value="Cartão">Cartão</SelectItem>
              <SelectItem value="Nenhum" disabled>Nenhum</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}


export default function ControlePage() {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments.map(appt => {
    const client = mockClients.find(c => c.id === appt.clientId);
    return { ...appt, client: client?.name || 'Cliente desconhecido' };
  }));
  const [selectedClientId, setSelectedClientId] = useState<string | 'all'>('all');
    
  const handlePaymentStatusChange = (id: string, status: PaymentStatus) => {
    setAppointments(prev => prev.map(appt => 
        appt.id === id ? { 
            ...appt, 
            paymentStatus: status,
            paymentMethod: status === 'Pendente' ? 'Nenhum' : (appt.paymentMethod === 'Nenhum' ? 'Pix' : appt.paymentMethod),
        } : appt
    ));
  };
    
  const handlePaymentMethodChange = (id: string, method: PaymentMethod) => {
    setAppointments(prev => prev.map(appt => 
        appt.id === id ? { ...appt, paymentMethod: method } : appt
    ));
  };

  const filteredAppointments = useMemo(() => {
    if (selectedClientId === 'all') {
      return appointments;
    }
    return appointments.filter(appt => appt.clientId === selectedClientId);
  }, [appointments, selectedClientId]);

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Pagamentos</h1>
          <p className="text-muted-foreground">
            Gerencie o status de pagamento dos seus atendimentos.
          </p>
        </div>
        <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Users size={16} />
                Filtrar por Cliente
            </label>
            <Select onValueChange={setSelectedClientId} value={selectedClientId}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um cliente para filtrar" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todos os Clientes</SelectItem>
                    {mockClients.map(client => (
                        <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </header>

      <div className="space-y-4">
        {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appt) => (
              <AppointmentPaymentCard
                key={appt.id} // A key está no componente de topo, como deve ser.
                appointment={appt}
                onStatusChange={handlePaymentStatusChange}
                onMethodChange={handlePaymentMethodChange}
              />
            ))
        ) : (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Nenhum atendimento encontrado para este cliente.</p>
          </div>
        )}
      </div>
    </div>
  );
}
