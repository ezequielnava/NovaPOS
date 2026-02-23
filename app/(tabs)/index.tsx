import { StyleSheet } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import CurrencyModal from './components/CurrencyModal';
import ProductCard from './components/ProductCard';
import ProductForm from './components/ProductForm';

import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

import { ArrowLeft, DollarSign } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { CurrencyConfig, Product, ViewState } from './types';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [currency, setCurrency] = useState<CurrencyConfig>({ rate: 0, symbol: 'VES' });
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedProducts = await AsyncStorage.getItem('products');
        const savedCurrency = await AsyncStorage.getItem('currency');
        
        if (savedProducts) {
          try { setProducts(JSON.parse(savedProducts)); } 
          catch (e) { console.error("Failed to load products", e); }
        }
        
        if (savedCurrency) {
          try { setCurrency(JSON.parse(savedCurrency)); }
          catch (e) { console.error("Failed to load currency", e); }
        }
      } catch (error) {
        console.error("Failed to load data from AsyncStorage", error);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const saveProducts = async () => {
      try {
        await AsyncStorage.setItem('products', JSON.stringify(products));
      } catch (error) {
        console.error("Failed to save products to AsyncStorage", error);
      }
    };
    saveProducts();
  }, [products]);

  useEffect(() => {
    const saveCurrency = async () => {
      try {
        await AsyncStorage.setItem('currency', JSON.stringify(currency));
      } catch (error) {
        console.error("Failed to save currency to AsyncStorage", error);
      }
    };
    saveCurrency();
  }, [currency]);

  const handleSaveProduct = (product: Product) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === product.id ? product : p));
    } else {
      setProducts([product, ...products]);
    }
    setView(ViewState.HOME);
    setEditingProduct(null);
    setSearchTerm(product.name);
  };

  const handleDeleteProduct = (id: string) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Estás seguro de eliminar este producto?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          onPress: () => setProducts(products.filter(p => p.id !== id)),
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setView(ViewState.FORM);
  };

  const startAdd = () => {
    setEditingProduct(null);
    setView(ViewState.FORM);
  };

  const searchResults = searchTerm.trim() 
    ? products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  const potentialProfit = products.reduce((acc, curr) => acc + (curr.unitPrice * (curr.unitsPerPack || 1) - curr.costPrice), 0);

  const renderCurrencyButton = () => (
    <TouchableOpacity 
      onPress={() => setShowCurrencyModal(true)}
      style={styles.currencyButton}
    >
      <DollarSign size={12} color={styles.currencyButtonText.color} />
      <Text style={styles.currencyButtonText}>
        {currency.rate > 0 ? `Tasa: ${currency.rate}` : 'Fijar Dólar'}
      </Text>
    </TouchableOpacity>
  );

  const renderHome = () => (
    <View style={styles.homeContainer}>
      <View style={styles.homeHeader}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerBrandContainer}>
            <View style={styles.headerBrandIconBg}>
              <MaterialCommunityIcons name="qrcode-scan" size={24} color="white" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Consultar</Text>
              <View style={styles.headerSubtitleRow}>
                 <Text style={styles.headerSubtitle}>Precios rápidos</Text>
                 {renderCurrencyButton()}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.searchBarContainer}>
          <View style={styles.searchIcon}>
            <Feather name="search" size={24} color={styles.searchIcon.color} />
          </View>
          <TextInput
            placeholder="Buscar producto..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={styles.searchInput}
            autoFocus
            placeholderTextColor="#a0a0a0"
          />
          {searchTerm.length > 0 && (
             <TouchableOpacity 
               onPress={() => setSearchTerm('')}
               style={styles.clearSearchButton}
             >
               <Text style={styles.clearSearchButtonText}>x</Text>
             </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.mainContentScroll} contentContainerStyle={styles.mainContentContainer}>
        {searchTerm.trim() === '' ? (
          <View style={styles.emptyStateContainer}>
            <MaterialCommunityIcons name="qrcode-scan" size={64} style={styles.emptyStateIcon} />
            <Text style={styles.emptyStateText}>Empieza a escribir{"\n"}para ver precios</Text>
          </View>
        ) : searchResults.length === 0 ? (
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsText}>No se encontraron productos.</Text>
            <TouchableOpacity onPress={startAdd} style={styles.createProductButton}>
              <Text style={styles.createProductButtonText}>+ Crear "{searchTerm}"</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.searchResultsList}>
            <Text style={styles.searchResultsTitle}>Resultados ({searchResults.length})</Text>
            {searchResults.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                exchangeRate={currency.rate}
                currencySymbol={currency.symbol}
                onEdit={startEdit} 
                onDelete={handleDeleteProduct} 
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.floatingActionsContainer} pointerEvents="box-none">
        <TouchableOpacity
          onPress={() => {
            setSearchTerm('');
            setView(ViewState.LIST);
          }}
          style={styles.floatingActionButtonGroup}
        >
          <View style={styles.floatingActionButton}>
             <Feather name="list" size={24} color={styles.floatingActionButton.color} />
          </View>
          <Text style={styles.floatingActionButtonLabel}>Inventario</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={startAdd}
          style={styles.floatingActionButtonGroup}
        >
          <View style={styles.floatingAddButton}>
             <Feather name="plus" size={32} color={styles.floatingAddButton.color} />
          </View>
           <Text style={styles.floatingAddButtonLabel}>Nuevo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderList = () => (
    <View style={styles.listContainer}>
      <View style={styles.listHeader}>
        <View style={styles.listHeaderTopRow}>
          <View style={styles.listHeaderTitleGroup}>
            <TouchableOpacity 
              onPress={() => setView(ViewState.HOME)}
              style={styles.backButton}
            >
              <ArrowLeft size={24} color={styles.backButton.color} />
            </TouchableOpacity>
            <Text style={styles.listTitle}>Inventario</Text>
          </View>
          {renderCurrencyButton()}
        </View>

        <View style={styles.statsSummaryContainer}>
          <View style={styles.statCard}>
            <View style={styles.statCardRow}>
              <MaterialCommunityIcons name="cube-outline" size={14} color={styles.statCardText.color} /> 
              <Text style={styles.statCardText}>Productos</Text>
            </View>
            <Text style={styles.statCardValue}>{products.length}</Text>
          </View>
          <View style={styles.profitStatCard}>
            <View style={styles.statCardRow}>
              <MaterialCommunityIcons name="wallet-outline" size={14} color={styles.profitStatCardText.color} /> 
              <Text style={styles.profitStatCardText}>Ganancia Pot.</Text>
            </View>
            <Text style={styles.profitStatCardValue}>${potentialProfit.toFixed(0)}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.mainContentScroll} contentContainerStyle={styles.mainContentContainer}>
        {products.length === 0 ? (
          <View style={styles.emptyListContainer}>
            <Text style={styles.emptyListText}>Lista vacía.</Text>
          </View>
        ) : (
          products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              exchangeRate={currency.rate}
              currencySymbol={currency.symbol}
              onEdit={startEdit} 
              onDelete={handleDeleteProduct} 
            />
          ))
        )}
      </ScrollView>
      
      <View style={styles.listFloatingAddButtonContainer}>
        <TouchableOpacity
          onPress={startAdd}
          style={styles.listFloatingAddButton}
        >
          <Feather name="plus" size={28} color={styles.listFloatingAddButton.color} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.appContainer}>
      {view === ViewState.HOME && renderHome()}
      {view === ViewState.LIST && renderList()}
      
      {view === ViewState.FORM && (
        <ProductForm 
          initialProduct={editingProduct} 
          onSave={handleSaveProduct} 
          onCancel={() => {
            setView(ViewState.HOME);
            setEditingProduct(null);
          }} 
        />
      )}

      {showCurrencyModal && (
        <CurrencyModal 
          currentRate={currency.rate}
          currentSymbol={currency.symbol}
          onSave={(rate, symbol) => {
            setCurrency({ rate, symbol });
            setShowCurrencyModal(false);
          }}
          onClose={() => setShowCurrencyModal(false)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    maxWidth: 500,
    alignSelf: 'center',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
    position: 'relative',
  },

  homeContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  homeHeader: {
    backgroundColor: 'white',
    paddingTop: 24,
    paddingBottom: 16,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    zIndex: 10,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerBrandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBrandIconBg: {
    width: 40,
    height: 40,
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    lineHeight: 24,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0fdf4',
    borderRadius: 9999,
    borderColor: '#dcfce7',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  currencyButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#047857',
  },

  searchBarContainer: {
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    color: '#6366f1',
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    backgroundColor: '#f1f5f9',
    color: '#1e293b',
    borderRadius: 16,
    paddingVertical: 16,
    paddingLeft: 48,
    paddingRight: 48,
    fontSize: 18,
  },
  clearSearchButton: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    padding: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    width: 24, height: 24,
  },
  clearSearchButtonText: {
    width: 12, height: 12,
    fontWeight: 'bold',
    lineHeight: 12,
    textAlign: 'center',
    color: '#94a3b8',
  },

  mainContentScroll: {
    flex: 1,
  },
  mainContentContainer: {
    padding: 16,
    paddingBottom: 96,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    color: '#94a3b8',
    marginTop: 50,
  },
  emptyStateIcon: {
    marginBottom: 16,
    color: '#cbd5e1',
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    color: '#94a3b8',
  },
  noResultsContainer: {
    textAlign: 'center',
    paddingVertical: 40,
    alignItems: 'center',
  },
  noResultsText: {
    color: '#94a3b8',
    marginBottom: 8,
  },
  createProductButton: {
    marginTop: 16,
  },
  createProductButtonText: {
    color: '#4f46e5',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  searchResultsList: {
  },
  searchResultsTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94a3b8',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },

  floatingActionsContainer: {
    position: 'absolute',
    bottom: 24,
    width: '100%',
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 20,
  },
  floatingActionButtonGroup: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  floatingActionButton: {
    width: 56,
    height: 56,
    backgroundColor: 'white',
    color: '#4f46e5',
    borderRadius: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    borderColor: '#f1f5f9',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingActionButtonLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#64748b',
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  floatingAddButton: {
    width: 64,
    height: 64,
    backgroundColor: '#4f46e5',
    color: 'white',
    borderRadius: 9999,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingAddButtonLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4338ca',
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },

  listContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  listHeader: {
    backgroundColor: 'white',
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 16,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  listHeaderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  listHeaderTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
    color: '#64748b',
    borderRadius: 9999,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },

  statsSummaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  statCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    color: '#94a3b8',
    marginBottom: 4,
  },
  statCardText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#94a3b8',
  },
  statCardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  profitStatCard: {
    flex: 1,
    backgroundColor: '#ecfdf5',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  profitStatCardText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#059669',
  },
  profitStatCardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#065f46',
  },

  emptyListContainer: {
    textAlign: 'center',
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyListText: {
    color: '#94a3b8',
  },

  listFloatingAddButtonContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 20,
  },
  listFloatingAddButton: {
    width: 56,
    height: 56,
    backgroundColor: '#4f46e5',
    color: 'white',
    borderRadius: 9999,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;