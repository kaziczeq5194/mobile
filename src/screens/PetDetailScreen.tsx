import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getPet } from '../api/pets';
import { listTreatments } from '../api/treatments';
import { createVaccination, listVaccinations } from '../api/vaccinations';
import { PetsStackParamList } from '../navigation/PetsStack';
import { scheduleVaccinationReminder } from '../notifications';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetDetail'>;

export default function PetDetailScreen({ route }: Props) {
  const { petId } = route.params;
  const queryClient = useQueryClient();

  const [vaccineName, setVaccineName] = useState('');
  const [administeredAt, setAdministeredAt] = useState('');
  const [nextDueAt, setNextDueAt] = useState('');
  const [notes, setNotes] = useState('');

  const petQuery = useQuery({
    queryKey: ['pet', petId],
    queryFn: () => getPet(petId),
  });

  const treatmentsQuery = useQuery({
    queryKey: ['pet', petId, 'treatments'],
    queryFn: () => listTreatments(petId),
  });

  const vaccinationsQuery = useQuery({
    queryKey: ['pet', petId, 'vaccinations'],
    queryFn: () => listVaccinations(petId),
  });

  const addVaccination = useMutation({
    mutationFn: () =>
      createVaccination(petId, {
        vaccine_name: vaccineName,
        administered_at: administeredAt || undefined,
        next_due_at: nextDueAt || undefined,
        notes: notes || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['pet', petId, 'vaccinations'] });
      if (nextDueAt) {
        await scheduleVaccinationReminder(petQuery.data?.name ?? 'Your pet', vaccineName, nextDueAt);
      }
      setVaccineName('');
      setAdministeredAt('');
      setNextDueAt('');
      setNotes('');
    },
  });

  if (petQuery.isLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading pet profile...</Text>
      </View>
    );
  }

  if (petQuery.error || !petQuery.data) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Unable to load pet profile.</Text>
      </View>
    );
  }

  const pet = petQuery.data;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{pet.name}</Text>
      <Text style={styles.meta}>{pet.species}</Text>
      {pet.breed ? <Text style={styles.meta}>{pet.breed}</Text> : null}
      {pet.date_of_birth ? <Text style={styles.meta}>Born {pet.date_of_birth}</Text> : null}
      {pet.microchip_id ? <Text style={styles.meta}>Microchip: {pet.microchip_id}</Text> : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Treatment history</Text>
        {treatmentsQuery.data?.length ? (
          treatmentsQuery.data.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.performed_at ? <Text>{item.performed_at}</Text> : null}
              {item.description ? <Text>{item.description}</Text> : null}
            </View>
          ))
        ) : (
          <Text>No treatments yet.</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vaccinations</Text>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Vaccine name"
            value={vaccineName}
            onChangeText={setVaccineName}
          />
          <TextInput
            style={styles.input}
            placeholder="Administered at (YYYY-MM-DD)"
            value={administeredAt}
            onChangeText={setAdministeredAt}
          />
          <TextInput
            style={styles.input}
            placeholder="Next due at (YYYY-MM-DD)"
            value={nextDueAt}
            onChangeText={setNextDueAt}
          />
          <TextInput
            style={styles.input}
            placeholder="Notes"
            value={notes}
            onChangeText={setNotes}
          />
          {addVaccination.error ? (
            <Text style={styles.error}>{addVaccination.error.message}</Text>
          ) : null}
          <Button
            title={addVaccination.isPending ? 'Saving...' : 'Add vaccination'}
            onPress={() => addVaccination.mutate()}
            disabled={!vaccineName}
          />
        </View>
        {vaccinationsQuery.data?.length ? (
          vaccinationsQuery.data.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.cardTitle}>{item.vaccine_name}</Text>
              {item.administered_at ? <Text>Given: {item.administered_at}</Text> : null}
              {item.next_due_at ? <Text>Next due: {item.next_due_at}</Text> : null}
            </View>
          ))
        ) : (
          <Text>No vaccinations yet.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
  meta: {
    color: '#555',
  },
  section: {
    marginTop: 16,
    gap: 8,
  },
  form: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  card: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  cardTitle: {
    fontWeight: '600',
  },
  error: {
    color: '#c1121f',
  },
});
