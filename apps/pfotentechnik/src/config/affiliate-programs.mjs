// Acceptance evidence supplied by the site owner, 2026-09-21.
// Business terms are never consumed by price comparison, product scores or ranking.
export const affiliatePrograms = Object.freeze({
  // Direct official stores, not affiliate partnerships. Same variant/SKU refresh protocol.
  'oneisall-official': {merchant:'oneisall',label:'Oneisall EU',network:'none',enabled:true,hosts:['eu.oneisall.com']},
  'petkit-official': {merchant:'petkit',label:'PETKIT EU',network:'none',enabled:true,hosts:['www.petkit-eu.com']},
  'closerpets-official': {merchant:'closerpets',label:'Closer Pets',network:'none',enabled:true,hosts:['closerpets.de']},
  'petlibro-de': {
    merchant: 'petlibro', label: 'PETLIBRO', network: 'awin', enabled: true,
    merchantId: '77942', publisherId: '2987821', hosts: ['de.petlibro.com'],
    evidence: { source: 'Program acceptance confirmation supplied by owner', checkedAt: '2026-09-21', commissionPercent: 8, cookieDays: 30 }
  },
  'tractive-de': {
    merchant: 'tractive', label: 'Tractive', network: 'adcell', enabled: false,
    hosts: ['tractive.com'], missing: ['Verified ADCELL/Tractive program link template and publisher/program identifiers']
  }
});
