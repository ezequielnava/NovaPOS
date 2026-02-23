import React, { useState, useEffect } from 'react';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

interface CurrencyModalProps {
  currentRate: number;
  currentSymbol: string;
  onSave: (rate: number, symbol: string) => void;
  onClose: () => void;
}

const CurrencyModal: React.FC<CurrencyModalProps> = ({ currentRate, currentSymbol, onSave, onClose }) => {
  const [rate, setRate] = useState('');
  const [symbol, setSymbol] = useState('');

  useEffect(() => {
    setRate(currentRate.toString());
    setSymbol(currentSymbol);
  }, [currentRate, currentSymbol]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(parseFloat(rate) || 0, symbol || 'VES');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <div className="bg-green-100 p-1.5 rounded-lg text-green-700">
            <Feather name="dollar-sign" size={20} />
          </div>
            Tasa de Cambio
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
            <Feather name="x" size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
            Ajusta el precio del dólar para ver automáticamente el valor convertido en tu moneda local en todo el inventario.
          </div>

          <div className="space-y-4">
             <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Moneda Local (Simbolo)</label>
                <div className="flex gap-2">
                   {['VES', 'COP', 'ARS', 'MXN', 'BTC'].map(s => (
                     <button
                       key={s}
                       type="button"
                       onClick={() => setSymbol(s)}
                       className={`px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${symbol === s ? 'bg-brand-50 border-brand-500 text-brand-700' : 'bg-white border-slate-200 text-slate-600'}`}
                     >
                       {s}
                     </button>
                   ))}
                   <input 
                      type="text" 
                      value={symbol}
                      onChange={e => setSymbol(e.target.value)}
                      placeholder="Otro"
                      className="w-20 px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold text-center focus:outline-none focus:border-brand-500"
                   />
                </div>
             </div>

             <div className="space-y-2">
               <label className="text-xs font-bold text-slate-500 uppercase">Precio del Dólar Hoy</label>
               <div className="relative">
                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$1 =</span>
                 <input
                   type="number"
                   step="0.01"
                   value={rate}
                   onChange={(e) => setRate(e.target.value)}
                   className="w-full pl-14 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-2xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                   placeholder="0.00"
                   autoFocus
                 />
                 <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{symbol}</span>
               </div>
             </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white p-4 rounded-xl font-bold text-lg shadow-lg shadow-green-200 hover:bg-green-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Feather name="rotate-cw" size={20} />
            Actualizar Precios
          </button>
        </form>
      </div>
    </div>
  );
};

export default CurrencyModal;