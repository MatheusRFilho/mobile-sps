import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContextSimple';
import { useAuthNavigation } from '../hooks/useAuthNavigation';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { logout } = useAuthNavigation();

  const userPermissions = user?.permissions || [];
  const hasUserListPermission = userPermissions.includes('user:list');

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Bem-vindo!</Text>
        
        {user && (
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            {user.type && (
              <Text style={styles.userType}>Tipo: {user.type}</Text>
            )}
            {user.permissions && user.permissions.length > 0 && (
              <Text style={styles.userPermissions}>
                Permissões: {user.permissions.length}
              </Text>
            )}
            
          </View>
        )}

        <View style={styles.actions}>
          {hasUserListPermission && (
            <Button
              title="Gerenciar Usuários"
              onPress={() => router.push('/users')}
              variant="primary"
            />
          )}
          
          <Button
            title="Logout"
            onPress={logout}
            variant="secondary"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 32,
  },
  userInfo: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  userType: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
  },
  userPermissions: {
    fontSize: 14,
    color: '#888',
  },
  actions: {
    gap: 16,
  },
});