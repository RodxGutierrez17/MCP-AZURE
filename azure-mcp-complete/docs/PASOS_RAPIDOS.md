# ⚡ PASOS RÁPIDOS - MCP Azure Server

## 🎯 En 5 Minutos

### 1️⃣ Preparar (2 min)
```bash
# Instala Node.js si no lo tienes
# https://nodejs.org/ (v18+)

# Verifica
node --version  # debe ser v18 o superior
npm --version
```

### 2️⃣ Descargar (1 min)
Descarga estos archivos:
- `package.json`
- `tsconfig.json`
- `.env.example` (renombra a `.env`)
- `Dockerfile` (opcional)
- Carpeta `src/` con todos los .ts

O clona el repo (cuando esté en GitHub):
```bash
git clone https://github.com/tuusuario/azure-mcp-server.git
cd azure-mcp-server
```

### 3️⃣ Configurar Credenciales Azure (1 min)

**En PowerShell/Terminal:**
```bash
# Instala Azure CLI (si no lo tienes)
# https://docs.microsoft.com/en-us/cli/azure/install-azure-cli

# Login a Azure
az login

# Obtén subscription ID
az account show --query id -o tsv
# Copia este ID

# Crea Service Principal (app)
az ad sp create-for-rbac --name "azure-mcp-server" --role Contributor
# Copia appId, password (client secret), y tenant
```

**Edita `.env` con tus valores:**
```env
AZURE_SUBSCRIPTION_ID=tu_id_aqui
AZURE_TENANT_ID=tu_tenant_aqui
AZURE_CLIENT_ID=tu_app_id_aqui
AZURE_CLIENT_SECRET=tu_password_aqui
```

### 4️⃣ Instalar y Compilar (1 min)
```bash
# Instala dependencias
npm install

# Compila TypeScript
npm run build

# Si todo funciona, deberías ver:
# ✅ Compilación exitosa
```

### 5️⃣ Probar (ejecuta un comando)
```bash
# Abre inspector (interfaz visual)
npm run inspect

# O inicia servidor
npm start
```

---

## 📁 Estructura Final de Carpetas

```
azure-mcp-server/
├── src/
│   ├── tools/                    ← TUS HERRAMIENTAS
│   │   ├── list-resource-groups.ts
│   │   ├── list-vms.ts
│   │   ├── get-vm-details.ts
│   │   └── list-app-services.ts
│   ├── utils/                    ← UTILITARIOS
│   │   ├── azure-auth.ts
│   │   └── azure-client.ts
│   └── server.ts                 ← SERVIDOR PRINCIPAL
├── dist/                         ← COMPILADO (auto)
├── node_modules/                 ← DEPENDENCIAS (auto)
├── package.json                  ← CONFIGURACIÓN NPM
├── tsconfig.json                 ← CONFIGURACIÓN TS
├── .env                          ← TUS CREDENCIALES
├── .env.example                  ← TEMPLATE
├── Dockerfile                    ← PARA DOCKER
├── .gitignore                    ← NO COMITEES .env!
└── README.md                     ← DOCUMENTACIÓN
```

---

## 🧪 Pruebas Rápidas (Sin Azure)

Quieres probar sin credenciales reales?

```bash
# Prueba que TypeScript compila
npm run build

# Ver mensajes de log
npm start 2>&1 | head -20
```

---

## 🚀 Desplegar Rápidamente

### Opción A: Docker Local
```bash
docker build -t azure-mcp:latest .
docker run -e AZURE_SUBSCRIPTION_ID=xxx azure-mcp:latest
```

### Opción B: Azure Container Instances
```bash
# Crear registry
az acr create --resource-group myRG --name myregistry --sku Basic

# Build y push
az acr build --registry myregistry --image azure-mcp:latest .

# Correr en ACI
az container create \
  --resource-group myRG \
  --name azure-mcp \
  --image myregistry.azurecr.io/azure-mcp:latest \
  --environment-variables AZURE_SUBSCRIPTION_ID=xxx
```

### Opción C: Azure App Service
```bash
az appservice plan create -n plan-mcp -g myRG --sku B1 --is-linux
az webapp create -n mcp-app -g myRG -p plan-mcp --runtime "node|18-lts"
az webapp up --name mcp-app
```

---

## 🔍 Verificación Rápida

Después de `npm run build`, verifica:

```bash
# Archivo compilado existe?
ls -la dist/server.js

# Compila sin errores? (no debe haber rojo)
npm run build

# Puede conectar a Azure?
npm start
# (Debería decir "Azure MCP Server iniciado")
```

---

## ❌ Si Algo Falla

### "command not found: npm"
```bash
# Reinstala Node.js
# https://nodejs.org/
```

### "AZURE_SUBSCRIPTION_ID no está configurado"
```bash
# Edita .env con valores reales
# O ejecuta:
az account show --query id -o tsv
```

### "Cannot find module '@modelcontextprotocol/sdk'"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Credenciales rechazadas
```bash
# Verifica que la Service Principal existe:
az ad sp list --filter "appId eq 'TU_APP_ID'"

# Asigna permisos si no los tiene:
az role assignment create \
  --assignee TU_APP_ID \
  --role Contributor \
  --scope /subscriptions/TU_SUBSCRIPTION_ID
```

---

## 📊 Checklist Rápido

- [ ] Node.js v18+ instalado
- [ ] Archivos descargados en carpeta
- [ ] .env configurado con credenciales Azure
- [ ] `npm install` ejecutado sin errores
- [ ] `npm run build` compiló exitosamente
- [ ] `npm run inspect` abre interfaz web
- [ ] Puedes ver las 4 herramientas disponibles
- [ ] ✅ Listo para conectar con Claude!

---

## 🎉 Próximo Paso

Una vez que todo funciona:

1. Conecta con Claude.ai (Settings > MCP Servers)
2. Añade la URL: `http://localhost:8000`
3. Pregunta a Claude: "Listar mis grupos de recursos de Azure"
4. 🎊 ¡Listo!

---

## 📞 Ayuda

- 📖 Guía completa: `GUIA_MCP_AZURE_COMPLETA.md`
- ⚡ Quick Start detallado: `QUICK_START.md`
- 🔗 MCP Docs: https://modelcontextprotocol.io
- ☁️ Azure SDK: https://github.com/Azure/azure-sdk-for-js

---

**Tiempo total estimado:** 5-10 minutos ⏱️

¡Éxito! 🚀
