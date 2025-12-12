
import React, { useState, useEffect } from 'react';
import { ServiceOrder, OrderStatus } from '../types';
import { generateTechnicalDiagnosis, generateFinalTechnicalReport } from '../services/geminiService';
import { 
  Wand2, Save, X, Loader2, Sparkles, AlertCircle, CheckCircle, 
  User, Laptop, Smartphone, FileText, Tag, DollarSign, XCircle, Calendar as CalendarIcon, Plus, Camera, Image as ImageIcon, Trash2, ClipboardList
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface OrderFormProps {
  onSave: (order: ServiceOrder) => void;
  onCancel: () => void;
  existingOrder?: ServiceOrder | null;
  orders?: ServiceOrder[]; // Recebe a lista de ordens existentes para calcular o próximo número
}

// Mock de Clientes
const MOCK_CLIENTS = [
  { id: '1', name: 'Roberto Almeida', phone: '(11) 99999-8888' },
  { id: '2', name: 'Ana Souza', phone: '(11) 97777-6666' },
  { id: '3', name: 'Transportadora Veloz', phone: '(11) 3333-2222' },
  { id: '4', name: 'Tech Solutions Ltda', phone: '(11) 3030-4040' },
  { id: '5', name: 'Maria Fernandes', phone: '(21) 98888-1234' }
];

const COMMON_PARTS = [
  "SSD 240GB", "SSD 480GB", "SSD 1TB NVMe",
  "Memória RAM 4GB DDR4", "Memória RAM 8GB DDR4", "Memória RAM 16GB",
  "Tela LCD/LED", "Bateria", "Teclado", "Fonte de Alimentação",
  "Cooler/Fan", "Pasta Térmica", "Carcaça Superior", "Dobradiça",
  "Conector de Carga", "Placa Mãe"
];

interface NotificationState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

const OrderForm: React.FC<OrderFormProps> = ({ onSave, onCancel, existingOrder, orders = [] }) => {
  const [formData, setFormData] = useState<Partial<ServiceOrder>>(
    existingOrder || {
      status: OrderStatus.PENDING,
      createdAt: new Date().toISOString(),
    }
  );
  
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({ show: false, message: '', type: 'success' });
  
  // Estado para armazenar o ID previsto (apenas visualização)
  const [predictedId, setPredictedId] = useState<string>('');

  useEffect(() => {
    if (!existingOrder) {
      // Calcular o próximo ID para exibição no cabeçalho
      const calculatedId = generateNextSequentialId();
      setPredictedId(calculatedId);
    }
  }, [existingOrder, orders]);

  // Função auxiliar para calcular o próximo ID sequencial
  const generateNextSequentialId = () => {
    if (orders.length === 0) return 'OS-1001';

    // Extrai apenas os números dos IDs existentes (ex: 'OS-1024' -> 1024)
    const existingIds = orders.map(o => {
      const num = parseInt(o.id.replace(/\D/g, ''), 10);
      return isNaN(num) ? 0 : num;
    });

    // Encontra o maior número
    const maxId = Math.max(...existingIds);
    
    // Se por algum motivo o maxId for 0 ou muito baixo, garante um mínimo de 1000
    const nextNum = maxId < 1000 ? 1000 : maxId + 1;
    
    return `OS-${nextNum}`;
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'status' && value === OrderStatus.COMPLETED) {
      const dateStr = new Date().toLocaleDateString('pt-BR');
      alert(`Status alterado para Concluído.\nA data de conclusão foi definida automaticamente para hoje: ${dateStr}`);
    }
  };

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const clientId = e.target.value;
    if (!clientId) return;
    const selectedClient = MOCK_CLIENTS.find(c => c.id === clientId);
    if (selectedClient) {
      setFormData(prev => ({ ...prev, clientName: selectedClient.name, clientPhone: selectedClient.phone }));
    }
  };

  const handleAddPart = (partName: string) => {
    const currentParts = formData.partsNeeded || '';
    const separator = currentParts.trim().length > 0 ? ', ' : '';
    setFormData(prev => ({ ...prev, partsNeeded: currentParts + separator + partName }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, equipmentPhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData(prev => ({ ...prev, equipmentPhoto: undefined }));
  };

  useEffect(() => {
    if (formData.status === OrderStatus.COMPLETED && !formData.completedAt) {
      setFormData(prev => ({ ...prev, completedAt: new Date().toISOString() }));
    }
  }, [formData.status]);

  const handleAIDiagnosis = async () => {
    if (!formData.equipment || !formData.problemDescription) {
      alert("Por favor, preencha o equipamento e o problema para usar a IA.");
      return;
    }
    setIsDiagnosing(true);
    const diagnosis = await generateTechnicalDiagnosis(formData.equipment, formData.problemDescription);
    setAiSuggestion(diagnosis);
    setFormData(prev => ({ ...prev, aiDiagnosis: diagnosis }));
    setIsDiagnosing(false);
  };

  const handleGenerateReport = async () => {
    if (!formData.equipment || !formData.problemDescription) {
      alert("Preencha os dados básicos do equipamento para gerar o relatório.");
      return;
    }
    setIsGeneratingReport(true);
    const report = await generateFinalTechnicalReport(formData);
    setFormData(prev => ({ ...prev, technicalReport: report }));
    setIsGeneratingReport(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (formData.clientName && formData.equipment && formData.problemDescription) {
      const isNewOrder = !existingOrder;
      
      // GERAÇÃO DE ID SEQUENCIAL
      // Se for nova ordem, calcula. Se for edição, mantém o ID original.
      const orderId = isNewOrder ? generateNextSequentialId() : formData.id!;
      
      const orderToSave = {
        id: orderId,
        updatedAt: new Date().toISOString(),
        ...formData,
        costEstimate: formData.costEstimate ? Number(formData.costEstimate) : undefined,
        totalCost: formData.totalCost ? Number(formData.totalCost) : undefined
      } as ServiceOrder;

      if (isNewOrder) {
        setIsSaving(true);
        showNotification(`${orderId} gerada com sucesso!`, 'success');
        setTimeout(() => {
          onSave(orderToSave);
          setIsSaving(false);
        }, 1500);
      } else {
        onSave(orderToSave);
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col h-full max-h-[calc(100vh-2rem)] relative animate-fade-in">
      {/* Header Fixo */}
      <div className="bg-zinc-900 px-8 py-5 border-b border-zinc-800 flex justify-between items-center z-10">
        <div>
           <div className="flex items-center gap-3">
             <h2 className="text-2xl font-black text-white tracking-tight">
              {existingOrder ? `Editar OS` : 'Nova Ordem de Serviço'}
            </h2>
            <span className="bg-orange-600 text-white px-2 py-0.5 rounded text-sm font-bold font-mono">
              {existingOrder ? existingOrder.id : predictedId}
            </span>
           </div>
          <p className="text-sm text-zinc-400 mt-1">Preencha os dados abaixo para registrar o serviço.</p>
        </div>
        <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3">
        {/* Formulário Scrollável */}
        <div className="lg:col-span-2 overflow-y-auto p-8 bg-zinc-50/50">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Seção 1: Cliente */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                    <User size={20} className="text-white" />
                    <h3 className="font-bold tracking-wide text-sm">DADOS DO CLIENTE</h3>
                </div>
                 <div className="relative w-64">
                   <select 
                     onChange={handleClientSelect}
                     className="w-full pl-3 pr-4 py-1.5 text-sm bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-white/50 outline-none cursor-pointer hover:bg-black/30 transition-colors backdrop-blur-sm"
                     defaultValue=""
                   >
                     <option value="" disabled className="text-gray-900">Selecionar Cliente...</option>
                     {MOCK_CLIENTS.map(client => (
                       <option key={client.id} value={client.id} className="text-black">{client.name}</option>
                     ))}
                   </select>
                </div>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative group">
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-orange-600 transition-colors">Nome Completo</label>
                  <input
                    type="text"
                    name="clientName"
                    value={formData.clientName || ''}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all font-medium text-zinc-900 placeholder-zinc-300 shadow-sm"
                    placeholder="Ex: João da Silva"
                  />
                </div>
                <div className="relative group">
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-orange-600 transition-colors">Telefone / WhatsApp</label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-3.5 text-zinc-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                    <input
                      type="text"
                      name="clientPhone"
                      value={formData.clientPhone || ''}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all font-medium text-zinc-900 placeholder-zinc-300 shadow-sm"
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Seção 2: Equipamento e Problema */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="bg-zinc-900 px-6 py-4 flex items-center space-x-2 text-white">
                <Laptop size={20} />
                <h3 className="font-bold tracking-wide text-sm">EQUIPAMENTO E DIAGNÓSTICO</h3>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="group">
                        <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-zinc-900">Equipamento / Modelo</label>
                        <input
                            type="text"
                            name="equipment"
                            value={formData.equipment || ''}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-900 outline-none transition-all font-medium text-zinc-900 placeholder-zinc-300 shadow-sm"
                            placeholder="Ex: Notebook Dell G15"
                        />
                    </div>
                    <div className="group">
                        <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-zinc-900">Número de Série</label>
                        <input
                            type="text"
                            name="serialNumber"
                            value={formData.serialNumber || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-900 outline-none transition-all font-medium text-zinc-900 placeholder-zinc-300 shadow-sm"
                            placeholder="Opcional"
                        />
                    </div>
                </div>

                <div className="group">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 flex items-center gap-2 group-focus-within:text-zinc-900">
                    <FileText size={14} /> Descrição do Problema
                    </label>
                    <textarea
                    name="problemDescription"
                    value={formData.problemDescription || ''}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-900 outline-none transition-all resize-none text-zinc-900 placeholder-zinc-300 shadow-sm"
                    placeholder="Descreva detalhadamente o defeito relatado pelo cliente..."
                    />
                </div>
              </div>
            </div>

            {/* Seção 3: Classificação e Peças */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="bg-zinc-900 px-6 py-4 flex items-center space-x-2 text-white">
                <Tag size={20} />
                <h3 className="font-bold tracking-wide text-sm">CLASSIFICAÇÃO E ORÇAMENTO</h3>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
                    <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Data de Abertura</label>
                    <div className="relative">
                        <CalendarIcon className="absolute left-3 top-3.5 text-zinc-400" size={18} />
                        <input
                        type="text"
                        value={formData.createdAt ? new Date(formData.createdAt).toLocaleString('pt-BR') : ''}
                        readOnly
                        className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-500 outline-none cursor-not-allowed font-medium"
                        />
                    </div>
                    </div>

                    <div className="group">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-zinc-900">Status Atual</label>
                    <div className="relative">
                         <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-zinc-500/20 focus:border-zinc-900 outline-none font-medium text-zinc-900 appearance-none shadow-sm cursor-pointer"
                        >
                            {Object.values(OrderStatus).map(s => (
                            <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-zinc-500">
                             <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                    </div>
                    </div>
                    
                    {/* INPUT DE FOTO DO EQUIPAMENTO */}
                    <div className="group md:col-span-1">
                        <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Foto do Equipamento</label>
                        <div className="w-full">
                            {formData.equipmentPhoto ? (
                                <div className="relative w-full h-32 bg-zinc-100 rounded-lg overflow-hidden border border-zinc-300 group-hover:border-orange-500 transition-colors">
                                    <img 
                                        src={formData.equipmentPhoto} 
                                        alt="Preview" 
                                        className="w-full h-full object-cover"
                                    />
                                    <button 
                                        type="button"
                                        onClick={removePhoto}
                                        className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg"
                                        title="Remover foto"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={handlePhotoUpload} 
                                        className="hidden" 
                                        id="photo-upload"
                                    />
                                    <label 
                                        htmlFor="photo-upload" 
                                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-50 hover:border-orange-500 transition-all group"
                                    >
                                        <div className="p-3 rounded-full bg-zinc-100 group-hover:bg-orange-50 mb-2 transition-colors">
                                            <Camera size={24} className="text-zinc-400 group-hover:text-orange-500" />
                                        </div>
                                        <span className="text-xs font-bold text-zinc-500 group-hover:text-orange-600">Adicionar Foto</span>
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="group">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 group-focus-within:text-green-600 transition-colors">Orçamento (R$)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-3.5 text-zinc-500 group-focus-within:text-green-600 transition-colors" size={18} />
                        <input
                        type="number"
                        name="costEstimate"
                        value={formData.costEstimate || ''}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-300 rounded-lg focus:border-green-600 focus:ring-2 focus:ring-green-500/20 outline-none font-bold text-zinc-900 placeholder-zinc-300 shadow-sm"
                        placeholder="0.00"
                        />
                    </div>
                    </div>
                </div>

                {/* Condicional: Aguardando Peças */}
                {formData.status === OrderStatus.WAITING_PARTS && (
                    <div className="bg-red-50 p-6 rounded-xl border border-red-200 animate-fade-in mt-4 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2 text-red-700">
                        <AlertCircle size={20} />
                        <h4 className="font-bold text-sm uppercase tracking-wide">Peças Necessárias</h4>
                        </div>
                    </div>
                    
                    <div className="mb-4">
                        <p className="text-xs text-red-800 mb-2 font-bold uppercase">Adicionar Rápido:</p>
                        <div className="flex flex-wrap gap-2">
                        {COMMON_PARTS.map((part) => (
                            <button
                            key={part}
                            type="button"
                            onClick={() => handleAddPart(part)}
                            className="flex items-center text-xs bg-white border border-red-200 text-red-800 px-3 py-1.5 rounded-full hover:bg-red-600 hover:text-white hover:border-red-600 transition-all font-medium shadow-sm"
                            >
                            <Plus size={12} className="mr-1" />
                            {part}
                            </button>
                        ))}
                        </div>
                    </div>

                    <textarea
                        name="partsNeeded"
                        value={formData.partsNeeded || ''}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none bg-white text-sm font-medium shadow-inner"
                        placeholder="Liste as peças necessárias para continuar o serviço..."
                    />
                    </div>
                )}
              </div>
            </div>

            {/* Condicional: Concluído */}
            {formData.status === OrderStatus.COMPLETED && (
              <div className="bg-white rounded-xl border border-emerald-200 shadow-sm overflow-hidden animate-fade-in">
                 <div className="bg-emerald-600 px-6 py-4 flex items-center space-x-2 text-white">
                    <CheckCircle size={20} />
                    <h3 className="font-bold tracking-wide text-sm">FINALIZAÇÃO DO SERVIÇO</h3>
                </div>
                
                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="group">
                      <label className="block text-xs font-bold text-emerald-800 uppercase mb-2">Data de Conclusão</label>
                      <input
                        type="date"
                        name="completedAt"
                        value={formData.completedAt ? new Date(formData.completedAt).toISOString().split('T')[0] : ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, completedAt: new Date(e.target.value).toISOString() }))}
                        className="w-full px-4 py-3 border border-emerald-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none bg-emerald-50/30 font-medium"
                      />
                    </div>
                    
                    <div className="group">
                      <label className="block text-xs font-bold text-emerald-800 uppercase mb-2">Custo Total Final (R$)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3.5 text-emerald-700" size={16} />
                        <input
                          type="number"
                          name="totalCost"
                          value={formData.totalCost || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, totalCost: e.target.value ? parseFloat(e.target.value) : undefined }))}
                          placeholder="0.00"
                          step="0.01"
                          className="w-full pl-9 pr-4 py-3 border border-emerald-300 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none bg-emerald-50/30 font-bold text-xl text-emerald-900 shadow-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-bold text-emerald-800 uppercase flex items-center gap-2">
                        <ClipboardList size={16} /> Relatório Técnico Final
                      </label>
                      
                      <button
                        type="button"
                        onClick={handleGenerateReport}
                        disabled={isGeneratingReport}
                        className="text-xs flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full border border-emerald-200 hover:bg-emerald-200 transition-all font-bold shadow-sm"
                      >
                        {isGeneratingReport ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                        {isGeneratingReport ? 'Gerando...' : 'Gerar com IA'}
                      </button>
                    </div>
                    
                    <textarea
                      name="technicalReport"
                      value={formData.technicalReport || ''}
                      onChange={handleChange}
                      rows={5}
                      className="w-full px-4 py-3 border border-emerald-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white text-zinc-800 shadow-sm"
                      placeholder="Descreva o serviço realizado, peças substituídas e observações finais..."
                    />
                  </div>
                </div>
              </div>
            )}

          </form>
        </div>

        {/* Painel Lateral IA */}
        <div className="bg-gradient-to-br from-red-50 to-white border-l border-zinc-200 flex flex-col h-full overflow-hidden">
          <div className="p-8 flex flex-col h-full">
            <div className="flex items-center space-x-3 mb-6 p-4 bg-white rounded-xl border border-red-100 shadow-sm">
                <div className="bg-red-100 p-2 rounded-lg">
                    <Sparkles className="text-red-600" size={20} />
                </div>
                <div>
                    <h3 className="text-base font-black text-zinc-900 uppercase leading-tight">Assistente IA</h3>
                    <p className="text-xs text-zinc-500 font-medium">Diagnóstico Inteligente</p>
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl mb-6 text-sm text-zinc-600 border border-zinc-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
              <span className="font-bold text-zinc-900 block mb-2">Como funciona:</span>
              <p className="leading-relaxed">A IA analisa a descrição do problema e o modelo do equipamento para sugerir causas prováveis e roteiros de teste.</p>
            </div>

            <button
              type="button"
              onClick={handleAIDiagnosis}
              disabled={isDiagnosing}
              className="w-full flex items-center justify-center px-4 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-lg shadow-red-600/20 hover:shadow-xl transition-all font-bold mb-6 group transform hover:-translate-y-0.5"
            >
              {isDiagnosing ? (
                <Loader2 className="animate-spin mr-2" size={20} />
              ) : (
                <Wand2 className="mr-2 group-hover:rotate-12 transition-transform" size={20} />
              )}
              {isDiagnosing ? 'Analisando...' : 'Diagnosticar Problema'}
            </button>

            <div className="flex-1 bg-white rounded-xl p-6 border border-zinc-200 overflow-y-auto shadow-inner custom-scrollbar">
              {aiSuggestion ? (
                <div className="text-sm text-zinc-800 prose prose-sm prose-red max-w-none">
                  <strong className="block text-red-700 text-xs font-black uppercase tracking-wider mb-4 pb-2 border-b border-red-100">Resultado da Análise</strong>
                  <ReactMarkdown>{aiSuggestion}</ReactMarkdown>
                </div>
              ) : (
                 <div className="h-full flex flex-col items-center justify-center text-zinc-300 text-center p-4">
                    <Sparkles size={48} className="mb-4 opacity-20 text-red-500" />
                    <p className="text-sm font-medium text-zinc-400">O diagnóstico da IA aparecerá aqui após a análise.</p>
                 </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Fixo */}
      <div className="bg-white px-8 py-5 border-t border-zinc-200 flex justify-end space-x-4 z-10">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="px-6 py-3 border border-zinc-300 text-zinc-700 rounded-xl hover:bg-zinc-50 hover:text-zinc-900 transition-colors font-bold disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="flex items-center justify-center px-8 py-3 bg-zinc-900 text-white rounded-xl hover:bg-black hover:shadow-lg transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-zinc-900/20"
        >
          {isSaving ? <Loader2 size={24} className="animate-spin mr-2" /> : <Save size={24} className="mr-2" />}
          {isSaving ? 'Salvando...' : 'Salvar OS'}
        </button>
      </div>

      {/* Toast Notification */}
      {notification.show && (
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in pointer-events-none">
          <div className={`flex items-center px-8 py-5 rounded-2xl shadow-2xl border-2 backdrop-blur-md ${
            notification.type === 'success' 
              ? 'bg-zinc-900/95 text-white border-green-500' 
              : 'bg-red-900/95 text-white border-red-500'
          }`}>
            {notification.type === 'success' ? <CheckCircle size={28} className="mr-4 text-green-500"/> : <XCircle size={28} className="mr-4 text-red-500"/>}
            <div>
              <p className="font-bold text-xl tracking-tight">Sucesso!</p>
              <p className="text-zinc-400">{notification.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderForm;
