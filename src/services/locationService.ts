import { GlobalCityHub, GlobalContinent } from '../types/health';

export interface ResolvedLocation {
  latitude: number;
  longitude: number;
  cityName: string;
  country?: string;
  nearestCityId: string;
  source: 'gps' | 'profile' | 'manual' | 'default';
  updatedAt: string;
}

const LOCATION_STORAGE_KEY = 'health_app_user_location_v1';

export const CONTINENT_OPTIONS: { key: GlobalContinent; label: string; emoji: string }[] = [
  { key: 'all', label: 'All Worldwide', emoji: '🌍' },
  { key: 'north_america', label: 'North America', emoji: '🌎' },
  { key: 'europe', label: 'Europe', emoji: '🇪🇺' },
  { key: 'asia_pacific', label: 'Asia-Pacific', emoji: '🌏' },
  { key: 'latin_america', label: 'Latin America', emoji: '🌴' },
  { key: 'middle_east_africa', label: 'Middle East & Africa', emoji: '🌅' },
];

export const GLOBAL_CITY_HUBS: GlobalCityHub[] = [
  // North America
  {
    id: 'nyc',
    name: 'New York City',
    country: 'United States',
    continent: 'north_america',
    emoji: '🇺🇸',
    latitude: 40.7128,
    longitude: -74.006,
    keywords: ['new york', 'nyc', 'manhattan', 'brooklyn', 'queens', 'bronx', 'staten island', '100', '101', '112'],
  },
  {
    id: 'sf_bay',
    name: 'San Francisco Bay Area',
    country: 'United States',
    continent: 'north_america',
    emoji: '🌉',
    latitude: 37.7749,
    longitude: -122.4194,
    keywords: ['san francisco', 'sf', 'bay area', 'oakland', 'berkeley', 'san jose', 'palo alto', 'marin', 'napa', 'sonoma', '940', '941', '943', '944', '945', '946', '947', '951'],
  },
  {
    id: 'los_angeles',
    name: 'Los Angeles',
    country: 'United States',
    continent: 'north_america',
    emoji: '🌴',
    latitude: 34.0522,
    longitude: -118.2437,
    keywords: ['los angeles', 'la', 'santa monica', 'pasadena', 'beverly hills', 'hollywood', '900', '902', '911'],
  },
  {
    id: 'chicago',
    name: 'Chicago',
    country: 'United States',
    continent: 'north_america',
    emoji: '🌬️',
    latitude: 41.8781,
    longitude: -87.6298,
    keywords: ['chicago', 'illinois', 'evanston', '606'],
  },
  {
    id: 'toronto',
    name: 'Toronto',
    country: 'Canada',
    continent: 'north_america',
    emoji: '🇨🇦',
    latitude: 43.6532,
    longitude: -79.3832,
    keywords: ['toronto', 'ontario', 'canada', 'gta', 'mississauga'],
  },
  // Europe
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    continent: 'europe',
    emoji: '🇬🇧',
    latitude: 51.5074,
    longitude: -0.1278,
    keywords: ['london', 'uk', 'united kingdom', 'britain', 'england', 'westminster', 'kensington'],
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    continent: 'europe',
    emoji: '🇫🇷',
    latitude: 48.8566,
    longitude: 2.3522,
    keywords: ['paris', 'france', 'ile-de-france', 'île-de-france', '750'],
  },
  {
    id: 'berlin',
    name: 'Berlin',
    country: 'Germany',
    continent: 'europe',
    emoji: '🇩🇪',
    latitude: 52.52,
    longitude: 13.405,
    keywords: ['berlin', 'germany', 'deutschland', '10115', '10178', 'charlottenburg', 'kreuzberg'],
  },
  {
    id: 'madrid',
    name: 'Madrid',
    country: 'Spain',
    continent: 'europe',
    emoji: '🇪🇸',
    latitude: 40.4168,
    longitude: -3.7038,
    keywords: ['madrid', 'spain', 'españa', '280'],
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    continent: 'europe',
    emoji: '🇮🇹',
    latitude: 41.9028,
    longitude: 12.4964,
    keywords: ['rome', 'roma', 'italy', 'italia', '001'],
  },
  {
    id: 'amsterdam',
    name: 'Amsterdam',
    country: 'Netherlands',
    continent: 'europe',
    emoji: '🇳🇱',
    latitude: 52.3676,
    longitude: 4.9041,
    keywords: ['amsterdam', 'netherlands', 'holland', '101'],
  },
  {
    id: 'vienna',
    name: 'Vienna',
    country: 'Austria',
    continent: 'europe',
    emoji: '🇦🇹',
    latitude: 48.2082,
    longitude: 16.3738,
    keywords: ['vienna', 'wien', 'austria', 'österreich', '1010'],
  },
  // Asia-Pacific
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    continent: 'asia_pacific',
    emoji: '🇯🇵',
    latitude: 35.6762,
    longitude: 139.6503,
    keywords: ['tokyo', 'japan', 'shibuya', 'shinjuku', 'ginza', 'ueno'],
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    continent: 'asia_pacific',
    emoji: '🇸🇬',
    latitude: 1.3521,
    longitude: 103.8198,
    keywords: ['singapore', 'sg', 'marina bay', 'orchard'],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    continent: 'asia_pacific',
    emoji: '🇦🇺',
    latitude: -33.8688,
    longitude: 151.2093,
    keywords: ['sydney', 'australia', 'nsw', '2000', 'bondi', 'circular quay'],
  },
  {
    id: 'seoul',
    name: 'Seoul',
    country: 'South Korea',
    continent: 'asia_pacific',
    emoji: '🇰🇷',
    latitude: 37.5665,
    longitude: 126.978,
    keywords: ['seoul', 'korea', 'south korea', 'gangnam', 'insadong'],
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India',
    continent: 'asia_pacific',
    emoji: '🇮🇳',
    latitude: 19.076,
    longitude: 72.8777,
    keywords: ['mumbai', 'india', 'bombay', 'bandra', 'colaba', '400'],
  },
  // Latin America
  {
    id: 'mexico_city',
    name: 'Mexico City',
    country: 'Mexico',
    continent: 'latin_america',
    emoji: '🇲🇽',
    latitude: 19.4326,
    longitude: -99.1332,
    keywords: ['mexico city', 'cdmx', 'mexico', 'polanco', 'roma norte', 'condesa'],
  },
  {
    id: 'sao_paulo',
    name: 'São Paulo',
    country: 'Brazil',
    continent: 'latin_america',
    emoji: '🇧🇷',
    latitude: -23.5505,
    longitude: -46.6333,
    keywords: ['sao paulo', 'são paulo', 'brazil', 'brasil', 'paulista', 'ibirapuera'],
  },
  // Middle East & Africa
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    continent: 'middle_east_africa',
    emoji: '🇦🇪',
    latitude: 25.2048,
    longitude: 55.2708,
    keywords: ['dubai', 'uae', 'emirates', 'abu dhabi'],
  },
  {
    id: 'cape_town',
    name: 'Cape Town',
    country: 'South Africa',
    continent: 'middle_east_africa',
    emoji: '🇿🇦',
    latitude: -33.9249,
    longitude: 18.4241,
    keywords: ['cape town', 'south africa', 'kirstenbosch', '8001'],
  },
];

