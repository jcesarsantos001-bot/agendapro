export type Appointment = {
  id: string;
  time: string;
  title: string;
  client: string;
  avatar: string;
  service: string;
  duration: string;
};

export const mockAppointments: Appointment[] = [
  {
    id: "1",
    time: "09:00",
    title: "Reunião de Alinhamento",
    client: "Ana Costa",
    avatar: "https://picsum.photos/seed/101/100/100",
    service: "Consulta Inicial",
    duration: "45 min",
  },
  {
    id: "2",
    time: "10:30",
    title: "Sessão de Terapia",
    client: "Carlos Souza",
    avatar: "https://picsum.photos/seed/102/100/100",
    service: "Terapia de Casal",
    duration: "1h",
  },
  {
    id: "3",
    time: "14:00",
    title: "Consulta de Rotina",
    client: "Beatriz Lima",
    avatar: "https://picsum.photos/seed/103/100/100",
    service: "Acompanhamento",
    duration: "30 min",
  },
  {
    id: "4",
    time: "16:00",
    title: "Primeira Consulta",
    client: "Daniel Alves",
    avatar: "https://picsum.photos/seed/104/100/100",
    service: "Consulta Inicial",
    duration: "1h",
  },
];

export const mockCommunityPosts = [
  {
    id: "post1",
    author: "Dr. Mendes",
    avatarUrl: "https://picsum.photos/seed/doc1/100/100",
    date: "2 dias atrás",
    content: "Lembrete amigável: a saúde mental é tão importante quanto a saúde física. Não hesitem em marcar uma conversa se precisarem. #bemestar",
  },
  {
    id: "post2",
    author: "Clínica Vida Plena",
    avatarUrl: "https://picsum.photos/seed/clinic/100/100",
    date: "1 semana atrás",
    content: "Novos horários disponíveis para a próxima semana! Agende sua consulta de bem-estar e comece a semana com o pé direito.",
  },
];

export const financialStats = {
  revenue: "R$ 8,500.00",
  pending: "R$ 1,200.00",
  goal: "R$ 10,000.00",
  progress: 85,
};

export const monthlyRevenue = [
  { month: "Jan", total: Math.floor(Math.random() * 5000) + 2000 },
  { month: "Fev", total: Math.floor(Math.random() * 5000) + 2000 },
  { month: "Mar", total: Math.floor(Math.random() * 5000) + 2000 },
  { month: "Abr", total: Math.floor(Math.random() * 5000) + 2000 },
  { month: "Mai", total: Math.floor(Math.random() * 5000) + 2000 },
  { month: "Jun", total: 8500 },
];

export const timeSlots = [
  "09:00 - 09:30",
  "09:30 - 10:00",
  "10:00 - 10:30",
  "10:30 - 11:00",
  "11:00 - 11:30",
  "14:00 - 14:30",
  "14:30 - 15:00",
  "15:00 - 15:30",
  "15:30 - 16:00",
  "16:00 - 16:30",
];
