import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { createMeasurement, listMeasurements } from '../api/measurements';
import { listPets } from '../api/pets';

export default function HealthScreen() {
  const queryClient = useQueryClient();
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [type, setType] = useState<'weight' | 'height'>('weight');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('kg');
  const [measuredAt, setMeasuredAt] = useState('');

  const petsQuery = useQuery({ queryKey: ['pets'], queryFn: listPets });

  useEffect(() => {
    if (!selectedPetId && petsQuery.data?.length) {
      setSelectedPetId(petsQuery.data[0].id);
    }
  }, [petsQuery.data, selectedPetId]);

  const measurementsQuery = useQuery({
    queryKey: ['measurements', selectedPetId],
    queryFn: () => listMeasurements(selectedPetId ?? ''),
    enabled: !!selectedPetId,
  });

  const mutation = useMutation({
    mutationFn: () =>
      createMeasurement(selectedPetId ?? '', {
        type,
        value: Number(value),
        unit,
        measured_at: measuredAt,
      }),
    onSuccess: async () => {
      setValue('');
      setMeasuredAt('');
      await queryClient.invalidateQueries({ queryKey: ['measurements', selectedPetId] });
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Health journal</Text>
      {petsQuery.data?.length ? (
        <View style={styles.petsRow}>
          {petsQuery.data.map((pet) => (
            <Button
              key={pet.id}
              title={pet.name}
              onPress={() => setSelectedPetId(pet.id)}
              color={pet.id === selectedPetId ? '#2a9d8f' : undefined}
            />
          ))}
        </View>
      ) : (
        <Text>Add a pet to track health measurements.</Text>
      )}

      {selectedPetId ? (
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Add measurement</Text>
          <TextInput
            style={styles.input}
            placeholder="Type (weight or height)"
            value={type}
            onChangeText={(value) => setType(value === 'height' ? 'height' : 'weight')}
          />
          <TextInput
            style={styles.input}
            placeholder="Value"
            keyboardType="numeric"
            value={value}
            onChangeText={setValue}
          />
          <TextInput
            style={styles.input}
            placeholder="Unit (kg, cm)"
            value={unit}
            onChangeText={setUnit}
          />
          <TextInput
            style={styles.input}
            placeholder="Measured at (YYYY-MM-DD)"
            value={measuredAt}
            onChangeText={setMeasuredAt}
          />
          {mutation.error ? <Text style={styles.error}>{mutation.error.message}</Text> : null}
          <Button
            title={mutation.isPending ? 'Saving...' : 'Save measurement'}
            onPress={() => mutation.mutate()}
          />
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>History</Text>
      <FlatList
        data={measurementsQuery.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.type} - {item.value} {item.unit}
            </Text>
            <Text>{item.measured_at}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>No measurements yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
  },
  petsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  form: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  card: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '600',
  },
  error: {
    color: '#c1121f',
  },
});
