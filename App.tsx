
import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import OrderList from './components/OrderList';
import OrderForm from './components/OrderForm';
import OrderDetails from './components/OrderDetails';
import CalendarView from './components/CalendarView';
import { ServiceOrder, OrderStatus } from './types';
import { LayoutDashboard, PlusCircle, List, Calendar, Wrench } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [orderToEdit, setOrderToEdit] = useState<ServiceOrder | null>(null);
  const [listFilter, setListFilter] = useState('all');

  // Mock Data
  const [orders, setOrders] = useState<ServiceOrder[]>([
    {
      id: 'OS-1024',
      clientName: 'Roberto Almeida',
      clientPhone: '11 99999-8888',
      equipment: 'MacBook Pro M1',
      equipmentPhoto: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?auto=format&fit=crop&q=80&w=400',
      problemDescription: 'Tela piscando intermitentemente e esquentando muito.',
      status: OrderStatus.IN_PROGRESS,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date().toISOString(),
      costEstimate: 2500.00
    },
    {
      id: 'OS-1025',
      clientName: 'Ana Souza',
      clientPhone: '11 97777-6666',
      equipment: 'iPhone 13',
      equipmentPhoto: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=400',
      problemDescription: 'Bateria não carrega acima de 80%.',
      status: OrderStatus.PENDING,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'OS-1023',
      clientName: 'Transportadora Veloz',
      clientPhone: '11 3333-2222',
      equipment: 'Impressora Térmica Zebra',
      problemDescription: 'Falha na impressão de etiquetas, papel enroscando.',
      status: OrderStatus.COMPLETED,
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      costEstimate: 450.00,
      technicalReport: 'Substituição do rolete de borracha e limpeza dos sensores.'
    }
  ]);

  // Handlers
  const handleSaveOrder = (order: ServiceOrder) => {
    if (orderToEdit) {
      setOrders(prev => prev.map(o => o.id === order.id ? order : o));
    } else {
      setOrders(prev => [order, ...prev]);
    }
    setOrderToEdit(null);
    setCurrentView('list-orders');
  };

  const handleDeleteOrder = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta OS?')) {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };

  const handleEditOrder = (order: ServiceOrder) => {
    setOrderToEdit(order);
    setCurrentView('new-order');
  };

  const handleViewOrder = (order: ServiceOrder) => {
    setSelectedOrder(order);
  };

  const handleUpdateOrder = (updatedOrder: ServiceOrder) => {
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    
    // Atualiza o pedido selecionado se ele estiver aberto no modal
    if (selectedOrder && selectedOrder.id === updatedOrder.id) {
      setSelectedOrder(updatedOrder);
    }
  };

  const handleNavigateToList = (filter: string) => {
    setListFilter(filter);
    setCurrentView('list-orders');
  };

  // View Routing
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            orders={orders} 
            onNavigateToList={handleNavigateToList} 
            onNewOrder={() => {
              setOrderToEdit(null);
              setCurrentView('new-order');
            }}
          />
        );
      case 'new-order':
        return (
          <OrderForm 
            onSave={handleSaveOrder} 
            onCancel={() => {
              setOrderToEdit(null);
              setCurrentView('list-orders');
            }} 
            existingOrder={orderToEdit}
            orders={orders} // Passando a lista de ordens para calcular o próximo ID
          />
        );
      case 'list-orders':
        return (
          <OrderList 
            orders={orders} 
            onEdit={handleEditOrder} 
            onDelete={handleDeleteOrder} 
            onUpdateOrder={handleUpdateOrder}
            initialFilter={listFilter}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            orders={orders}
            onViewOrder={handleViewOrder}
          />
        );
      default:
        return (
          <Dashboard 
            orders={orders} 
            onNavigateToList={handleNavigateToList}
            onNewOrder={() => {
              setOrderToEdit(null);
              setCurrentView('new-order');
            }}
          />
        );
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={24} /> },
    { id: 'new-order', label: 'Nova OS', icon: <PlusCircle size={24} /> },
    { id: 'list-orders', label: 'Lista de OS', icon: <List size={24} /> },
    { id: 'calendar', label: 'Calendário', icon: <Calendar size={24} /> },
  ];

  return (
    <div className="min-h-screen bg-[#f4f4f5] font-sans text-zinc-900 flex flex-col">
      
      {/* Top Navigation Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Logo Area */}
            <div className="flex items-center space-x-3 mb-2 md:mb-0">
              <div className="bg-gradient-to-br from-orange-500 to-red-600 p-2.5 rounded-xl shadow-lg shadow-orange-900/20">
                <Wrench size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-zinc-900 leading-none">ServicePro</h1>
                <span className="text-[10px] font-bold text-orange-600 tracking-[0.2em] uppercase mt-0.5 block">Inteligência</span>
              </div>
            </div>

            {/* Square Menu Buttons */}
            <div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 transition-all duration-300 flex-shrink-0 group ${
                    currentView === item.id
                      ? 'bg-orange-50 border-orange-500 shadow-md transform -translate-y-1'
                      : 'bg-white border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <div className={`mb-2 transition-colors duration-300 ${
                    currentView === item.id ? 'text-orange-600' : 'text-zinc-400 group-hover:text-zinc-600'
                  }`}>
                    {item.icon}
                  </div>
                  <span className={`text-xs font-bold transition-colors duration-300 ${
                    currentView === item.id ? 'text-orange-700' : 'text-zinc-500 group-hover:text-zinc-700'
                  }`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 animate-fade-in">
        {renderContent()}
      </main>

      {/* Detail Modal */}
      {selectedOrder && (
        <OrderDetails 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
          onUpdate={handleUpdateOrder}
        />
      )}
    </div>
  );
};

export default App;
