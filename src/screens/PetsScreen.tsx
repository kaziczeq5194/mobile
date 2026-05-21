import { useQuery } from '@tanstack/react-query';
import { Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { listPets } from '../api/pets';
import { PetsStackParamList } from '../navigation/PetsStack';

type Props = NativeStackScreenProps<PetsStackParamList, 'Pets'>;

export default function PetsScreen({ navigation }: Props) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['pets'],
    queryFn: listPets,
  });

  return (
    <View style={styles.container}>
      <Button title="Add pet" onPress={() => navigation.navigate('PetForm')} />
      {isLoading ? <Text>Loading pets...</Text> : null}
      {error ? <Text style={styles.error}>{error.message}</Text> : null}
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={isLoading}
        onRefresh={refetch}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate('PetDetail', { petId: item.id })}
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>{item.species}</Text>
            {item.breed ? <Text style={styles.cardMeta}>{item.breed}</Text> : null}
          </Pressable>
        )}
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
  list: {
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardMeta: {
    color: '#555',
  },
  error: {
    color: '#c1121f',
  },
});
