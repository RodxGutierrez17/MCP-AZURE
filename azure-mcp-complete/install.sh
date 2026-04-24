#!/bin/bash

# ================================================
# Script de Instalación Rápida - Azure MCP Server
# ================================================

set -e

echo "🚀 Iniciando instalación de Azure MCP Server..."
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para imprimir con color
print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
  echo -e "${RED}❌ $1${NC}"
}

print_info() {
  echo -e "${YELLOW}ℹ️  $1${NC}"
}

# 1. Validar Node.js
echo "1️⃣  Validando Node.js..."
if ! command -v node &> /dev/null; then
  print_error "Node.js no está instalado"
  echo "Descargalo desde: https://nodejs.org/"
  exit 1
fi
NODE_VERSION=$(node -v)
print_success "Node.js encontrado: $NODE_VERSION"
echo ""

# 2. Validar npm
echo "2️⃣  Validando npm..."
if ! command -v npm &> /dev/null; then
  print_error "npm no está instalado"
  exit 1
fi
NPM_VERSION=$(npm -v)
print_success "npm encontrado: $NPM_VERSION"
echo ""

# 3. Crear estructura del proyecto
echo "3️⃣  Creando estructura del proyecto..."
mkdir -p azure-mcp-server
cd azure-mcp-server

mkdir -p src/tools src/utils dist

print_success "Estructura creada"
echo ""

# 4. Crear package.json
echo "4️⃣  Configurando package.json..."
cat > package.json << 'EOF'
{
  "name": "azure-mcp-server",
  "version": "1.0.0",
  "description": "MCP Server para Azure",
  "main": "dist/server.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "dev": "ts-node src/server.ts",
    "inspect": "npx @modelcontextprotocol/inspector node dist/server.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@azure/identity": "^4.0.0",
    "@azure/arm-compute": "^21.0.0",
    "@azure/arm-appservice": "^16.0.0",
    "@azure/arm-resources": "^13.0.0",
    "dotenv": "^16.3.1",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.1"
  }
}
EOF
print_success "package.json creado"
echo ""

# 5. Crear tsconfig.json
echo "5️⃣  Configurando TypeScript..."
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "esnext",
    "moduleResolution": "node",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "allowSyntheticDefaultImports": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF
print_success "tsconfig.json creado"
echo ""

# 6. Crear archivo .env
echo "6️⃣  Creando archivo .env..."
cat > .env << 'EOF'
AZURE_SUBSCRIPTION_ID=tu_subscription_id_aqui
AZURE_TENANT_ID=tu_tenant_id_aqui
AZURE_CLIENT_ID=tu_client_id_aqui
AZURE_CLIENT_SECRET=tu_client_secret_aqui
MCP_SERVER_HOST=0.0.0.0
MCP_SERVER_PORT=8000
EOF
print_success ".env creado (⚠️  Reemplaza con tus credenciales reales)"
echo ""

# 7. Instalar dependencias
echo "7️⃣  Instalando dependencias (esto puede tomar 1-2 minutos)..."
npm install
print_success "Dependencias instaladas"
echo ""

print_success "=================================================="
print_success "✅ ¡Instalación completada exitosamente!"
print_success "=================================================="
echo ""

print_info "Próximos pasos:"
echo "1. Edita .env con tus credenciales de Azure"
echo "2. Ejecuta: npm run build"
echo "3. Prueba con: npm run inspect"
echo ""

print_info "Para obtener credenciales de Azure:"
echo "  az login"
echo "  az account show --query id -o tsv"
echo "  az ad sp create-for-rbac --name 'azure-mcp-server' --role Contributor"
echo ""

print_info "Documentación:"
echo "  - MCP: https://modelcontextprotocol.io"
echo "  - Azure SDK: https://github.com/Azure/azure-sdk-for-js"
echo ""
