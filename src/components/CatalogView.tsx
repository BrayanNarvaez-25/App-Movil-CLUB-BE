import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  CheckCircle2,
  Coffee,
  CreditCard,
  Fan,
  Flame,
  Fuel,
  Headphones,
  HeartHandshake,
  Minus,
  Package,
  Plus,
  Scissors,
  Search,
  ShoppingCart,
  Sparkles,
  Speaker,
  Star,
  Trash2,
  Truck,
  Tv,
  Watch,
  Wind,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CATALOG_CATEGORIES,
  CATALOG_SUBCATEGORIES,
  catalogService,
} from '../data/catalogService';
import type { CatalogCategory, CatalogProduct, OrderStatus, RedemptionOrder } from '../types';

const PRODUCT_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Flame,
  Headphones,
  CreditCard,
  Fuel,
  Wind,
  Coffee,
  Speaker,
  Scissors,
  Fan,
  Zap,
  Watch,
  Sparkles,
  Package,
  BatteryCharging,
  HeartHandshake,
  Tv,
};

function ProductVisual({ product, size = 'md' }: { product: CatalogProduct; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = PRODUCT_ICONS[product.accentIcon] ?? Package;
  const hClass = size === 'sm' ? 'h-28' : size === 'lg' ? 'h-56 sm:h-64' : 'h-36';
  const iconClass = size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-20 w-20' : 'h-12 w-12';
  return (
    <div
      className={`be-slant-pattern relative flex ${hClass} w-full flex-col items-center justify-center overflow-hidden rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20]`}
    >
      <Icon className={`${iconClass} text-[#FDB71A]`} strokeWidth={1.6} />
      <span className="mt-2 text-[11px] font-semibold tracking-wide text-[#878A8F]">
        {product.brand}
      </span>
    </div>
  );
}

function fmt(n: number) {
  return n.toLocaleString('es-EC');
}

const ORDER_STEPS: OrderStatus[] = ['Recibido', 'En preparación', 'En camino', 'Entregado'];

export function CatalogView() {
  const {
    catalogSubView,
    setCatalogSubView,
    pointsSummary,
    cart,
    orders,
    user,
    addToCart,
    updateCartQty,
    removeFromCart,
    checkoutCart,
    submitOrderSurvey,
    advanceOrderStatus,
    refundOrder,
    addAddress,
    activeCartCount,
    notify,
  } = useApp();

  const [catalogLoadError, setCatalogLoadError] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState<string>('prod-01');
  const [detailQty, setDetailQty] = useState(1);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CatalogCategory | 'Todas'>('Todas');
  const [subcategory, setSubcategory] = useState<string | 'Todas'>('Todas');
  const [onlyAffordable, setOnlyAffordable] = useState(false);

  // Carrito / Dirección
  const defaultAddrId = user.addresses.find((a) => a.isDefault)?.id ?? user.addresses[0]?.id ?? '';
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddrId);
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('Guayaquil');
  const [addrProvince, setAddrProvince] = useState('Guayas');
  const [addrRef, setAddrRef] = useState('');
  const [thirdParty, setThirdParty] = useState(false);
  const [tpName, setTpName] = useState('');
  const [tpCedula, setTpCedula] = useState('');
  const [tpPhone, setTpPhone] = useState('');

  // Confirmación y encuesta
  const [lastOrder, setLastOrder] = useState<RedemptionOrder | null>(orders[0] ?? null);
  const [surveyOrderId, setSurveyOrderId] = useState<string | null>(null);
  const [easeRating, setEaseRating] = useState(5);
  const [catalogRating, setCatalogRating] = useState(5);
  const [surveyComment, setSurveyComment] = useState('');

  const allProducts = useMemo(() => catalogService.getAll(), []);
  const newProducts = useMemo(() => catalogService.getNew(), []);
  const topProducts = useMemo(() => catalogService.getTopRedeemed(), []);

  const filteredProducts = useMemo(
    () =>
      catalogService.filter({
        query,
        category,
        subcategory,
        onlyAffordable,
        availablePoints: pointsSummary.available,
      }),
    [query, category, subcategory, onlyAffordable, pointsSummary.available]
  );

  const selectedProduct = useMemo(
    () => catalogService.getById(selectedProductId) ?? allProducts[0],
    [selectedProductId, allProducts]
  );

  const cartResolved = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = catalogService.getById(entry.productId);
          return product ? { product, quantity: entry.quantity } : null;
        })
        .filter((x): x is { product: CatalogProduct; quantity: number } => Boolean(x)),
    [cart]
  );

  const cartTotalPoints = useMemo(
    () => cartResolved.reduce((sum, item) => sum + item.product.points * item.quantity, 0),
    [cartResolved]
  );

  const remainingPoints = pointsSummary.available - cartTotalPoints;
  const activeAddressId = user.addresses.some((a) => a.id === selectedAddressId)
    ? selectedAddressId
    : user.addresses[0]?.id ?? '';

  const openDetail = (id: string) => {
    setSelectedProductId(id);
    setDetailQty(1);
    setCatalogSubView('detail');
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrStreet.trim() || !addrCity.trim()) {
      notify('Completa etiqueta, calle y ciudad.', 'warning');
      return;
    }
    addAddress({
      label: addrLabel.trim(),
      street: addrStreet.trim(),
      city: addrCity.trim(),
      province: addrProvince.trim() || 'Ecuador',
      reference: addrRef.trim() || 'Sin referencia adicional',
    });
    setAddrLabel('');
    setAddrStreet('');
    setAddrRef('');
    setShowNewAddr(false);
  };

  const handleConfirmCheckout = () => {
    if (thirdParty && (!tpName.trim() || !/^\d{10}$/.test(tpCedula.trim()) || !/^09\d{8}$/.test(tpPhone.trim()))) {
      notify('Completa correctamente los datos del tercero autorizado (cédula y celular 09...).', 'warning');
      return;
    }
    const order = checkoutCart({
      addressId: activeAddressId,
      thirdParty: thirdParty
        ? { name: tpName.trim(), cedula: tpCedula.trim(), phone: tpPhone.trim() }
        : undefined,
    });
    if (order) {
      setLastOrder(order);
      setSurveyOrderId(order.id);
      setCatalogSubView('confirmation');
    }
  };

  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = surveyOrderId ?? lastOrder?.id;
    if (!targetId) return;
    submitOrderSurvey(targetId, {
      easeRating,
      catalogRating,
      comment: surveyComment.trim(),
    });
    setSurveyComment('');
    setCatalogSubView('orders');
  };

  // Navegación interna del catálogo
  const renderSubTabs = () => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1 rounded-[10px] border border-[#2A2A2F] bg-[#121214] p-1">
        <button
          type="button"
          onClick={() => setCatalogSubView('home')}
          className={`min-h-[38px] rounded-[7px] px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
            catalogSubView === 'home' ? 'bg-[#EE3124] text-white' : 'text-[#C7C9C8] hover:text-white'
          }`}
        >
          Inicio
        </button>
        <button
          type="button"
          onClick={() => setCatalogSubView('list')}
          className={`min-h-[38px] rounded-[7px] px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
            catalogSubView === 'list' ? 'bg-[#EE3124] text-white' : 'text-[#C7C9C8] hover:text-white'
          }`}
        >
          Todos ({allProducts.length})
        </button>
        <button
          type="button"
          data-tour="tab-mis-canjes"
          onClick={() => setCatalogSubView('orders')}
          className={`min-h-[38px] rounded-[7px] px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
            catalogSubView === 'orders' ? 'bg-[#EE3124] text-white' : 'text-[#C7C9C8] hover:text-white'
          }`}
        >
          Mis canjes ({orders.length})
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div className="rounded-[8px] bg-[#FDB71A] px-3 py-1.5 text-[13px] font-bold text-black tabular-nums">
          Disponibles: {fmt(pointsSummary.available)} pts
        </div>
        <button
          type="button"
          onClick={() => setCatalogSubView('cart')}
          className="flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-3 text-[13px] font-semibold text-white hover:border-[#FDB71A]"
        >
          <ShoppingCart className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
          <span className="tabular-nums">{activeCartCount}</span>
        </button>
      </div>
    </div>
  );

  // --- Subvista: Encuesta breve ---
  if (catalogSubView === 'survey') {
    return (
      <div className="mx-auto max-w-lg space-y-5">
        {renderSubTabs()}
        <form
          onSubmit={handleSurveySubmit}
          className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-[28px] font-extrabold text-white">
              Encuesta breve
            </h2>
            <p className="mt-1 text-[14px] text-[#878A8F]">
              Califica tu experiencia de canje del 1 al 5.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[14px] font-medium text-white">
              1. ¿Qué tan fácil fue realizar el canje?
            </p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEaseRating(n)}
                  className={`flex h-11 w-11 items-center justify-center rounded-[8px] border text-[15px] font-bold tabular-nums transition-colors ${
                    easeRating === n
                      ? 'border-[#FDB71A] bg-[#FDB71A] text-black'
                      : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:border-[#878A8F]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[14px] font-medium text-white">
              2. ¿Cómo calificas la variedad del catálogo?
            </p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCatalogRating(n)}
                  className={`flex h-11 w-11 items-center justify-center rounded-[8px] border text-[15px] font-bold tabular-nums transition-colors ${
                    catalogRating === n
                      ? 'border-[#FDB71A] bg-[#FDB71A] text-black'
                      : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:border-[#878A8F]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
              Comentario (opcional)
            </label>
            <textarea
              rows={3}
              value={surveyComment}
              onChange={(e) => setSurveyComment(e.target.value)}
              placeholder="¿Qué producto te gustaría ver próximamente?"
              className="w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[48px] flex-1 rounded-[8px] bg-[#EE3124] text-[16px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Enviar encuesta
            </button>
            <button
              type="button"
              onClick={() => setCatalogSubView('orders')}
              className="min-h-[48px] rounded-[8px] border border-[#2A2A2F] px-4 text-[14px] text-[#C7C9C8]"
            >
              Omitir
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- Subvista: Confirmación ---
  if (catalogSubView === 'confirmation' && lastOrder) {
    return (
      <div className="mx-auto max-w-lg space-y-5">
        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#15803D]/25 text-[#4ADE80]">
            <CheckCircle2 className="h-9 w-9" strokeWidth={1.75} />
          </div>
          <h2 className="font-display mt-4 text-[32px] font-extrabold text-white">
            Canje confirmado
          </h2>
          <p className="mt-1 text-[14px] text-[#C7C9C8]">
            Orden <span className="font-bold text-[#FDB71A] tabular-nums">{lastOrder.orderNumber}</span>
          </p>
          <p className="mt-2 rounded-[8px] bg-[#1C1C20] px-4 py-3 text-[13px] text-[#C7C9C8]">
            Plazo estimado de entrega: <span className="font-semibold text-white">{lastOrder.estimatedBusinessDays} días hábiles</span>.
          </p>

          <div className="mt-5 space-y-2 rounded-[10px] border border-[#2A2A2F] bg-[#0B0B0D] p-4 text-left text-[13px]">
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Total canjeado</span>
              <span className="font-bold text-[#FDB71A] tabular-nums">
                {fmt(lastOrder.totalPoints)} pts
              </span>
            </p>
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Entrega</span>
              <span className="text-right font-medium text-white">{lastOrder.addressText}</span>
            </p>
            {lastOrder.thirdParty && (
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Recibe tercero</span>
                <span className="font-medium text-white">{lastOrder.thirdParty.name}</span>
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setSurveyOrderId(lastOrder.id);
                setCatalogSubView('survey');
              }}
              className="min-h-[48px] flex-1 rounded-[8px] bg-[#FDB71A] px-5 text-[15px] font-semibold text-black hover:bg-[#e5a616]"
            >
              Responder encuesta
            </button>
            <button
              type="button"
              onClick={() => setCatalogSubView('orders')}
              className="min-h-[48px] flex-1 rounded-[8px] bg-[#EE3124] px-5 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Ver mis canjes
            </button>
          </div>
        </section>
      </div>
    );
  }

  // --- Subvista: Mis canjes ---
  if (catalogSubView === 'orders') {
    return (
      <div className="space-y-5" data-tour="mis-canjes-view">
        {renderSubTabs()}
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">Mis canjes</h2>
          <p className="text-[13px] text-[#878A8F]">
            Seguimiento de órdenes en curso y entregas anteriores.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-8 text-center">
            <Truck className="mx-auto h-8 w-8 text-[#878A8F]" strokeWidth={1.75} />
            <p className="mt-2 text-[14px] text-[#C7C9C8]">Aún no tienes órdenes de canje.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const stepIdx = ORDER_STEPS.indexOf(order.status);
              return (
                <article
                  key={order.id}
                  className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-medium text-[#878A8F] tabular-nums">
                        {order.date} · Plazo {order.estimatedBusinessDays} días hábiles
                      </p>
                      <h3 className="font-display mt-0.5 text-[22px] font-bold text-white tabular-nums">
                        {order.orderNumber}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-[22px] font-extrabold text-[#FDB71A] tabular-nums">
                        {fmt(order.totalPoints)} pts
                      </p>
                      <p className="text-[12px] font-semibold text-white">{order.status}</p>
                    </div>
                  </div>

                  {/* Línea de progreso de estado */}
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {ORDER_STEPS.map((st, idx) => (
                      <div key={st} className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            idx <= stepIdx ? 'bg-[#FDB71A]' : 'bg-[#2A2A2F]'
                          }`}
                        />
                        <p
                          className={`truncate text-[11px] font-medium ${
                            idx <= stepIdx ? 'text-white' : 'text-[#878A8F]'
                          }`}
                        >
                          {st}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-1 border-t border-[#2A2A2F] pt-3 text-[13px]">
                    {order.items.map((item) => (
                      <p key={item.productId} className="flex justify-between gap-2 text-[#C7C9C8]">
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="tabular-nums text-white">
                          {fmt(item.pointsEach * item.quantity)} pts
                        </span>
                      </p>
                    ))}
                    <p className="pt-1 text-[12px] text-[#878A8F]">
                      Dirección: {order.addressLabel} — {order.addressText}
                    </p>
                    <p className="flex flex-wrap items-center gap-2 pt-1 text-[12px] text-[#C7C9C8]">
                      <span>
                        Guía:{' '}
                        <span className="font-semibold text-white tabular-nums">
                          {order.trackingCode ?? `EC-SRV-${order.orderNumber.slice(-4)}`}
                        </span>
                      </span>
                      <a
                        href={order.trackingUrl ?? '#'}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => {
                          e.preventDefault();
                          notify(
                            `Rastreo simulado para guía ${order.trackingCode ?? `EC-SRV-${order.orderNumber.slice(-4)}`}.`,
                            'info'
                          );
                        }}
                        className="font-semibold text-[#FDB71A] underline"
                      >
                        Ver rastreo
                      </a>
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {order.refunded ? (
                      <span className="flex min-h-[44px] items-center rounded-[8px] border border-[#B91C1C]/40 bg-[#B91C1C]/10 px-3 text-[12px] font-semibold text-[#FCA5A5]">
                        Canje anulado · Puntos devueltos
                      </span>
                    ) : (
                      <>
                        {order.status !== 'Entregado' && (
                          <button
                            type="button"
                            onClick={() => advanceOrderStatus(order.id)}
                            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[13px] font-semibold text-white hover:border-[#FDB71A]"
                          >
                            Simular avance de estado
                          </button>
                        )}
                        {order.status !== 'Entregado' && (
                          <button
                            type="button"
                            onClick={() => refundOrder(order.id)}
                            className="min-h-[44px] rounded-[8px] border border-[#B91C1C]/50 bg-[#B91C1C]/10 px-3 text-[13px] font-semibold text-[#FCA5A5] hover:bg-[#B91C1C]/20"
                          >
                            Reportar error y devolver puntos
                          </button>
                        )}
                      </>
                    )}
                    {!order.survey ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSurveyOrderId(order.id);
                          setCatalogSubView('survey');
                        }}
                        className="flex min-h-[40px] items-center gap-1.5 rounded-[8px] bg-[#FDB71A] px-3 text-[13px] font-semibold text-black"
                      >
                        <Star className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Calificar canje</span>
                      </button>
                    ) : (
                      <span className="flex min-h-[40px] items-center text-[12px] font-medium text-[#4ADE80]">
                        Encuesta respondida ({order.survey.easeRating}/5 y {order.survey.catalogRating}/5)
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- Subvista: Carrito ---
  if (catalogSubView === 'cart') {
    const canCheckout =
      cartResolved.length > 0 && remainingPoints >= 0 && Boolean(activeAddressId);

    return (
      <div className="space-y-5">
        {renderSubTabs()}
        <h2 className="font-display text-[28px] font-extrabold text-white">Carrito de canje</h2>

        {cartResolved.length === 0 ? (
          <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-8 text-center">
            <ShoppingCart className="mx-auto h-9 w-9 text-[#878A8F]" strokeWidth={1.75} />
            <p className="mt-3 text-[15px] text-[#C7C9C8]">Tu carrito está vacío.</p>
            <button
              type="button"
              onClick={() => setCatalogSubView('list')}
              className="mt-4 min-h-[44px] rounded-[8px] bg-[#EE3124] px-5 text-[15px] font-semibold text-white"
            >
              Explorar productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Items + Dirección */}
            <div className="space-y-4 lg:col-span-7">
              <div className="divide-y divide-[#2A2A2F] rounded-[14px] border border-[#2A2A2F] bg-[#121214] px-4">
                {cartResolved.map(({ product, quantity }) => (
                  <div key={product.id} className="flex flex-wrap items-center gap-3 py-4">
                    <div className="w-20 shrink-0">
                      <ProductVisual product={product} size="sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-white">{product.name}</p>
                      <p className="text-[12px] text-[#878A8F]">
                        {product.brand} · {fmt(product.points)} pts c/u
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] text-white"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                        <span className="min-w-[24px] text-center text-[14px] font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] text-white"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="ml-auto flex h-9 w-9 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-[#FCA5A5]"
                          aria-label="Quitar producto"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dirección de entrega */}
              <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-[22px] font-bold text-white">
                    Dirección de entrega
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewAddr((v) => !v)}
                    className="text-[13px] font-semibold text-[#FDB71A] hover:underline"
                  >
                    {showNewAddr ? 'Cerrar' : '+ Agregar dirección'}
                  </button>
                </div>

                {user.addresses.length === 0 && (
                  <p className="text-[13px] text-[#FCA5A5]">
                    Agrega una dirección para poder confirmar el canje.
                  </p>
                )}

                <div className="space-y-2">
                  {user.addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3 ${
                        activeAddressId === addr.id
                          ? 'border-[#FDB71A] bg-[#1C1C20]'
                          : 'border-[#2A2A2F] bg-[#0B0B0D]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery-addr"
                        checked={activeAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-[#FDB71A]"
                      />
                      <div className="text-[13px]">
                        <p className="font-semibold text-white">{addr.label}</p>
                        <p className="text-[#C7C9C8]">
                          {addr.street}, {addr.city} ({addr.province})
                        </p>
                        <p className="text-[12px] text-[#878A8F]">{addr.reference}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {showNewAddr && (
                  <form onSubmit={handleSaveNewAddress} className="grid grid-cols-1 gap-3 border-t border-[#2A2A2F] pt-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Etiqueta (ej: Oficina)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
                    />
                    <input
                      type="text"
                      placeholder="Ciudad"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
                    />
                    <input
                      type="text"
                      placeholder="Dirección completa"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Provincia"
                      value={addrProvince}
                      onChange={(e) => setAddrProvince(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
                    />
                    <input
                      type="text"
                      placeholder="Referencia"
                      value={addrRef}
                      onChange={(e) => setAddrRef(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-[8px] bg-[#FDB71A] font-semibold text-black sm:col-span-2"
                    >
                      Guardar dirección
                    </button>
                  </form>
                )}

                <label className="flex cursor-pointer items-center gap-2.5 border-t border-[#2A2A2F] pt-3 text-[14px] text-white">
                  <input
                    type="checkbox"
                    checked={thirdParty}
                    onChange={(e) => setThirdParty(e.target.checked)}
                    className="h-4 w-4 accent-[#EE3124]"
                  />
                  <span>Recibe un tercero autorizado</span>
                </label>

                {thirdParty && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Nombre completo"
                      value={tpName}
                      onChange={(e) => setTpName(e.target.value)}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white sm:col-span-3"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Cédula (10 dígitos)"
                      value={tpCedula}
                      onChange={(e) => setTpCedula(e.target.value.replace(/\D/g, ''))}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white tabular-nums sm:col-span-2"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Celular 09..."
                      value={tpPhone}
                      onChange={(e) => setTpPhone(e.target.value.replace(/\D/g, ''))}
                      className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white tabular-nums"
                    />
                  </div>
                )}
              </section>
            </div>

            {/* Resumen */}
            <aside className="lg:col-span-5">
              <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-3">
                <h3 className="font-display text-[22px] font-bold text-white">Resumen de puntos</h3>
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#878A8F]">Disponibles</span>
                  <span className="font-semibold text-white tabular-nums">
                    {fmt(pointsSummary.available)} pts
                  </span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#878A8F]">Total del carrito</span>
                  <span className="font-semibold text-[#FDB71A] tabular-nums">
                    -{fmt(cartTotalPoints)} pts
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#2A2A2F] pt-3 text-[16px]">
                  <span className="font-semibold text-white">Saldo restante</span>
                  <span
                    className={`font-display text-[24px] font-extrabold tabular-nums ${
                      remainingPoints < 0 ? 'text-[#FCA5A5]' : 'text-[#4ADE80]'
                    }`}
                  >
                    {fmt(remainingPoints)} pts
                  </span>
                </div>

                {remainingPoints < 0 && (
                  <p className="rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
                    Te faltan {fmt(Math.abs(remainingPoints))} puntos para completar este canje.
                  </p>
                )}

                <button
                  type="button"
                  disabled={!canCheckout}
                  onClick={handleConfirmCheckout}
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Confirmar canje
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    );
  }

  // --- Subvista: Detalle de producto ---
  if (catalogSubView === 'detail' && selectedProduct) {
    const canAffordNow = selectedProduct.points * detailQty <= pointsSummary.available;
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setCatalogSubView('list')}
          className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-medium text-white hover:bg-[#1C1C20]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Volver al catálogo</span>
        </button>

        <div className="grid grid-cols-1 gap-6 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 md:grid-cols-12">
          <div className="md:col-span-5">
            <ProductVisual product={selectedProduct} size="lg" />
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-7">
            <div>
              <p className="text-[12px] font-semibold text-[#878A8F]">
                {selectedProduct.category} · {selectedProduct.subcategory} · SKU {selectedProduct.sku}
              </p>
              <h2 className="font-display mt-1 text-[32px] font-extrabold leading-tight text-white">
                {selectedProduct.name}
              </h2>
              <p className="mt-1 text-[14px] font-medium text-[#C7C9C8]">
                Marca: {selectedProduct.brand} · Stock disponible: {selectedProduct.stock}
              </p>
              <p className="font-display mt-4 text-[36px] font-extrabold leading-none text-[#FDB71A] tabular-nums">
                {fmt(selectedProduct.points)} puntos
              </p>
              <p className="mt-3 text-[14px] leading-relaxed text-[#C7C9C8]">
                {selectedProduct.description}
              </p>

              <ul className="mt-4 space-y-1.5 text-[13px] text-[#C7C9C8]">
                {selectedProduct.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FDB71A]" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-[#2A2A2F] pt-4">
              <div className="flex items-center gap-3">
                <span className="text-[13px] text-[#878A8F]">Cantidad</span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] text-white"
                  aria-label="Restar"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <span className="min-w-[28px] text-center text-[16px] font-bold tabular-nums">
                  {detailQty}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.min(selectedProduct.stock, q + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] text-white"
                  aria-label="Sumar"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => addToCart(selectedProduct.id, detailQty)}
                  className="min-h-[48px] flex-1 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-5 text-[15px] font-semibold text-white hover:border-[#FDB71A]"
                >
                  Agregar al carrito
                </button>
                <button
                  type="button"
                  disabled={!canAffordNow}
                  onClick={() => {
                    addToCart(selectedProduct.id, detailQty);
                    setCatalogSubView('cart');
                  }}
                  className="min-h-[48px] flex-1 rounded-[8px] bg-[#EE3124] px-5 text-[16px] font-semibold text-white hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Canjear ahora
                </button>
              </div>
              {!canAffordNow && (
                <p className="text-[12px] text-[#FCA5A5]">
                  Tus puntos disponibles ({fmt(pointsSummary.available)}) no alcanzan para esta cantidad.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Subvista: Listado con filtros ---
  if (catalogSubView === 'list') {
    const subcategories =
      category !== 'Todas' ? CATALOG_SUBCATEGORIES[category] : [];

    return (
      <div className="space-y-5">
        {renderSubTabs()}

        <div className="space-y-3 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#878A8F]" strokeWidth={1.75} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto o marca"
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] pl-10 pr-4 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Todas', ...CATALOG_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setSubcategory('Todas');
                }}
                className={`min-h-[38px] rounded-[8px] border px-3 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'border-[#EE3124] bg-[#EE3124] text-white'
                    : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {subcategories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(['Todas', ...subcategories] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubcategory(sub)}
                  className={`min-h-[34px] rounded-[6px] px-2.5 text-[12px] font-medium whitespace-nowrap ${
                    subcategory === sub
                      ? 'bg-[#FDB71A] text-black'
                      : 'bg-[#0B0B0D] text-[#878A8F] hover:text-white'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#C7C9C8]">
              <input
                type="checkbox"
                checked={onlyAffordable}
                onChange={(e) => setOnlyAffordable(e.target.checked)}
                className="h-4 w-4 accent-[#FDB71A]"
              />
              <span>Solo con mis puntos disponibles ({fmt(pointsSummary.available)} pts)</span>
            </label>
            <button
              type="button"
              onClick={() => setCatalogLoadError(true)}
              className="text-[12px] font-medium text-[#878A8F] underline hover:text-white"
            >
              Simular error de catálogo
            </button>
          </div>
        </div>

        {catalogLoadError ? (
          <div className="rounded-[14px] border border-[#B91C1C]/50 bg-[#B91C1C]/10 p-8 text-center">
            <p className="text-[15px] font-semibold text-white">
              No pudimos cargar el catálogo del proveedor en este momento.
            </p>
            <p className="mt-1 text-[13px] text-[#FCA5A5]">
              Verifica tu conexión e intenta nuevamente.
            </p>
            <button
              type="button"
              onClick={() => {
                setCatalogLoadError(false);
                notify('Catálogo recargado correctamente.', 'success');
              }}
              className="mt-4 min-h-[44px] rounded-[8px] bg-[#EE3124] px-5 text-[14px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Reintentar
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-8 text-center">
            <p className="text-[14px] text-[#C7C9C8]">
              No hay productos que coincidan con tus filtros.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openDetail(p.id)}
                className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-3.5 text-left transition-colors hover:border-[#FDB71A]"
              >
                <ProductVisual product={p} />
                <p className="mt-3 text-[12px] text-[#878A8F]">
                  {p.category} · {p.subcategory}
                </p>
                <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold text-white">
                  {p.name}
                </h3>
                <div className="mt-auto flex w-full items-baseline justify-between pt-3">
                  <span className="font-display text-[24px] font-extrabold text-[#FDB71A] tabular-nums">
                    {fmt(p.points)} pts
                  </span>
                  <span className="text-[12px] text-[#878A8F] tabular-nums">
                    Stock: {p.stock}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- Subvista: Inicio del catálogo ---
  return (
    <div className="space-y-5" data-tour="catalog-home">
      {renderSubTabs()}

      {/* Banner principal */}
      <section className="be-slant-pattern-yellow rounded-[14px] bg-[#FDB71A] p-5 text-black sm:p-6">
        <p className="text-[12px] font-bold text-black/75">
          Catálogo de premios · Proveedor externo simulado
        </p>
        <h2 className="font-display mt-1 text-[32px] font-extrabold leading-none text-black sm:text-[38px]">
          Canjea tus puntos por premios reales
        </h2>
        <p className="mt-2 max-w-xl text-[14px] text-black/80">
          Tienes <span className="font-bold tabular-nums">{fmt(pointsSummary.available)} puntos disponibles</span>. Recuerda que al canjear tu categoría se mantiene intacta.
        </p>
        <button
          type="button"
          onClick={() => {
            setOnlyAffordable(true);
            setCatalogSubView('list');
          }}
          className="mt-4 min-h-[44px] rounded-[8px] bg-black px-5 text-[14px] font-semibold text-white hover:bg-[#1C1C20]"
        >
          Ver premios a mi alcance
        </button>
      </section>

      {/* Categorías */}
      <section>
        <h3 className="font-display mb-3 text-[22px] font-bold text-white">Categorías</h3>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {CATALOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSubcategory('Todas');
                setCatalogSubView('list');
              }}
              className="flex min-h-[54px] items-center justify-center rounded-[10px] border border-[#2A2A2F] bg-[#121214] px-3 text-center text-[14px] font-semibold text-white transition-colors hover:border-[#FDB71A] hover:text-[#FDB71A]"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Carrusel Novedades */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-[22px] font-bold text-white">Novedades</h3>
          <button
            type="button"
            onClick={() => setCatalogSubView('list')}
            className="text-[13px] font-semibold text-[#FDB71A] hover:underline"
          >
            Ver todo
          </button>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {newProducts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openDetail(p.id)}
              className="flex w-60 shrink-0 flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-3 text-left transition-colors hover:border-[#FDB71A]"
            >
              <ProductVisual product={p} size="sm" />
              <p className="mt-2.5 truncate text-[14px] font-semibold text-white">{p.name}</p>
              <p className="text-[12px] text-[#878A8F]">{p.brand}</p>
              <p className="font-display mt-2 text-[22px] font-extrabold text-[#FDB71A] tabular-nums">
                {fmt(p.points)} pts
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Carrusel Más canjeados */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-[22px] font-bold text-white">Más canjeados</h3>
          <button
            type="button"
            onClick={() => setCatalogSubView('list')}
            className="text-[13px] font-semibold text-[#FDB71A] hover:underline"
          >
            Ver todo
          </button>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {topProducts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openDetail(p.id)}
              className="flex w-60 shrink-0 flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-3 text-left transition-colors hover:border-[#FDB71A]"
            >
              <ProductVisual product={p} size="sm" />
              <p className="mt-2.5 truncate text-[14px] font-semibold text-white">{p.name}</p>
              <p className="text-[12px] text-[#878A8F]">{p.brand}</p>
              <p className="font-display mt-2 text-[22px] font-extrabold text-[#FDB71A] tabular-nums">
                {fmt(p.points)} pts
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
