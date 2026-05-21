import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { register } from '../api/auth';
import { AuthStackParamList } from '../navigation/AuthStack';
import { useAuthStore } from '../store/authStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const setSession = useAuthStore((state) => state.setSession);

  const mutation = useMutation({
    mutationFn: () => register(email.trim(), password),
    onSuccess: (data) => {
      setSession(data.access_token, data.refresh_token, data.user);
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create your account</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password (min 8 chars)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {mutation.error ? <Text style={styles.error}>{mutation.error.message}</Text> : null}
      <Button
        title={mutation.isPending ? 'Creating...' : 'Create account'}
        onPress={() => mutation.mutate()}
      />
      <View style={styles.linkRow}>
        <Text>Already have an account?</Text>
        <Button title="Sign in" onPress={() => navigation.navigate('Login')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  error: {
    color: '#c1121f',
  },
  linkRow: {
    marginTop: 12,
    gap: 8,
  },
});
