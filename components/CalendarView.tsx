
import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { ServiceOrder, OrderStatus } from '../types';

// Configurar moment para português (opcional, mas recomendado)
moment.locale('pt-br');
const localizer = momentLocalizer(moment);

interface CalendarViewProps {
  orders: ServiceOrder[];
  onViewOrder: (order: ServiceOrder) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ orders, onViewOrder }) => {
  
  const events = orders.map(order => {
    const start = new Date(order.createdAt);
    let end: Date;

    // Lógica para data de término:
    // 1. Se estiver CONCLUÍDO e tiver data de conclusão, o evento vai da criação até a conclusão.
    // 2. Caso contrário (Pendente/Em andamento), mostra um bloco de 2 horas a partir da criação para marcar o início.
    if (order.status === OrderStatus.COMPLETED && order.completedAt) {
      end = new Date(order.completedAt);
    } else {
      end = new Date(start.getTime() + (2 * 60 * 60 * 1000)); // 2 horas padrão
    }
    
    // Validação de segurança: Se por erro de cadastro a data fim for anterior ou igual ao início,
    // força um bloco mínimo de 1 hora para o evento não ficar invisível.
    if (end <= start) {
        end = new Date(start.getTime() + (60 * 60 * 1000));
    }

    return {
      id: order.id,
      title: `${order.clientName} - ${order.equipment}`,
      start: start,
      end: end,
      resource: order,
      status: order.status
    };
  });

  const eventPropGetter = (event: any) => {
    let backgroundColor = '#94a3b8'; // default gray

    switch (event.status) {
      case OrderStatus.PENDING:
        backgroundColor = '#fbbf24'; // yellow-400
        break;
      case OrderStatus.IN_PROGRESS:
        backgroundColor = '#3b82f6'; // blue-500
        break;
      case OrderStatus.WAITING_PARTS:
        backgroundColor = '#f97316'; // orange-500
        break;
      case OrderStatus.COMPLETED:
        backgroundColor = '#10b981'; // green-500
        break;
      case OrderStatus.CANCELED:
        backgroundColor = '#ef4444'; // red-500
        break;
    }

    return {
      style: {
        backgroundColor,
        color: event.status === OrderStatus.PENDING ? '#451a03' : 'white',
        borderRadius: '6px',
        border: 'none'
      }
    };
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[calc(100vh-140px)] flex flex-col animate-fade-in">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Calendário de Serviços</h2>
        <div className="flex gap-2 text-sm flex-wrap">
             <div className="flex items-center mr-2"><span className="w-3 h-3 rounded-full bg-yellow-400 mr-1"></span> Pendente</div>
             <div className="flex items-center mr-2"><span className="w-3 h-3 rounded-full bg-blue-500 mr-1"></span> Em Andamento</div>
             <div className="flex items-center mr-2"><span className="w-3 h-3 rounded-full bg-orange-500 mr-1"></span> Aguard. Peças</div>
             <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-500 mr-1"></span> Concluído</div>
        </div>
      </div>
      
      <div className="p-4 flex-1">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventPropGetter}
          onSelectEvent={(event) => onViewOrder(event.resource)}
          messages={{
            next: "Próximo",
            previous: "Anterior",
            today: "Hoje",
            month: "Mês",
            week: "Semana",
            day: "Dia",
            agenda: "Agenda",
            date: "Data",
            time: "Hora",
            event: "Evento",
            noEventsInRange: "Não há eventos neste período."
          }}
        />
      </div>
    </div>
  );
};

export default CalendarView;
