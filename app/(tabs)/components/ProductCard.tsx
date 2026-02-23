import React from 'react';
import { Product } from '../types';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

interface ProductCardProps {
  product: Product;
  exchangeRate: number;
  currencySymbol: string;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  exchangeRate, 
  currencySymbol, 
  onEdit, 
  onDelete 
}) => {
  // Safe defaults for backward compatibility
  const units = product.unitsPerPack || 1;
  const cost = product.costPrice;
  const packPrice = product.packPrice || product.wholesalePrice || (product.unitPrice * units); // Fallback
  
  const unitCost = cost / units;
  const unitMargin = ((product.unitPrice - unitCost) / product.unitPrice) * 100;
  
  const isBundle = units > 1;

  // Conversion helper
  const toLocal = (amount: number) => {
    if (exchangeRate <= 0) return null;
    return (amount * exchangeRate).toLocaleString('es-ES', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-3 flex flex-col gap-3 relative overflow-hidden group">
      
      <div className="flex justify-between items-start">
        <div className="flex-1 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-slate-800 leading-tight">{product.name}</h3>
            {isBundle && (
               <span className="bg-brand-100 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-brand-200">
                 <MaterialCommunityIcons name="package-variant" size={10} /> x{units}
               </span>
            )}
          </div>
          <div className="flex flex-col">
            <p className="text-xs text-slate-400">Costo Ref: <span className="font-mono text-slate-600">${unitCost.toFixed(2)}</span></p>
            {exchangeRate > 0 && (
              <p className="text-xs text-slate-400">
                Costo {currencySymbol}: <span className="font-mono text-slate-600">{toLocal(unitCost)}</span>
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button 
            onClick={() => onEdit(product)}
            className="w-8 h-8 flex items-center justify-center bg-slate-50 rounded-full text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
          >
            <Feather name="edit" size={16} />
          </button>
          <button 
            onClick={() => onDelete(product.id)}
            className="w-8 h-8 flex items-center justify-center bg-slate-50 rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Feather name="trash" size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm mt-1">
        {/* Venta x Unidad */}
        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 relative overflow-hidden">
          <div className="flex justify-between items-center mb-1">
            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wide">Unidad ($)</p>
            <span className={`text-[10px] font-bold ${unitMargin < 15 ? 'text-red-500' : 'text-emerald-500'}`}>
              {unitMargin.toFixed(0)}%
            </span>
          </div>
          <p className="font-bold text-slate-800 text-lg leading-none mb-1">${product.unitPrice.toFixed(2)}</p>
          
          {exchangeRate > 0 && (
             <div className="mt-1 pt-1 border-t border-slate-200/50">
               <p className="text-[10px] text-slate-400 font-bold uppercase">{currencySymbol}</p>
               <p className="font-bold text-brand-700 text-base">{toLocal(product.unitPrice)}</p>
             </div>
          )}
        </div>

        {/* Venta x Bulto */}
        <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 relative overflow-hidden">
          <div className="flex justify-between items-center mb-1">
             <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wide">
               {isBundle ? 'Bulto ($)' : 'Mayor ($)'}
             </p>
               {isBundle && (
                <span className={`text-[10px] font-bold ${((packPrice - cost)/packPrice)*100 < 15 ? 'text-red-500' : 'text-blue-500'}`}>
                  {(((packPrice - cost)/packPrice)*100).toFixed(0)}%
                </span>
               )}
          </div>
          <p className="font-bold text-slate-800 text-lg leading-none mb-1">${packPrice.toFixed(2)}</p>
          
          {exchangeRate > 0 && (
             <div className="mt-1 pt-1 border-t border-slate-200/50">
               <p className="text-[10px] text-slate-400 font-bold uppercase">{currencySymbol}</p>
               <p className="font-bold text-indigo-700 text-base">{toLocal(packPrice)}</p>
             </div>
          )}
        </div>
      </div>
      
      {/* Alert if Pack Price is actually more expensive per unit than Single Price (Logic Error) */}
      {isBundle && (packPrice / units) > product.unitPrice && (
          <div className="bg-red-50 text-red-600 text-xs px-2 py-1 rounded flex items-center gap-1">
          <Feather name="alert-circle" size={12} />
          <span>Inconsistencia: El bulto sale más caro.</span>
        </div>
      )}

    </div>
  );
};

export default ProductCard;