import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FileCheck2,
  Palette,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import type {
  CartItem,
  DesignState,
  OrderRecord,
  PrintTemplate,
  Product,
  ProductCategory,
  SavedProject,
} from './types/print';
import {
  CATEGORY_TABS,
  HERO_IMAGE_URL,
  PRODUCTS,
  getProductById,
} from './data/catalog';
import {
  PRINT_TEMPLATES,
  createDesignFromTemplate,
  getDefaultTemplateForProduct,
} from './data/templates';
import {
  calculateCartTotals,
  calculateProductPrice,
  formatINR,
  formatQuantityUnit,
} from './utils/pricing';
import {
  loadCart,
  loadOrders,
  loadProjects,
  saveCart,
  saveOrders,
  saveProjects,
} from './utils/storage';
import { Header } from './components/Header';
import { ProductVisual } from './components/ProductVisual';
import { ProductDetailView } from './components/ProductDetailView';
import { TemplateGallery } from './components/TemplateGallery';
import { DesignStudio } from './components/DesignStudio';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { ProjectsModal } from './components/ProjectsModal';
import {
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_URL,
  WhatsAppButton,
  WhatsAppIcon,
} from './components/WhatsAppButton';

type AppView = 'home' | 'pdp' | 'templates' | 'studio' | 'checkout';

interface StudioSession {
  product: Product;
  design: DesignState;
  stockId: string;
  finishId: string;
  quantity: number;
  projectName?: string;
  editingCartItemId?: string;
}

