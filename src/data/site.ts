// Business details shown across the site.
export const site = {
  name: 'בונים מקיר לקיר',
  owner: 'ירין שמואל',
  tagline: 'חומרי בניין, צבעים ואיטום',
  phone: '054-945-7447',
  // International format without "+" or leading zero, used for wa.me links
  whatsapp: '972549457447',
  email: 'contact@yarinsh.com',
  address: 'רחוב המעיין',
  // `time` is "HH:MM–HH:MM"; `dayOfWeek` (schema.org English day names) feeds Google's opening hours
  hours: [
    { days: 'ראשון–חמישי', time: '08:30–20:30', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'] },
    { days: 'שישי וערבי חג', time: '07:00–13:00', dayOfWeek: ['Friday'] },
  ],
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
