
export enum OrderStatus {
  PENDING = 'Pendente',
  IN_PROGRESS = 'Em Andamento',
  WAITING_PARTS = 'Aguardando Peças',
  COMPLETED = 'Concluído',
  CANCELED = 'Cancelado'
}

export interface ServiceOrder {
  id: string;
  clientName: string;
  clientPhone: string;
  equipment: string;
  equipmentPhoto?: string; // Base64 string or URL
  serialNumber?: string;
  problemDescription: string;
  aiDiagnosis?: string; // AI generated suggestions
  technicalReport?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  costEstimate?: number;
  partsNeeded?: string;
  totalCost?: number;
  additionalNotes?: string;
}

export interface DashboardStats {
  total: number;
  pending: number;
  completed: number;
  revenue: number;
}
