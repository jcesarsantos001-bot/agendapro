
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
import { mockAppointments } from '@/lib/placeholder-data';
import type { Appointment } from "@/lib/placeholder-data";
import { Calendar } from '@/components/ui/calendar';
import { formatISO } from 'date-fns';

type PaymentStatus = "Pago" | "Pendente";
type PaymentMethod = "Nenhum" | "Pix" | "Dinheiro" | "Cartão";

export default function ControlePage() {
    const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
    
    const handlePaymentStatusChange = (id: string, status: PaymentStatus) => {
        setAppointments(prev => prev.map(appt => 
            appt.id === id ? { 
                ...appt, 
                paymentStatus: status,
                paymentMethod: status === 'Pendente' ? 'Nenhum' : appt.paymentMethod === 'Nenhum' ? 'Pix' : appt.paymentMethod,
            } : appt
        ));
    };
    
    const handlePaymentMethodChange = (id: string, method: PaymentMethod) => {
        setAppointments(prev => prev.map(appt => 
            appt.id === id ? { ...appt, paymentMethod: method } : appt
        ));
    };

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Controle de Pagamentos</h1>
        <p className="text-muted-foreground">
          Gerencie o status de pagamento dos seus atendimentos.
        </p>
      </header>

      <div className="space-y-4">
        {appointments.length > 0 ? (
            appointments.map((appt) => (
                <Card key={appt.id}>
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-base">{appt.client}</CardTitle>
                                <p className="text-sm text-muted-foreground">{appt.service}</p>
                            </div>
                            <Badge variant={appt.paymentStatus === 'Pago' ? 'default' : 'destructive'} className={cn(
                                appt.paymentStatus === 'Pago' ? 'bg-green-500/20 text-green-700 border-green-500/30' : 'bg-red-500/10 text-red-700 border-red-500/20'
                            )}>
                                {appt.paymentStatus}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Status do Pagamento</label>
                            <Select
                                value={appt.paymentStatus}
                                onValueChange={(value: PaymentStatus) => handlePaymentStatusChange(appt.id, value)}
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

                       {appt.paymentStatus === 'Pago' && (
                         <div key={`${appt.id}-payment-method`} className="flex-1 space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Forma de Pagamento</label>
                            <Select
                                value={appt.paymentMethod}
                                onValueChange={(value: PaymentMethod) => handlePaymentMethodChange(appt.id, value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Forma de Pgto." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Pix">Pix</SelectItem>
                                    <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                                    <SelectItem value="Cartão">Cartão</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                       )}
                    </CardContent>
                </Card>
            ))
        ) : (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Nenhum atendimento encontrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
