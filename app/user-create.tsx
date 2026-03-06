import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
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

const userService = new UserService();

interface CreateUserForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  type: string;
  language: string;
  theme: string;
}

export default function CreateUserScreen() {
  const { user, token } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState<CreateUserForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    type: 'user',
    language: 'pt',
    theme: 'light',
  });

  const [errors, setErrors] = useState<Partial<CreateUserForm>>({});
  const [isLoading, setIsLoading] = useState(false);

  const hasCreatePermission = user?.permissions?.includes('user:create') || false;

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateUserForm> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }

    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 4) {
      newErrors.password = 'Senha deve ter pelo menos 4 caracteres';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof CreateUserForm) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (!token) {
      Alert.alert('Erro', 'Você precisa estar logado para criar usuários');
      return;
    }

    try {
      setIsLoading(true);
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        type: formData.type,
        language: formData.language,
        theme: formData.theme,
      };

      await userService.createUser(token, userData);
      Alert.alert(
        'Sucesso',
        'Usuário criado com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao criar usuário');
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasCreatePermission) {
    return (
      <View style={styles.container}>
        <View style={styles.noPermissionContainer}>
          <Text style={styles.noPermissionTitle}>Acesso Negado</Text>
          <Text style={styles.noPermissionText}>
            Você não tem permissão para criar usuários.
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

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <Text style={styles.title}>Criar Usuário</Text>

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

            <Input
              label="Senha *"
              placeholder="Digite a senha"
              value={formData.password}
              onChangeText={handleInputChange('password')}
              error={errors.password}
              secureTextEntry
            />

            <Input
              label="Confirmar Senha *"
              placeholder="Digite a senha novamente"
              value={formData.confirmPassword}
              onChangeText={handleInputChange('confirmPassword')}
              error={errors.confirmPassword}
              secureTextEntry
            />

            <View style={styles.actions}>
              <Button
                title="Cancelar"
                onPress={() => router.back()}
                variant="secondary"
              />
              <Button
                title="Criar Usuário"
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
    borderLeftColor: '#007AFF',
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
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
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