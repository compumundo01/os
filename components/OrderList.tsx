
import React, { useState, useEffect } from 'react';
import { ServiceOrder, OrderStatus } from '../types';
import { Search, Filter, Edit2, Trash2, Eye, Printer, Download, Image as ImageIcon, FileText, MessageCircle } from 'lucide-react';
import OrderDetails from './OrderDetails';

interface OrderListProps {
  orders: ServiceOrder[];
  onEdit: (order: ServiceOrder) => void;
  onDelete: (id: string) => void;
  onUpdateOrder: (order: ServiceOrder) => void;
  initialFilter?: string;
}

const OrderList: React.FC<OrderListProps> = ({ orders, onEdit, onDelete, onUpdateOrder, initialFilter = 'all' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialFilter);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);

  // Sync internal filter state when initialFilter prop changes (e.g. from Dashboard navigation)
  useEffect(() => {
    setStatusFilter(initialFilter);
  }, [initialFilter]);

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const filteredOrders = orders.filter(order => {
    const term = debouncedSearchTerm.toLowerCase();
    const matchesSearch = 
      order.clientName.toLowerCase().includes(term) ||
      order.equipment.toLowerCase().includes(term) ||
      (order.serialNumber && order.serialNumber.toLowerCase().includes(term)) ||
      order.id.toLowerCase().includes(term);
    
    let matchesStatus = false;
    if (statusFilter === 'all') {
      matchesStatus = true;
    } else if (statusFilter === 'active') {
      matchesStatus = order.status === OrderStatus.PENDING || order.status === OrderStatus.IN_PROGRESS;
    } else {
      matchesStatus = order.status === statusFilter;
    }

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: OrderStatus) => {
    // Cores fortes e sólidas para design moderno conforme solicitado
    switch (status) {
      case OrderStatus.PENDING: 
        // Amarelo (Usando Amber para melhor contraste com texto branco)
        return 'bg-amber-500 text-white border-2 border-amber-600 shadow-sm';
      case OrderStatus.IN_PROGRESS: 
        // Azul
        return 'bg-blue-600 text-white border-2 border-blue-700 shadow-sm';
      case OrderStatus.COMPLETED: 
        // Verde
        return 'bg-green-600 text-white border-2 border-green-700 shadow-sm';
      case OrderStatus.CANCELED: 
        // Vermelho
        return 'bg-red-600 text-white border-2 border-red-700 shadow-sm';
      case OrderStatus.WAITING_PARTS: 
        // Laranja (Para diferenciar do pendente e em andamento)
        return 'bg-orange-500 text-white border-2 border-orange-600 shadow-sm';
      default: 
        return 'bg-gray-500 text-white';
    }
  };

  const handlePrint = (order: ServiceOrder) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Logo laranja para impressão também
    const logoHtml = `<div class="flex items-center gap-2 mb-4"><div class="bg-orange-600 p-2 rounded-lg w-fit"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></div><h1 class="text-2xl font-bold text-zinc-900">ServicePro AI</h1></div>`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Imprimir ${order.id}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              @page { margin: 1cm; size: A4; }
            }
          </style>
        </head>
        <body class="bg-white p-8 font-sans text-zinc-800 max-w-3xl mx-auto">
          <!-- Header -->
           <div class="border-b-4 border-zinc-900 pb-6 mb-8 flex justify-between items-start">
            <div>
              ${logoHtml}
              <p class="text-zinc-500 text-sm">Assistência Técnica Especializada</p>
            </div>
            <div class="text-right">
              <h2 class="text-4xl font-black text-zinc-900">${order.id}</h2>
              <p class="text-zinc-500 text-sm mt-1">Data: ${new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
              <div class="mt-2 inline-block px-3 py-1 rounded bg-zinc-100 text-zinc-900 text-xs font-bold uppercase border border-zinc-300">
                ${order.status}
              </div>
            </div>
          </div>
          
           <!-- Info Grid -->
          <div class="grid grid-cols-2 gap-8 mb-8">
            <div class="bg-zinc-50 p-6 rounded-lg border border-zinc-200">
              <h3 class="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 border-b border-zinc-200 pb-2">Cliente</h3>
              <p class="font-bold text-xl text-zinc-900">${order.clientName}</p>
              <p class="text-zinc-600 mt-1">${order.clientPhone}</p>
            </div>
            
            <div class="bg-zinc-50 p-6 rounded-lg border border-zinc-200">
              <h3 class="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 border-b border-zinc-200 pb-2">Equipamento</h3>
              <p class="font-bold text-xl text-zinc-900">${order.equipment}</p>
              <p class="text-zinc-600 mt-1">Serial: <span class="font-mono bg-white px-2 py-0.5 rounded border border-zinc-200 font-bold">${order.serialNumber || 'N/A'}</span></p>
            </div>
          </div>

           ${order.equipmentPhoto ? `
            <div class="mb-8">
               <h3 class="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-2">Registro Fotográfico</h3>
               <div class="p-2 border border-zinc-200 rounded-lg inline-block">
                 <img src="${order.equipmentPhoto}" class="h-48 object-contain rounded" />
               </div>
            </div>
           ` : ''}

           <div class="mb-8">
            <h3 class="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-2">Descrição do Problema</h3>
            <div class="p-6 border-l-4 border-orange-500 bg-orange-50/50 text-zinc-800 text-sm leading-relaxed">
              ${order.problemDescription}
            </div>
          </div>

           ${order.technicalReport ? `
            <div class="mb-8">
              <h3 class="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-2">Laudo Técnico</h3>
              <div class="p-6 border-l-4 border-zinc-500 bg-zinc-50 text-zinc-800 text-sm whitespace-pre-wrap leading-relaxed">
                ${order.technicalReport}
              </div>
            </div>
          ` : ''}

           <div class="flex justify-end mb-12">
            <div class="w-1/2 bg-zinc-900 text-white p-6 rounded-lg">
              <div class="flex justify-between py-2 border-b border-zinc-700 text-zinc-400 text-sm">
                <span>Orçamento Inicial</span>
                <span>R$ ${order.costEstimate ? order.costEstimate.toFixed(2) : '0,00'}</span>
              </div>
              <div class="flex justify-between pt-4 text-2xl font-bold">
                <span>Total Final</span>
                <span>R$ ${order.totalCost ? order.totalCost.toFixed(2) : (order.costEstimate ? order.costEstimate.toFixed(2) : '0,00')}</span>
              </div>
            </div>
          </div>

           <div class="grid grid-cols-2 gap-12 mt-24">
            <div class="text-center">
              <div class="border-t-2 border-zinc-300 pt-4">
                <p class="font-bold text-zinc-900">Técnico Responsável</p>
              </div>
            </div>
            <div class="text-center">
              <div class="border-t-2 border-zinc-300 pt-4">
                <p class="font-bold text-zinc-900">${order.clientName}</p>
              </div>
            </div>
          </div>

          <script>
            setTimeout(() => {
              window.print();
            }, 800);
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleExportCSV = () => {
    const headers = ['Nº OS', 'Cliente', 'Telefone', 'Equipamento', 'Nº Série', 'Status', 'Data Abertura', 'Valor (R$)'];
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map(order => {
        const cost = order.totalCost 
          ? order.totalCost.toFixed(2) 
          : (order.costEstimate ? order.costEstimate.toFixed(2) : '0.00');
        const escape = (text: string | undefined) => `"${(text || '').replace(/"/g, '""')}"`;
        return [
          order.id,
          escape(order.clientName),
          escape(order.clientPhone),
          escape(order.equipment),
          escape(order.serialNumber),
          escape(order.status),
          new Date(order.createdAt).toLocaleDateString('pt-BR'),
          cost
        ].join(',');
      })
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ordens_servico_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleWhatsApp = (order: ServiceOrder) => {
    const phone = order.clientPhone.replace(/\D/g, '');
    const validPhone = phone.length <= 11 ? `55${phone}` : phone;
    
    // Calcula valor para exibir (Final ou Estimado)
    const costValue = order.totalCost || order.costEstimate;
    const costText = costValue ? `\n💰 *Valor:* R$ ${costValue.toFixed(2)}` : '';
    const serialText = order.serialNumber ? `\n🔢 *Serial:* ${order.serialNumber}` : '';

    // Mensagem formatada incluindo dados do cliente
    const message = `Olá *${order.clientName}*, aqui é da Assistência Técnica.\n\n` +
      `📋 *Detalhes da Ordem de Serviço*\n` +
      `🆔 *OS:* ${order.id}\n` +
      `👤 *Cliente:* ${order.clientName}\n` +
      `📞 *Contato:* ${order.clientPhone}\n` +
      `💻 *Equipamento:* ${order.equipment}${serialText}\n` +
      `⚠️ *Problema:* ${order.problemDescription}\n` +
      `📊 *Status:* ${order.status}${costText}\n\n` +
      `Qualquer dúvida, responda esta mensagem!`;

    window.open(`https://wa.me/${validPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg border border-zinc-200 animate-fade-in overflow-hidden">
        {/* Filters Header */}
        <div className="p-6 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
          <h2 className="text-2xl font-bold text-zinc-900">Ordens de Serviço</h2>
          
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-600" size={18} />
              <input
                type="text"
                placeholder="Buscar cliente, OS, Serial..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 border-2 border-orange-100 bg-orange-50/50 text-zinc-900 placeholder-zinc-400 rounded-xl focus:ring-0 focus:border-orange-500 outline-none w-full md:w-64 transition-all font-medium"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={18} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2.5 border-2 border-zinc-200 rounded-xl focus:border-orange-500 outline-none appearance-none bg-white w-full md:w-64 text-zinc-700 font-medium"
              >
                <option value="all">Todos os Status</option>
                <option value="active">Pendentes e Em Andamento</option>
                {Object.values(OrderStatus).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center px-4 py-2.5 bg-zinc-100 border-2 border-zinc-200 text-zinc-700 rounded-xl hover:bg-zinc-200 hover:text-zinc-900 transition-colors font-bold shadow-sm ml-auto md:ml-0"
            >
              <Download size={18} className="md:mr-2" />
              <span className="hidden md:inline">CSV</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold rounded-tl-lg">Nº OS</th>
                <th className="px-6 py-4 font-bold">Cliente</th>
                <th className="px-6 py-4 font-bold">Equipamento</th>
                <th className="px-6 py-4 font-bold">Nº Série</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Foto</th>
                <th className="px-6 py-4 font-bold">Data</th>
                <th className="px-6 py-4 font-bold text-right rounded-tr-lg">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-orange-50 transition-colors group">
                  <td className="px-6 py-5 font-mono text-sm font-bold text-zinc-600">{order.id}</td>
                  <td className="px-6 py-5 font-bold text-zinc-900">{order.clientName}</td>
                  <td className="px-6 py-5 text-zinc-600 font-medium">{order.equipment}</td>
                  <td className="px-6 py-5 text-zinc-500 text-sm font-mono">{order.serialNumber || '-'}</td>
                  <td className="px-6 py-5">
                    <span className={`inline-block whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wide shadow-sm ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    {order.equipmentPhoto ? (
                        <div className="w-12 h-12 rounded-lg border border-zinc-200 overflow-hidden bg-white shadow-sm hover:scale-150 transition-transform origin-center relative z-0 hover:z-10">
                            <img src={order.equipmentPhoto} alt="Equip." className="w-full h-full object-cover" />
                        </div>
                    ) : (
                        <div className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center border border-zinc-200 text-zinc-300">
                            <ImageIcon size={20} />
                        </div>
                    )}
                  </td>
                  <td className="px-6 py-5 text-sm text-zinc-500 font-medium">
                    {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={() => handleWhatsApp(order)} className="p-2 text-zinc-400 hover:text-green-600 hover:bg-green-100 rounded-lg transition-all" title="Enviar no WhatsApp">
                        <MessageCircle size={18} />
                      </button>
                      <button onClick={() => handlePrint(order)} className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-all" title="Gerar PDF / Imprimir">
                        <FileText size={18} />
                      </button>
                      <button onClick={() => setSelectedOrder(order)} className="p-2 text-zinc-400 hover:text-orange-600 hover:bg-orange-100 rounded-lg transition-all" title="Ver Detalhes">
                        <Eye size={18} />
                      </button>
                      <button onClick={() => onEdit(order)} className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-all" title="Editar">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => onDelete(order.id)} className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-all" title="Excluir">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center">
                        <Search size={48} className="mb-4 opacity-20"/>
                        <p className="font-medium">Nenhuma ordem de serviço encontrada.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes integrado na Lista */}
      {selectedOrder && (
        <OrderDetails 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
          onUpdate={onUpdateOrder}
        />
      )}
    </>
  );
};

export default OrderList;
