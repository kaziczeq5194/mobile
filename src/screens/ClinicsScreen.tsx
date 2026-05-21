import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { listClinics } from '../api/clinics';

export default function ClinicsScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      if (active) {
        setLocation(current);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filters = useMemo(() => {
    if (!location) {
      return {};
    }
    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      radius_km: 15,
    };
  }, [location]);

  const { data, error, isLoading } = useQuery({
    queryKey: ['clinics', filters],
    queryFn: () => listClinics(filters),
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Clinics</Text>
      <Button
        title={showMap ? 'Show list' : 'Show map'}
        onPress={() => setShowMap((value) => !value)}
      />
      {isLoading ? <Text>Loading clinics...</Text> : null}
      {error ? <Text style={styles.error}>{error.message}</Text> : null}
      {showMap && location ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08,
          }}
        >
          {data?.map((clinic) =>
            clinic.latitude && clinic.longitude ? (
              <Marker
                key={clinic.id}
                coordinate={{ latitude: clinic.latitude, longitude: clinic.longitude }}
                title={clinic.name}
                description={clinic.address}
              />
            ) : null
          )}
        </MapView>
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text>{item.address}</Text>
              <Text>
                {item.city} {item.postal_code}
              </Text>
              {item.is_24h ? <Text style={styles.badge}>24h</Text> : null}
            </View>
          )}
          ListEmptyComponent={<Text>No clinics available.</Text>}
        />
      )}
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
  card: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '600',
  },
  badge: {
    marginTop: 6,
    color: '#2a9d8f',
  },
  error: {
    color: '#c1121f',
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 12,
  },
});
