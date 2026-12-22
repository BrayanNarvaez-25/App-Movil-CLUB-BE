import type { CatalogCategory, CatalogProduct } from '../types';
import { matchesFuzzyQuery } from '../utils/fuzzySearch';

/**
 * Simulación desacoplada del servicio API del proveedor de loyalty.
 * En producción, estos métodos se reemplazarán por llamadas HTTP reales.
 */

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'Hogar',
  'Cocina',
  'Tecnología',
  'Cuidado personal',
  'Tarjetas',
];

export const CATALOG_SUBCATEGORIES: Record<CatalogCategory, string[]> = {
  Hogar: ['Climatización', 'Limpieza', 'Organización'],
  Cocina: ['Preparación', 'Cafetería', 'Pequeños electrodomésticos'],
  Tecnología: ['Audio', 'Accesorios', 'Smart Home'],
  'Cuidado personal': ['Estilizado', 'Afeitado', 'Bienestar'],
  Tarjetas: ['Supermercado', 'Combustible', 'Entretenimiento'],
};

const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-01',
    sku: 'BE-COC-101',
    name: 'Freidora de aire digital 5,5 L',
    brand: 'Oster',
    category: 'Cocina',
    subcategory: 'Pequeños electrodomésticos',
    points: 2400,
    stock: 18,
    isNew: true,
    isTopRedeemed: true,
    description:
      'Cocción con circulación de aire caliente de 360 grados y canasta antiadherente desmontable apta para lavavajillas.',
    features: ['Capacidad de 5,5 litros', '8 programas preconfigurados', 'Temporizador digital de 60 minutos'],
    accentIcon: 'Flame',
  },
  {
    id: 'prod-02',
    sku: 'BE-TEC-204',
    name: 'Audífonos inalámbricos cancelación activa',
    brand: 'Sony',
    category: 'Tecnología',
    subcategory: 'Audio',
    points: 3200,
    stock: 12,
    isNew: true,
    description:
      'Diseño ligero con hasta 35 horas de batería y micrófonos integrados para llamadas claras en ruta o taller.',
    features: ['Bluetooth 5.2 multipunto', 'Carga rápida USB-C', 'Estuche rígido de viaje'],
    accentIcon: 'Headphones',
  },
  {
    id: 'prod-03',
    sku: 'BE-TAR-301',
    name: 'Tarjeta regalo Supermercado $25',
    brand: 'Supermercados del Ecuador',
    category: 'Tarjetas',
    subcategory: 'Supermercado',
    points: 750,
    stock: 95,
    isTopRedeemed: true,
    description:
      'Código digital válido en locales participantes a nivel nacional para compras de despensa y hogar.',
    features: ['Entrega digital en 24–48 h hábiles', 'Vigencia de 12 meses', 'Sin costo adicional'],
    accentIcon: 'CreditCard',
  },
  {
    id: 'prod-04',
    sku: 'BE-TAR-302',
    name: 'Bono de combustible $20',
    brand: 'Estaciones Aliadas',
    category: 'Tarjetas',
    subcategory: 'Combustible',
    points: 600,
    stock: 120,
    isTopRedeemed: true,
    description:
      'Cupón electrónico canjeable por gasolina extra, súper o diésel en estaciones de servicio afiliadas.',
    features: ['Válido en todo el país', 'Uso parcial permitido', 'Código único seguro'],
    accentIcon: 'Fuel',
  },
  {
    id: 'prod-05',
    sku: 'BE-HOG-401',
    name: 'Aspiradora vertical ciclónica 600 W',
    brand: 'Black+Decker',
    category: 'Hogar',
    subcategory: 'Limpieza',
    points: 1850,
    stock: 14,
    isNew: true,
    description:
      'Formato 2 en 1 vertical y de mano, ideal para pisos duros, alfombras del hogar e interior de vehículos.',
    features: ['Filtro HEPA lavable', 'Depósito de 800 ml sin bolsa', 'Cable de 5 metros'],
    accentIcon: 'Wind',
  },
  {
    id: 'prod-06',
    sku: 'BE-COC-108',
    name: 'Cafetera programable 12 tazas',
    brand: 'Hamilton Beach',
    category: 'Cocina',
    subcategory: 'Cafetería',
    points: 1350,
    stock: 22,
    isTopRedeemed: true,
    description:
      'Jarra de vidrio refractario, selector de intensidad y apagado automático a las 2 horas.',
    features: ['Panel digital frontal', 'Pausa para servir', 'Filtro permanente incluido'],
    accentIcon: 'Coffee',
  },
  {
    id: 'prod-07',
    sku: 'BE-TEC-210',
    name: 'Parlante portátil resistente al agua',
    brand: 'JBL',
    category: 'Tecnología',
    subcategory: 'Audio',
    points: 1650,
    stock: 25,
    isTopRedeemed: true,
    description:
      'Sonido potente en formato compacto con certificación IP67 contra polvo y salpicaduras.',
    features: ['12 horas de reproducción', 'Emparejamiento estéreo', 'Correa integrada'],
    accentIcon: 'Speaker',
  },
  {
    id: 'prod-08',
    sku: 'BE-CUI-501',
    name: 'Recortadora multifunción recargable',
    brand: 'Philips',
    category: 'Cuidado personal',
    subcategory: 'Afeitado',
    points: 1100,
    stock: 30,
    isNew: true,
    description:
      'Cuchillas autoafilables de acero inoxidable con 9 accesorios para barba, cabello y precisión.',
    features: ['60 minutos de uso inalámbrico', 'Cabezales lavables', 'Bolsa de almacenamiento'],
    accentIcon: 'Scissors',
  },
  {
    id: 'prod-09',
    sku: 'BE-HOG-405',
    name: 'Ventilador de torre silencioso 40"',
    brand: 'Midea',
    category: 'Hogar',
    subcategory: 'Climatización',
    points: 2100,
    stock: 9,
    description:
      'Tres velocidades, oscilación amplia y control remoto para dormitorios u oficinas.',
    features: ['Temporizador hasta 7,5 h', 'Base antideslizante', 'Bajo consumo eléctrico'],
    accentIcon: 'Fan',
  },
  {
    id: 'prod-10',
    sku: 'BE-COC-112',
    name: 'Licuadora de alto rendimiento 800 W',
    brand: 'Oster',
    category: 'Cocina',
    subcategory: 'Preparación',
    points: 1950,
    stock: 16,
    description:
      'Vaso de vidrio templado de 1,5 L y acople metálico de larga duración para hielo y batidos.',
    features: ['Cuchilla trituradora 4 aspas', '3 velocidades + pulso', 'Tapa con dosificador'],
    accentIcon: 'Zap',
  },
  {
    id: 'prod-11',
    sku: 'BE-TEC-215',
    name: 'Reloj inteligente deportivo',
    brand: 'Xiaomi',
    category: 'Tecnología',
    subcategory: 'Smart Home',
    points: 2250,
    stock: 11,
    isNew: true,
    description:
      'Pantalla AMOLED de 1,75 pulgadas, notificaciones en tiempo real y monitoreo de actividad diaria.',
    features: ['Autonomía de hasta 12 días', 'Resistencia 5 ATM', 'Más de 100 modos deportivos'],
    accentIcon: 'Watch',
  },
  {
    id: 'prod-12',
    sku: 'BE-CUI-504',
    name: 'Secador profesional iónico 2200 W',
    brand: 'Remington',
    category: 'Cuidado personal',
    subcategory: 'Estilizado',
    points: 1250,
    stock: 20,
    description:
      'Tecnología iónica para reducir estática, con 3 niveles de temperatura y botón de aire frío.',
    features: ['Boquilla concentradora', 'Difusor incluido', 'Anillo para colgar'],
    accentIcon: 'Sparkles',
  },
  {
    id: 'prod-13',
    sku: 'BE-HOG-409',
    name: 'Set organizadores herméticos (12 piezas)',
    brand: 'Rubbermaid',
    category: 'Hogar',
    subcategory: 'Organización',
    points: 920,
    stock: 40,
    description:
      'Recipientes apilables libres de BPA con sello lateral hermético aptos para microondas y congelador.',
    features: ['Tapas intercambiables', 'Fácil apilado', 'Transparencia cristalina'],
    accentIcon: 'Package',
  },
  {
    id: 'prod-14',
    sku: 'BE-TEC-219',
    name: 'Batería externa portátil 20.000 mAh',
    brand: 'Anker',
    category: 'Tecnología',
    subcategory: 'Accesorios',
    points: 980,
    stock: 34,
    isTopRedeemed: true,
    description:
      'Carga rápida bidireccional para hasta dos dispositivos simultáneos durante jornadas extensas.',
    features: ['Salidas USB-C y USB-A', 'Indicador LED de carga', 'Protección contra sobrecarga'],
    accentIcon: 'BatteryCharging',
  },
  {
    id: 'prod-15',
    sku: 'BE-CUI-509',
    name: 'Masajeador cervical térmico',
    brand: 'Beurer',
    category: 'Cuidado personal',
    subcategory: 'Bienestar',
    points: 1750,
    stock: 7,
    description:
      'Masaje shiatsu con función de calor suave y correas ajustables para aliviar tensión en cuello y espalda.',
    features: ['2 niveles de intensidad', 'Apagado automático', 'Funda lavable'],
    accentIcon: 'HeartHandshake',
  },
  {
    id: 'prod-16',
    sku: 'BE-TAR-305',
    name: 'Tarjeta entretenimiento streaming $15',
    brand: 'Pase Digital',
    category: 'Tarjetas',
    subcategory: 'Entretenimiento',
    points: 450,
    stock: 80,
    isNew: true,
    description:
      'Saldo prepagado digital para plataformas de cine, series y música disponibles en Ecuador.',
    features: ['Canje inmediato por correo', 'Sin renovación automática', 'Soporte incluido'],
    accentIcon: 'Tv',
  },
];

