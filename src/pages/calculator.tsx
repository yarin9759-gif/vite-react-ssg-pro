import { useState } from 'react';
import { Link } from 'react-router';
import { Check, Info, ShoppingCart } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import PageHeader from '@/components/PageHeader';
import { formatPrice, productsById } from '@/data/products';
import { site, whatsappLink } from '@/data/site';
import { setQuantity, useCart } from '@/cart';
import { calculate, calculators, type CalculatorField, type CalculatorId } from '@/lib/calculator';

type Values = Partial<Record<CalculatorField['key'], string>>;

export default function CalculatorPage() {
  const cart = useCart();
  const [activeId, setActiveId] = useState<CalculatorId>(calculators[0].id);
  const [values, setValues] = useState<Values>({});
  const [added, setAdded] = useState(false);
  const active = calculators.find((c) => c.id === activeId)!;

  const inputValue = (field: CalculatorField) => values[field.key] ?? String(field.defaultValue);
  const lines = calculate(
    activeId,
    Object.fromEntries(active.fields.map((f) => [f.key, Number(inputValue(f)) || undefined])),
  ).flatMap((line) => {
    const product = productsById.get(line.productId);
    return product ? [{ ...line, product }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  const selectCalculator = (id: CalculatorId) => {
    setActiveId(id);
    setValues({});
    setAdded(false);
  };

  const addToCart = () => {
    lines.forEach((line) => setQuantity(line.productId, (cart[line.productId] ?? 0) + line.quantity));
    setAdded(true);
  };

  const summary = active.fields.map((f) => `${f.label}: ${inputValue(f)} ${f.unit}`).join(', ');
  const whatsappText = [
    `שלום ${site.owner}, השתמשתי במחשבון הכמויות (${active.name}, ${summary}):`,
    ...lines.map((line) => `• ${line.product.name} (${line.product.unit}) × ${line.quantity}`),
    'אשמח שתבדוק שהכמויות מתאימות.',
  ].join('\n');

  const tabClass = (isActive: boolean) =>
    `px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
    }`;

  return (
    <div>
      <PageHeader title="מחשבון כמויות" description="מכניסים שטח ומקבלים כמה צבע, איטום, דבק או בלוקים צריך — ואפשר להוסיף ישר לסל" />

      <section className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 mb-6" role="tablist" aria-label="סוג עבודה">
          {calculators.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === activeId} onClick={() => selectCalculator(c.id)} className={tabClass(c.id === activeId)}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-5">
          <div className="md:col-span-2 rounded-2xl bg-white border border-stone-200 p-6">
            <h2 className="text-xl font-bold text-stone-900 mb-1">{active.name}</h2>
            <p className="text-sm text-stone-600 mb-5">{active.description}</p>
            <div className="space-y-4">
              {active.fields.map((field) => (
                <label key={field.key} className="block">
                  <span className="block text-sm font-medium text-stone-700 mb-1">{field.label}</span>
                  <div className="flex items-center rounded-lg border border-stone-300 bg-white focus-within:ring-2 focus-within:ring-amber-500">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={field.min}
                      max={field.max}
                      value={inputValue(field)}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }));
                        setAdded(false);
                      }}
                      className="w-full px-4 py-2.5 rounded-lg bg-transparent outline-none text-lg font-bold"
                    />
                    <span className="px-3 text-sm text-stone-500 whitespace-nowrap">{field.unit}</span>
                  </div>
                </label>
              ))}
            </div>
            <p className="mt-5 flex gap-2 text-xs text-stone-500 leading-relaxed">
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>הערכה בלבד: {active.assumptions}, כולל תוספת פחת. הכמות המדויקת תלויה במצב השטח ובמוצר.</span>
            </p>
          </div>

          <div className="md:col-span-3 rounded-2xl bg-white border border-stone-200 p-6 flex flex-col">
            <h2 className="text-xl font-bold text-stone-900 mb-4">מה צריך</h2>
            <ul className="divide-y divide-stone-100 flex-1" aria-live="polite">
              {lines.map((line) => (
                <li key={line.productId} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-stone-900">{line.product.name}</p>
                    <p className="text-sm text-stone-500">
                      {line.product.unit} · {line.detail}
                    </p>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="text-lg font-bold text-stone-900">× {line.quantity}</p>
                    <p className="text-sm text-stone-500">{formatPrice(line.product.price * line.quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-baseline justify-between border-t border-stone-200 pt-4 mt-2 mb-5">
              <span className="font-medium text-stone-700">סה״כ משוער</span>
              <span className="text-2xl font-bold text-stone-900">{formatPrice(total)}</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={addToCart}
                disabled={lines.length === 0}
                className="flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 text-stone-900 font-bold hover:bg-amber-400 transition-colors disabled:opacity-50"
              >
                {added ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                {added ? 'נוסף לסל' : 'הוספה לסל'}
              </button>
              <a
                href={whatsappLink(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 transition-colors"
              >
                <FaWhatsapp className="w-5 h-5" />
                בדיקה עם {site.owner}
              </a>
            </div>
            {added && (
              <Link to="/cart" className="mt-3 text-center text-sm font-bold text-amber-700 hover:text-amber-800 underline">
                למעבר לסל הקניות
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
