import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import AppTabs from './AppTabs';
import AuthStack from './AuthStack';

export default function RootNavigator() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return (
    <NavigationContainer>
      {accessToken ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
