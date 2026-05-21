import { request } from './client';

export type Pet = {
  id: string;
  name: string;
  species: string;
  breed: string;
  date_of_birth: string;
  sex: string;
  microchip_id: string;
  allergies: string[];
  vet_notes: string;
  photo_url: string;
  created_at: string;
};

export type PetInput = {
  name: string;
  species: string;
  breed?: string;
  date_of_birth?: string;
  sex?: string;
  microchip_id?: string;
  allergies?: string[];
  vet_notes?: string;
  photo_url?: string;
};

export async function listPets(): Promise<Pet[]> {
  return request<Pet[]>('/pets');
}

export async function getPet(petId: string): Promise<Pet> {
  return request<Pet>(`/pets/${petId}`);
}

export async function createPet(input: PetInput): Promise<Pet> {
  return request<Pet>('/pets', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updatePet(petId: string, input: PetInput): Promise<Pet> {
  return request<Pet>(`/pets/${petId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function deletePet(petId: string): Promise<void> {
  await request<void>(`/pets/${petId}`, { method: 'DELETE' });
}
