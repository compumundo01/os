
import React from 'react';
import { LayoutDashboard, PlusCircle, List, Settings, LogOut, Wrench, Calendar } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={22} /> },
    { id: 'new-order', label: 'Nova OS', icon: <PlusCircle size={22} /> },
    { id: 'list-orders', label: 'Lista de OS', icon: <List size={22} /> },
    { id: 'calendar', label: 'Calendário', icon: <Calendar size={22} /> },
  ];

  return (
    <div className="w-64 bg-zinc-950 text-white flex flex-col h-screen fixed left-0 top-0 shadow-2xl z-20 hidden md:flex border-r border-zinc-800">
      <div className="p-8 flex items-center space-x-3">
        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-2.5 rounded-xl shadow-lg shadow-orange-900/40">
          <Wrench size={26} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-white leading-none">ServicePro</h1>
          <span className="text-[10px] font-bold text-orange-500 tracking-[0.2em] uppercase mt-1 block">Inteligência</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-2">
        <p className="px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Menu Principal</p>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-300 font-medium group ${
              currentView === item.id
                ? 'bg-zinc-800 text-white shadow-lg border-l-4 border-orange-500'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
            }`}
          >
            <span className={`transition-colors duration-300 ${currentView === item.id ? 'text-orange-500' : 'group-hover:text-white'}`}>
                {item.icon}
            </span>
            <span className="text-sm font-semibold">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 m-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
        <button className="w-full flex items-center space-x-3 px-3 py-2.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors mb-1">
          <Settings size={18} />
          <span className="text-sm font-medium">Configurações</span>
        </button>
        <button className="w-full flex items-center space-x-3 px-3 py-2.5 text-red-400 hover:text-white hover:bg-red-500/10 rounded-lg transition-all duration-200">
          <LogOut size={18} />
          <span className="text-sm font-medium">Sair</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
