
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { mockAppointments, mockClients } from '@/lib/placeholder-data';
import type { Appointment as AppointmentType } from "@/lib/placeholder-data";

// Enriched appointment type
type EnrichedAppointment = AppointmentType & { client?: string };

// Prepare the data synchronously outside the component.
// This avoids the useEffect and the double render that was causing the issue.
const allAppointments: EnrichedAppointment[] = mockAppointments.map(appt => {
    const client = mockClients.find(c => c.id === appt.clientId);
    return { ...appt, client: client?.name || 'Cliente desconhecido' };
});

export default function ControlePage() {
  // The component now directly renders the pre-processed data.
  // There is no state management here, making the component stable.
  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Pagamentos</h1>
          <p className="text-muted-foreground">
            Gerencie o status de pagamento dos seus atendimentos.
          </p>
        </div>
      </header>

      <div className="space-y-4">
        {allAppointments.length > 0 ? (
            allAppointments.map((appt) => {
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
                    <CardContent className="flex items-center gap-4 text-sm">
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
            <p className="text-muted-foreground">Nenhum atendimento encontrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
