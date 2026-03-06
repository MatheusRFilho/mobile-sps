import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContextSimple';
import { useAuthNavigation } from '../hooks/useAuthNavigation';
import { UserService } from '../services/userService';
import { User, UserListParams } from '../types/auth';

const userService = new UserService();

export default function UsersScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { logout } = useAuthNavigation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState<any>(null);

  const hasListPermission = user?.permissions?.includes('user:list') || false;
  const hasCreatePermission = user?.permissions?.includes('user:create') || false;
  const hasUpdatePermission = user?.permissions?.includes('user:update') || false;
  const hasDeletePermission = user?.permissions?.includes('user:delete') || false;

  const loadUsers = useCallback(async (params?: UserListParams) => {
    if (!token || !hasListPermission) {
      setLoading(false);
      return;
    }

    try {
      const response = await userService.getUsers(token, params);
      setUsers(response.data);
      setPagination(response.pagination || null);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao carregar usuários');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, hasListPermission]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleDeleteUser = (userId: number, userName: string) => {
    if (!hasDeletePermission) {
      Alert.alert('Erro', 'Você não tem permissão para deletar usuários');
      return;
    }

    // Verificar se não está tentando deletar a si mesmo
    if (userId === user?.id) {
      Alert.alert('Erro', 'Você não pode deletar sua própria conta');
      return;
    }

    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o usuário "${userName}"?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              if (token) {
                await userService.deleteUser(token, userId);
                Alert.alert('Sucesso', 'Usuário excluído com sucesso');
                loadUsers();
              }
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Erro ao excluir usuário');
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);


  const renderUserItem = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        {item.type && (
          <Text style={styles.userType}>Tipo: {item.type}</Text>
        )}
        {item.language && (
          <Text style={styles.userLanguage}>Idioma: {item.language}</Text>
        )}
      </View>
      
      <View style={styles.userActions}>
        {hasUpdatePermission && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]}
            onPress={() => router.push(`/user-edit?id=${item.id}`)}
          >
            <Text style={styles.actionButtonText}>Editar</Text>
          </TouchableOpacity>
        )}
        
        {hasDeletePermission && item.id !== user?.id && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteUser(item.id, item.name)}
          >
            <Text style={styles.actionButtonText}>Excluir</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Usuários</Text>
          <View style={styles.headerButtons}>
            <Button
              title="Logout"
              onPress={logout}
              variant="secondary"
            />
          </View>
        </View>
        {hasCreatePermission && (
          <Button
            title="Novo Usuário"
            onPress={() => router.push('/user-create')}
            variant="primary"
          />
        )}
      </View>

      

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Carregando usuários...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderUserItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum usuário encontrado</Text>
            </View>
          }
        />
      )}

      {pagination && (
        <View style={styles.paginationContainer}>
          <Text style={styles.paginationText}>
            Página {pagination.page} de {pagination.totalPages} 
            ({pagination.total} usuários)
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    paddingHorizontal: 24,
  },
  userCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  userInfo: {
    marginBottom: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  userType: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  userLanguage: {
    fontSize: 12,
    color: '#888',
  },
  userActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  paginationContainer: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  paginationText: {
    fontSize: 14,
    color: '#666',
  },
  noPermissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  noPermissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  noPermissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});