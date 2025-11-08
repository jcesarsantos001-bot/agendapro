

export type Organization = {
  id: string;
  name: string;
  ownerId: string;
  planId: string;
  trialEndsAt?: string; // ISO Date string
};

export type Plan = {
  id: string;
  name: string;
  price: number;
  appointmentLimit: number;
  clientLimit: number;
  duration: 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual';
};

export type Appointment = {
  id: string;
  date: string; // ISO Date string
  time: string;
  description: string;
  clientId: string;
  serviceId: string;
  organizationId: string;
  employeeId?: string;
  paymentStatus: "Pago" | "Pendente";
  paymentMethod: "Nenhum" | "Pix" | "Dinheiro" | "Cartão";
};

export type Service = {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  organizationId: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  organizationId: string;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  organizationId: string;
  commissionPercentage?: number;
}

export type Transaction = {
    id: string;
    date: string; // ISO 8601 format
    amount: number;
    description: string;
    status: 'received' | 'pending';
};

export type UserProfile = {
    id: string;
    name: string;
    email: string;
    organizationId: string;
    monthlyGoal?: number;
    photoURL?: string;
}

export type FinancialSummary = {
    received: number;
    pending: number;
    total: number;
    commission?: number;
}
