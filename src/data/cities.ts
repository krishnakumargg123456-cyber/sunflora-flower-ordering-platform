/**
 * Scalable multi-city configuration registry for SUNFLORA.
 *
 * Mathura, Uttar Pradesh, India is the initial default launch city.
 * Additional cities across India can be appended to `CITY_REGISTRY`
 * (or hydrated from an admin dashboard / database response matching `CityConfig`)
 * without modifying storefront components or core routing logic.
 */

export type CityStatus = 'live' | 'coming_soon';

export interface DeliveryZoneConfig {
  pincode: string;
  area: string;
  zoneCode: string;
  sameDay: boolean;
  eta: string;
  cutoff: string;
  deliveryFee: number;
  freeAbove: number;
  operationalNote: string;
}

export interface LocalSellerConfig {
  id: string;
  cityId: string;
  name: string;
  area: string;
  pincode: string;
  specialty: string;
  sameDayEligible: boolean;
  isDemoPartner: boolean;
}

export interface CityConfig {
  id: string;
  name: string;
  state: string;
  country: string;
  status: CityStatus;
  isDefault?: boolean;
  defaultPincode: string;
  supportEmail: string;
  supportHours: string;
  announcements: string[];
  deliveryZones: DeliveryZoneConfig[];
  sellers: LocalSellerConfig[];
}

export const DEFAULT_CITY_ID = 'mathura';

export const CITY_REGISTRY: CityConfig[] = [
  {
    id: 'mathura',
    name: 'Mathura',
    state: 'Uttar Pradesh',
    country: 'India',
    status: 'live',
    isDefault: true,
    defaultPincode: '281001',
    supportEmail: 'care@sunflora.in',
    supportHours: '8 AM – 8 PM IST',
    announcements: [
      'Fresh Flowers, Thoughtful Gifts — Now Launching in Mathura.',
      'Same-Day Delivery Available in Selected Mathura & Vrindavan Zones.',
      'Special Offers on Your First Order — Use Code SUNFLORA10.',
    ],
    deliveryZones: [
      {
        pincode: '281001',
        area: 'Holi Gate / Dampier Nagar / Krishna Nagar',
        zoneCode: 'MTR-C1',
        sameDay: true,
        eta: '90–120 mins (subject to capacity)',
        cutoff: '6:30 PM',
        deliveryFee: 49,
        freeAbove: 999,
        operationalNote: 'Core central Mathura hub near Holi Gate & Krishna Nagar.',
      },
      {
        pincode: '281003',
        area: 'Civil Lines / Sadar Bazar / Cantt',
        zoneCode: 'MTR-S1',
        sameDay: true,
        eta: '90–120 mins (subject to capacity)',
        cutoff: '6:30 PM',
        deliveryFee: 49,
        freeAbove: 999,
        operationalNote: 'Direct dispatch via partner florists in Civil Lines.',
      },
      {
        pincode: '281004',
        area: 'Krishna Janmabhoomi / Goverdhan Road',
        zoneCode: 'MTR-W1',
        sameDay: true,
        eta: '2–3 hrs (subject to capacity)',
        cutoff: '6:00 PM',
        deliveryFee: 59,
        freeAbove: 999,
        operationalNote: 'Same-day slots open based on daily flower stock.',
      },
      {
        pincode: '281121',
        area: 'Vrindavan (Mathura District)',
        zoneCode: 'MTR-V1',
        sameDay: true,
        eta: '2–4 hrs (limited morning/afternoon slots)',
        cutoff: '4:30 PM',
        deliveryFee: 69,
        freeAbove: 1099,
        operationalNote: 'Same-day delivery available only in selected operational windows.',
      },
      {
        pincode: '281006',
        area: 'Refinery Township / Aurangabad',
        zoneCode: 'MTR-E1',
        sameDay: false,
        eta: 'Next-day morning slot (9 AM – 12 PM)',
        cutoff: '8:00 PM',
        deliveryFee: 79,
        freeAbove: 1199,
        operationalNote: 'Scheduled next-day delivery only; same-day dispatch coming soon.',
      },
      {
        pincode: '281201',
        area: 'Raya Road / Baldeo',
        zoneCode: 'MTR-O1',
        sameDay: false,
        eta: 'Next-day afternoon slot (12 PM – 4 PM)',
        cutoff: '7:00 PM',
        deliveryFee: 89,
        freeAbove: 1299,
        operationalNote: 'Outskirt zone covered by scheduled next-day runs.',
      },
    ],
    sellers: [
      {
        id: 'sunflora-studio-mathura',
        cityId: 'mathura',
        name: 'Sunflora Studio Mathura',
        area: 'Krishna Nagar',
        pincode: '281001',
        specialty: 'Hand-tied bouquets & signature hampers',
        sameDayEligible: true,
        isDemoPartner: true,
      },
      {
        id: 'braj-blossom-florist',
        cityId: 'mathura',
        name: 'Braj Blossom Florist',
        area: 'Dampier Nagar',
        pincode: '281001',
        specialty: 'Garden roses, sunflowers & morning stems',
        sameDayEligible: true,
        isDemoPartner: true,
      },
      {
        id: 'radha-floral-gifts',
        cityId: 'mathura',
        name: 'Radha Floral & Gifts',
        area: 'Civil Lines',
        pincode: '281003',
        specialty: 'Orchid vases, lilies & greeting cards',
        sameDayEligible: true,
        isDemoPartner: true,
      },
      {
        id: 'yamuna-gift-house',
        cityId: 'mathura',
        name: 'Yamuna Gift House',
        area: 'Holi Gate',
        pincode: '281001',
        specialty: 'Chocolates, plush toys & personalised boxes',
        sameDayEligible: true,
        isDemoPartner: true,
      },
      {
        id: 'vrindavan-petal-studio',
        cityId: 'mathura',
        name: 'Vrindavan Petal Studio',
        area: 'Vrindavan',
        pincode: '281121',
        specialty: 'Festive floral combos & keepsake baskets',
        sameDayEligible: true,
        isDemoPartner: true,
      },
    ],
  },
];

