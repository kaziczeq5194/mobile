import { request } from './client';

export type Clinic = {
  id: string;
  name: string;
  address: string;
  city: string;
  postal_code: string;
  phone: string;
  website: string;
  is_24h: boolean;
  specializations: string[];
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export type ClinicFilters = {
  lat?: number;
  lng?: number;
  radius_km?: number;
  is_24h?: boolean;
  specialization?: string;
  limit?: number;
};

export async function listClinics(filters: ClinicFilters = {}): Promise<Clinic[]> {
  const params = new URLSearchParams();
  if (filters.lat !== undefined) params.append('lat', filters.lat.toString());
  if (filters.lng !== undefined) params.append('lng', filters.lng.toString());
  if (filters.radius_km !== undefined) params.append('radius_km', filters.radius_km.toString());
  if (filters.is_24h !== undefined) params.append('is_24h', String(filters.is_24h));
  if (filters.specialization) params.append('specialization', filters.specialization);
  if (filters.limit !== undefined) params.append('limit', filters.limit.toString());

  const query = params.toString();
  return request<Clinic[]>(`/clinics${query ? `?${query}` : ''}`);
}