export const catalogService = {
  getAll(): CatalogProduct[] {
    return CATALOG_PRODUCTS.map((p) => ({ ...p }));
  },
  getById(id: string): CatalogProduct | undefined {
    const found = CATALOG_PRODUCTS.find((p) => p.id === id);
    return found ? { ...found } : undefined;
  },
  getNew(): CatalogProduct[] {
    return CATALOG_PRODUCTS.filter((p) => p.isNew).map((p) => ({ ...p }));
  },
  getTopRedeemed(): CatalogProduct[] {
    return CATALOG_PRODUCTS.filter((p) => p.isTopRedeemed).map((p) => ({ ...p }));
  },
  filter(params: {
    query?: string;
    category?: CatalogCategory | 'Todas';
    subcategory?: string | 'Todas';
    onlyAffordable?: boolean;
    availablePoints?: number;
  }): CatalogProduct[] {
    const q = (params.query ?? '').trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((item) => {
      if (params.category && params.category !== 'Todas' && item.category !== params.category) {
        return false;
      }
      if (params.subcategory && params.subcategory !== 'Todas' && item.subcategory !== params.subcategory) {
        return false;
      }
      if (params.onlyAffordable && typeof params.availablePoints === 'number') {
        if (item.points > params.availablePoints) return false;
      }
      if (q) {
        const hay = `${item.name} ${item.brand} ${item.category} ${item.subcategory}`;
        if (!matchesFuzzyQuery(hay, q)) return false;
      }
      return true;
    }).map((p) => ({ ...p }));
  },
};