export function getCityById(
  cityId: string | null | undefined,
  registry: CityConfig[] = CITY_REGISTRY
): CityConfig {
  const liveDefault =
    registry.find((c) => c.isDefault && c.status === 'live') ??
    registry.find((c) => c.status === 'live') ??
    registry[0];
  if (!cityId) return liveDefault;
  return registry.find((c) => c.id === cityId) ?? liveDefault;
}

export function getDefaultZoneForCity(city: CityConfig): DeliveryZoneConfig | null {
  return (
    city.deliveryZones.find((z) => z.pincode === city.defaultPincode) ??
    city.deliveryZones[0] ??
    null
  );
}

export function getSellerById(
  city: CityConfig,
  sellerId: string
): LocalSellerConfig | undefined {
  return city.sellers.find((s) => s.id === sellerId);
}

export function lookupPinAcrossCities(
  rawPin: string,
  registry: CityConfig[] = CITY_REGISTRY
): { city: CityConfig; zone: DeliveryZoneConfig } | null {
  const cleaned = rawPin.trim().replace(/\D/g, '');
  if (cleaned.length !== 6) return null;
  for (const city of registry) {
    if (city.status !== 'live') continue;
    const zone = city.deliveryZones.find((z) => z.pincode === cleaned);
    if (zone) return { city, zone };
  }
  return null;
}

/**
 * Helper to resolve city-specific operational delivery copy for a product.
 * Keeps same-day promises strictly honest to both the product/seller flag
 * AND the selected delivery zone's operational capability.
 */
export function resolveDeliveryLabel(
  city: CityConfig,
  zone: DeliveryZoneConfig | null,
  productSameDayEligible: boolean
): { text: string; isSameDay: boolean } {
  if (!zone) {
    return {
      text: `Enter ${city.name} PIN to check slot`,
      isSameDay: false,
    };
  }
  if (zone.sameDay && productSameDayEligible) {
    return {
      text: `Same-day in ${zone.area.split('/')[0].trim()} · ${zone.eta.split('(')[0].trim()}`,
      isSameDay: true,
    };
  }
  if (!productSameDayEligible) {
    return {
      text: `Scheduled next-day in ${city.name}`,
      isSameDay: false,
    };
  }
  return {
    text: `Next-day slot in ${zone.area.split('/')[0].trim()}`,
    isSameDay: false,
  };
}
