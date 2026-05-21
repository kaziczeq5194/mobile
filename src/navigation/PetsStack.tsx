import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PetDetailScreen from '../screens/PetDetailScreen';
import PetFormScreen from '../screens/PetFormScreen';
import PetsScreen from '../screens/PetsScreen';

export type PetsStackParamList = {
  Pets: undefined;
  PetForm: { petId?: string } | undefined;
  PetDetail: { petId: string };
};

const Stack = createNativeStackNavigator<PetsStackParamList>();

export default function PetsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Pets" component={PetsScreen} options={{ title: 'Pets' }} />
      <Stack.Screen name="PetDetail" component={PetDetailScreen} options={{ title: 'Pet profile' }} />
      <Stack.Screen name="PetForm" component={PetFormScreen} options={{ title: 'Pet profile' }} />
    </Stack.Navigator>
  );
}
