import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContextSimple';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen 
          name="users" 
          options={{ 
            title: 'Usuários',
            headerStyle: { backgroundColor: '#007AFF' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' }
          }} 
        />
        <Stack.Screen 
          name="user-create" 
          options={{ 
            title: 'Criar Usuário',
            headerStyle: { backgroundColor: '#28a745' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' }
          }} 
        />
        <Stack.Screen 
          name="user-edit" 
          options={{ 
            title: 'Editar Usuário',
            headerStyle: { backgroundColor: '#ffc107' },
            headerTintColor: '#000',
            headerTitleStyle: { fontWeight: 'bold' }
          }} 
        />
      </Stack>
    </AuthProvider>
  );
}
