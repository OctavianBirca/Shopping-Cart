



import React, { useState, useEffect } from 'react';
import type { Product, Store, ShoppingListItem, ShoppingSuggestion, Recipe, RecipeIngredient, PriceHistory, Unit, ProductVariant, ShoppingListItemWithDetails, ProductCategory } from './types';
// FIX: Import SparklesIcon to resolve reference errors.
import { PlusIcon, PriceTagIcon, CameraIcon, ChartBarIcon, TrashIcon, CheckCircleIcon, RecipeBookIcon, ChevronLeftIcon, PencilIcon, HeartIcon, ArrowUpIcon, ArrowDownIcon, ChevronDownIcon, SettingsIcon, SparklesIcon, iconRegistry, getIconByKey, SearchIcon } from './components/Icons';
import { generateShoppingSuggestion, scanBarcode } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from './i18n';

type View = 'products' | 'stores' | 'list' | 'suggestions' | 'recipes';

const defaultCategories: Omit<ProductCategory, 'name'>[] = [
    { id: 'fruits', color: '#E9D5FF', icon: 'fruits' },
    { id: 'vegetables', color: '#D9F99D', icon: 'vegetables' },
    { id: 'meat', color: '#FECACA', icon: 'meat' },
    { id: 'dairy', color: '#FFFFFF', icon: 'dairy' },
    { id: 'bakery', color: '#FEF08A', icon: 'bakery' },
    { id: 'frozen', color: '#BFDBFE', icon: 'frozen' },
    { id: 'pantry', color: '#FED7AA', icon: 'pantry' },
    { id: 'drinks', color: '#E5E7EB', icon: 'drinks' },
    { id: 'other', color: '#FFFFFF', icon: 'other' },
];

const units: Unit[] = ['g', 'kg', 'ml', 'l', 'pcs'];

// Custom hook for local storage
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

interface DetailedPriceInfo {
    currentPrice: number;
    previousPrice: number | null;
    currentPriceDate: string;
    previousPriceDate: string | null;
    unit: string;
    storeName: string;
    productId: string;
    variantId: string;
    storeId: string;
}

