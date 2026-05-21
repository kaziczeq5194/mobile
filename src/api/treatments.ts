import { request } from './client';

export type Treatment = {
  id: string;
  title: string;
  description: string;
  clinic_id: string;
  performed_at: string;
  created_at: string;
};

export async function listTreatments(petId: string): Promise<Treatment[]> {
  return request<Treatment[]>(`/pets/${petId}/treatments`);
}
