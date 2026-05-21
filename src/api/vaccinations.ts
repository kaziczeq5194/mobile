import { request } from './client';

export type Vaccination = {
  id: string;
  vaccine_name: string;
  administered_at: string;
  next_due_at: string;
  notes: string;
  created_at: string;
};

export type VaccinationInput = {
  vaccine_name: string;
  administered_at?: string;
  next_due_at?: string;
  notes?: string;
};

export async function listVaccinations(petId: string): Promise<Vaccination[]> {
  return request<Vaccination[]>(`/pets/${petId}/vaccinations`);
}

export async function createVaccination(
  petId: string,
  input: VaccinationInput
): Promise<Vaccination> {
  return request<Vaccination>(`/pets/${petId}/vaccinations`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
