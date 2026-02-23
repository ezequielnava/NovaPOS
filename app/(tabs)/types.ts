export interface Product {
  id: string;
  name: string;
  costPrice: number; // Costo de adquisición del bulto/paquete completo
  unitsPerPack: number; // Cuantas unidades trae el bulto (default 1)
  unitPrice: number; // Precio de venta por unidad suelta
  packPrice: number; // Precio de venta por bulto cerrado
  wholesalePrice?: number; // Deprecated or secondary wholesale logic
  category?: string;
}

export interface AnalysisResult {
  summary: string;
  opportunities: string[];
  alerts: string[];
}

export interface CurrencyConfig {
  rate: number;
  symbol: string;
}

export enum ViewState {
  HOME = 'HOME',
  LIST = 'LIST',
  FORM = 'FORM',
  ANALYSIS = 'ANALYSIS'
}