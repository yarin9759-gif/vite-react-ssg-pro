import { Link, useSearchParams } from 'react-router';
import { Calculator, PackageSearch, Search, X } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/ProductCard';
import { categories, getCategory, products, type Product } from '@/data/products';
import { matchesQuery } from '@/lib/search';

const searchFields = (p: Product) => [p.name, p.description, p.unit, getCategory(p.category).name];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = categories.find((c) => c.id === searchParams.get('cat'));
  const query = searchParams.get('q') ?? '';

  // Keeps category and search in the URL so a filtered list can be shared or reopened
  const updateParams = (next: { cat?: string; q?: string }) => {
    const params: Record<string, string> = {};
    const cat = 'cat' in next ? next.cat : activeCategory?.id;
    const q = 'q' in next ? next.q : query;
    if (cat) params.cat = cat;
    if (q) params.q = q;
    setSearchParams(params, { replace: true });
  };

  const matching = products.filter((p) => matchesQuery(query, searchFields(p)));
  const visible = matching.filter((p) => !activeCategory || p.category === activeCategory.id);
  // Search hits hidden only because a category is selected
  const elsewhere = activeCategory && query.trim() ? matching.length - visible.length : 0;

  const tabClass = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      active ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
    }`;

  return (
    <div>
      <PageHeader
        title={activeCategory ? activeCategory.name : 'קטלוג המוצרים'}
        description={activeCategory ? activeCategory.description : 'חומרי בניין, צבעים, איטום ועוד'}
      />

      <section className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-4">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 lg:mx-0 lg:px-0">
            <button onClick={() => updateParams({ cat: undefined })} className={tabClass(!activeCategory)}>
              הכל
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => updateParams({ cat: category.id })}
                className={tabClass(activeCategory?.id === category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          <label className="relative lg:ms-auto lg:w-72">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-5 h-5 text-stone-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateParams({ q: e.target.value })}
              placeholder="חיפוש מוצר, למשל: צבע לבן"
              aria-label="חיפוש מוצר"
              className="w-full ps-10 pe-10 py-2.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParams({ q: undefined })}
                className="absolute top-1/2 -translate-y-1/2 end-2 p-1 rounded text-stone-400 hover:text-stone-700"
                aria-label="ניקוי החיפוש"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-sm">
          <p className="text-stone-500" aria-live="polite">
            {visible.length} מוצרים
            {elsewhere > 0 && (
              <>
                {' · '}
                <button onClick={() => updateParams({ cat: undefined })} className="font-bold text-amber-700 hover:text-amber-800 underline">
                  עוד {elsewhere} תוצאות בקטגוריות אחרות
                </button>
              </>
            )}
          </p>
          <Link to="/calculator" className="inline-flex items-center gap-1.5 font-bold text-amber-700 hover:text-amber-800">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            לא בטוחים כמה צריך? למחשבון הכמויות
          </Link>
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-stone-500">
            <PackageSearch className="w-12 h-12 mx-auto mb-4" />
            <p>לא נמצאו מוצרים. נסו חיפוש אחר או צרו איתנו קשר — ייתכן שהמוצר זמין במלאי.</p>
          </div>
        )}
      </section>
    </div>
  );
}
