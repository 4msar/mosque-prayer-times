import { Timestamp } from 'firebase/firestore';

export type RootStackParamList = {
  Home: undefined;
  MosqueDetails: {
    placeId: string;
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
};

export interface MosqueDetailsContentProps {
  placeId: string;
  initialName?: string;
  initialAddress?: string;
  initialLatitude?: number;
  initialLongitude?: number;
}

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'jummah';

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  jummah: string;
  lastUpdated: string | null;
}

export interface PrayerDetails {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  prayerTimes: PrayerTimes;
  lastUpdated: Timestamp | null;
}

export interface PlaceLocation {
  lat: number;
  lng: number;
}

export interface PlacePhoto {
  photo_reference: string;
  height: number;
  width: number;
  html_attributions: string[];
}

export interface PlusCode {
  compound_code?: string;
  global_code: string;
}

export interface PlaceOpeningHoursPeriod {
  open: { day: number; time: string };
  close?: { day: number; time: string };
}

export interface PlaceOpeningHours {
  open_now: boolean;
  periods?: PlaceOpeningHoursPeriod[];
  weekday_text?: string[];
}

export interface NearbySearchResult {
  place_id: string;
  name?: string;
  vicinity?: string;
  geometry: {
    location: PlaceLocation;
    viewport?: {
      northeast: PlaceLocation;
      southwest: PlaceLocation;
    };
  };
  business_status?: string;
  photos?: PlacePhoto[];
  plus_code?: PlusCode;
  types?: string[];
  rating?: number;
  user_ratings_total?: number;
  international_phone_number?: string;
  formatted_address?: string;
  url?: string;
}

export interface NearbySearchResponse {
  results: NearbySearchResult[];
  status: string;
  error_message?: string;
  next_page_token?: string;
}

export interface PlaceDetailsResult extends NearbySearchResult {
  formatted_address?: string;
  formatted_phone_number?: string;
  international_phone_number?: string;
  url?: string;
  website?: string;
  opening_hours?: PlaceOpeningHours;
  adr_address?: string;
}

export interface PlaceDetailsResponse {
  result: PlaceDetailsResult;
  status: string;
  error_message?: string;
}
