import { request } from './client';

export type Measurement = {
  id: string;
  type: string;
  value: number;
  unit: string;
  measured_at: string;
  created_at: string;
};

export type MeasurementInput = {
  type: 'weight' | 'height';
  value: number;
  unit: string;
  measured_at: string;
};

export async function listMeasurements(petId: string): Promise<Measurement[]> {
  return request<Measurement[]>(`/pets/${petId}/measurements`);
}

export async function createMeasurement(
  petId: string,
  input: MeasurementInput
): Promise<Measurement> {
  return request<Measurement>(`/pets/${petId}/measurements`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
