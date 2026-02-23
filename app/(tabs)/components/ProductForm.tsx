import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

interface ProductFormProps {
  initialProduct?: Product | null;
  onSave: (product: Product) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ initialProduct, onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [costPrice, setCostPrice] = useState(''); // Costo del bulto entero
  const [unitsPerPack, setUnitsPerPack] = useState('1'); // Unidades que trae
  
  const [unitPrice, setUnitPrice] = useState(''); // Venta unidad suelta
  const [packPrice, setPackPrice] = useState(''); // Venta bulto cerrado

  useEffect(() => {
    if (initialProduct) {
      setName(initialProduct.name);
      setCostPrice(initialProduct.costPrice.toString());
      setUnitsPerPack(initialProduct.unitsPerPack ? initialProduct.unitsPerPack.toString() : '1');
      setUnitPrice(initialProduct.unitPrice.toString());
      // Backward compatibility: map old wholesale to packPrice if packPrice doesn't exist
      setPackPrice(initialProduct.packPrice ? initialProduct.packPrice.toString() : (initialProduct.wholesalePrice?.toString() || ''));
    }
  }, [initialProduct]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !costPrice || !unitPrice) return;

    onSave({
      id: initialProduct ? initialProduct.id : crypto.randomUUID(),
      name,
      costPrice: parseFloat(costPrice),
      unitsPerPack: parseInt(unitsPerPack) || 1,
      unitPrice: parseFloat(unitPrice),
      packPrice: parseFloat(packPrice) || parseFloat(unitPrice), // Default to unit price if no pack price (logic for single items)
    });
  };

  const autoCalculatePrices = () => {
    const cost = parseFloat(costPrice);
    const units = parseInt(unitsPerPack) || 1;
    
    if (!isNaN(cost) && !isNaN(units)) {
      const costPerUnit = cost / units;
      
      // Strategy: 35% margin on single units, 20% margin on full packs
      const suggestedUnit = costPerUnit * 1.35;
      const suggestedPack = cost * 1.20;

      setUnitPrice(suggestedUnit.toFixed(2));
      setPackPrice(suggestedPack.toFixed(2));
    }
  };

  // Derived calculations for UI display
  const numUnits = parseInt(unitsPerPack) || 1;
  const numCost = parseFloat(costPrice) || 0;
  const costPerUnit = numCost / numUnits;
  
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col h-full animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white sticky top-0">
        <h2 className="text-xl font-bold text-slate-800">
          {initialProduct ? 'Editar Producto' : 'Nuevo Producto'}
        </h2>
        <button onClick={onCancel} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full">
          <Feather name="x" size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-6">
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Nombre del Producto</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Bulto Arroz Mary"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-lg"
            required
          />
        </div>

        {/* Sección de Costos y Definición del Paquete */}
        <div className="bg-slate-50 p-4 rounded-2xl space-y-4 border border-slate-100">
          <div className="flex items-center gap-2 text-brand-700 mb-2">
            <MaterialCommunityIcons name="package-variant" size={20} />
            <h3 className="font-bold">Definición de Compra</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-500 uppercase">Unidades x Bulto</label>
               <input
                type="number"
                value={unitsPerPack}
                onChange={(e) => setUnitsPerPack(e.target.value)}
                placeholder="1"
                className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all text-center font-bold"
              />
            </div>
            <div className="space-y-2">
               <div className="flex justify-between">
                 <label className="text-xs font-bold text-slate-500 uppercase">Costo Total</label>
                 <button type="button" onClick={autoCalculatePrices} className="text-brand-600"><MaterialCommunityIcons name="calculator" size={16} /></button>
               </div>
               <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full p-3 pl-6 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all text-right font-mono"
                  required
                />
               </div>
            </div>
          </div>
          
          {numUnits > 1 && numCost > 0 && (
            <div className="flex justify-between items-center text-sm px-2 pt-2 border-t border-slate-200">
              <span className="text-slate-500">Costo real por unidad:</span>
              <span className="font-bold text-slate-700">${costPerUnit.toFixed(2)}</span>
            </div>
          )}
        </div>

        {/* Sección de Precios de Venta */}
        <div className="space-y-4">
           <h3 className="font-bold text-slate-800 flex items-center gap-2">
             <MaterialCommunityIcons name="cube-outline" size={20} color="#059669"/> Precios de Venta
           </h3>

           <div className="grid grid-cols-2 gap-4">
              {/* Precio Unidad */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 block">Por Unidad</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full p-3 pl-6 bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold text-emerald-800 text-lg"
                    placeholder="0.00"
                  />
                </div>
                {unitPrice && costPerUnit > 0 && (
                   <div className="text-xs text-right text-slate-400">
                     Margen: <span className={((parseFloat(unitPrice) - costPerUnit)/parseFloat(unitPrice)) < 0.15 ? 'text-red-500 font-bold' : 'text-emerald-600'}>
                       {(((parseFloat(unitPrice) - costPerUnit) / parseFloat(unitPrice)) * 100).toFixed(0)}%
                     </span>
                   </div>
                )}
              </div>

              {/* Precio Bulto */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 block">Por Bulto ({numUnits})</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={packPrice}
                    onChange={(e) => setPackPrice(e.target.value)}
                    className="w-full p-3 pl-6 bg-blue-50 border border-blue-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-blue-800 text-lg"
                    placeholder="0.00"
                  />
                </div>
                 {packPrice && numCost > 0 && (
                   <div className="text-xs text-right text-slate-400">
                     Margen: <span className={((parseFloat(packPrice) - numCost)/parseFloat(packPrice)) < 0.15 ? 'text-red-500 font-bold' : 'text-emerald-600'}>
                       {(((parseFloat(packPrice) - numCost) / parseFloat(packPrice)) * 100).toFixed(0)}%
                     </span>
                   </div>
                )}
              </div>
           </div>
        </div>

        <div className="pt-4 pb-12">
           <button
             type="submit"
             className="w-full bg-brand-600 text-white p-4 rounded-xl font-bold text-lg shadow-lg shadow-brand-200 hover:bg-brand-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
           >
             <Feather name="save" size={20} />
             {initialProduct ? 'Guardar Cambios' : 'Crear Producto'}
           </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;