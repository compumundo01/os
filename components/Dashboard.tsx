
import React from 'react';
import { ServiceOrder, OrderStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { ClipboardList, AlertCircle, CheckCircle2, DollarSign, TrendingUp, ChevronRight } from 'lucide-react';

interface DashboardProps {
  orders: ServiceOrder[];
  onNavigateToList: (filter: string) => void;
  onNewOrder: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ orders, onNavigateToList, onNewOrder }) => {
  // Calculate Stats
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === OrderStatus.PENDING || o.status === OrderStatus.IN_PROGRESS).length;
  const completedOrders = orders.filter(o => o.status === OrderStatus.COMPLETED).length;
  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.costEstimate || 0), 0);

  // Data for Charts
  const statusData = [
    { name: 'Pendente', value: orders.filter(o => o.status === OrderStatus.PENDING).length, color: '#f59e0b' }, // Amber-500
    { name: 'Em Andamento', value: orders.filter(o => o.status === OrderStatus.IN_PROGRESS).length, color: '#ea580c' }, // Orange-600
    { name: 'Concluído', value: orders.filter(o => o.status === OrderStatus.COMPLETED).length, color: '#10b981' }, // Emerald-500
    { name: 'Peças', value: orders.filter(o => o.status === OrderStatus.WAITING_PARTS).length, color: '#64748b' }, // Slate-500
  ];

  const StatCard = ({ title, value, icon, colorClass, iconBgClass, onClick }: { title: string, value: string | number, icon: React.ReactNode, colorClass: string, iconBgClass: string, onClick?: () => void }) => (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">{title}</p>
          <h3 className="text-3xl font-black text-zinc-900 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3.5 rounded-xl ${iconBgClass} ${colorClass} shadow-inner bg-opacity-10`}>
          {icon}
        </div>
      </div>
      {/* Decorative element */}
      <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-5 ${iconBgClass}`}></div>
      
      {onClick && (
        <div className="mt-4 flex items-center text-xs font-bold text-zinc-400 group-hover:text-orange-600 transition-colors">
          Ver detalhes <ChevronRight size={14} className="ml-1" />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header Simplificado (Ações movidas para o App Nav) */}
      <div className="flex flex-col justify-start gap-4 pb-2">
        <div>
          <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Visão Geral</h2>
          <p className="text-zinc-500 font-medium mt-1 flex items-center gap-2">
            <TrendingUp size={16} className="text-orange-500"/> 
            Métricas de desempenho em tempo real
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total de OS" 
          value={totalOrders} 
          icon={<ClipboardList size={24} />} 
          colorClass="text-zinc-700"
          iconBgClass="bg-zinc-100"
          onClick={() => onNavigateToList('all')}
        />
        <StatCard 
          title="Pendentes" 
          value={pendingOrders} 
          icon={<AlertCircle size={24} />} 
          colorClass="text-orange-600"
          iconBgClass="bg-orange-100"
          onClick={() => onNavigateToList('active')}
        />
        <StatCard 
          title="Concluídas" 
          value={completedOrders} 
          icon={<CheckCircle2 size={24} />} 
          colorClass="text-emerald-600"
          iconBgClass="bg-emerald-100"
          onClick={() => onNavigateToList(OrderStatus.COMPLETED)}
        />
        <StatCard 
          title="Receita Estimada" 
          value={`R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`} 
          icon={<DollarSign size={24} />} 
          colorClass="text-indigo-600"
          iconBgClass="bg-indigo-100"
          onClick={() => onNavigateToList('all')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-zinc-900">Distribuição de Status</h3>
            <div className="px-3 py-1 bg-zinc-100 rounded-full text-xs font-bold text-zinc-500 uppercase">Tempo Real</div>
          </div>
          <div className="h-80 w-full max-w-2xl mx-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={6}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    padding: '12px'
                  }}
                  itemStyle={{ color: '#18181b', fontWeight: 600, fontSize: '0.9rem' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle"/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
