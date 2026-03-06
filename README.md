## 📋 Pré-requisitos

### Frontend (Mobile)
- Node.js 18+ 
- npm ou yarn
- Expo CLI
- Android Studio (para emulador Android) ou dispositivo físico
- Xcode (para iOS - apenas macOS)

### Backend
- Node.js 18+
- npm ou yarn
- SQLite (incluído no Node.js)

## 🛠️ Configuração do Backend

### 1. Navegue para o diretório do backend
```bash
cd ../back
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure o banco de dados
```bash
# Execute as migrações para criar as tabelas
npm run migrate
```

### 4. Inicie o servidor
```bash
# Modo desenvolvimento (com hot reload)
npm run dev

# Ou modo produção
npm start
```
O backend estará rodando em: `http://localhost:3000`

## 🚀 Configuração do Frontend (Mobile)

### 1. Instale as dependências
```bash
npm install
```

### 2. Configure a URL da API

Edite o arquivo `.env` na raiz do projeto:

```env
# Para desenvolvimento local (computador)
EXPO_PUBLIC_API_URL=http://localhost:3000

# Para dispositivo físico Android (substitua pelo IP do seu computador)
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000

# Para emulador Android
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

**⚠️ Importante:** Para testar em dispositivo físico, substitua `192.168.1.XXX` pelo IP do seu computador na rede local.

### 3. Inicie o projeto
```bash
# Inicia o servidor Expo
npx expo start

# Ou com cache limpo
npx expo start --clear
```

### 4. Execute no dispositivo

####  **Dispositivo Físico:**
1. Instale o app **Expo Go** na Play Store/App Store
2. Escaneie o QR code que aparece no terminal
3. Certifique-se de que o dispositivo está na mesma rede Wi-Fi do computador

####  **Emulador Android:**
1. Abra o Android Studio
2. Inicie um emulador Android
3. Pressione `a` no terminal do Expo para abrir no Android

####  **Simulador iOS (apenas macOS):**
1. Abra o Xcode
2. Inicie um simulador iOS
3. Pressione `i` no terminal do Expo para abrir no iOS