import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ClinicsScreen from '../screens/ClinicsScreen';
import HealthScreen from '../screens/HealthScreen';
import PetsStack from './PetsStack';

export type AppTabsParamList = {
  PetsStack: undefined;
  Health: undefined;
  Clinics: undefined;
};

const Tab = createBottomTabNavigator<AppTabsParamList>();

export default function AppTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="PetsStack"
        component={PetsStack}
        options={{ title: 'Pets', headerShown: false }}
      />
      <Tab.Screen name="Health" component={HealthScreen} options={{ title: 'Health' }} />
      <Tab.Screen name="Clinics" component={ClinicsScreen} options={{ title: 'Clinics' }} />
    </Tab.Navigator>
  );
}