export class LocationService {
  /** Calculate great-circle distance in kilometers (Haversine formula). */
  public static calculateDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  public static formatDistance(km: number, useMiles: boolean = false): string {
    if (useMiles) {
      const miles = km * 0.621371;
      return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles).toLocaleString()} mi`;
    }
    return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString()} km`;
  }

  public static findCityById(cityId?: string): GlobalCityHub | undefined {
    if (!cityId) return undefined;
    return GLOBAL_CITY_HUBS.find((c) => c.id === cityId);
  }

  public static findNearestCity(lat: number, lon: number): { city: GlobalCityHub; distanceKm: number } {
    let best = GLOBAL_CITY_HUBS[0];
    let bestDist = Infinity;
    for (const city of GLOBAL_CITY_HUBS) {
      const d = this.calculateDistanceKm(lat, lon, city.latitude, city.longitude);
      if (d < bestDist) {
        bestDist = d;
        best = city;
      }
    }
    return { city: best, distanceKm: bestDist };
  }

  public static matchCityFromText(text?: string): GlobalCityHub | undefined {
    if (!text || !text.trim()) return undefined;
    const lower = text.toLowerCase();

    const matchesKeyword = (kw: string): boolean => {
      const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Numeric postal prefixes must start at a word boundary
      if (/^\d+$/.test(kw)) {
        return new RegExp(`\\b${escaped}\\d*\\b`).test(lower);
      }
      // Short alphabetic tokens (e.g. 'la', 'sf', 'sg', 'uk') require word boundaries
      if (kw.length <= 3) {
        return new RegExp(`\\b${escaped}\\b`).test(lower);
      }
      return lower.includes(kw.toLowerCase());
    };

    // First pass: exact city name match
    for (const city of GLOBAL_CITY_HUBS) {
      if (lower.includes(city.name.toLowerCase())) return city;
    }
    // Second pass: alphabetic keyword match (before numeric postal prefixes)
    for (const city of GLOBAL_CITY_HUBS) {
      if (city.keywords.some((kw) => !/^\d+$/.test(kw) && matchesKeyword(kw))) return city;
    }
    // Third pass: postal code prefix match
    for (const city of GLOBAL_CITY_HUBS) {
      if (city.keywords.some((kw) => /^\d+$/.test(kw) && matchesKeyword(kw))) return city;
    }
    return undefined;
  }

  public static getSavedLocation(): ResolvedLocation | null {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as ResolvedLocation;
    } catch {
      return null;
    }
  }

  public static saveLocation(loc: ResolvedLocation): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('health-app-location-updated', { detail: loc }));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  /** Build a ResolvedLocation from profile city/zip/coordinates or saved GPS. */
  public static resolveInitialLocation(profile?: {
    city?: string;
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    country?: string;
  }): ResolvedLocation | null {
    if (profile?.latitude != null && profile?.longitude != null) {
      const { city } = this.findNearestCity(profile.latitude, profile.longitude);
      return {
        latitude: profile.latitude,
        longitude: profile.longitude,
        cityName: profile.city || city.name,
        country: profile.country || city.country,
        nearestCityId: city.id,
        source: 'profile',
        updatedAt: new Date().toISOString(),
      };
    }

    const saved = this.getSavedLocation();
    if (saved) return saved;

    const text = `${profile?.city || ''} ${profile?.zipCode || ''} ${profile?.country || ''}`.trim();
    const matched = this.matchCityFromText(text);
    if (matched) {
      return {
        latitude: matched.latitude,
        longitude: matched.longitude,
        cityName: profile?.city?.trim() || matched.name,
        country: profile?.country?.trim() || matched.country,
        nearestCityId: matched.id,
        source: 'profile',
        updatedAt: new Date().toISOString(),
      };
    }

    return null;
  }

  /** Request browser geolocation and map it to the nearest global hub. */
  public static async detectCurrentLocation(): Promise<ResolvedLocation> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error('Geolocation is not supported by your browser.');
    }

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000,
      });
    });

    const { latitude, longitude } = position.coords;
    const { city, distanceKm } = this.findNearestCity(latitude, longitude);

    let cityName = distanceKm <= 120 ? city.name : `Near ${city.name}`;
    let country = city.country;

    // Best-effort reverse geocode with OpenStreetMap Nominatim
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data?.address;
        const resolvedCity = addr?.city || addr?.town || addr?.village || addr?.municipality || addr?.county;
        if (resolvedCity) cityName = resolvedCity;
        if (addr?.country) country = addr.country;
      }
    } catch {
      // Fallback gracefully to nearest global hub name
    }

    const resolved: ResolvedLocation = {
      latitude,
      longitude,
      cityName,
      country,
      nearestCityId: city.id,
      source: 'gps',
      updatedAt: new Date().toISOString(),
    };
    this.saveLocation(resolved);
    return resolved;
  }
}