const TESTIMONIALS = [
  {
    quote:
      'We switched our firm’s visiting cards and A4 GST letterheads to VistaPrint last quarter. Colors matched our brand guidelines on the first batch and arrived in Nariman Point within 48 hours.',
    name: 'CA Siddharth Kulkarni',
    role: 'Senior Partner',
    org: 'Kulkarni & Shah Chartered Accountants, Mumbai',
  },
  {
    quote:
      'Ordering 35 embroidered cotton polos for our Bengaluru engineering summit took ten minutes in the studio. Stitch density held crisp even after repeated washes.',
    name: 'Divya Subramanian',
    role: 'Head of People Operations',
    org: 'Veridian FinTech, Bengaluru',
  },
  {
    quote:
      'Our bakery runs low-MOQ kraft bags and waterproof sticker rolls every month. Being able to tweak seasonal copy directly in the browser saves us agency turnaround every festival.',
    name: 'Kabir Malhotra',
    role: 'Founder',
    org: 'Crust & Crumb Artisan Bakery, New Delhi',
  },
];

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    PRODUCTS[0].id,
  );
  const [templateTargetProduct, setTemplateTargetProduct] = useState<{
    productId: string;
    stockId: string;
    finishId: string;
    quantity: number;
  } | null>(null);

  const [studioSession, setStudioSession] = useState<StudioSession | null>(null);

  // Persistent Commerce State
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [projects, setProjects] = useState<SavedProject[]>(() => loadProjects());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [promoCode, setPromoCode] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  const cartTotals = useMemo(
    () => calculateCartTotals(cart, promoCode, 'standard'),
    [cart, promoCode],
  );

  const selectedProduct = useMemo(
    () => getProductById(selectedProductId),
    [selectedProductId],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (q) {
        const hay = `${p.name} ${p.categoryLabel} ${p.tagline} ${p.materialSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, searchQuery]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = (category: ProductCategory = 'all') => {
    setActiveCategory(category);
    setConfirmedOrder(null);
    setView('home');
    if (category !== 'all') {
      window.setTimeout(() => {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      scrollTop();
    }
  };

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setView('pdp');
    scrollTop();
  };

  const openTemplatesFromNav = () => {
    setTemplateTargetProduct(null);
    setView('templates');
    scrollTop();
  };

  const openStudioQuick = () => {
    const prod = PRODUCTS[0];
    const tpl = PRINT_TEMPLATES[0];
    const defaultTier =
      prod.quantityTiers.find((t) => t.recommended) ?? prod.quantityTiers[0];
    setStudioSession({
      product: prod,
      design: createDesignFromTemplate(tpl, prod.id),
      stockId: prod.stockOptions[0].id,
      finishId: prod.finishOptions[0].id,
      quantity: defaultTier.qty,
    });
    setView('studio');
    scrollTop();
  };

  const handleStartCustomizingFromPdp = (config: {
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
  }) => {
    setTemplateTargetProduct({
      productId: config.product.id,
      stockId: config.stockId,
      finishId: config.finishId,
      quantity: config.quantity,
    });
    setView('templates');
    scrollTop();
  };

  const handleSelectTemplate = (
    template: PrintTemplate,
    overrideProductId?: string,
  ) => {
    const prod = getProductById(overrideProductId ?? template.defaultProductId);
    const matchesTarget =
      templateTargetProduct && templateTargetProduct.productId === prod.id;
    const defaultTier =
      prod.quantityTiers.find((t) => t.recommended) ?? prod.quantityTiers[0];

    setStudioSession({
      product: prod,
      design: createDesignFromTemplate(template, prod.id),
      stockId: matchesTarget
        ? templateTargetProduct.stockId
        : prod.stockOptions[0].id,
      finishId: matchesTarget
        ? templateTargetProduct.finishId
        : prod.finishOptions[0].id,
      quantity: matchesTarget ? templateTargetProduct.quantity : defaultTier.qty,
    });
    setView('studio');
    scrollTop();
  };

  const handleSaveProject = (payload: {
    projectName: string;
    productId: string;
    stockId: string;
    finishId: string;
    quantity: number;
    design: DesignState;
  }) => {
    const entry: SavedProject = {
      id: `proj-${Date.now()}`,
      projectName: payload.projectName,
      updatedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
      productId: payload.productId,
      stockId: payload.stockId,
      finishId: payload.finishId,
      quantity: payload.quantity,
      design: payload.design,
    };
    setProjects((prev) => [entry, ...prev]);
  };

  const handleApproveAndAddToCart = (payload: {
    projectName: string;
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
    design: DesignState;
  }) => {
    const pricing = calculateProductPrice(
      payload.product,
      payload.stockId,
      payload.finishId,
      payload.quantity,
    );
    const stock =
      payload.product.stockOptions.find((s) => s.id === payload.stockId) ??
      payload.product.stockOptions[0];
    const finish =
      payload.product.finishOptions.find((f) => f.id === payload.finishId) ??
      payload.product.finishOptions[0];

    const newItem: CartItem = {
      id: studioSession?.editingCartItemId ?? `cart-${Date.now()}`,
      productId: payload.product.id,
      productName: payload.product.name,
      stockId: stock.id,
      stockLabel: stock.label,
      finishId: finish.id,
      finishLabel: finish.label,
      quantity: pricing.quantity,
      unitLabel: payload.product.unitLabel,
      unitPrice: pricing.unitPrice,
      lineTotal: pricing.totalInclusiveGst,
      design: payload.design,
      projectName: payload.projectName,
    };

    setCart((prev) => {
      if (studioSession?.editingCartItemId) {
        return prev.map((it) =>
          it.id === studioSession.editingCartItemId ? newItem : it,
        );
      }
      return [newItem, ...prev];
    });
    setCartOpen(true);
  };

  const handleAddUploadedDesignToCart = (config: {
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
    artworkName: string;
    artworkUrl: string;
  }) => {
    const pricing = calculateProductPrice(
      config.product,
      config.stockId,
      config.finishId,
      config.quantity,
    );
    const stock =
      config.product.stockOptions.find((s) => s.id === config.stockId) ??
      config.product.stockOptions[0];
    const finish =
      config.product.finishOptions.find((f) => f.id === config.finishId) ??
      config.product.finishOptions[0];
    const baseTpl = getDefaultTemplateForProduct(
      config.product.id,
      config.product.canvasFormat,
    );
    const design: DesignState = {
      ...createDesignFromTemplate(baseTpl, config.product.id),
      uploadedArtworkName: config.artworkName,
      uploadedArtworkUrl: config.artworkUrl,
    };

    const newItem: CartItem = {
      id: `cart-${Date.now()}`,
      productId: config.product.id,
      productName: config.product.name,
      stockId: stock.id,
      stockLabel: stock.label,
      finishId: finish.id,
      finishLabel: finish.label,
      quantity: pricing.quantity,
      unitLabel: config.product.unitLabel,
      unitPrice: pricing.unitPrice,
      lineTotal: pricing.totalInclusiveGst,
      design,
      projectName: config.artworkName,
      isUploadedArtwork: true,
    };

    setCart((prev) => [newItem, ...prev]);
    setCartOpen(true);
  };

  const handleUpdateCartTier = (itemId: string, newQuantity: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const prod = getProductById(item.productId);
        const calc = calculateProductPrice(
          prod,
          item.stockId,
          item.finishId,
          newQuantity,
        );
        return {
          ...item,
          quantity: calc.quantity,
          unitPrice: calc.unitPrice,
          lineTotal: calc.totalInclusiveGst,
        };
      }),
    );
  };

  const handleEditCartItem = (item: CartItem) => {
    const prod = getProductById(item.productId);
    setStudioSession({
      product: prod,
      design: item.design,
      stockId: item.stockId,
      finishId: item.finishId,
      quantity: item.quantity,
      projectName: item.projectName,
      editingCartItemId: item.id,
    });
    setCartOpen(false);
    setView('studio');
    scrollTop();
  };

  const handleResumeProject = (proj: SavedProject) => {
    const prod = getProductById(proj.productId);
    setStudioSession({
      product: prod,
      design: proj.design,
      stockId: proj.stockId,
      finishId: proj.finishId,
      quantity: proj.quantity,
      projectName: proj.projectName,
    });
    setView('studio');
    scrollTop();
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
    setConfirmedOrder(order);
    scrollTop();
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#14181F]">
      <Header
        activeView={view}
        activeCategory={activeCategory}
        cartCount={cart.length}
        onNavigateHome={navigateHome}
        onOpenTemplates={openTemplatesFromNav}
        onOpenStudio={openStudioQuick}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <>
            {/* SECTION 1: Storefront Hero Focal Point */}
            <section className="border-b border-[#E2E6EC] bg-[#F8F9FB]">
              <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                  {/* Hero Copy Column */}
                  <div className="flex flex-col justify-center lg:col-span-5">
                    <p className="text-xs font-semibold tracking-wide text-[#0061B0]">
                      Custom Business Printing · Pan-India Delivery
                    </p>
                    <h1 className="headline-balance mt-3 font-display text-4xl font-extrabold tracking-tight text-[#14181F] sm:text-5xl leading-[1.08]">
                      Print that makes your business unforgettable.
                    </h1>
                    <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#525B69]">
                      Customize visiting cards, embroidered polos, letterheads, packaging, and standees online with live bleed proofs and GST-ready business invoices.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => openProductDetail('standard-visiting-cards')}
                        className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#0061B0] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#004B8A] whitespace-nowrap"
                      >
                        <span>Customize Visiting Cards</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={openTemplatesFromNav}
                        className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#D4DAE3] bg-white px-5 text-sm font-semibold text-[#14181F] transition-colors hover:border-[#14181F] whitespace-nowrap"
                      >
                        <Palette className="h-4 w-4 text-[#0061B0]" aria-hidden="true" />
                        <span>Browse Templates</span>
                      </button>
                    </div>

                    <p className="mt-5 text-xs text-[#525B69]">
                      100 Classic Matte Visiting Cards starting at{' '}
                      <strong className="font-mono font-semibold text-[#14181F] tabular-nums">
                        ₹200
                      </strong>{' '}
                      (incl. 18% GST) · No minimum on polos & mugs
                    </p>
                  </div>

                  {/* Hero Visual Column (16:9 studio showcase) */}
                  <div className="lg:col-span-7">
                    <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#E2E6EC] bg-[#ECEEF2]">
                      {!heroImgError ? (
                        <img
                          src={HERO_IMAGE_URL}
                          alt="Custom printed matte visiting cards, corporate letterhead, and embossed hardcover notebook arranged on a studio desk"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-[#525B69]">
                          Custom Business Printing Studio Preview
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4-Column Full-Width Assurance Strip below Hero Split */}
                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#E2E6EC] pt-6 lg:grid-cols-4">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="mt-0.5 h-5 w-5 text-[#0061B0] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#14181F]">
                        300 DPI Offset Clarity
                      </div>
                      <p className="mt-0.5 text-xs text-[#525B69]">
                        Verified bleed & trim guides on every order
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Truck className="mt-0.5 h-5 w-5 text-[#0061B0] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#14181F]">
                        Same-Day Metro Express
                      </div>
                      <p className="mt-0.5 text-xs text-[#525B69]">
                        Mumbai & Kolkata express · 2–5 days Pan-India
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#0061B0] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#14181F]">
                        GST Input Tax Invoice
                      </div>
                      <p className="mt-0.5 text-xs text-[#525B69]">
                        All INR prices inclusive of 18% GST
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-[#0061B0] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#14181F]">
                        100% Print Guarantee
                      </div>
                      <p className="mt-0.5 text-xs text-[#525B69]">
                        Free reprint if anything falls short of proof
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: Featured Business Print Catalog */}
            <section
              id="catalog-section"
              className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#14181F] sm:text-3xl">
                    Business Marketing & Print Essentials
                  </h2>
                  <p className="mt-1 text-sm text-[#525B69]">
                    Select a product to configure paper stock, bulk quantity tiers, or customize a live template.
                  </p>
                </div>

                {/* Workspace Toolbar: Search + Saved Projects/Orders */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 sm:w-64 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8A94A6]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search print products"
                      placeholder="Search cards, polo, stamps..."
                      className="h-10 w-full rounded-lg border border-[#D4DAE3] bg-white pr-3 pl-9 text-sm text-[#14181F] placeholder:text-[#8A94A6] focus:border-[#0061B0] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setProjectsModalOpen(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-3.5 text-xs font-semibold text-[#14181F] transition-colors hover:border-[#0061B0] hover:text-[#0061B0] whitespace-nowrap"
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      My Projects & Orders ({projects.length + orders.length})
                    </span>
                  </button>
                </div>
              </div>

              {/* Interactive Category Filter Bar */}
              <div
                role="tablist"
                aria-label="Filter products by category"
                className="mt-6 flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#F5F6F8] p-1.5"
              >
                {CATEGORY_TABS.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`h-9 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-white text-[#14181F] shadow-sm'
                          : 'text-[#525B69] hover:text-[#14181F]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Uniform 3-Column Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="mt-8 rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-10 text-center">
                  <p className="text-sm font-semibold text-[#14181F]">
                    No products matched “{searchQuery}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setSearchQuery('');
                    }}
                    className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#0061B0] px-4 text-xs font-semibold text-white hover:bg-[#004B8A]"
                  >
                    Show All Products
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const entryTier = product.quantityTiers[0];
                    return (
                      <article
                        key={product.id}
                        className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E6EC] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => openProductDetail(product.id)}
                          aria-label={`View ${product.name}`}
                          className="block w-full text-left"
                        >
                          <ProductVisual
                            product={product}
                            className="aspect-[4/3] w-full border-b border-[#E2E6EC]"
                          />
                        </button>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#525B69]">
                              <span>{product.categoryLabel}</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Star
                                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                                  aria-hidden="true"
                                />
                                {product.rating.toFixed(1)}
                              </span>
                            </div>

                            <h3 className="mt-1.5 font-display text-base font-semibold text-[#14181F]">
                              <button
                                type="button"
                                onClick={() => openProductDetail(product.id)}
                                className="text-left hover:text-[#0061B0] transition-colors"
                              >
                                {product.name}
                              </button>
                            </h3>

                            <p className="mt-1 text-xs leading-relaxed text-[#525B69]">
                              {product.materialSummary} · {product.dimensionsLabel}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-[#E2E6EC] pt-4">
                            <div>
                              <span className="block text-[11px] text-[#525B69]">
                                {formatQuantityUnit(entryTier.qty, product.unitLabel)} from
                              </span>
                              <span className="font-mono text-base font-bold text-[#14181F] tabular-nums">
                                {formatINR(entryTier.basePrice)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openProductDetail(product.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4DAE3] bg-white px-3.5 text-xs font-semibold text-[#14181F] transition-colors hover:border-[#0061B0] hover:bg-[#0061B0] hover:text-white whitespace-nowrap"
                            >
                              Configure
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* SECTION 3: Print Craftsmanship Process & Adjacent Indian SMB Proof */}
            <section className="border-t border-[#E2E6EC] bg-[#F8F9FB]">
              <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                  {/* Left Craftsmanship & 3-Step Workflow */}
                  <div className="lg:col-span-5 space-y-6">
                    <div>
                      <h2 className="headline-balance font-display text-2xl font-bold tracking-tight text-[#14181F] sm:text-3xl">
                        Built for Indian small businesses and growing teams
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#525B69]">
                        Whether you need 100 visiting cards for tomorrow’s client pitch or 500 branded welcome kits across offices, our automated pre-press pipeline guarantees consistent color calibration.
                      </p>
                    </div>

                    <ol className="space-y-4 border-t border-[#E2E6EC] pt-5">
                      <li>
                        <h3 className="font-display text-sm font-semibold text-[#14181F]">
                          01. Start from an Industry Template or Upload PDF/PNG
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#525B69]">
                          Customize front and back layouts for CAs, clinics, startups, cafes, and real estate teams right inside the browser.
                        </p>
                      </li>
                      <li>
                        <h3 className="font-display text-sm font-semibold text-[#14181F]">
                          02. Inspect Live Trim & Safe-Area Print Proofs
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#525B69]">
                          Verify 3 mm bleed edges, font legibility, and logo placement before pressing approve—or download an instant SVG proof for team sign-off.
                        </p>
                      </li>
                      <li>
                        <h3 className="font-display text-sm font-semibold text-[#14181F]">
                          03. Fast Pan-India Courier & GST Tax Billing
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#525B69]">
                          Dispatched from our Mumbai and Kolkata production hubs with live PIN-code delivery dates and automated B2B GSTIN invoices.
                        </p>
                      </li>
                    </ol>

                    <div className="grid grid-cols-3 gap-4 border-t border-[#E2E6EC] pt-5 tabular-nums">
                      <div>
                        <div className="font-mono text-xl font-bold text-[#14181F]">
                          2.4M+
                        </div>
                        <div className="text-[11px] text-[#525B69]">
                          Indian SMBs served
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-xl font-bold text-[#14181F]">
                          4,000+
                        </div>
                        <div className="text-[11px] text-[#525B69]">
                          Ready templates
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-xl font-bold text-[#14181F]">
                          4.8 / 5
                        </div>
                        <div className="text-[11px] text-[#525B69]">
                          Avg. print rating
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Attributable Customer Proof */}
                  <div className="lg:col-span-7 space-y-4">
                    {TESTIMONIALS.map((item) => (
                      <blockquote
                        key={item.name}
                        className="rounded-xl border border-[#E2E6EC] bg-white p-6"
                      >
                        <p className="text-sm leading-relaxed text-[#14181F]">
                          “{item.quote}”
                        </p>
                        <footer className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#525B69]">
                          <strong className="font-semibold text-[#14181F]">
                            {item.name}
                          </strong>
                          <span aria-hidden="true">·</span>
                          <span>{item.role}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.org}</span>
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {view === 'pdp' && (
          <ProductDetailView
            product={selectedProduct}
            onBackToCatalog={() => navigateHome(selectedProduct.category)}
            onStartCustomizing={handleStartCustomizingFromPdp}
            onAddUploadedDesignToCart={handleAddUploadedDesignToCart}
          />
        )}

        {view === 'templates' && (
          <TemplateGallery
            initialFormat={
              templateTargetProduct
                ? getProductById(templateTargetProduct.productId).canvasFormat
                : 'all'
            }
            targetProductId={templateTargetProduct?.productId}
            onSelectTemplate={handleSelectTemplate}
            onBack={() =>
              templateTargetProduct
                ? openProductDetail(templateTargetProduct.productId)
                : navigateHome('all')
            }
          />
        )}

        {view === 'studio' && studioSession && (
          <DesignStudio
            product={studioSession.product}
            initialDesign={studioSession.design}
            initialStockId={studioSession.stockId}
            initialFinishId={studioSession.finishId}
            initialQuantity={studioSession.quantity}
            initialProjectName={studioSession.projectName}
            onExit={() => openProductDetail(studioSession.product.id)}
            onSaveProject={handleSaveProject}
            onApproveAndAddToCart={handleApproveAndAddToCart}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={cart}
            promoCode={promoCode}
            confirmedOrder={confirmedOrder}
            onBackToStore={() => navigateHome('all')}
            onOrderConfirmed={handleOrderConfirmed}
          />
        )}
      </main>

      {/* SECTION 4: Clean Footer (hidden inside full-bleed Design Studio workspace) */}
      {view !== 'studio' && (
        <footer className="border-t border-[#E2E6EC] bg-[#14181F] text-[#CBD5E1]">
          <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight text-white">
                  vistaprint India
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#94A3B8]">
                  High-precision business marketing materials, customizable templates, and fast Pan-India printing from Mumbai and Kolkata hubs.
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-white">
                  <Phone className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                  <span className="font-mono">02522-669393</span>
                  <span className="text-[#94A3B8]">(Mon–Sat, 9 AM – 8 PM IST)</span>
                </div>
                <div className="mt-2.5">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#86EFAC] transition-colors hover:text-white"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-mono">{WHATSAPP_NUMBER_DISPLAY}</span>
                    <span className="text-[#94A3B8]">· WhatsApp Support</span>
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-display text-xs font-semibold text-white">
                  Popular Categories
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('visiting-cards')}
                      className="hover:text-white transition-colors"
                    >
                      Visiting Cards (Standard & Spot UV)
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('apparel')}
                      className="hover:text-white transition-colors"
                    >
                      Embroidered Polo T-Shirts
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('stationery')}
                      className="hover:text-white transition-colors"
                    >
                      Letterheads & Corporate Diaries
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('signs-labels')}
                      className="hover:text-white transition-colors"
                    >
                      Packaging Bags, Standees & Flyers
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-xs font-semibold text-white">
                  Design & Tools
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li>
                    <button
                      type="button"
                      onClick={openTemplatesFromNav}
                      className="hover:text-white transition-colors"
                    >
                      Industry Template Gallery
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={openStudioQuick}
                      className="hover:text-white transition-colors"
                    >
                      Online Design Studio
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setProjectsModalOpen(true)}
                      className="hover:text-white transition-colors"
                    >
                      Saved Designs & Order History
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-xs font-semibold text-white">
                  Business Policies
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#94A3B8]">
                  <li>100% Satisfaction Guarantee & Free Reprint</li>
                  <li>GST Tax Invoices (18% ITC Eligible)</li>
                  <li>Free Standard Shipping above ₹1,500</li>
                  <li>Same-Day Delivery in Mumbai & Kolkata</li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
              <p>© 2026 VistaPrint India Storefront. All prices in INR inclusive of GST.</p>
              <p>Promo codes: NEW15 · BULK10 · SAVE200</p>
            </div>
          </div>
        </footer>
      )}

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        totals={cartTotals}
        promoCode={promoCode}
        onClose={() => setCartOpen(false)}
        onApplyPromo={(code) => setPromoCode(code)}
        onUpdateItemTier={handleUpdateCartTier}
        onRemoveItem={(id) =>
          setCart((prev) => prev.filter((item) => item.id !== id))
        }
        onEditItemDesign={handleEditCartItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setConfirmedOrder(null);
          setView('checkout');
          scrollTop();
        }}
        onStartShopping={() => navigateHome('all')}
      />

      {/* Saved Projects & Order History Modal */}
      <ProjectsModal
        open={projectsModalOpen}
        projects={projects}
        orders={orders}
        onClose={() => setProjectsModalOpen(false)}
        onResumeProject={handleResumeProject}
        onDeleteProject={(id) =>
          setProjects((prev) => prev.filter((p) => p.id !== id))
        }
      />

      {/* Floating WhatsApp Direct Support Button */}
      {view !== 'studio' && <WhatsAppButton />}
    </div>
  );
}
