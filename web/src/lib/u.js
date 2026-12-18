import F from '../data/f.json';
import EST from '../data/est.json';
import AG from '../data/ag.json';
import CIU from '../data/ciudades.json';

export const SITE = 'https://passportofficefinder.com';
export const NAME = 'Passport Office Finder';
// Fecha de revisión FIJA (no new Date()). Cambiarla solo cuando cambie un dato.
export const REVISADO = 'December 18, 2026';
export const MES = 'December 2026';
export const DATASET = 'July 17, 2026';
export const FEES_UPD = 'March 19, 2026';
export const TIMES_UPD = 'October 5, 2026';

export const byId = Object.fromEntries(F.map((f) => [f.id, f]));
export const bySlug = Object.fromEntries(F.map((f) => [f.slug, f]));
export const est = Object.fromEntries(EST.map((e) => [e.slug, e]));
export const ag = Object.fromEntries(AG.map((a) => [a.slug, a]));
export { F, EST, AG, CIU };

export const TIPO = {
  'post-office': { label: 'Post office', plural: 'post offices', guide: '/passport-at-the-post-office/' },
  library: { label: 'Public library', plural: 'libraries', guide: '/passport-appointment/' },
  clerk: { label: 'Clerk of court or county recorder', plural: 'clerk and court offices', guide: '/passport-appointment/' },
  'local-gov': { label: 'City, town or county office', plural: 'city and county offices', guide: '/passport-appointment/' },
  university: { label: 'University passport office', plural: 'university offices', guide: '/passport-appointment/' },
  military: { label: 'Military installation', plural: 'military offices', guide: '/passport-appointment/' },
  other: { label: 'Acceptance facility', plural: 'other facilities', guide: '/passport-appointment/' },
};

// URL de destino de una facility (ficha si está en fase 1; si no, su ciudad o su estado)
export const href = (f) => (f.p1 ? `/facility/${f.slug}/` : f.cityPage ? `/${f.stSlug}/${f.citySlug}/` : `/${f.stSlug}/`);
export const n = (x) => Number(x).toLocaleString('en-US');
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export const plural = (k, s, p) => `${n(k)} ${k === 1 ? s : p || s + 's'}`;
export const telHref = (p) => 'tel:+1' + String(p).replace(/\D/g, '');
export const mapsHref = (f) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${f.street}, ${f.city}, ${f.st} ${f.zip}`);
export const cityOf = (f) => CIU.find((c) => c.st === f.stSlug && c.slug === f.citySlug);

export const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});
export const faq = (qs) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// Fees oficiales (travel.state.gov, Last Updated March 19, 2026)
export const FEES = {
  adultBook: 130, adultCard: 30, adultBoth: 160,
  childBook: 100, childCard: 15, childBoth: 115,
  exec: 35, expedite: 60, delivery: 26.87, fileSearch: 150,
};
// Totales nacionales calculados
export const NAC = (() => {
  const t = F.length; const sab = F.filter((f) => f.h.sab).length; const photo = F.filter((f) => f.photo).length;
  const tipos = {}; for (const f of F) tipos[f.tipo] = (tipos[f.tipo] || 0) + 1;
  const ap = F.filter((f) => f.h.apShare >= 50).length; const lunch = F.filter((f) => f.h.lunch).length;
  const late = F.filter((f) => f.h.lateMin >= 1050).length; // cierra 5:30 PM o más tarde algún día hábil
  const cTot = EST.reduce((s, e) => s + e.cTot, 0); const cCon = EST.reduce((s, e) => s + e.cCon, 0);
  return { t, sab, photo, tipos, ap, lunch, late, cTot, cCon };
})();
