import { Link } from 'react-router';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { site, whatsappLink } from '@/data/site';
import { categories } from '@/data/products';

const quickLinks = [
  { name: 'דף הבית', href: '/' },
  { name: 'מוצרים', href: '/products' },
  { name: 'מחשבון כמויות', href: '/calculator' },
  { name: 'קביעת פגישת ייעוץ', href: '/booking' },
  { name: 'סטטוס פגישה', href: '/booking-status' },
  { name: 'אודות', href: '/about' },
  { name: 'צור קשר', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-20">
      <div className="container mx-auto px-4 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-bold text-white mb-3">{site.name}</p>
          <p className="text-sm leading-relaxed">
            {site.tagline}. ייעוץ מקצועי, מחירים הוגנים ומשלוחים לאתרי בנייה ולבתים פרטיים.
          </p>
          <p className="text-sm mt-3">
            בעלים: <span className="font-bold text-white">{site.owner}</span>
          </p>
        </div>

        <div>
          <p className="font-bold text-white mb-3">קטגוריות</p>
          <ul className="space-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/products?cat=${category.id}`} className="hover:text-amber-400">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-bold text-white mb-3">יצירת קשר</p>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={`tel:${site.phone}`} className="flex items-center gap-2 hover:text-amber-400">
                <Phone className="w-4 h-4 shrink-0" />
                <span dir="ltr">{site.phone}</span>
              </a>
            </li>
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-amber-400">
                <FaWhatsapp className="w-4 h-4 shrink-0" />
                וואטסאפ <span dir="ltr">{site.phone}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-amber-400">
                <Mail className="w-4 h-4 shrink-0" />
                {site.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              {site.address}
            </li>
          </ul>
        </div>

        <div>
          <p className="font-bold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            שעות פעילות
          </p>
          <ul className="space-y-2 text-sm">
            {site.hours.map((row) => (
              <li key={row.days} className="flex justify-between gap-4 max-w-60">
                <span>{row.days}</span>
                <span dir="ltr">{row.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800">
        <div className="container mx-auto px-4 py-4 md:pe-24 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <nav aria-label="קישורים מהירים" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {quickLinks.map((link) => (
              <Link key={link.href} to={link.href} className="hover:text-amber-400">
                {link.name}
              </Link>
            ))}
          </nav>
          <p>
            © {new Date().getFullYear()} {site.name}. כל הזכויות שמורות.
          </p>
        </div>
      </div>
    </footer>
  );
}
