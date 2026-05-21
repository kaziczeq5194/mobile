import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createPet, getPet, updatePet } from '../api/pets';
import { PetsStackParamList } from '../navigation/PetsStack';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetForm'>;

export default function PetFormScreen({ navigation, route }: Props) {
  const petId = route.params?.petId;
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['pet', petId],
    queryFn: () => (petId ? getPet(petId) : Promise.resolve(undefined)),
    enabled: !!petId,
  });

  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [sex, setSex] = useState('');
  const [microchipId, setMicrochipId] = useState('');
  const [allergies, setAllergies] = useState('');
  const [vetNotes, setVetNotes] = useState('');

  useEffect(() => {
    if (data) {
      setName(data.name);
      setSpecies(data.species);
      setBreed(data.breed ?? '');
      setDateOfBirth(data.date_of_birth ?? '');
      setSex(data.sex ?? '');
      setMicrochipId(data.microchip_id ?? '');
      setAllergies((data.allergies ?? []).join(', '));
      setVetNotes(data.vet_notes ?? '');
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      petId
        ? updatePet(petId, {
            name,
            species,
            breed,
            date_of_birth: dateOfBirth || undefined,
            sex,
            microchip_id: microchipId,
            allergies: allergies ? allergies.split(',').map((item) => item.trim()) : [],
            vet_notes: vetNotes,
          })
        : createPet({
            name,
            species,
            breed,
            date_of_birth: dateOfBirth || undefined,
            sex,
            microchip_id: microchipId,
            allergies: allergies ? allergies.split(',').map((item) => item.trim()) : [],
            vet_notes: vetNotes,
          }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['pets'] });
      navigation.goBack();
    },
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{petId ? 'Edit pet' : 'Add a pet'}</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Species" value={species} onChangeText={setSpecies} />
      <TextInput style={styles.input} placeholder="Breed" value={breed} onChangeText={setBreed} />
      <TextInput
        style={styles.input}
        placeholder="Date of birth (YYYY-MM-DD)"
        value={dateOfBirth}
        onChangeText={setDateOfBirth}
      />
      <TextInput style={styles.input} placeholder="Sex" value={sex} onChangeText={setSex} />
      <TextInput
        style={styles.input}
        placeholder="Microchip ID"
        value={microchipId}
        onChangeText={setMicrochipId}
      />
      <TextInput
        style={styles.input}
        placeholder="Allergies (comma separated)"
        value={allergies}
        onChangeText={setAllergies}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Vet notes"
        value={vetNotes}
        onChangeText={setVetNotes}
        multiline
      />
      {mutation.error ? <Text style={styles.error}>{mutation.error.message}</Text> : null}
      <Button
        title={mutation.isPending ? 'Saving...' : 'Save'}
        onPress={() => mutation.mutate()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  error: {
    color: '#c1121f',
  },
});