const App: React.FC = () => {
  const [view, setView] = useState<View>('products');
  const [products, setProducts] = useLocalStorage<Product[]>('products', []);
  const [stores, setStores] = useLocalStorage<Store[]>('stores', []);
  const [shoppingList, setShoppingList] = useLocalStorage<ShoppingListItem[]>('shoppingList', []);
  const [recipes, setRecipes] = useLocalStorage<Recipe[]>('recipes', []);
  const [categories, setCategories] = useLocalStorage<ProductCategory[]>('categories', []);
  const [currency, setCurrency] = useLocalStorage<string>('currency', '€');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [isProductDetailModalOpen, setIsProductDetailModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [activeCategoryForModal, setActiveCategoryForModal] = useState<ProductCategory | null>(null);
  const [priceModalData, setPriceModalData] = useState<{product: Product; variantId: string; storeId?: string;} | null>(null);
  const [productForDetail, setProductForDetail] = useState<Product | null>(null);
  
  const [suggestion, setSuggestion] = useState<ShoppingSuggestion | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, setLanguage, language, languages, getRawTranslationsForLang } = useTranslation();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');

  // State for shopping list view
  const [expandedListItemId, setExpandedListItemId] = useState<string | null>(null);
  const [editingListItem, setEditingListItem] = useState<{ productId: string; value: string } | null>(null);
  
  useEffect(() => {
    if (view !== 'products') {
      setSelectedCategoryId(null);
      setSearchQuery(''); // Clear search when leaving products view
    }
    if (view !== 'recipes') {
        setRecipeSearchQuery('');
    }
  }, [view]);

  useEffect(() => {
    const hasPopulatedDefaults = window.localStorage.getItem('defaultsPopulated') === 'true';

    if (!hasPopulatedDefaults && products.length === 0 && stores.length === 0 && recipes.length === 0) {
      const translations = getRawTranslationsForLang(language);
      
      // Populate Categories
      setCategories(defaultCategories.map(cat => ({
        id: cat.id,
        name: t(`category.${cat.id}`),
        color: cat.color,
        icon: cat.icon,
      })));
      
       // Populate Stores
      const defaultStores: Omit<Store, 'logo' | 'isFavorite'>[] = [
        { id: "store-carrefour", name: "Carrefour" },
        { id: "store-leclerc", name: "E.Leclerc" },
        { id: "store-auchan", name: "Auchan" },
        { id: "store-intermarche", name: "Intermarché" },
        { id: "store-superu", name: "Super U" },
        { id: "store-lidl", name: "Lidl" },
        { id: "store-casino", name: "Casino Supermarché" },
        { id: "store-monoprix", name: "Monoprix" },
        { id: "store-franprix", name: "Franprix" },
        { id: "store-picard", name: "Picard" },
      ];
      setStores(prev => [ ...prev, ...defaultStores.map(store => ({ ...store, logo: null, isFavorite: false })) ]);
      
      // Populate Products
      const defaultProductsData = translations.defaultProducts;
      let newProducts: Product[] = [];
      if (defaultProductsData && Array.isArray(defaultProductsData)) {
          newProducts = defaultProductsData.map((prodData: any) => ({
              id: `default-product-${prodData.id}`,
              name: prodData.name,
              categoryId: prodData.categoryId,
              image: null,
              isFavorite: false,
              variants: prodData.variants.map((variantData: any) => ({
                  id: `default-variant-${prodData.id}-${variantData.id}`,
                  weight: variantData.weight,
                  unit: variantData.unit,
                  barcode: variantData.barcode || null,
                  prices: variantData.prices || []
              })),
          }));
          setProducts(newProducts);
      }

      // Populate Recipes
      const defaultRecipesData = translations.defaultRecipes;
      if (defaultRecipesData && Array.isArray(defaultRecipesData)) {
        const newRecipes: Recipe[] = defaultRecipesData.map((recipeData: any) => {
            const ingredients: RecipeIngredient[] = recipeData.ingredients
              .map((ingData: any) => {
                  const productId = `default-product-${ingData.productId}`;
                  const product = newProducts.find(p => p.id === productId);
                  if (product) {
                      return {
                          productId: product.id,
                          quantity: ingData.quantity,
                          unit: ingData.unit
                      };
                  }
                  console.warn(`Product not found for ingredient id: ${ingData.productId}`);
                  return null;
              })
              .filter((ing): ing is RecipeIngredient => ing !== null);

            return {
                id: `default-recipe-${recipeData.id}`,
                name: recipeData.name,
                link: recipeData.link || null,
                notes: recipeData.notes || null,
                ingredients,
                image: null,
                isFavorite: false,
            };
        });
        setRecipes(prev => [...prev, ...newRecipes]);
      }

      window.localStorage.setItem('defaultsPopulated', 'true');
    }
  }, [language, getRawTranslationsForLang, products.length, stores.length, recipes.length, setProducts, setStores, setRecipes, setCategories, t]);

  // This effect runs on language change to translate default item names.
  useEffect(() => {
    // It will not run on initial load if products are empty, handled by the population effect.
    if (products.length === 0 && recipes.length === 0 && categories.length === 0) {
        return;
    }
    
    const translations = getRawTranslationsForLang(language);
    
    // Translate categories
    setCategories(prev => prev.map(cat => {
        if (defaultCategories.some(dc => dc.id === cat.id)) {
            return { ...cat, name: t(`category.${cat.id}`) };
        }
        return cat;
    }));

    // Translate products
    if (translations.defaultProducts && Array.isArray(translations.defaultProducts)) {
        const productTranslations = new Map(translations.defaultProducts.map((p: any) => [`default-product-${p.id}`, p.name]));
        setProducts(prev => prev.map(p => {
            const newName = productTranslations.get(p.id);
            if (newName) {
                return { ...p, name: newName };
            }
            return p;
        }));
    }

    // Translate recipes
    if (translations.defaultRecipes && Array.isArray(translations.defaultRecipes)) {
        const recipeTranslations = new Map(translations.defaultRecipes.map((r: any) => [`default-recipe-${r.id}`, r.name]));
        setRecipes(prev => prev.map(r => {
            const newName = recipeTranslations.get(r.id);
            if (newName) {
// FIX: The map parameter is 'r', not 'p'.
                return { ...r, name: newName };
            }
            return r;
        }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, getRawTranslationsForLang, t]);

  const standardizePrice = (price: number, weight: number, unit: Unit): { standardPrice: number, displayUnit: string } | null => {
    if (weight <= 0 || price <= 0) return null;
    let pricePerUnit: number;
    let displayUnit: string;

    switch (unit) {
        case 'g':
            pricePerUnit = (price / weight) * 1000;
            displayUnit = 'kg';
            break;
        case 'kg':
            pricePerUnit = price / weight;
            displayUnit = 'kg';
            break;
        case 'ml':
            pricePerUnit = (price / weight) * 1000;
            displayUnit = 'l';
            break;
        case 'l':
            pricePerUnit = price / weight;
            displayUnit = 'l';
            break;
        case 'pcs':
            pricePerUnit = price / weight;
            displayUnit = t('product.unit_pc');
            break;
        default:
            return null;
    }
    
    if (isNaN(pricePerUnit) || !isFinite(pricePerUnit)) {
      return null;
    }

    return { standardPrice: pricePerUnit, displayUnit };
  };
    
    const getCheapestPriceInfoForProduct = (product: Product): DetailedPriceInfo | null => {
      const allVariantPrices: DetailedPriceInfo[] = product.variants.flatMap(variant => {
          const pricesFromStores = variant.prices.map(storePrice => {
              const store = stores.find(s => s.id === storePrice.storeId);
              if (!store || storePrice.history.length === 0) return null;

              const sortedHistory = [...storePrice.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
              
              const latestHistory = sortedHistory[0];
              const previousHistory = sortedHistory[1] || null;

              const standardPriceInfo = standardizePrice(latestHistory.price, variant.weight, variant.unit);
              if (!standardPriceInfo) return null;

              const currentStandardPrice = standardPriceInfo.standardPrice;
              const displayUnit = standardPriceInfo.displayUnit;

              const previousStandardPrice = previousHistory ? standardizePrice(previousHistory.price, variant.weight, variant.unit)?.standardPrice ?? null : null;
              
              return {
                  currentPrice: currentStandardPrice,
                  previousPrice: previousStandardPrice,
                  currentPriceDate: latestHistory.date,
                  previousPriceDate: previousHistory?.date ?? null,
                  unit: displayUnit,
                  storeName: store.name,
                  productId: product.id,
                  variantId: variant.id,
                  storeId: storePrice.storeId,
              };

          }).filter((p): p is DetailedPriceInfo => p !== null);

          return pricesFromStores;
      });

      if (allVariantPrices.length === 0) {
          return null;
      }

      return allVariantPrices.reduce((min, current) => current.currentPrice < min.currentPrice ? current : min);
    };

    const getStandardPriceForVariant = (variant: ProductVariant): { value: number; unit: string; storeName: string; } | null => {
        if (variant.weight <= 0) return null;

        const latestPricesWithStore = variant.prices.map(storePrice => {
            if (storePrice.history.length === 0) return null;
            const latestHistory = storePrice.history.reduce((latest, current) => 
                new Date(current.date) > new Date(latest.date) ? current : latest
            );
            return { ...latestHistory, storeId: storePrice.storeId };
        }).filter((p): p is PriceHistory & { storeId: string } => p !== null);

        if (latestPricesWithStore.length === 0) return null;

        const minPriceData = latestPricesWithStore.reduce((min, current) => current.price < min.price ? current : min);
        const store = stores.find(s => s.id === minPriceData.storeId);
        if (!store) return null;

        const standardInfo = standardizePrice(minPriceData.price, variant.weight, variant.unit);
        if (!standardInfo) return null;

        return { value: standardInfo.standardPrice, unit: standardInfo.displayUnit, storeName: store.name };
    };

  const handleGetSuggestions = async () => {
    setIsSuggesting(true);
    setError(null);
    setSuggestion(null);

    const listWithDetails: ShoppingListItemWithDetails[] = shoppingList.map(item => {
        const product = products.find(p => p.id === item.productId);
        return { ...item, product };
    }).filter((item): item is ShoppingListItemWithDetails & { product: Product } => !!item.product);


    if (listWithDetails.length === 0) {
        setError(t('suggest.error.emptyList'));
        setIsSuggesting(false);
        return;
    }

    try {
        const result = await generateShoppingSuggestion(listWithDetails, stores);
        setSuggestion(result);
    } catch (e) {
        setError(t('suggest.error.generic'));
        console.error(e);
    } finally {
        setIsSuggesting(false);
    }
  };
  
    const handleCookRecipe = (recipe: Recipe) => {
        setShoppingList(prevList => {
            const newList = [...prevList];
            recipe.ingredients.forEach(ingredient => {
                const existingItemIndex = newList.findIndex(item => item.productId === ingredient.productId);
                if (existingItemIndex > -1) {
                    const existingItem = newList[existingItemIndex];
                    // Aggregate quantities only if units are compatible
                    if (existingItem.unit === ingredient.unit) {
                        existingItem.totalQuantity += ingredient.quantity;
                        
                        // Update recipe contributions
                        if (!existingItem.recipeContributions) {
                            existingItem.recipeContributions = {};
                        }
                        const existingContribution = existingItem.recipeContributions[recipe.id]?.quantity || 0;
                        existingItem.recipeContributions[recipe.id] = {
                            name: recipe.name,
                            quantity: existingContribution + ingredient.quantity
                        };
                    } else {
                        console.warn(`Unit mismatch for product ID ${ingredient.productId}. Cannot aggregate.`);
                    }
                } else {
                    newList.push({
                        productId: ingredient.productId,
                        totalQuantity: ingredient.quantity,
                        unit: ingredient.unit,
                        recipeContributions: {
                            [recipe.id]: { name: recipe.name, quantity: ingredient.quantity }
                        },
                        isBought: false
                    });
                }
            });
            return newList;
        });
        setView('list');
        alert(t('alert.recipeAdded', { recipeName: recipe.name }));
    };
  
  const handleEditFromDetail = (product: Product) => {
    setIsProductDetailModalOpen(false);
    setProductForDetail(null);
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };
    
  const toggleFavorite = (productId: string) => {
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId ? { ...p, isFavorite: !p.isFavorite } : p
      )
    );
  };

  const toggleFavoriteStore = (storeId: string) => {
    setStores(prevStores =>
      prevStores.map(s =>
        s.id === storeId ? { ...s, isFavorite: !s.isFavorite } : s
      )
    );
  };

    const toggleFavoriteRecipe = (recipeId: string) => {
        setRecipes(prevRecipes =>
            prevRecipes.map(r =>
                r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
            )
        );
    };

    const handleUpdateQuantity = (productId: string, newQuantityStr: string) => {
        const newQuantity = parseFloat(newQuantityStr);
        if (isNaN(newQuantity) || newQuantity < 0) {
            setEditingListItem(null); // Cancel if input is invalid
            return;
        }
        setShoppingList(prev => prev.map(item => 
            item.productId === productId 
                ? { ...item, totalQuantity: newQuantity } 
                : item
        ));
        setEditingListItem(null);
    };

    const handleToggleBought = (productId: string) => {
        setShoppingList(prev => prev.map(item => 
            item.productId === productId 
                ? { ...item, isBought: !item.isBought } 
                : item
        ));
    };

    const handleDeleteProduct = (productId: string, productName: string): boolean => {
        if (window.confirm(t('alert.confirmDeleteProduct', { productName }))) {
            setProducts(prev => prev.filter(p => p.id !== productId));
            setShoppingList(prev => prev.filter(item => item.productId !== productId));
            setRecipes(prev => 
                prev.map(recipe => ({
                    ...recipe,
                    ingredients: recipe.ingredients.filter(ing => ing.productId !== productId)
                })).filter(recipe => recipe.ingredients.length > 0) // Remove recipes that become empty
            );
            return true;
        }
        return false;
    };

    const handleDeleteCategory = (categoryId: string) => {
        const category = categories.find(c => c.id === categoryId);
        if (!category) return;

        const productCount = products.filter(p => p.categoryId === categoryId).length;
        if (window.confirm(t('alert.confirmDeleteCategory', { categoryName: category.name, count: productCount }))) {
            const productIdsToDelete = products.filter(p => p.categoryId === categoryId).map(p => p.id);
            
            setProducts(prev => prev.filter(p => p.categoryId !== categoryId));
            setShoppingList(prev => prev.filter(item => !productIdsToDelete.includes(item.productId)));
            setRecipes(prev => 
                prev.map(recipe => ({
                    ...recipe,
                    ingredients: recipe.ingredients.filter(ing => !productIdsToDelete.includes(ing.productId))
                })).filter(recipe => recipe.ingredients.length > 0)
            );
            setCategories(prev => prev.filter(c => c.id !== categoryId));
            setSelectedCategoryId(null); // Go back to grid view
            setIsCategoryModalOpen(false); // Close modal if open
            setActiveCategoryForModal(null);
        }
    };

    const handleSaveCategory = (updatedCategory: ProductCategory) => {
        setCategories(prev => {
            const existing = prev.find(c => c.id === updatedCategory.id);
            if (existing) {
                // Update
                return prev.map(c => c.id === updatedCategory.id ? updatedCategory : c);
            } else {
                // Add new
                return [...prev, updatedCategory];
            }
        });
        setIsCategoryModalOpen(false);
        setActiveCategoryForModal(null);
    };


  const StoreModal: React.FC<{onClose: () => void, store: Store | null}> = ({onClose, store}) => {
    const [name, setName] = useState(store?.name || '');
    const [logo, setLogo] = useState<string | null>(store?.logo || null);

    const handleLogoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const base64 = await fileToBase64(file);
            setLogo(base64);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            if (store) {
                setStores(prev => prev.map(s => s.id === store.id ? {...s, name: name.trim(), logo} : s));
            } else {
                setStores(prev => [...prev, {id: Date.now().toString(), name: name.trim(), logo, isFavorite: false}]);
            }
            onClose();
        }
    }
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{store ? t('storeModal.title.edit') : t('storeModal.title.add')}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('storeModal.namePlaceholder')} className="w-full p-2 border rounded" required/>
                    <div className="flex items-center gap-4">
                        {logo ? <img src={logo} alt="Logo" className="w-20 h-20 object-contain rounded bg-gray-100 p-1"/> : <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center text-gray-400">{t('storeModal.noLogo')}</div>}
                        <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded text-gray-500 hover:bg-gray-50">
                            <CameraIcon />
                            <span>{logo ? t('storeModal.changeLogo') : t('storeModal.addLogo')}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handleLogoCapture} />
                        </label>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{store ? t('common.save') : t('storeModal.title.add')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
  };

  const ProductModal: React.FC<{onClose: () => void, product: Product | null}> = ({onClose, product}) => {
    const [name, setName] = useState(product?.name || '');
    const [categoryId, setCategoryId] = useState(product?.categoryId || '');
    const [image, setImage] = useState<string | null>(product?.image || null);
    const [variants, setVariants] = useState<ProductVariant[]>(product?.variants || [{ id: Date.now().toString(), weight: 0, unit: 'g', barcode: null, prices: [] }]);
    
    const handleImageCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const base64 = await fileToBase64(file);
            setImage(base64);
        }
    };

    const handleVariantChange = (index: number, field: keyof Omit<ProductVariant, 'id'|'prices'>, value: string | number) => {
        const newVariants = [...variants];
        (newVariants[index] as any)[field] = value;
        setVariants(newVariants);
    };

    const addVariant = () => {
        setVariants([...variants, { id: Date.now().toString(), weight: 0, unit: 'g', barcode: null, prices: [] }]);
    };

    const removeVariant = (index: number) => {
        if (variants.length > 1) {
            setVariants(variants.filter((_, i) => i !== index));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && categoryId && variants.every(v => v.weight > 0)) {
            if (product && product.id) {
                setProducts(prev => prev.map(p => p.id === product.id ? {...p, name, categoryId, image, variants} : p));
            } else {
                const newProduct: Product = {
                    id: Date.now().toString(),
                    name: name.trim(),
                    categoryId,
                    image,
                    isFavorite: product?.isFavorite || false,
                    variants: variants,
                };
                setProducts(prev => [...prev, newProduct]);
            }
            onClose();
        } else {
            alert(t('alert.productFormError'));
        }
    }
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg max-h-full overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{product?.id ? t('productModal.title.edit') : t('productModal.title.add')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('productModal.namePlaceholder')} className="w-full p-2 border rounded" required />
                
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full p-2 border rounded" required>
                    <option value="" disabled>{t('productModal.categoryPlaceholder')}</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
                
                <div className="flex items-center gap-4">
                    {image && <img src={image} alt="Product" className="w-20 h-20 object-cover rounded"/>}
                    <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded text-gray-500 hover:bg-gray-50">
                        <CameraIcon />
                        <span>{image ? t('productModal.changePhoto') : t('productModal.takePhoto')}</span>
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageCapture} />
                    </label>
                </div>
                
                <div className="space-y-3">
                    <h3 className="font-semibold">{t('productModal.variantsTitle')}</h3>
                    {variants.map((variant, index) => (
                        <div key={variant.id} className="p-3 border rounded space-y-2 bg-gray-50">
                            <div className="grid grid-cols-2 gap-2">
                                <input type="number" value={variant.weight} onChange={e => handleVariantChange(index, 'weight', parseFloat(e.target.value))} placeholder={t('productModal.weightPlaceholder')} className="w-full p-2 border rounded" required min="0" />
                                <select value={variant.unit} onChange={e => handleVariantChange(index, 'unit', e.target.value)} className="w-full p-2 border rounded">
                                    {units.map(u => <option key={u} value={u}>{u}</option>)}
                                </select>
                            </div>
                             <input type="text" value={variant.barcode || ''} onChange={e => handleVariantChange(index, 'barcode', e.target.value)} placeholder={t('productModal.barcodePlaceholder')} className="w-full p-2 border rounded" />
                             {variants.length > 1 && <button type="button" onClick={() => removeVariant(index)} className="text-red-500 text-xs hover:underline">{t('common.remove')}</button>}
                        </div>
                    ))}
                    <button type="button" onClick={addVariant} className="text-sm text-blue-600 hover:underline">{t('productModal.addVariant')}</button>
                </div>

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{product?.id ? t('common.saveChanges') : t('common.add')}</button>
                </div>
            </form>
        </div>
      </div>
    );
  };
  
  const PriceModal: React.FC<{onClose: () => void, data: {product: Product, variantId: string, storeId?: string}}> = ({onClose, data}) => {
    const { product, variantId, storeId: initialStoreId } = data;
    const variant = product.variants.find(v => v.id === variantId);
    const [price, setPrice] = useState('');
    const [storeId, setStoreId] = useState<string>(initialStoreId || (stores.length > 0 ? stores[0].id : ''));

    useEffect(() => {
        if (!variant) return;
        const storePrice = variant.prices.find(sp => sp.storeId === storeId);
        if (storePrice && storePrice.history.length > 0) {
            const latestHistory = [...storePrice.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
            setPrice(String(latestHistory.price));
        } else {
            setPrice('');
        }
    }, [variant, storeId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const priceValue = parseFloat(price);
        if (priceValue > 0 && storeId) {
            setProducts(prevProducts => prevProducts.map(p => {
                if (p.id !== product.id) return p;

                const updatedVariants = p.variants.map(v => {
                    if (v.id !== variantId) return v;

                    const newPriceHistory = { price: priceValue, date: new Date().toISOString() };
                    const storePriceIndex = v.prices.findIndex(sp => sp.storeId === storeId);
                    
                    let updatedPrices;
                    if (storePriceIndex > -1) {
                        updatedPrices = [...v.prices];
                        updatedPrices[storePriceIndex].history.push(newPriceHistory);
                    } else {
                        updatedPrices = [...v.prices, { storeId, history: [newPriceHistory] }];
                    }
                    return { ...v, prices: updatedPrices };
                });
                return { ...p, variants: updatedVariants };
            }));
            onClose();
        }
    };
    if (stores.length === 0) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md text-center">
                  <h2 className="text-xl font-bold mb-4">{t('priceModal.noStoresTitle')}</h2>
                  <p className="mb-4">{t('priceModal.noStoresBody')}</p>
                  <button onClick={onClose} className="px-4 py-2 bg-blue-600 text-white rounded">{t('common.ok')}</button>
              </div>
            </div>
        );
    }
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{t('priceModal.title', { productName: `${product.name} (${variant?.weight}${variant?.unit})` })}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <select value={storeId} onChange={e => setStoreId(e.target.value)} className="w-full p-2 border rounded">
                        {stores.map(store => <option key={store.id} value={store.id}>{store.name}</option>)}
                    </select>
                    <input type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder={t('priceModal.pricePlaceholder')} className="w-full p-2 border rounded" required />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{t('common.add')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
  };
  
    const RecipeModal: React.FC<{onClose: () => void, recipe: Recipe | null}> = ({onClose, recipe}) => {
        const [name, setName] = useState(recipe?.name || '');
        const [link, setLink] = useState(recipe?.link || '');
        const [notes, setNotes] = useState(recipe?.notes || '');
        const [ingredients, setIngredients] = useState<RecipeIngredient[]>(recipe?.ingredients || []);
        const [image, setImage] = useState<string | null>(recipe?.image || null);
        
        const handleImageCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
            if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                const base64 = await fileToBase64(file);
                setImage(base64);
            }
        };

        const availableProducts = products
          .filter(p => !ingredients.some(i => i.productId === p.id))
          .sort((a, b) => a.name.localeCompare(b.name));

        const addIngredient = (productId: string) => {
            if (productId) {
                const product = products.find(p => p.id === productId);
                if (product) {
                    setIngredients(prev => [...prev, { productId, quantity: 1, unit: product.variants[0]?.unit || 'pcs' }]);
                }
            }
        };

        const updateIngredient = (productId: string, field: 'quantity' | 'unit', value: string | number) => {
            setIngredients(prev => prev.map(ing => ing.productId === productId ? { ...ing, [field]: value } : ing));
        };

        const removeIngredient = (productId: string) => {
            setIngredients(prev => prev.filter(ing => ing.productId !== productId));
        };

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if (name.trim() && ingredients.length > 0) {
                const newRecipe: Recipe = {
                    id: recipe?.id || Date.now().toString(),
                    name: name.trim(),
                    link: link?.trim() || null,
                    notes: notes?.trim() || null,
                    ingredients,
                    image,
                    isFavorite: recipe?.isFavorite || false,
                };
                if (recipe) {
                    setRecipes(prev => prev.map(r => r.id === recipe.id ? newRecipe : r));
                } else {
                    setRecipes(prev => [...prev, newRecipe]);
                }
                onClose();
            } else {
              alert(t('alert.recipeFormError'));
            }
        };

        const ingredientsByCategory = ingredients.reduce((acc, ing) => {
            const product = products.find(p => p.id === ing.productId);
            if (!product) return acc;
            const categoryId = product.categoryId;
            if (!acc[categoryId]) {
              acc[categoryId] = [];
            }
            acc[categoryId].push(ing);
            return acc;
          }, {} as Record<string, RecipeIngredient[]>);
        
        const availableProductsByCategory = availableProducts.reduce((acc, product) => {
            const categoryId = product.categoryId || 'other';
            if (!acc[categoryId]) {
                acc[categoryId] = [];
            }
            acc[categoryId].push(product);
            return acc;
        }, {} as Record<string, Product[]>);
    
        const sortedCategoryIds = Object.keys(availableProductsByCategory).sort((a, b) => {
            const catA = categories.find(c => c.id === a);
            const catB = categories.find(c => c.id === b);
            if (a === 'other') return 1;
            if (b === 'other') return -1;
            return (catA?.name || 'z').localeCompare(catB?.name || 'z');
        });

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-full overflow-y-auto">
                    <h2 className="text-xl font-bold mb-4">{recipe ? t('recipeModal.title.edit') : t('recipeModal.title.add')}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('recipeModal.namePlaceholder')} className="w-full p-2 border rounded" required />
                        
                        <div className="flex items-center gap-4">
                            {image ? <img src={image} alt="Recipe" className="w-20 h-20 object-cover rounded"/> : <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center text-gray-400">{t('recipeModal.noImage')}</div>}
                            <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded text-gray-500 hover:bg-gray-50">
                                <CameraIcon />
                                <span>{image ? t('recipeModal.changePhoto') : t('recipeModal.addPhoto')}</span>
                                <input type="file" accept="image/*" className="hidden" onChange={handleImageCapture} />
                            </label>
                        </div>

                        <input type="url" value={link || ''} onChange={e => setLink(e.target.value)} placeholder={t('recipeModal.linkPlaceholder')} className="w-full p-2 border rounded" />
                        <textarea value={notes || ''} onChange={e => setNotes(e.target.value)} placeholder={t('recipeModal.notesPlaceholder')} className="w-full p-2 border rounded h-24" />
                        
                        <div>
                            <h3 className="font-semibold mb-2">{t('recipeModal.ingredientsTitle')}</h3>
                            <div className="space-y-4">
                                {Object.entries(ingredientsByCategory).map(([categoryId, catIngredients]) => {
                                    const category = categories.find(c => c.id === categoryId);
                                    const bgColor = category?.color === '#FFFFFF' ? '#F9FAFB' : category?.color;
                                    return (
                                        <div key={categoryId} className="p-3 rounded-lg" style={{ backgroundColor: bgColor }}>
                                            <h4 className="font-semibold text-gray-700 text-sm mb-2 border-b border-gray-300 pb-1">{category?.name || t('category.other')}</h4>
                                            <div className="space-y-2 pl-2">
                                                {catIngredients.map(ing => {
                                                    const product = products.find(p => p.id === ing.productId);
                                                    if (!product) return null;
                                                    return (
                                                        <div key={ing.productId} className="grid grid-cols-4 items-center gap-2">
                                                            <span className="col-span-2">{product.name}</span>
                                                            <div className="flex items-center gap-1">
                                                              <input 
                                                                  type="number"
                                                                  value={ing.quantity}
                                                                  onChange={(e) => updateIngredient(ing.productId, 'quantity', parseFloat(e.target.value) || 0)}
                                                                  className="w-full p-1 border rounded text-sm"
                                                              />
                                                              <select 
                                                                  value={ing.unit} 
                                                                  onChange={(e) => updateIngredient(ing.productId, 'unit', e.target.value)}
                                                                  className="border rounded p-1 text-sm bg-gray-100"
                                                              >
                                                                  {units.map(u => <option key={u} value={u}>{u}</option>)}
                                                              </select>
                                                            </div>
                                                            <button type="button" onClick={() => removeIngredient(ing.productId)} className="text-red-500 hover:text-red-700 justify-self-end">
                                                                <TrashIcon />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {availableProducts.length > 0 && (
                                <div className="flex items-center gap-2 mt-3">
                                    <select 
                                        onChange={e => addIngredient(e.target.value)} 
                                        value=""
                                        className="flex-1 p-2 border rounded"
                                    >
                                        <option value="" disabled>{t('recipeModal.addIngredientPlaceholder')}</option>
                                        {sortedCategoryIds.flatMap(categoryId => {
                                            const category = categories.find(c => c.id === categoryId);
                                            const categoryProducts = availableProductsByCategory[categoryId];
                                            const bgColor = category?.color === '#FFFFFF' ? '#F9FAFB' : category?.color;

                                            return [
                                                <option key={`header-${categoryId}`} disabled style={{ backgroundColor: bgColor, fontWeight: 'bold', color: '#374151' }}>
                                                    -- {category?.name || t('category.other')} --
                                                </option>,
                                                ...categoryProducts.map(p => (
                                                    <option key={p.id} value={p.id} className="pl-4">
                                                        &nbsp;&nbsp;{p.name}
                                                    </option>
                                                ))
                                            ];
                                        })}
                                    </select>
                                </div>
                            )}
                            {ingredients.length > 0 && availableProducts.length === 0 && <p className="text-sm text-gray-500 mt-2">{t('recipeModal.allProductsAdded')}</p>}
                             {products.length === 0 && <p className="text-sm text-gray-500 mt-2">{t('recipeModal.noProducts')}</p>}
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{recipe ? t('common.saveChanges') : t('common.add')}</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

  const PriceHistoryChart: React.FC<{ data: { date: string; price: number }[] }> = ({ data }) => {
    if (!data || data.length < 2) {
      return <div className="text-center text-gray-500 text-sm py-4">{t('product.noDataForChart')}</div>;
    }
    const chartData = data.map(item => ({
      date: new Date(item.date).toLocaleDateString(),
      price: item.price
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
    return (
      <div className="h-40 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" fontSize={10} />
            <YAxis fontSize={10} />
            <Tooltip formatter={(value: number) => `${value.toFixed(2)}${currency}`} />
            <Legend />
            <Line type="monotone" dataKey="price" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };
  
  const ProductDetailModal: React.FC<{onClose: () => void, product: Product, onEdit: (product: Product) => void, onDelete: (productId: string, productName: string) => void }> = ({onClose, product, onEdit, onDelete}) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-full overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{t('productDetailModal.title')}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>
                
                <div className="flex items-start gap-4 mb-4">
                    <img src={product.image ? product.image : `https://picsum.photos/seed/${product.id}/150`} alt={product.name} className="w-24 h-24 object-cover rounded-md bg-gray-200"/>
                    <div className="flex-1">
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <p className="text-sm text-gray-500">{categories.find(c => c.id === product.categoryId)?.name}</p>
                        <button onClick={() => onEdit(product)} className="mt-2 px-3 py-1 text-sm bg-yellow-100 text-yellow-800 rounded flex items-center gap-1">
                          <PencilIcon /> {t('common.edit')}
                        </button>
                    </div>
                </div>
                
                <h4 className="font-semibold text-md mb-2">{t('product.variants')}</h4>
                <div className="space-y-4">
                    {product.variants.map(variant => {
                        const standardPriceInfo = getStandardPriceForVariant(variant);
                        return (
                        <div key={variant.id} className="p-3 border rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                                <div>
                                    <span className="font-bold">{variant.weight}{variant.unit}</span>
                                    {standardPriceInfo && (
                                        <span className="text-sm text-gray-500 ml-2">
                                            ({standardPriceInfo.value.toFixed(2)}{currency} / {standardPriceInfo.unit} {t('product.atStore', { storeName: standardPriceInfo.storeName })})
                                        </span>
                                    )}
                                </div>
                                <button onClick={() => setPriceModalData({product, variantId: variant.id})} className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded flex items-center gap-1"><PriceTagIcon /> {t('product.addPrice')}</button>
                            </div>
                            <p className="text-xs text-gray-500 mb-2">{variant.barcode ? `BC: ${variant.barcode}` : t('product.noBarcode')}</p>
                            
                            {variant.prices.length > 0 ? (
                                <div>
                                    <h5 className="font-semibold text-sm">{t('product.priceHistory')}</h5>
                                    {variant.prices.map(priceInfo => {
                                        const store = stores.find(s => s.id === priceInfo.storeId);
                                        const sortedHistory = [...priceInfo.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                                        const latestHistory = sortedHistory[0];
                                        const previousHistory = sortedHistory[1] || null;

                                        if (!latestHistory) return null;

                                        return (
                                            <div key={priceInfo.storeId} className="mt-2 p-2 border-t">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <span className="font-medium text-gray-700">{store?.name || t('product.unknownStore')}</span>
                                                        {previousHistory && (
                                                            <div className="flex items-center text-xs text-green-700 font-semibold mt-1">
                                                                <span>{previousHistory.price.toFixed(2)}{currency}</span>
                                                                {latestHistory.price > previousHistory.price ? (
                                                                    <ArrowUpIcon className="w-3 h-3 text-red-500 ml-1" />
                                                                ) : (
                                                                    <ArrowDownIcon className="w-3 h-3 text-green-500 ml-1" />
                                                                )}
                                                                <span className="text-gray-500 ml-1">({new Date(previousHistory.date).toLocaleDateString()})</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="text-right">
                                                        <button 
                                                            onClick={() => setPriceModalData({product, variantId: variant.id, storeId: priceInfo.storeId})}
                                                            className="font-bold text-blue-600 text-lg"
                                                        >
                                                            {latestHistory.price.toFixed(2)}{currency}
                                                        </button>
                                                        <p className="text-xs text-gray-500">{new Date(latestHistory.date).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <PriceHistoryChart data={priceInfo.history} />
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 text-center py-4">{t('product.noPriceDataForVariant')}</p>
                            )}
                        </div>
                    )})}
                </div>
                  
                <div className="flex justify-between items-center gap-2 mt-6">
                     <button
                        type="button"
                        onClick={() => onDelete(product.id, product.name)}
                        className="px-4 py-2 bg-red-100 text-red-700 rounded flex items-center gap-2 hover:bg-red-200"
                    >
                        <TrashIcon /> {t('common.delete')}
                    </button>
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.close')}</button>
                </div>
            </div>
        </div>
    );
  };

    const CategoryModal: React.FC<{onClose: () => void, category: ProductCategory | null, onSave: (category: ProductCategory) => void, onDelete?: (categoryId: string) => void}> = ({onClose, category, onSave, onDelete}) => {
        const [name, setName] = useState(category?.name || '');
        const [color, setColor] = useState(category?.color || '#FFFFFF');
        const [icon, setIcon] = useState(category?.icon || 'other');
        const availableColors = ['#FFFFFF', '#FECACA', '#FED7AA', '#FEF08A', '#D9F99D', '#BFDBFE', '#E9D5FF', '#E5E7EB']; // White, Red, Orange, Yellow, Green, Blue, Purple, Gray
        
        const handleSave = () => {
             if (name.trim()) {
                onSave({
                    id: category?.id || Date.now().toString(),
                    name: name.trim(),
                    color,
                    icon,
                });
            }
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-full overflow-y-auto">
                    <h2 className="text-xl font-bold mb-4">{category ? t('categoryModal.title.edit') : t('categoryModal.title.add')}</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('categoryModal.nameLabel')}</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full p-2 border rounded" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">{t('categoryModal.iconLabel')}</label>
                            <div className="mt-2 grid grid-cols-6 gap-2">
                                {Object.keys(iconRegistry).map(key => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setIcon(key)}
                                        className={`p-2 rounded-lg border-2 flex justify-center items-center ${icon === key ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-400'}`}
                                        aria-label={key}
                                    >
                                        {getIconByKey(key)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('categoryModal.colorLabel')}</label>
                            <div className="mt-2 flex gap-2 flex-wrap">
                                {availableColors.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => setColor(c)}
                                        className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'}`}
                                        style={{ backgroundColor: c }}
                                        aria-label={c}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-between items-center">
                         {category && onDelete ? (
                            <button onClick={() => onDelete(category.id)} className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700">{t('categoryModal.deleteButton')}</button>
                         ) : <div />}
                        <div className="flex gap-2">
                           <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                           <button type="button" onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">{t('common.save')}</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const SettingsModal: React.FC<{
      onClose: () => void;
      currentCurrency: string;
      onCurrencyChange: (newCurrency: string) => void;
    }> = ({ onClose, currentCurrency, onCurrencyChange }) => {
        const { t, setLanguage, language, languages } = useTranslation();
        const [selectedLanguage, setSelectedLanguage] = useState(language);
        const [selectedCurrency, setSelectedCurrency] = useState(currentCurrency);
        const currencies = ['€', '$', 'RON', '£', 'MDL'];
    
        const handleSave = () => {
            if (language !== selectedLanguage) {
                setLanguage(selectedLanguage);
            }
            if (currentCurrency !== selectedCurrency) {
                onCurrencyChange(selectedCurrency);
            }
            onClose();
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
                    <h2 className="text-xl font-bold mb-4">{t('settingsModal.title')}</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('settingsModal.language')}</label>
                            <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white">
                                {languages.map(lang => (
                                    <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('settingsModal.currency')}</label>
                            <select value={selectedCurrency} onChange={e => setSelectedCurrency(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white">
                                {currencies.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">{t('common.cancel')}</button>
                        <button type="button" onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">{t('common.save')}</button>
                    </div>
                </div>
            </div>
        );
    };

    const calculateShoppingListItemPrice = (item: ShoppingListItem & { product: Product }): { price: number; storeName: string; } | null => {
        const priceInfo = getCheapestPriceInfoForProduct(item.product);
        if (!priceInfo) return null;
    
        let itemPrice: number | null = null;
        let quantityInStandardUnit: number = item.totalQuantity;
    
        if (priceInfo.unit === t('product.unit_pc')) {
            if (item.unit === 'pcs') {
                itemPrice = quantityInStandardUnit * priceInfo.currentPrice;
            }
        } else if (priceInfo.unit === 'kg') {
            if (item.unit === 'g') {
                quantityInStandardUnit = item.totalQuantity / 1000;
            } else if (item.unit !== 'kg') {
                return null; // Incompatible units
            }
            itemPrice = quantityInStandardUnit * priceInfo.currentPrice;
        } else if (priceInfo.unit === 'l') {
            if (item.unit === 'ml') {
                quantityInStandardUnit = item.totalQuantity / 1000;
            } else if (item.unit !== 'l') {
                return null; // Incompatible units
            }
            itemPrice = quantityInStandardUnit * priceInfo.currentPrice;
        }
    
        if (itemPrice !== null && !isNaN(itemPrice) && isFinite(itemPrice)) {
            return { price: itemPrice, storeName: priceInfo.storeName };
        }
    
        return null;
    }

  const renderView = () => {
    switch(view) {
        case 'products': {
          const productsByCategory = products.reduce((acc, product) => {
            const categoryId = product.categoryId || 'other';
            if (!acc[categoryId]) {
              acc[categoryId] = [];
            }
            acc[categoryId].push(product);
            return acc;
          }, {} as Record<string, Product[]>);

          const lowerCaseQuery = searchQuery.toLowerCase();

          if (!selectedCategoryId) {
            const filteredCategories = categories.filter(category => {
                const productCount = productsByCategory[category.id]?.length || 0;
                if (products.length > 0 && productCount === 0 && !searchQuery) return false;
                if (!searchQuery) return true;
                return category.name.toLowerCase().includes(lowerCaseQuery) || 
                       (productsByCategory[category.id] || []).some(p => p.name.toLowerCase().includes(lowerCaseQuery));
            });

            return (
              <div className="grid grid-cols-3 gap-4">
                {filteredCategories.map(category => {
                  const productCount = productsByCategory[category.id]?.length || 0;
                  return (
                    <div key={category.id}>
                      <button
                        onClick={() => setSelectedCategoryId(category.id)}
                        className={`p-4 rounded-lg shadow text-center aspect-square flex flex-col justify-center items-center hover:shadow-md transition-shadow disabled:opacity-50 w-full h-full ${category.color === '#FFFFFF' ? 'bg-white' : ''}`}
                        style={{ backgroundColor: category.color }}
                        disabled={productCount === 0}
                      >
                        <div className="mb-2">{getIconByKey(category.icon)}</div>
                        <span className="font-bold text-gray-800">{category.name}</span>
                        <span className="text-sm text-gray-500">{t('product.itemCount', { count: productCount })}</span>
                      </button>
                    </div>
                  );
                })}
                {searchQuery === '' && (
                    <div>
                        <button
                            onClick={() => { setActiveCategoryForModal(null); setIsCategoryModalOpen(true); }}
                            className="p-4 rounded-lg shadow text-center aspect-square flex flex-col justify-center items-center hover:shadow-md transition-shadow w-full h-full bg-gray-50 border-2 border-dashed border-gray-300 text-gray-500 hover:bg-gray-100 hover:border-gray-400"
                        >
                            <PlusIcon />
                            <span className="font-bold text-sm mt-2">{t('category.add_new')}</span>
                        </button>
                    </div>
                )}
                {filteredCategories.length === 0 && <p className="text-center text-gray-500 py-8 col-span-3">{products.length === 0 ? t('product.noProducts') : "No results found."}</p>}
              </div>
            );
          }
          
          const selectedCategory = categories.find(c => c.id === selectedCategoryId);
          const categoryProducts = productsByCategory[selectedCategoryId] || [];
          const filteredProducts = categoryProducts.filter(p => p.name.toLowerCase().includes(lowerCaseQuery));

          return (
            <div>
              <div className="flex items-center gap-2 mb-4 sticky top-[84px] bg-gray-100 py-2 -mx-4 px-4 z-5 border-b">
                <button onClick={() => setSelectedCategoryId(null)} className="p-1 rounded-full hover:bg-gray-200">
                    <ChevronLeftIcon />
                </button>
                <h2 className="text-xl font-bold">{selectedCategory?.name}</h2>
                {selectedCategory && (
                    <button onClick={() => { setActiveCategoryForModal(selectedCategory); setIsCategoryModalOpen(true); }} className="p-1 rounded-full text-gray-600 hover:bg-gray-200" aria-label={t('common.settings')}>
                        <SettingsIcon />
                    </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-4">
                {filteredProducts.map(p => {
                      const cheapestPriceInfo = getCheapestPriceInfoForProduct(p);
                      const isInList = shoppingList.some(item => item.productId === p.id);
                      return (
                        <div key={p.id} className="bg-white rounded-lg shadow flex flex-col overflow-hidden">
                            <div className="relative w-full aspect-square bg-gray-200 group">
                                <button onClick={() => { setProductForDetail(p); setIsProductDetailModalOpen(true); }} className="w-full h-full">
                                  <img src={p.image ? p.image : `https://picsum.photos/seed/${p.id}/200`} alt={p.name} className="w-full h-full object-cover"/>
                                </button>

                                <button 
                                  onClick={() => toggleFavorite(p.id)} 
                                  className="absolute top-2 right-2 bg-white/70 backdrop-blur-sm p-1.5 rounded-full text-gray-700 hover:text-red-500 transition-colors z-10"
                                  aria-label={p.isFavorite ? "Remove from favorites" : "Add to favorites"}
                                >
                                    <HeartIcon filled={!!p.isFavorite} />
                                </button>

                                <button 
                                   onClick={() => {
                                      if(isInList) {
                                        setShoppingList(prev => prev.filter(item => item.productId !== p.id));
                                      } else {
                                        const defaultVariant = p.variants[0];
                                        if (defaultVariant) {
                                            setShoppingList(prev => [...prev, {productId: p.id, totalQuantity: defaultVariant.weight, unit: defaultVariant.unit, isBought: false}]);
                                        }
                                      }
                                   }}
                                   className={`absolute bottom-2 right-2 p-2 rounded-full shadow-md transition-transform group-hover:scale-110 z-10 ${isInList ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'}`}
                                   aria-label={isInList ? "Remove from list" : "Add to list"}
                                >
                                   {isInList ? <CheckCircleIcon /> : <PlusIcon />}
                                </button>
                            </div>
                            <div className="p-2 flex flex-col flex-1">
                                <h3 className="font-bold text-sm flex-1 mb-1">{p.name}</h3>
                                <div className="mb-2 min-h-[70px] flex flex-col justify-end">
                                    {cheapestPriceInfo ? (
                                        <>
                                            <button 
                                                onClick={() => setPriceModalData({product: p, variantId: cheapestPriceInfo.variantId, storeId: cheapestPriceInfo.storeId})}
                                                className="text-lg font-bold text-red-600 w-full text-left"
                                            >
                                                {`${cheapestPriceInfo.currentPrice.toFixed(2)}${currency} / ${cheapestPriceInfo.unit}`}
                                            </button>
                                            
                                            {cheapestPriceInfo.previousPrice !== null && cheapestPriceInfo.previousPriceDate && (
                                                <div className="flex items-center text-xs text-green-700 font-semibold">
                                                    <span>{cheapestPriceInfo.previousPrice.toFixed(2)}{currency}</span>
                                                    {cheapestPriceInfo.currentPrice > cheapestPriceInfo.previousPrice ? (
                                                        <ArrowUpIcon className="w-3 h-3 text-red-500 ml-1" />
                                                    ) : (
                                                        <ArrowDownIcon className="w-3 h-3 text-green-500 ml-1" />
                                                    )}
                                                    <span className="text-gray-500 ml-1">({new Date(cheapestPriceInfo.previousPriceDate).toLocaleDateString()})</span>
                                                </div>
                                            )}

                                            <p className="text-xs text-blue-600">
                                                {new Date(cheapestPriceInfo.currentPriceDate).toLocaleDateString()}
                                            </p>
                                            
                                            <p className="text-xs text-gray-800 font-bold">
                                                {t('product.atStore', { storeName: cheapestPriceInfo.storeName })}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-xs text-gray-600 font-semibold leading-tight">
                                            {t('product.noPriceAvailable')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                      )
                    })}
                {filteredProducts.length === 0 && <p className="text-center text-gray-500 py-8 col-span-3">{categoryProducts.length === 0 ? t('product.noProductsInCategory') : "No results found."}</p>}
              </div>
            </div>
          );
        }
        case 'stores': {
            const sortedStores = [...stores].sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
            return (
              <div className="grid grid-cols-3 gap-4">
                {sortedStores.map(s => (
                  <div key={s.id} className="bg-white rounded-lg shadow flex flex-col overflow-hidden group">
                    <div className="relative w-full aspect-square bg-gray-100">
                      <img src={s.logo ? s.logo : `https://picsum.photos/seed/${s.id}/200`} alt={s.name} className="w-full h-full object-contain p-2" />
                      <button
                        onClick={() => toggleFavoriteStore(s.id)}
                        className="absolute top-2 right-2 bg-white/70 backdrop-blur-sm p-1.5 rounded-full text-gray-700 hover:text-red-500 transition-colors z-10"
                        aria-label={s.isFavorite ? "Remove from favorites" : "Add to favorites"}
                      >
                        <HeartIcon filled={!!s.isFavorite} />
                      </button>
                    </div>
                    <div className="p-2 flex flex-col flex-1">
                      <h3 className="font-bold text-sm text-center flex-1 mb-2">{s.name}</h3>
                      <div className="flex justify-center gap-4">
                        <button onClick={() => { setEditingStore(s); setIsStoreModalOpen(true); }} className="p-2 text-gray-600 hover:text-blue-600">
                          <PencilIcon />
                        </button>
                        <button onClick={() => setStores(prev => prev.filter(store => store.id !== s.id))} className="p-2 text-gray-600 hover:text-red-600">
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {stores.length === 0 && <p className="text-center text-gray-500 py-8 col-span-3">{t('store.noStores')}</p>}
                {stores.length > 0 && stores.some(s => s.logo === null) && <p className="text-xs text-gray-400 text-center pt-2 col-span-3">{t('store.defaultStoresNote')}</p>}
              </div>
            );
          }
        case 'recipes': {
            const lowerCaseRecipeQuery = recipeSearchQuery.toLowerCase();
            const filteredRecipes = recipes.filter(recipe => {
                if (!lowerCaseRecipeQuery) return true;
                const recipeNameMatches = recipe.name.toLowerCase().includes(lowerCaseRecipeQuery);
                const ingredientNameMatches = recipe.ingredients.some(ing => {
                    const product = products.find(p => p.id === ing.productId);
                    return product?.name.toLowerCase().includes(lowerCaseRecipeQuery);
                });
                return recipeNameMatches || ingredientNameMatches;
            });

            const sortedRecipes = [...filteredRecipes].sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
            
            return (
              <div>
                <div className="mb-4 relative w-full">
                    <input
                        type="text"
                        placeholder={t('header.searchRecipesPlaceholder')}
                        value={recipeSearchQuery}
                        onChange={e => setRecipeSearchQuery(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <SearchIcon className="w-5 h-5" />
                    </div>
                </div>
                <div className="space-y-4">
                  {sortedRecipes.map(recipe => {
                      const handleEditClick = () => {
                          setEditingRecipe(recipe);
                          setIsRecipeModalOpen(true);
                      };
                      return (
                          <div key={recipe.id} className="bg-white p-4 rounded-lg shadow flex items-center gap-4">
                              <button onClick={handleEditClick} className="flex-shrink-0 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                                  <img 
                                    src={recipe.image ? recipe.image : `https://picsum.photos/seed/${recipe.id}/100`} 
                                    alt={recipe.name} 
                                    className="w-24 h-24 object-cover rounded-md bg-gray-200"
                                  />
                              </button>
                              <div className="flex-1 min-w-0">
                                <button onClick={handleEditClick} className="w-full text-left rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 p-1">
                                    <h3 className="font-bold text-lg truncate hover:underline">{recipe.name}</h3>
                                </button>
                                <p className="text-sm text-gray-600 pl-1">{recipe.ingredients.length} {t('recipe.ingredients')}</p>
                                {recipe.link && <a href={recipe.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-500 hover:underline block truncate pl-1">{t('recipe.viewInstructions')}</a>}
                                {recipe.notes && <p className="text-sm mt-2 p-2 bg-gray-50 rounded line-clamp-2">{recipe.notes}</p>}
                                 <div className="mt-3 pl-1">
                                  <button onClick={() => handleCookRecipe(recipe)} className="px-3 py-1 text-sm bg-green-500 text-white rounded">{t('recipe.cookThis')}</button>
                                </div>
                              </div>
                              <div className="flex flex-col items-center gap-2 self-start">
                                 <button 
                                    onClick={() => toggleFavoriteRecipe(recipe.id)}
                                    className="p-2 text-gray-600 hover:text-red-500"
                                    aria-label={recipe.isFavorite ? "Remove from favorites" : "Add to favorites"}
                                  >
                                      <HeartIcon filled={!!recipe.isFavorite} />
                                  </button>
                                  <button onClick={() => setRecipes(prev => prev.filter(r => r.id !== recipe.id))} className="p-2 text-gray-600 hover:text-red-600">
                                      <TrashIcon />
                                  </button>
                              </div>
                          </div>
                      );
                  })}
                  {recipes.length === 0 && <p className="text-center text-gray-500 py-8">{t('recipe.noRecipes')}</p>}
                  {recipes.length > 0 && sortedRecipes.length === 0 && <p className="text-center text-gray-500 py-8">{t('recipe.noResults')}</p>}
                </div>
              </div>
            );
          }
        case 'list': {
          const listItems = shoppingList.map(item => {
              const product = products.find(p => p.id === item.productId);
              return { ...item, product };
          }).filter((item): item is ShoppingListItem & { product: Product } => !!item.product);

          const estimatedTotal = listItems
              .filter(item => !item.isBought)
              .reduce((total, item) => {
                  const priceDetails = calculateShoppingListItemPrice(item);
                  return total + (priceDetails?.price || 0);
              }, 0);

          const itemsByCategory = listItems.reduce((acc, item) => {
            const categoryId = item.product.categoryId || 'other';
            if (!acc[categoryId]) { acc[categoryId] = []; }
            acc[categoryId].push(item);
            return acc;
          }, {} as Record<string, (ShoppingListItem & { product: Product })[]>);

          const sortedCategoryIds = Object.keys(itemsByCategory).sort((a, b) => {
            const catA = categories.find(c => c.id === a);
            const catB = categories.find(c => c.id === b);
            if (a === 'other') return 1;
            if (b === 'other') return -1;
            return (catA?.name || 'z').localeCompare(catB?.name || 'z');
          });

          return (
             <div className="bg-white p-4 rounded-lg shadow">
                 <div className="flex justify-between items-center mb-4 border-b pb-4">
                    <h2 className="text-2xl font-bold">{t('list.title')}</h2>
                    {listItems.length > 0 && (
                        <div className="text-right">
                            <span className="text-sm font-medium text-gray-500">{t('list.estimatedTotal')}</span>
                            <p className="text-2xl font-bold text-green-600">{estimatedTotal.toFixed(2)}{currency}</p>
                        </div>
                    )}
                 </div>

                 {listItems.length > 0 ? (
                    <div className="space-y-4">
                        {sortedCategoryIds.map(categoryId => {
                            const category = categories.find(c => c.id === categoryId);
                            const categoryItems = itemsByCategory[categoryId];
                            categoryItems.sort((a, b) => (a.isBought ? 1 : 0) - (b.isBought ? 1 : 0));
                            
                            const bgColor = category?.color === '#FFFFFF' ? '#F9FAFB' : category?.color;

                            return (
                                <div key={categoryId} className="p-3 rounded-lg" style={{ backgroundColor: bgColor }}>
                                    <h3 className="font-semibold text-gray-700 mb-2 border-b border-gray-300 pb-1">{category?.name || t('category.other')}</h3>
                                    <div className="space-y-1">
                                        {categoryItems.map(item => {
                                            const priceDetails = calculateShoppingListItemPrice(item);
                                            return (
                                           <div key={item.productId} className={`flex flex-col py-2 transition-all ${item.isBought ? 'opacity-60' : ''}`}>
                                                <div className="flex items-center px-2">
                                                    <div className="flex-1 flex items-center cursor-pointer" onClick={() => handleToggleBought(item.productId)}>
                                                        <img src={item.product!.image ? item.product!.image : `https://picsum.photos/seed/${item.product!.id}/100`} alt={item.product!.name} className="w-12 h-12 object-cover rounded" />
                                                        <div className="flex-1 ml-3">
                                                          <span className={`font-medium ${item.isBought ? 'line-through text-gray-500' : 'text-gray-800'}`}>{item.product!.name}</span>
                                                          {priceDetails && !item.isBought && (
                                                              <p className="text-sm text-gray-600">
                                                                  <span className="font-semibold">{priceDetails.price.toFixed(2)}{currency}</span>
                                                                  <span className="text-gray-500"> @ {priceDetails.storeName}</span>
                                                              </p>
                                                          )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                       {editingListItem?.productId === item.productId ? (
                                                            <input
                                                                type="number"
                                                                value={editingListItem.value}
                                                                onChange={e => setEditingListItem({...editingListItem, value: e.target.value})}
                                                                onBlur={(e) => handleUpdateQuantity(item.productId, e.target.value)}
                                                                onKeyDown={e => { if (e.key === 'Enter') handleUpdateQuantity(item.productId, (e.target as HTMLInputElement).value) }}
                                                                autoFocus
                                                                className="w-20 text-right font-bold text-lg p-1 border rounded"
                                                            />
                                                       ) : (
                                                        <button onClick={() => setEditingListItem({ productId: item.productId, value: String(item.totalQuantity) })} className="font-bold text-lg text-blue-600 p-1 rounded hover:bg-black/10">
                                                            {item.totalQuantity}
                                                        </button>
                                                       )}
                                                       <span className="text-sm text-gray-500">{item.unit}</span>
                                                       {item.recipeContributions && Object.keys(item.recipeContributions).length > 0 && (
                                                         <button onClick={() => setExpandedListItemId(expandedListItemId === item.productId ? null : item.productId)} className="p-1 text-gray-500 hover:text-gray-800">
                                                            <ChevronDownIcon />
                                                         </button>
                                                       )}
                                                       <button onClick={() => setShoppingList(prev => prev.filter(li => li.productId !== item.productId))} className="p-1 text-red-500 hover:text-red-700">
                                                          <TrashIcon />
                                                       </button>
                                                    </div>
                                                </div>
                                                {expandedListItemId === item.productId && item.recipeContributions && (
                                                    <div className="pl-20 pr-4 pb-3 text-sm text-gray-600">
                                                        <h4 className="font-semibold text-xs uppercase text-gray-400 mb-1">{t('list.breakdownTitle')}</h4>
                                                        <ul className="list-disc pl-5">
                                                            {Object.values(item.recipeContributions).map(contrib => (
                                                                <li key={contrib.name}>
                                                                    {contrib.name}: <span className="font-medium">{contrib.quantity}{item.unit}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                           </div>
                                        )})}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                 ) : (
                    <p className="text-center text-gray-500 py-8">{t('list.empty')}</p>
                 )}
             </div>
          );
        }
        case 'suggestions':
          return (
            <div className="space-y-4">
              <button
                onClick={handleGetSuggestions}
                disabled={isSuggesting || shoppingList.length === 0}
                className="w-full flex items-center justify-center gap-2 p-4 text-lg font-bold bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SparklesIcon />
                {isSuggesting ? t('suggest.thinking') : t('suggest.button')}
              </button>
              {error && <div className="bg-red-100 text-red-700 p-3 rounded">{error}</div>}
              {isSuggesting && <div className="text-center p-4">{t('suggest.analyzing')}</div>}
              {suggestion && (
                <div className="bg-white p-4 rounded-lg shadow-md animate-fade-in">
                  <h2 className="text-2xl font-bold mb-2">{t('suggest.planTitle')}</h2>
                  <p className="text-lg font-semibold text-green-600 mb-4">{t('suggest.totalCost')} {suggestion.grandTotal.toFixed(2)}{currency}</p>
                  <div className="space-y-4">
                    {/* FIX: Add Array.isArray check to ensure suggestion.plan is an array before mapping. */}
                    {Array.isArray(suggestion.plan) && suggestion.plan.map((storePlan, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h3 className="text-xl font-bold text-blue-700">{storePlan.storeName}</h3>
                        <p className="font-semibold mb-2">{t('suggest.storeTotal')} {storePlan.storeTotal.toFixed(2)}{currency}</p>
                        <ul className="divide-y">
                          {/* FIX: Add Array.isArray check to ensure storePlan.items is an array before mapping. */}
                          {Array.isArray(storePlan.items) && storePlan.items.map((item, itemIndex) => (
                            <li key={itemIndex} className="py-2 flex justify-between">
                              <div>
                                <span className="block">{item.productName}</span>
                                <span className="text-sm text-gray-500">{item.variantDescription}</span>
                              </div>
                              <span className="font-medium">{item.price.toFixed(2)}{currency}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
    }
  };

  const Fab: React.FC = () => {
    const action = () => {
      if (view === 'products') { setEditingProduct(null); setIsProductModalOpen(true); }
      if (view === 'stores') { setEditingStore(null); setIsStoreModalOpen(true); }
      if (view === 'recipes') { setEditingRecipe(null); setIsRecipeModalOpen(true); }
    };

    if (view === 'list' || view === 'suggestions') return null;

    return (
      <button onClick={action} className="fixed bottom-20 right-5 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-40">
        <PlusIcon />
      </button>
    );
  };
  
  return (
    <div className="font-sans">
      <div className="max-w-2xl mx-auto pb-24">
        <header className="p-4 bg-white shadow-md sticky top-0 z-10">
            <div className="flex justify-between items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800 shrink-0">{t('header.title')}</h1>
                 <div className="flex items-center gap-2 flex-1 justify-end">
                    {view === 'products' && (
                        <div className="relative w-full max-w-xs">
                            <input
                                type="text"
                                placeholder={t('header.searchPlaceholder')}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full p-2 pl-10 border rounded-lg bg-gray-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <SearchIcon className="w-5 h-5" />
                            </div>
                        </div>
                    )}
                </div>
                <button onClick={() => setIsSettingsModalOpen(true)} className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
                    <SettingsIcon />
                </button>
            </div>
        </header>

        <main className="p-4">
          {renderView()}
        </main>
      </div>

      <Fab />

      {isProductModalOpen && <ProductModal onClose={() => { setIsProductModalOpen(false); setEditingProduct(null); }} product={editingProduct} />}
      {isStoreModalOpen && <StoreModal onClose={() => { setIsStoreModalOpen(false); setEditingStore(null); }} store={editingStore} />}
      {isRecipeModalOpen && <RecipeModal onClose={() => { setIsRecipeModalOpen(false); setEditingRecipe(null); }} recipe={editingRecipe} />}
      {isSettingsModalOpen && <SettingsModal onClose={() => setIsSettingsModalOpen(false)} currentCurrency={currency} onCurrencyChange={setCurrency} />}
      {isProductDetailModalOpen && (
          <ProductDetailModal 
              product={productForDetail!}
              onClose={() => { setIsProductDetailModalOpen(false); setProductForDetail(null); }} 
              onEdit={handleEditFromDetail}
              onDelete={(productId, productName) => {
                  if (handleDeleteProduct(productId, productName)) {
                      setIsProductDetailModalOpen(false);
                      setProductForDetail(null);
                  }
              }}
          />
      )}
      {priceModalData && <PriceModal onClose={() => { setPriceModalData(null); }} data={priceModalData} />}
      {isCategoryModalOpen && (
          <CategoryModal
              category={activeCategoryForModal}
              onClose={() => { setIsCategoryModalOpen(false); setActiveCategoryForModal(null); }}
              onSave={handleSaveCategory}
              onDelete={activeCategoryForModal ? handleDeleteCategory : undefined}
          />
      )}

      <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-t max-w-2xl mx-auto border-t">
          <div className="flex justify-around">
              <NavButton icon={getIconByKey('product')} label={t('nav.products')} active={view==='products'} onClick={() => setView('products')} />
              <NavButton icon={getIconByKey('store')} label={t('nav.stores')} active={view==='stores'} onClick={() => setView('stores')} />
              <NavButton icon={getIconByKey('recipe')} label={t('nav.recipes')} active={view==='recipes'} onClick={() => setView('recipes')} />
              <NavButton icon={getIconByKey('list')} label={t('nav.list')} active={view==='list'} onClick={() => setView('list')} count={shoppingList.filter(i => !i.isBought).length} />
              <NavButton icon={<SparklesIcon />} label={t('nav.suggest')} active={view==='suggestions'} onClick={() => setView('suggestions')} />
          </div>
      </nav>
    </div>
  );
}

interface NavButtonProps {
    icon: React.ReactNode;
    label: string;
    active: boolean;
    onClick: () => void;
    count?: number;
}
const NavButton: React.FC<NavButtonProps> = ({ icon, label, active, onClick, count }) => {
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 text-sm transition-colors ${active ? 'text-blue-600' : 'text-gray-500 hover:text-blue-500'}`}>
            <div className="relative">
                {icon}
                {count && count > 0 && <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{count}</span>}
            </div>
            <span className="text-[10px]">{label}</span>
        </button>
    );
}

export default App;