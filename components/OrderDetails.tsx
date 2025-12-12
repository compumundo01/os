
import React, { useState } from 'react';
import { ServiceOrder, OrderStatus } from '../types';
import { generateClientMessage } from '../services/geminiService';
import { X, MessageSquare, Phone, User, Cpu, AlertTriangle, FileText, Share2, Loader2, Copy, Sparkles, AlertCircle, RefreshCw, ClipboardList, Settings, Check, CheckCircle, XCircle, ChevronDown, ChevronUp, StickyNote, Image as ImageIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface OrderDetailsProps {
  order: ServiceOrder;
  onClose: () => void;
  onUpdate: (order: ServiceOrder) => void;
}

interface NotificationState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose, onUpdate }) => {
  const [generatedMsg, setGeneratedMsg] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
  const [additionalNotes, setAdditionalNotes] = useState(order.additionalNotes || '');
  
  // Estados para controle de visibilidade (Accordion)
  const [isAiExpanded, setIsAiExpanded] = useState(true);
  const [isReportExpanded, setIsReportExpanded] = useState(true);
  
  // Estado para notificação visual (Toast)
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    message: '',
    type: 'success'
  });

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type });
    // Auto-hide após 3 segundos
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const handleGenerateMessage = async () => {
    setIsGenerating(true);
    // Cria um objeto temporário com o status ATUAL selecionado no dropdown
    // para que a IA gere a mensagem baseada na intenção do usuário, não no status antigo.
    const orderContext = { ...order, status: newStatus };
    
    const msg = await generateClientMessage(orderContext);
    setGeneratedMsg(msg);
    setIsGenerating(false);
  };

  const copyToClipboard = () => {
    if (generatedMsg) {
      navigator.clipboard.writeText(generatedMsg);
      showNotification('Mensagem copiada para a área de transferência!', 'success');
    }
  };

  const handleSendWhatsApp = () => {
    if (!generatedMsg) return;
    
    // Remove caracteres não numéricos do telefone
    const cleanPhone = order.clientPhone.replace(/\D/g, '');
    
    // Adiciona código do país se não houver (assumindo BR +55 para este exemplo)
    const formattedPhone = cleanPhone.length <= 11 ? `55${cleanPhone}` : cleanPhone;
    
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(generatedMsg)}`;
    window.open(url, '_blank');
  };

  const handleUpdateStatus = () => {
    // Check if status changed OR notes changed
    const hasStatusChanged = newStatus !== order.status;
    const hasNotesChanged = additionalNotes !== (order.additionalNotes || '');

    if (!hasStatusChanged && !hasNotesChanged) {
      showNotification('Nenhuma alteração detectada.', 'error');
      return;
    }

    const now = new Date().toISOString();
    const updatedOrder = {
      ...order,
      status: newStatus,
      additionalNotes: additionalNotes,
      updatedAt: now,
      completedAt: newStatus === OrderStatus.COMPLETED ? (order.completedAt || now) : undefined
    };

    onUpdate(updatedOrder);
    
    showNotification(`Ordem de serviço atualizada com sucesso!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex justify-between items-start bg-zinc-50 sticky top-0 z-10">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <h2 className="text-2xl font-bold text-zinc-800">{order.id}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                order.status === OrderStatus.WAITING_PARTS ? 'bg-orange-100 text-orange-800' : 'bg-zinc-200 text-zinc-800'
              }`}>
                {order.status}
              </span>
            </div>
            <p className="text-zinc-500 text-sm">Criado em {new Date(order.createdAt).toLocaleString('pt-BR')}</p>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-600 bg-white border border-zinc-200 rounded-full hover:bg-zinc-100 transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-y-auto">
          
          {/* Left Column: Details */}
          <div className="space-y-6">
            <section>
              <h3 className="flex items-center text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">
                <User size={16} className="mr-2" /> Cliente
              </h3>
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                <p className="font-semibold text-lg text-zinc-800">{order.clientName}</p>
                <div className="flex items-center text-zinc-600 mt-2">
                  <Phone size={16} className="mr-2" />
                  <span>{order.clientPhone || 'Sem telefone'}</span>
                </div>
              </div>
            </section>

            <section>
              <h3 className="flex items-center text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">
                <Cpu size={16} className="mr-2" /> Equipamento
              </h3>
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                 <p className="font-semibold text-zinc-800">{order.equipment}</p>
                 <p className="text-sm text-zinc-500 mt-1">S/N: {order.serialNumber || 'N/A'}</p>
                 
                 {/* Visualização da Foto */}
                 {order.equipmentPhoto && (
                   <div className="mt-4 mb-2 rounded-lg overflow-hidden border border-zinc-200 bg-white">
                     <div className="text-xs font-bold text-zinc-400 uppercase p-2 bg-zinc-50 border-b border-zinc-200 flex items-center gap-2">
                       <ImageIcon size={12}/> Foto do Equipamento
                     </div>
                     <img 
                       src={order.equipmentPhoto} 
                       alt="Foto do Equipamento" 
                       className="w-full h-48 object-contain bg-black/5"
                     />
                   </div>
                 )}

                 <div className="mt-3 pt-3 border-t border-zinc-200">
                    <p className="text-sm font-medium text-zinc-700 mb-1">Problema Relatado:</p>
                    <p className="text-zinc-600 text-sm">{order.problemDescription}</p>
                 </div>
              </div>
            </section>

             {order.aiDiagnosis && (
              <section className="rounded-xl border border-red-100 overflow-hidden bg-white">
                <button 
                  onClick={() => setIsAiExpanded(!isAiExpanded)}
                  className="w-full flex items-center justify-between p-4 bg-red-50 hover:bg-red-100/80 transition-colors"
                >
                  <h3 className="flex items-center text-sm font-bold text-red-600 uppercase tracking-wider">
                    <Sparkles size={16} className="mr-2" /> Análise IA
                  </h3>
                  {isAiExpanded ? <ChevronUp size={18} className="text-red-400"/> : <ChevronDown size={18} className="text-red-400"/>}
                </button>
                
                {isAiExpanded && (
                  <div className="p-4 bg-red-50/30 text-sm text-zinc-700 prose prose-sm prose-red max-w-none border-t border-red-100 animate-fade-in">
                    <ReactMarkdown>{order.aiDiagnosis}</ReactMarkdown>
                  </div>
                )}
              </section>
            )}

            {order.technicalReport && (
              <section className="rounded-xl border border-zinc-200 overflow-hidden bg-white">
                <button 
                  onClick={() => setIsReportExpanded(!isReportExpanded)}
                  className="w-full flex items-center justify-between p-4 bg-zinc-100 hover:bg-zinc-200/80 transition-colors"
                >
                  <h3 className="flex items-center text-sm font-bold text-zinc-600 uppercase tracking-wider">
                    <ClipboardList size={16} className="mr-2" /> Relatório Técnico
                  </h3>
                  {isReportExpanded ? <ChevronUp size={18} className="text-zinc-500"/> : <ChevronDown size={18} className="text-zinc-500"/>}
                </button>
                
                {isReportExpanded && (
                  <div className="p-4 text-zinc-700 whitespace-pre-wrap leading-relaxed text-sm border-t border-zinc-200 animate-fade-in">
                    {order.technicalReport}
                  </div>
                )}
              </section>
            )}

            {order.status === OrderStatus.WAITING_PARTS && order.partsNeeded && (
              <section>
                <h3 className="flex items-center text-sm font-bold text-orange-500 uppercase tracking-wider mb-4">
                  <AlertCircle size={16} className="mr-2" /> Aguardando Peças
                </h3>
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-zinc-800">
                  <p className="font-medium text-sm text-orange-800 mb-1">Peças Necessárias:</p>
                  <p className="text-sm">{order.partsNeeded}</p>
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Actions & Communication */}
          <div className="space-y-8">
            
            {/* Status Management Section */}
            <section className="bg-zinc-50 rounded-xl p-6 border border-zinc-200">
              <h3 className="flex items-center text-sm font-bold text-zinc-600 uppercase tracking-wider mb-4">
                <Settings size={16} className="mr-2" /> Gerenciar Status
              </h3>
              <div className="flex flex-col space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500">Situação Atual</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none bg-white text-zinc-700"
                  >
                    {Object.values(OrderStatus).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Campo de Observações Adicionais - Visível apenas se Status for Concluído */}
                {newStatus === OrderStatus.COMPLETED && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="flex items-center gap-2 text-xs font-semibold text-zinc-500 uppercase">
                      <StickyNote size={12} /> Observações Adicionais
                    </label>
                    <textarea
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white text-sm text-zinc-700 resize-none"
                      placeholder="Adicione notas extras, observações sobre a entrega ou detalhes importantes..."
                    />
                  </div>
                )}

                <button
                  onClick={handleUpdateStatus}
                  className="w-full flex items-center justify-center px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-900 transition-colors font-medium text-sm mt-2"
                >
                  <Check size={16} className="mr-2" /> Salvar Alterações
                </button>
              </div>
            </section>

             <section>
              <h3 className="flex items-center text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">
                <FileText size={16} className="mr-2" /> Detalhes Financeiros
              </h3>
              <div className="flex items-center justify-between bg-green-50 p-6 rounded-xl border border-green-100">
                <div>
                   <p className="text-sm text-green-700 font-medium">Orçamento Estimado</p>
                   <p className="text-3xl font-bold text-green-800">R$ {order.costEstimate ? order.costEstimate.toFixed(2) : '0,00'}</p>
                </div>
                <div className="bg-green-200 p-3 rounded-full text-green-800">
                  <AlertTriangle size={24} /> 
                </div>
              </div>
            </section>

            <section className="bg-orange-50/50 rounded-xl p-6 border border-orange-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="flex items-center text-sm font-bold text-orange-800 uppercase tracking-wider">
                  <MessageSquare size={16} className="mr-2" /> Comunicação
                </h3>
                <button 
                  onClick={handleGenerateMessage}
                  disabled={isGenerating}
                  className="text-xs bg-white text-orange-600 px-3 py-1.5 rounded-full border border-orange-200 hover:bg-orange-50 font-medium transition-colors flex items-center hover:shadow-sm"
                >
                   {isGenerating ? <Loader2 size={12} className="animate-spin mr-1"/> : (generatedMsg ? <RefreshCw size={12} className="mr-1"/> : <Sparkles size={12} className="mr-1"/>)}
                   {generatedMsg ? 'Regenerar' : 'Gerar Mensagem'}
                </button>
              </div>
              
              {!generatedMsg ? (
                <div className="text-center py-8 px-4 border-2 border-dashed border-orange-200 rounded-lg">
                  <Sparkles className="mx-auto text-orange-300 mb-2" size={32} />
                  <p className="text-sm text-orange-600 font-medium mb-1">Assistente de Comunicação</p>
                  <p className="text-xs text-zinc-500 mb-4">
                    Use a IA para criar uma mensagem personalizada de atualização para o cliente baseada no status atual.
                  </p>
                  <button 
                    onClick={handleGenerateMessage}
                    disabled={isGenerating}
                    className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
                  >
                    {isGenerating ? <Loader2 size={16} className="animate-spin mr-2"/> : <Sparkles size={16} className="mr-2"/>}
                    Gerar Mensagem Agora
                  </button>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <div className="bg-white p-4 rounded-lg border border-orange-200 shadow-sm mb-4 relative group">
                     <p className="text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed">{generatedMsg}</p>
                     <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={copyToClipboard} className="p-1.5 bg-zinc-100 text-zinc-500 hover:text-orange-600 rounded-md transition-colors" title="Copiar">
                          <Copy size={14} />
                        </button>
                     </div>
                  </div>
                  
                  <button 
                     onClick={handleSendWhatsApp}
                     className="w-full flex items-center justify-center px-4 py-3 bg-[#25D366] text-white rounded-lg font-bold hover:bg-[#128C7E] transition-colors shadow-sm"
                  >
                    <Share2 size={18} className="mr-2" /> Enviar no WhatsApp
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Toast Notification */}
        {notification.show && (
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in">
            <div className={`flex items-center px-4 py-3 rounded-lg shadow-lg border ${
              notification.type === 'success' 
                ? 'bg-green-600 text-white border-green-700' 
                : 'bg-red-600 text-white border-red-700'
            }`}>
              {notification.type === 'success' ? <CheckCircle size={20} className="mr-2"/> : <XCircle size={20} className="mr-2"/>}
              <span className="font-medium text-sm">{notification.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
