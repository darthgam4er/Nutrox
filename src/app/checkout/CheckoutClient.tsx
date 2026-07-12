"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Trash2, Plus, Minus, ArrowRight, ArrowLeft, Check, ShoppingCart, Truck, ShieldCheck, CreditCard } from "lucide-react";
import { useCart, selectSubtotal, selectCount } from "@/lib/store/cart";
import { formatMoney } from "@/lib/money";
import ProductScene from "@/components/ProductScene";
import Logo from "@/components/Logo";
import { submitOrderAction, type CheckoutState } from "./actions";
import { track } from "@/lib/analytics";

type CheckoutClientProps = {
  savedAddresses: any[];
  session: any;
};

const DELIVERY_OPTIONS = [
  { id: "standard", name: "Livraison Standard", desc: "Gratuit · sous 3 jours", cost: 0 },
  { id: "express", name: "Livraison Express", desc: "Livré demain avant 21h", cost: 2900 },
  { id: "whiteglove", name: "Installation Premium", desc: "Livraison, installation & reprise", cost: 9900 },
];

export default function CheckoutClient({ savedAddresses, session }: CheckoutClientProps) {
  const router = useRouter();
  const { lines, setQty, remove, clear } = useCart();
  const cartItems = Object.values(lines);
  const subtotal = useCart(selectSubtotal);
  const count = useCart(selectCount);

  const [step, setStep] = useState(1); // 1: Cart, 2: Shipping, 3: Payment, 4: Done
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express" | "whiteglove">("standard");
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    savedAddresses.find((a) => a.isDefault)?.id || savedAddresses[0]?.id || "new"
  );

  // Form states
  const [addressForm, setAddressForm] = useState({
    fullName: session?.user?.name || "",
    line1: "",
    line2: "",
    city: "",
    region: "",
    postalCode: "",
    phone: "",
    email: session?.user?.email || "",
  });

  // Credit Card mock states
  const [cardForm, setCardForm] = useState({
    name: "",
    number: "",
    expiry: "",
    cvc: "",
  });

  const [isPending, setIsPending] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<CheckoutState | null>(null);

  // Analytics: one BEGIN_CHECKOUT per checkout visit
  useEffect(() => {
    track("BEGIN_CHECKOUT");
  }, []);

  // Load selected address into form
  useEffect(() => {
    if (selectedAddressId && selectedAddressId !== "new") {
      const addr = savedAddresses.find((a) => a.id === selectedAddressId);
      if (addr) {
        setAddressForm({
          fullName: addr.fullName,
          line1: addr.line1,
          line2: addr.line2 || "",
          city: addr.city,
          region: addr.region,
          postalCode: addr.postalCode,
          phone: addr.phone || "",
          email: session?.user?.email || addressForm.email || "",
        });
      }
    } else {
      setAddressForm({
        fullName: session?.user?.name || "",
        line1: "",
        line2: "",
        city: "",
        region: "",
        postalCode: "",
        phone: "",
        email: session?.user?.email || "",
      });
    }
  }, [selectedAddressId, savedAddresses, session]);

  // Calculations
  const discount = promoApplied ? Math.round(subtotal * 0.10) : 0;
  const shipping = DELIVERY_OPTIONS.find((o) => o.id === shippingMethod)?.cost || 0;
  const taxable = subtotal - discount;
  const total = taxable + shipping;
  // Prices are TVA-inclusive (20%) — shown for information only
  const includedVat = Math.round((total * 20) / 120);

  const handleApplyPromo = () => {
    if (promo.trim().toUpperCase() === "SAVE10") {
      setPromoApplied(true);
      setPromoError(false);
    } else {
      setPromoApplied(false);
      setPromoError(true);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(.{4})/g, "$1 ").trim();
    setCardForm({ ...cardForm, number: formatted });
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    const formatted = raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw;
    setCardForm({ ...cardForm, expiry: formatted });
  };

  const validateAddress = () => {
    const f = addressForm;
    if (!f.fullName.trim() || f.fullName.length < 2) return "Nom complet requis.";
    if (!f.line1.trim() || f.line1.length < 5) return "Adresse requise (au moins 5 caractères).";
    if (!f.city.trim()) return "Ville requise.";
    if (!f.region.trim()) return "Région requise.";
    if (!f.postalCode.trim() || f.postalCode.length < 4) return "Code postal invalide.";
    if (!f.phone.trim() || f.phone.length < 8) return "Numéro de téléphone requis.";
    if (!f.email.trim() || !f.email.includes("@")) return "Adresse e-mail invalide.";
    return null;
  };

  const validatePayment = () => {
    const p = cardForm;
    if (!p.name.trim()) return "Nom sur la carte requis.";
    if (p.number.replace(/\s/g, "").length !== 16) return "Numéro de carte invalide (16 chiffres requis).";
    if (p.expiry.length !== 5) return "Date d'expiration invalide (MM/YY).";
    if (p.cvc.length < 3) return "CVC invalide (3 chiffres requis).";
    return null;
  };

  const handleNext = () => {
    if (step === 1) {
      if (cartItems.length === 0) return;
      setStep(2);
    } else if (step === 2) {
      const err = validateAddress();
      if (err) {
        alert(err);
        return;
      }
      setStep(3);
    } else if (step === 3) {
      const err = validatePayment();
      if (err) {
        alert(err);
        return;
      }
      handlePlaceOrder();
    }
  };

  const handleBack = () => {
    if (step > 1 && step < 4) {
      setStep(step - 1);
    }
  };

  const handlePlaceOrder = async () => {
    setIsPending(true);
    const orderData = {
      address: addressForm,
      shippingMethod,
      promoCode: promoApplied ? "SAVE10" : null,
      items: cartItems.map((l) => ({
        productId: l.id,
        quantity: l.qty,
      })),
    };

    const res = await submitOrderAction(orderData);
    setIsPending(false);

    if (res.success) {
      setCheckoutResult(res);
      setStep(4);
      clear(); // clear cart on success
    } else {
      alert(res.error || "Une erreur est survenue.");
    }
  };

  // Generate falling confetti particles
  const confettiColors = ["#F5501E", "#2C43E0", "#FFB020", "#D6F84A", "#FF7A4D", "#5B72FF", "#1E7A4D", "#F5501E"];
  const confettiParticles = Array.from({ length: 32 }).map((_, i) => ({
    id: i,
    color: confettiColors[i % confettiColors.length],
    left: `${(i * 3.1).toFixed(1)}%`,
    dur: `${(1 + (i % 4) * 0.4).toFixed(1)}s`,
    delay: `${(i * 0.04).toFixed(2)}s`,
  }));

  // Render Step Indicators
  const stepDefs = [
    { n: 1, label: "Panier" },
    { n: 2, label: "Livraison" },
    { n: 3, label: "Paiement" },
    { n: 4, label: "Confirmation" },
  ];

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col font-sans">
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(260px) rotate(320deg); opacity: 0; }
        }
        .confetti-dot {
          animation-name: confettiFall;
          animation-timing-function: ease-in-out;
          animation-fill-mode: both;
        }
      `}</style>

      {/* Minimal Header */}
      <header className="border-b border-line bg-paper">
        <div className="mx-auto max-w-[1120px] px-6 py-4 flex items-center justify-between">
          <Logo />
          <span className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success-bg px-3.5 py-1.5 text-xs font-bold text-success">
            <ShieldCheck size={15} /> Paiement Sécurisé
          </span>
        </div>
      </header>

      {/* Step Indicators */}
      <div className="mx-auto w-full max-w-[1120px] px-6 pt-6 pb-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {stepDefs.map((s, idx) => {
            const isCompleted = step > s.n;
            const isActive = step === s.n;
            return (
              <div key={s.n} className="flex items-center gap-2 flex-1 sm:flex-initial">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full text-xs font-mono font-bold transition-all duration-200 ${
                    isCompleted
                      ? "bg-success text-paper"
                      : isActive
                      ? "bg-orange text-paper shadow-md"
                      : "border border-line bg-paper text-muted"
                  }`}
                >
                  {isCompleted ? "✓" : s.n}
                </span>
                <span
                  className={`text-sm font-semibold whitespace-nowrap ${
                    isActive ? "text-ink font-bold" : isCompleted ? "text-ink2" : "text-muted"
                  }`}
                >
                  {s.label}
                </span>
                {idx < stepDefs.length - 1 && (
                  <span
                    className={`h-0.5 min-w-[16px] flex-1 sm:w-16 rounded-full ml-1 hidden sm:block ${
                      step > s.n ? "bg-success" : "bg-line"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Body */}
      <div className="mx-auto w-full max-w-[1120px] px-6 pb-20 flex-1 grid gap-8 lg:grid-cols-[1.5fr_1fr] items-start pt-4">
        <div className="min-w-0 space-y-6">
          {/* STEP 1: CART REVIEW */}
          {step === 1 && (
            <section className="animate-fade-up space-y-4">
              <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Révision de votre panier</h1>
              <div className="overflow-hidden rounded-card border border-line bg-paper">
                {cartItems.length === 0 ? (
                  <div className="py-16 text-center text-muted px-6 space-y-4">
                    <ShoppingCart size={40} className="mx-auto text-muted opacity-50" />
                    <p className="text-[15px]">Votre panier est vide.</p>
                    <Link
                      href="/"
                      className="inline-block rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-paper hover:bg-orange-dark shadow-sm"
                    >
                      Retourner à la boutique
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-line">
                    {cartItems.map((l) => (
                      <div key={l.id} className="flex gap-4 p-4 sm:p-5 items-center">
                        <Link href={`/product/${l.slug}`} className="shrink-0">
                          <ProductScene
                            sceneKey={l.scene}
                            imageUrl={l.image}
                            alt={l.name}
                            className="h-16 w-16 rounded-xl"
                            iconSize={24}
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <h3 className="line-clamp-2 text-sm font-semibold text-ink leading-snug">
                            {l.name}
                          </h3>
                          <div className="mt-2.5 inline-flex items-center rounded-full border border-line bg-paper overflow-hidden shadow-sm">
                            <button
                              onClick={() => setQty(l.id, l.qty - 1)}
                              className="grid h-8 w-8 place-items-center text-muted hover:bg-cream hover:text-orange transition-all duration-200 active:scale-90 rounded-l-full"
                              aria-label="Diminuer"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="min-w-[28px] text-center font-sans text-xs font-bold text-ink select-none">{l.qty}</span>
                            <button
                              onClick={() => setQty(l.id, l.qty + 1)}
                              disabled={l.qty >= l.stock}
                              className="grid h-8 w-8 place-items-center text-muted hover:bg-cream hover:text-orange transition-all duration-200 active:scale-90 rounded-r-full disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
                              aria-label="Augmenter"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className="font-display text-base font-extrabold text-ink">
                            {formatMoney(l.priceCents * l.qty)}
                          </span>
                          <button
                            onClick={() => remove(l.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-markdown"
                          >
                            <Trash2 size={13} /> Retirer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <div className="flex items-center gap-2 rounded-full border border-line bg-paper pl-4 pr-1.5 h-11 flex-1 min-w-[220px]">
                    <input
                      value={promo}
                      onChange={(e) => {
                        setPromo(e.target.value);
                        setPromoError(false);
                      }}
                      placeholder="Code promo (ex: SAVE10)"
                      className="w-full bg-transparent text-sm outline-none"
                    />
                    <button
                      onClick={handleApplyPromo}
                      className="rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-paper hover:bg-orange transition-colors"
                    >
                      Appliquer
                    </button>
                  </div>
                  {promoApplied && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-success">
                      <Check size={14} /> Code SAVE10 (-10%) appliqué
                    </span>
                  )}
                  {promoError && (
                    <span className="text-xs font-semibold text-markdown">Code invalide</span>
                  )}
                </div>
              )}
            </section>
          )}

          {/* STEP 2: SHIPPING ADDRESS */}
          {step === 2 && (
            <section className="animate-fade-up space-y-5">
              <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Adresse de livraison</h1>

              {/* Saved Addresses List */}
              {savedAddresses.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {savedAddresses.map((a) => {
                    const isSelected = selectedAddressId === a.id;
                    return (
                      <button
                        key={a.id}
                        onClick={() => setSelectedAddressId(a.id)}
                        className={`text-left rounded-xl border p-4 transition-all duration-150 flex flex-col justify-between h-28 ${
                          isSelected
                            ? "border-orange bg-peach/40 shadow-sm"
                            : "border-line bg-paper hover:border-orange/60"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-bold text-orange uppercase font-mono tracking-wide">
                            {a.fullName}
                          </span>
                          <span
                            className={`h-4 w-4 rounded-full border grid place-items-center ${
                              isSelected ? "border-orange bg-orange" : "border-muted/50"
                            }`}
                          >
                            {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-paper" />}
                          </span>
                        </div>
                        <p className="text-xs text-muted leading-relaxed line-clamp-2 mt-1">
                          {a.line1}, {a.city}, {a.postalCode}
                        </p>
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setSelectedAddressId("new")}
                    className={`text-left rounded-xl border p-4 transition-all duration-150 flex flex-col justify-center items-center h-28 border-dashed ${
                      selectedAddressId === "new" ? "border-orange bg-peach/10" : "border-line bg-paper hover:bg-paper/50"
                    }`}
                  >
                    <Plus size={18} className="text-muted mb-1" />
                    <span className="text-xs font-bold text-muted">Nouvelle adresse</span>
                  </button>
                </div>
              )}

              {/* Address Entry Form */}
              <div className="rounded-card border border-line bg-paper p-5 sm:p-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Nom complet</span>
                    <input
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      disabled={selectedAddressId !== "new"}
                      placeholder="Sam Rivera"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Email</span>
                    <input
                      type="email"
                      value={addressForm.email}
                      onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                      disabled={selectedAddressId !== "new" && !!session?.user}
                      placeholder="sam@exemple.ma"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Adresse</span>
                  <input
                    value={addressForm.line1}
                    onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                    disabled={selectedAddressId !== "new"}
                    placeholder="123 Rue de la Liberté"
                    className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Complément d&apos;adresse (Optionnel)</span>
                  <input
                    value={addressForm.line2}
                    onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                    disabled={selectedAddressId !== "new"}
                    placeholder="Appartement, Étage, Bâtiment"
                    className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Ville</span>
                    <input
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      disabled={selectedAddressId !== "new"}
                      placeholder="Casablanca"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Région</span>
                    <input
                      value={addressForm.region}
                      onChange={(e) => setAddressForm({ ...addressForm, region: e.target.value })}
                      disabled={selectedAddressId !== "new"}
                      placeholder="Casablanca-Settat"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Code Postal</span>
                    <input
                      value={addressForm.postalCode}
                      onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                      disabled={selectedAddressId !== "new"}
                      placeholder="20000"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Téléphone</span>
                  <input
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    disabled={selectedAddressId !== "new"}
                    placeholder="0612345678"
                    className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange disabled:opacity-60"
                  />
                </label>
              </div>

              {/* Delivery method options */}
              <div className="space-y-3">
                <h2 className="font-display text-lg font-extrabold text-ink tracking-tight">Mode de livraison</h2>
                <div className="space-y-3">
                  {DELIVERY_OPTIONS.map((o) => {
                    const isSelected = shippingMethod === o.id;
                    return (
                      <button
                        key={o.id}
                        onClick={() => setShippingMethod(o.id as any)}
                        className={`w-full text-left rounded-xl border p-4 transition-all duration-150 flex items-center gap-4 ${
                          isSelected ? "border-orange bg-peach/40 shadow-sm" : "border-line bg-paper hover:border-orange/60"
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full border grid place-items-center shrink-0 ${
                            isSelected ? "border-orange bg-orange" : "border-muted/50"
                          }`}
                        >
                          {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-paper" />}
                        </span>
                        <div className="flex-1">
                          <span className="block font-bold text-[14px] text-ink">{o.name}</span>
                          <span className="block text-xs text-muted mt-0.5">{o.desc}</span>
                        </div>
                        <span className="font-display font-extrabold text-sm text-ink shrink-0">
                          {o.cost === 0 ? "Gratuit" : formatMoney(o.cost)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* STEP 3: PAYMENT */}
          {step === 3 && (
            <section className="animate-fade-up space-y-5">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Méthode de paiement</h1>
                <p className="text-xs text-muted flex items-center gap-1 mt-1">
                  <ShieldCheck size={14} className="text-success" /> Données chiffrées & sécurisées. Mode démonstration.
                </p>
              </div>

              {/* Animated Card Mockup */}
              <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-ink to-[#2a2018] p-6 text-paper shadow-lg">
                <span className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-orange/30 blur-2xl" />
                <div className="relative flex items-center justify-between mb-8">
                  <span className="h-9 w-12 rounded-md bg-gradient-to-r from-amber to-[#e0902a]" />
                  <span className="font-mono text-xs tracking-wider text-[#b6ab99]">NUTROX PAY</span>
                </div>
                <div className="relative font-mono text-lg tracking-widest text-[#f1e9dc]">
                  {cardForm.number || "•••• •••• •••• ••••"}
                </div>
                <div className="relative flex justify-between mt-6 font-mono text-[11px] text-[#b6ab99] uppercase">
                  <span>{cardForm.name || "NOM PRENOM"}</span>
                  <span>{cardForm.expiry || "MM/YY"}</span>
                </div>
              </div>

              {/* Payment Fields */}
              <div className="rounded-card border border-line bg-paper p-5 sm:p-6 space-y-4">
                <label className="block space-y-1">
                  <span className="text-[12px] font-bold text-muted uppercase tracking-wider font-sans">Titulaire de la carte</span>
                  <input
                    value={cardForm.name}
                    onChange={(e) => setCardForm({ ...cardForm, name: e.target.value.toUpperCase() })}
                    placeholder="Sam Rivera"
                    className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Numéro de carte</span>
                  <input
                    value={cardForm.number}
                    onChange={handleCardNumberChange}
                    placeholder="4242 4242 4242 4242"
                    className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm font-mono outline-none focus:border-orange tracking-wider"
                  />
                </label>

                <div className="grid gap-4 grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Date d&apos;expiration</span>
                    <input
                      value={cardForm.expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm font-mono outline-none focus:border-orange tracking-wider"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-bold text-muted uppercase tracking-wider">CVC</span>
                    <input
                      value={cardForm.cvc}
                      onChange={(e) => setCardForm({ ...cardForm, cvc: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                      placeholder="123"
                      className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm font-mono outline-none focus:border-orange tracking-wider"
                    />
                  </label>
                </div>
              </div>

              {/* Payment Info */}
              <div className="rounded-xl border border-line bg-peach/25 p-4 text-xs text-ink/75 leading-relaxed space-y-1">
                <span className="font-bold text-orange block">Note importante (COD)</span>
                Paiement à la livraison : Afin de faciliter la livraison au Maroc, votre commande sera enregistrée sous le mode de paiement <span className="font-semibold">Espèces à la livraison (COD)</span>. Vous réglerez le livreur à réception.
              </div>
            </section>
          )}

          {/* STEP 4: ORDER CONFIRMED */}
          {step === 4 && checkoutResult && (
            <section className="animate-fade-up text-center py-6 relative overflow-hidden space-y-6">
              {/* Confetti */}
              <div className="absolute inset-0 flex justify-center pointer-events-none overflow-hidden h-44">
                {confettiParticles.map((c) => (
                  <span
                    key={c.id}
                    className="confetti-dot absolute w-2.5 h-2.5 rounded-sm"
                    style={{
                      backgroundColor: c.color,
                      left: c.left,
                      animationDuration: c.dur,
                      animationDelay: c.delay,
                      top: "-15px",
                    }}
                  />
                ))}
              </div>

              {/* Success Badge */}
              <div className="relative inline-flex h-20 w-20 items-center justify-center rounded-full bg-success-bg animate-bounce">
                <Check size={40} className="text-success" />
              </div>

              <div>
                <h1 className="font-display text-3xl font-extrabold text-ink tracking-tight">Commande confirmée !</h1>
                <p className="text-sm text-muted mt-2">
                  Merci, {addressForm.fullName.split(" ")[0]}. Un e-mail de confirmation a été envoyé à{" "}
                  <span className="font-semibold text-ink2">{addressForm.email}</span>.
                </p>
                <p className="font-mono text-sm font-semibold text-orange mt-2.5">
                  Référence : {checkoutResult.orderNumber}
                </p>
              </div>

              {/* Delivery info summary card */}
              <div className="mx-auto max-w-md rounded-card border border-line bg-paper p-5 text-left space-y-4 shadow-sm">
                <div className="flex gap-4 items-center border-b border-line pb-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-peri text-cobalt shrink-0">
                    <Truck size={20} />
                  </span>
                  <div className="text-sm">
                    <span className="block font-bold text-ink">
                      Livraison estimée : {checkoutResult.deliveryDate}
                    </span>
                    <span className="block text-xs text-muted mt-0.5">
                      Par transporteur spécialisé à {addressForm.city}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink2">Total payé</span>
                  <span className="font-display text-xl font-extrabold text-ink">
                    {formatMoney(checkoutResult.totalCents || total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <Link
                  href="/account/orders"
                  className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper hover:bg-orange transition-colors"
                >
                  Suivre ma commande
                </Link>
                <Link
                  href="/"
                  className="rounded-full border border-ink px-6 py-3 text-sm font-semibold text-ink hover:bg-cream transition-colors"
                >
                  Continuer mes achats
                </Link>
              </div>
            </section>
          )}

          {/* Navigation Buttons (Swaps depending on step) */}
          {step < 4 && cartItems.length > 0 && (
            <div className="flex items-center justify-between border-t border-line pt-5 mt-4">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink disabled:opacity-0 disabled:pointer-events-none"
              >
                <ArrowLeft size={16} />
                {step === 2 ? "Retour au panier" : step === 3 ? "Retour à la livraison" : "Retour"}
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={isPending}
                className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-orange px-8 py-3 text-sm font-bold text-paper hover:bg-orange-dark shadow-md disabled:opacity-60"
              >
                {isPending ? (
                  "Traitement…"
                ) : (
                  <>
                    {step === 1 && "Adresse de livraison"}
                    {step === 2 && "Mode de paiement"}
                    {step === 3 && `Confirmer la commande · ${formatMoney(total)}`}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY ORDER SUMMARY */}
        {step < 4 && (
          <aside className="sticky top-24 rounded-card border border-line bg-paper p-5 sm:p-6 space-y-4 shadow-sm animate-fade-up">
            <h3 className="font-display text-lg font-extrabold text-ink tracking-tight">Résumé de la commande</h3>

            {/* List of items */}
            {cartItems.length === 0 ? (
              <p className="text-xs text-muted py-4">Aucun article dans votre panier.</p>
            ) : (
              <div className="max-h-[220px] overflow-y-auto space-y-3 pr-1 no-scrollbar">
                {cartItems.map((l) => (
                  <div key={l.id} className="flex gap-3 items-center text-xs">
                    <div className="relative shrink-0">
                      <ProductScene
                        sceneKey={l.scene}
                        imageUrl={l.image}
                        alt={l.name}
                        className="h-12 w-12 rounded-xl"
                        iconSize={18}
                      />
                      <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-0.5 font-mono text-[9px] font-bold text-paper ring-1 ring-paper">
                        {l.qty}
                      </span>
                    </div>
                    <span className="flex-1 min-w-0 line-clamp-2 font-medium text-ink2 leading-tight">
                      {l.name}
                    </span>
                    <span className="font-mono font-semibold text-ink shrink-0 ml-1">
                      {formatMoney(l.priceCents * l.qty)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <hr className="border-line" />

            {/* Price lines */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Sous-total</span>
                <span className="font-semibold text-ink2">{formatMoney(subtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-success font-semibold">
                  <span>Remise (SAVE10 -10%)</span>
                  <span>−{formatMoney(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Frais de port</span>
                <span className="font-semibold text-ink2">
                  {shipping === 0 ? "Gratuit" : formatMoney(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>dont TVA (20%)</span>
                <span className="font-semibold text-ink2">{formatMoney(includedVat)}</span>
              </div>
            </div>

            <hr className="border-line" />

            <div className="flex items-baseline justify-between">
              <span className="font-bold text-sm text-ink">Total</span>
              <span className="font-display text-2xl font-extrabold text-ink tracking-tight">
                {formatMoney(total)}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-success-bg px-3.5 py-2.5 text-[11px] font-bold text-success">
              <ShieldCheck size={14} className="shrink-0" />
              Garantie du meilleur prix incluse
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
