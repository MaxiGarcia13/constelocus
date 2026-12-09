import type { Observer } from '@/domain/observe';

export interface LocationPreset {
  label: string;
  observer: Observer;
}

export const locationPresets: LocationPreset[] = [
  {
    label: 'Buenos Aires, Argentina',
    observer: { latitudeDegrees: -34.6037, longitudeDegrees: -58.3816 },
  },
  {
    label: 'Sydney, Australia',
    observer: { latitudeDegrees: -33.8688, longitudeDegrees: 151.2093 },
  },
  {
    label: 'Vienna, Austria',
    observer: { latitudeDegrees: 48.2082, longitudeDegrees: 16.3738 },
  },
  {
    label: 'Brussels, Belgium',
    observer: { latitudeDegrees: 50.8503, longitudeDegrees: 4.3517 },
  },
  {
    label: 'São Paulo, Brazil',
    observer: { latitudeDegrees: -23.5505, longitudeDegrees: -46.6333 },
  },
  {
    label: 'Toronto, Canada',
    observer: { latitudeDegrees: 43.6532, longitudeDegrees: -79.3832 },
  },
  {
    label: 'Santiago, Chile',
    observer: { latitudeDegrees: -33.4489, longitudeDegrees: -70.6693 },
  },
  {
    label: 'Beijing, China',
    observer: { latitudeDegrees: 39.9042, longitudeDegrees: 116.4074 },
  },
  {
    label: 'Bogotá, Colombia',
    observer: { latitudeDegrees: 4.711, longitudeDegrees: -74.0721 },
  },
  {
    label: 'Prague, Czechia',
    observer: { latitudeDegrees: 50.0755, longitudeDegrees: 14.4378 },
  },
  {
    label: 'Copenhagen, Denmark',
    observer: { latitudeDegrees: 55.6761, longitudeDegrees: 12.5683 },
  },
  {
    label: 'Cairo, Egypt',
    observer: { latitudeDegrees: 30.0444, longitudeDegrees: 31.2357 },
  },
  {
    label: 'Helsinki, Finland',
    observer: { latitudeDegrees: 60.1699, longitudeDegrees: 24.9384 },
  },
  {
    label: 'Paris, France',
    observer: { latitudeDegrees: 48.8566, longitudeDegrees: 2.3522 },
  },
  {
    label: 'Berlin, Germany',
    observer: { latitudeDegrees: 52.52, longitudeDegrees: 13.405 },
  },
  {
    label: 'Athens, Greece',
    observer: { latitudeDegrees: 37.9838, longitudeDegrees: 23.7275 },
  },
  {
    label: 'Hong Kong, China',
    observer: { latitudeDegrees: 22.3193, longitudeDegrees: 114.1694 },
  },
  {
    label: 'Reykjavík, Iceland',
    observer: { latitudeDegrees: 64.1466, longitudeDegrees: -21.9426 },
  },
  {
    label: 'Mumbai, India',
    observer: { latitudeDegrees: 19.076, longitudeDegrees: 72.8777 },
  },
  {
    label: 'Dublin, Ireland',
    observer: { latitudeDegrees: 53.3498, longitudeDegrees: -6.2603 },
  },
  {
    label: 'Rome, Italy',
    observer: { latitudeDegrees: 41.9028, longitudeDegrees: 12.4964 },
  },
  {
    label: 'Tokyo, Japan',
    observer: { latitudeDegrees: 35.6762, longitudeDegrees: 139.6503 },
  },
  {
    label: 'Nairobi, Kenya',
    observer: { latitudeDegrees: -1.2921, longitudeDegrees: 36.8219 },
  },
  {
    label: 'Mexico City, Mexico',
    observer: { latitudeDegrees: 19.4326, longitudeDegrees: -99.1332 },
  },
  {
    label: 'Casablanca, Morocco',
    observer: { latitudeDegrees: 33.5731, longitudeDegrees: -7.5898 },
  },
  {
    label: 'Amsterdam, Netherlands',
    observer: { latitudeDegrees: 52.3676, longitudeDegrees: 4.9041 },
  },
  {
    label: 'Auckland, New Zealand',
    observer: { latitudeDegrees: -36.8509, longitudeDegrees: 174.7645 },
  },
  {
    label: 'Oslo, Norway',
    observer: { latitudeDegrees: 59.9139, longitudeDegrees: 10.7522 },
  },
  {
    label: 'Lima, Peru',
    observer: { latitudeDegrees: -12.0464, longitudeDegrees: -77.0428 },
  },
  {
    label: 'Warsaw, Poland',
    observer: { latitudeDegrees: 52.2297, longitudeDegrees: 21.0122 },
  },
  {
    label: 'Lisbon, Portugal',
    observer: { latitudeDegrees: 38.7223, longitudeDegrees: -9.1393 },
  },
  {
    label: 'Singapore',
    observer: { latitudeDegrees: 1.3521, longitudeDegrees: 103.8198 },
  },
  {
    label: 'Cape Town, South Africa',
    observer: { latitudeDegrees: -33.9249, longitudeDegrees: 18.4241 },
  },
  {
    label: 'Seoul, South Korea',
    observer: { latitudeDegrees: 37.5665, longitudeDegrees: 126.978 },
  },
  {
    label: 'Madrid, Spain',
    observer: { latitudeDegrees: 40.4168, longitudeDegrees: -3.7038 },
  },
  {
    label: 'Barcelona, Spain',
    observer: { latitudeDegrees: 41.3874, longitudeDegrees: 2.1686 },
  },
  {
    label: 'Stockholm, Sweden',
    observer: { latitudeDegrees: 59.3293, longitudeDegrees: 18.0686 },
  },
  {
    label: 'Zurich, Switzerland',
    observer: { latitudeDegrees: 47.3769, longitudeDegrees: 8.5417 },
  },
  {
    label: 'Taipei, Taiwan',
    observer: { latitudeDegrees: 25.033, longitudeDegrees: 121.5654 },
  },
  {
    label: 'Bangkok, Thailand',
    observer: { latitudeDegrees: 13.7563, longitudeDegrees: 100.5018 },
  },
  {
    label: 'Istanbul, Türkiye',
    observer: { latitudeDegrees: 41.0082, longitudeDegrees: 28.9784 },
  },
  {
    label: 'Dubai, UAE',
    observer: { latitudeDegrees: 25.2048, longitudeDegrees: 55.2708 },
  },
  {
    label: 'London, United Kingdom',
    observer: { latitudeDegrees: 51.5074, longitudeDegrees: -0.1278 },
  },
  {
    label: 'New York, USA',
    observer: { latitudeDegrees: 40.7128, longitudeDegrees: -74.006 },
  },
  {
    label: 'Los Angeles, USA',
    observer: { latitudeDegrees: 34.0522, longitudeDegrees: -118.2437 },
  },
  {
    label: 'Chicago, USA',
    observer: { latitudeDegrees: 41.8781, longitudeDegrees: -87.6298 },
  },
];
