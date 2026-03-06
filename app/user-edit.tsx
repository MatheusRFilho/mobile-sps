import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContextSimple';
import { UserService } from '../services/userService';
import { User } from '../types/auth';

const userService = new UserService();

interface EditUserForm {
  name: string;
  email: string;
  type: string;
  language: string;
  theme: string;
}

export default function EditUserScreen() {
  const { user: currentUser, token } = useAuth();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<EditUserForm>({
    name: '',
    email: '',
    type: 'user',
    language: 'pt',
    theme: 'light',
  });

  const [errors, setErrors] = useState<Partial<EditUserForm>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  const hasUpdatePermission = currentUser?.permissions?.includes('user:update') || false;

  useEffect(() => {
    if (id && token && hasUpdatePermission) {
      loadUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token, hasUpdatePermission]);

  const loadUser = async () => {
    if (!token || !id) return;

    try {
      setIsLoadingUser(true);
      const userData = await userService.getUserById(token, parseInt(id));
      setUser(userData);
      
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        type: 'user',
        language: 'pt',
        theme: 'light',
      });
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao carregar usuário');
      router.back();
    } finally {
      setIsLoadingUser(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<EditUserForm> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }

    // Senha não pode ser alterada na edição - validação removida

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof EditUserForm) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (!token || !id) {
      Alert.alert('Erro', 'Dados inválidos para edição');
      return;
    }

    try {
      setIsLoading(true);
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        type: formData.type,
        language: formData.language,
        theme: formData.theme,
      };

      await userService.updateUser(token, parseInt(id), updateData);
      Alert.alert(
        'Sucesso',
        'Usuário atualizado com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao atualizar usuário');
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasUpdatePermission) {
    return (
      <View style={styles.container}>
        <View style={styles.noPermissionContainer}>
          <Text style={styles.noPermissionTitle}>Acesso Negado</Text>
          <Text style={styles.noPermissionText}>
            Você não tem permissão para editar usuários.
          </Text>
          <Button
            title="← Voltar"
            onPress={() => router.back()}
            variant="secondary"
          />
        </View>
      </View>
    );
  }

  if (isLoadingUser) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando usuário...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.noPermissionContainer}>
          <Text style={styles.noPermissionTitle}>Usuário não encontrado</Text>
          <Button
            title="← Voltar"
            onPress={() => router.back()}
            variant="secondary"
          />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <Text style={styles.title}>Editar Usuário</Text>
          <Text style={styles.subtitle}>ID: {user.id}</Text>

          <View style={styles.form}>
            <Input
              label="Nome *"
              placeholder="Digite o nome completo"
              value={formData.name}
              onChangeText={handleInputChange('name')}
              error={errors.name}
            />

            <Input
              label="E-mail *"
              placeholder="Digite o e-mail"
              value={formData.email}
              onChangeText={handleInputChange('email')}
              error={errors.email}
              keyboardType="email-address"
            />

            

            <View style={styles.actions}>
              <Button
                title="Cancelar"
                onPress={() => router.back()}
                variant="secondary"
              />
              <Button
                title="Salvar Alterações"
                onPress={handleSubmit}
                loading={isLoading}
                variant="primary"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#fff',
    padding: 24,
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
  defaultsContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  defaultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  defaultsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  defaultsNote: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 8,
  },
  passwordInfoContainer: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  passwordInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  passwordInfoText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 8,
  },
  passwordInfoNote: {
    fontSize: 12,
    color: '#6c5700',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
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
    marginBottom: 24,
  },
});