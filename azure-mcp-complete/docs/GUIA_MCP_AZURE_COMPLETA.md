# 🚀 Guía Completa: Crear un MCP Server para Azure

**Objetivo:** Crear un servidor MCP que permita a Claude interactuar con Azure de forma nativa.

---

## 📋 FASE 1: PREPARACIÓN Y PLANIFICACIÓN

### Paso 1.1: Requisitos Previos

Necesitarás:
```bash
# Node.js (v16 o superior)
node --version

# npm
npm --version

# Git (opcional pero recomendado)
git --version
```

**Instala globalmente (opcional):**
```bash
npm install -g typescript
npm install -g ts-node
```

### Paso 1.2: Entiende la Arquitectura MCP

```
┌─────────────────┐
│   Claude.ai     │ (cliente MCP)
└────────┬────────┘
         │ (JSON-RPC)
         │
┌────────▼────────────────────────────┐
│   Tu MCP Server (Node.js/Express)   │
│  ┌────────────────────────────────┐ │
│  │  Tools para Azure:             │ │
│  │  - Crear VMs                   │ │
│  │  - Gestionar App Services      │ │
│  │  - Listar recursos             │ │
│  │  - Deploy automático           │ │
│  └────────────────────────────────┘ │
└────────┬────────────────────────────┘
         │ (HTTPS)
         │
┌────────▼──────────────────┐
│   Azure API (REST/SDK)    │
└───────────────────────────┘
```

### Paso 1.3: Selecciona las Herramientas Clave

Para un MCP de Azure DevOps, priorizaremos:

**Tier 1 (Críticas):**
1. `list_resource_groups` - Listar grupos de recursos
2. `list_virtual_machines` - Listar VMs
3. `get_vm_details` - Obtener detalles de una VM
4. `create_vm` - Crear una VM
5. `list_app_services` - Listar App Services

**Tier 2 (Importantes):**
6. `deploy_app_service` - Deploy a App Service
7. `scale_app_service` - Escalar recursos
8. `list_storage_accounts` - Listar cuentas de almacenamiento
9. `get_resource_status` - Estado de recursos

**Tier 3 (Opcionales):**
10. `create_database` - Crear DB
11. `list_container_registries` - Docker registries

---

## 🛠️ FASE 2: CONFIGURACIÓN DEL PROYECTO

### Paso 2.1: Crear Estructura del Proyecto

```bash
# Crear carpeta del proyecto
mkdir azure-mcp-server
cd azure-mcp-server

# Inicializar proyecto Node.js
npm init -y

# Crear estructura de carpetas
mkdir src
mkdir src/tools
mkdir src/utils
mkdir dist
```

### Paso 2.2: Instalar Dependencias Necesarias

```bash
# Dependencias principales
npm install @modelcontextprotocol/sdk express axios dotenv

# Dependencias de Azure
npm install @azure/identity @azure/arm-compute @azure/arm-appservice @azure/arm-resources

# Dependencias de desarrollo
npm install --save-dev typescript ts-node @types/node @types/express

# Tipo de herramientas (para validación)
npm install zod
```

### Paso 2.3: Configurar TypeScript

Crea `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Paso 2.4: Actualizar package.json

```json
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
    "@modelcontextprotocol/sdk": "latest",
    "@azure/identity": "latest",
    "@azure/arm-compute": "latest",
    "@azure/arm-appservice": "latest",
    "@azure/arm-resources": "latest",
    "axios": "latest",
    "dotenv": "latest",
    "zod": "latest"
  },
  "devDependencies": {
    "@types/node": "latest",
    "typescript": "latest",
    "ts-node": "latest"
  }
}
```

### Paso 2.5: Crear Archivo .env

Crea `.env` en la raíz:

```bash
# Azure Credentials
AZURE_SUBSCRIPTION_ID=tu_subscription_id_aqui
AZURE_TENANT_ID=tu_tenant_id_aqui
AZURE_CLIENT_ID=tu_client_id_aqui
AZURE_CLIENT_SECRET=tu_client_secret_aqui

# Configuración del servidor
MCP_SERVER_HOST=0.0.0.0
MCP_SERVER_PORT=8000
```

---

## 🔐 FASE 3: AUTENTICACIÓN CON AZURE

### Paso 3.1: Crear Credenciales en Azure

```bash
# 1. Login en Azure CLI
az login

# 2. Obtén tu subscription ID
az account show --query id -o tsv

# 3. Crea una Service Principal para el MCP
az ad sp create-for-rbac \
  --name "azure-mcp-server" \
  --role Contributor \
  --scopes /subscriptions/YOUR_SUBSCRIPTION_ID

# Esto te dará:
# - appId (AZURE_CLIENT_ID)
# - password (AZURE_CLIENT_SECRET)
# - tenant (AZURE_TENANT_ID)
```

### Paso 3.2: Crear Archivo de Utilidades de Autenticación

Crea `src/utils/azure-auth.ts`:

```typescript
import { DefaultAzureCredential, ClientSecretCredential } from "@azure/identity";

export function getAzureCredentials() {
  // Intenta usar credenciales locales primero (desarrollo)
  // Luego usa Service Principal (producción)
  
  const clientId = process.env.AZURE_CLIENT_ID;
  const clientSecret = process.env.AZURE_CLIENT_SECRET;
  const tenantId = process.env.AZURE_TENANT_ID;

  if (clientId && clientSecret && tenantId) {
    return new ClientSecretCredential(tenantId, clientId, clientSecret);
  }

  // Fallback a credenciales por defecto
  return new DefaultAzureCredential();
}

export function getSubscriptionId(): string {
  const subId = process.env.AZURE_SUBSCRIPTION_ID;
  if (!subId) {
    throw new Error("AZURE_SUBSCRIPTION_ID no está configurado");
  }
  return subId;
}
```

---

## 🧰 FASE 4: IMPLEMENTAR HERRAMIENTAS

### Paso 4.1: Crear Cliente Azure Centralizado

Crea `src/utils/azure-client.ts`:

```typescript
import { ComputeManagementClient } from "@azure/arm-compute";
import { WebSiteManagementClient } from "@azure/arm-appservice";
import { ResourceManagementClient } from "@azure/arm-resources";
import { getAzureCredentials, getSubscriptionId } from "./azure-auth";

const credentials = getAzureCredentials();
const subscriptionId = getSubscriptionId();

export const computeClient = new ComputeManagementClient(
  credentials,
  subscriptionId
);

export const appServiceClient = new WebSiteManagementClient(
  credentials,
  subscriptionId
);

export const resourceClient = new ResourceManagementClient(
  credentials,
  subscriptionId
);
```

### Paso 4.2: Crear Herramienta 1 - Listar Grupos de Recursos

Crea `src/tools/list-resource-groups.ts`:

```typescript
import { z } from "zod";
import { resourceClient } from "../utils/azure-client";

export const listResourceGroupsSchema = z.object({
  filter: z.string().optional().describe("Filtro opcional (ej: 'prod')"),
  maxResults: z
    .number()
    .optional()
    .describe("Máximo de resultados (por defecto 50)"),
});

export type ListResourceGroupsInput = z.infer<
  typeof listResourceGroupsSchema
>;

export async function listResourceGroups(
  input: ListResourceGroupsInput
): Promise<string> {
  try {
    const resourceGroups = await resourceClient.resourceGroups.list();
    const groups = [];

    for await (const group of resourceGroups) {
      if (input.filter && !group.name?.toLowerCase().includes(input.filter.toLowerCase())) {
        continue;
      }
      groups.push({
        name: group.name,
        location: group.location,
        id: group.id,
      });

      if (input.maxResults && groups.length >= input.maxResults) {
        break;
      }
    }

    return JSON.stringify(groups, null, 2);
  } catch (error) {
    throw new Error(
      `Error listando grupos: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
```

### Paso 4.3: Crear Herramienta 2 - Listar VMs

Crea `src/tools/list-vms.ts`:

```typescript
import { z } from "zod";
import { computeClient } from "../utils/azure-client";

export const listVmsSchema = z.object({
  resourceGroup: z
    .string()
    .describe("Nombre del grupo de recursos"),
  filter: z.string().optional().describe("Filtro por nombre"),
});

export type ListVmsInput = z.infer<typeof listVmsSchema>;

export async function listVms(input: ListVmsInput): Promise<string> {
  try {
    const vms = await computeClient.virtualMachines.listByResourceGroup(
      input.resourceGroup
    );

    const vmList = [];
    for await (const vm of vms) {
      if (input.filter && !vm.name?.toLowerCase().includes(input.filter.toLowerCase())) {
        continue;
      }

      vmList.push({
        id: vm.id,
        name: vm.name,
        location: vm.location,
        hardwareProfile: vm.hardwareProfile,
        provisioningState: vm.provisioningState,
      });
    }

    return JSON.stringify(vmList, null, 2);
  } catch (error) {
    throw new Error(
      `Error listando VMs: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
```

### Paso 4.4: Crear Herramienta 3 - Obtener Detalles de VM

Crea `src/tools/get-vm-details.ts`:

```typescript
import { z } from "zod";
import { computeClient } from "../utils/azure-client";

export const getVmDetailsSchema = z.object({
  resourceGroup: z.string().describe("Nombre del grupo de recursos"),
  vmName: z.string().describe("Nombre de la VM"),
});

export type GetVmDetailsInput = z.infer<typeof getVmDetailsSchema>;

export async function getVmDetails(input: GetVmDetailsInput): Promise<string> {
  try {
    const vm = await computeClient.virtualMachines.get(
      input.resourceGroup,
      input.vmName
    );

    return JSON.stringify(
      {
        id: vm.id,
        name: vm.name,
        location: vm.location,
        type: vm.type,
        hardwareProfile: vm.hardwareProfile,
        osProfile: vm.osProfile,
        networkProfile: vm.networkProfile,
        storageProfile: vm.storageProfile,
        provisioningState: vm.provisioningState,
      },
      null,
      2
    );
  } catch (error) {
    throw new Error(
      `Error obteniendo VM: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
```

### Paso 4.5: Crear Herramienta 4 - Listar App Services

Crea `src/tools/list-app-services.ts`:

```typescript
import { z } from "zod";
import { appServiceClient } from "../utils/azure-client";

export const listAppServicesSchema = z.object({
  resourceGroup: z
    .string()
    .describe("Nombre del grupo de recursos"),
  filter: z.string().optional().describe("Filtro por nombre"),
});

export type ListAppServicesInput = z.infer<typeof listAppServicesSchema>;

export async function listAppServices(
  input: ListAppServicesInput
): Promise<string> {
  try {
    const apps = await appServiceClient.webApps.listByResourceGroup(
      input.resourceGroup
    );

    const appList = [];
    for await (const app of apps) {
      if (
        input.filter &&
        !app.name?.toLowerCase().includes(input.filter.toLowerCase())
      ) {
        continue;
      }

      appList.push({
        id: app.id,
        name: app.name,
        location: app.location,
        appServicePlanId: app.appServicePlanId,
        state: app.state,
        defaultHostName: app.defaultHostName,
      });
    }

    return JSON.stringify(appList, null, 2);
  } catch (error) {
    throw new Error(
      `Error listando App Services: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
```

---

## 🖥️ FASE 5: CREAR EL SERVIDOR MCP

### Paso 5.1: Crear Servidor Principal

Crea `src/server.ts`:

```typescript
import {
  StdioServerTransport,
  Server,
  Tool,
  TextContent,
} from "@modelcontextprotocol/sdk/server/index.js";
import { ListAny } from "@modelcontextprotocol/sdk/shared/index.js";
import * as dotenv from "dotenv";

// Importar herramientas
import {
  listResourceGroups,
  listResourceGroupsSchema,
} from "./tools/list-resource-groups";
import { listVms, listVmsSchema } from "./tools/list-vms";
import { getVmDetails, getVmDetailsSchema } from "./tools/get-vm-details";
import {
  listAppServices,
  listAppServicesSchema,
} from "./tools/list-app-services";

dotenv.config();

const server = new Server({
  name: "azure-mcp",
  version: "1.0.0",
});

// Registrar herramientas
const tools: Tool[] = [
  {
    name: "list_resource_groups",
    description:
      "Lista todos los grupos de recursos en la suscripción de Azure",
    inputSchema: listResourceGroupsSchema.toJSON(),
  },
  {
    name: "list_vms",
    description: "Lista todas las máquinas virtuales en un grupo de recursos",
    inputSchema: listVmsSchema.toJSON(),
  },
  {
    name: "get_vm_details",
    description: "Obtiene detalles específicos de una máquina virtual",
    inputSchema: getVmDetailsSchema.toJSON(),
  },
  {
    name: "list_app_services",
    description:
      "Lista todos los App Services en un grupo de recursos",
    inputSchema: listAppServicesSchema.toJSON(),
  },
];

server.setRequestHandler(ListAny, async (request) => {
  if (request.resourceType === "tool") {
    return { resources: tools };
  }
  return { resources: [] };
});

server.setRequestHandler(CallTool, async (request) => {
  const input = request.params.arguments as Record<string, unknown>;

  try {
    let result: string;

    switch (request.params.name) {
      case "list_resource_groups":
        result = await listResourceGroups(input);
        break;

      case "list_vms":
        result = await listVms(input);
        break;

      case "get_vm_details":
        result = await getVmDetails(input);
        break;

      case "list_app_services":
        result = await listAppServices(input);
        break;

      default:
        throw new Error(`Herramienta desconocida: ${request.params.name}`);
    }

    return {
      content: [
        {
          type: "text" as const,
          text: result,
        },
      ],
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Importar CallTool
import { CallTool } from "@modelcontextprotocol/sdk/server/index.js";

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Azure MCP Server iniciado");
}

main().catch(console.error);
```

---

## 🧪 FASE 6: COMPILAR Y PROBAR

### Paso 6.1: Compilar TypeScript

```bash
npm run build
```

Verificar que no hay errores de compilación.

### Paso 6.2: Probar con MCP Inspector

```bash
npm run inspect
```

Esto abrirá una interfaz web donde puedes:
- Ver todas las herramientas disponibles
- Probar cada herramienta con parámetros
- Ver las respuestas en tiempo real

### Paso 6.3: Pruebas Manuales

```bash
# En otra terminal, prueba el servidor
curl http://localhost:8000/tools
```

---

## 🚀 FASE 7: DESPLEGAR Y CONECTAR CON CLAUDE

### Paso 7.1: Desplegar el Servidor

**Opción A: Local (Desarrollo)**
```bash
npm start
```

**Opción B: Azure Container Instances**
```bash
# Crear Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
EOF

# Build y push
docker build -t azure-mcp:latest .
az acr build --registry myregistry --image azure-mcp:latest .
```

**Opción C: Azure App Service**
```bash
# Crear app service plan
az appservice plan create \
  --name azure-mcp-plan \
  --resource-group myResourceGroup \
  --sku B1 \
  --is-linux

# Crear app service
az webapp create \
  --name azure-mcp-server \
  --plan azure-mcp-plan \
  --resource-group myResourceGroup \
  --runtime "node|18-lts"
```

### Paso 7.2: Conectar con Claude.ai

1. **Añade tu servidor MCP a Claude.ai** en Configuración > Servidores MCP
2. **URL del servidor:** `https://tu-dominio.com` (o `http://localhost:8000` para local)
3. **Configura variables de entorno** en Claude.ai si es necesario

### Paso 7.3: Usa en Claude.ai

```
Usuario: Necesito una lista de todos los grupos de recursos en Azure

Claude: [Usa la herramienta list_resource_groups automáticamente]
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Proyecto Node.js creado con TypeScript
- [ ] Dependencias instaladas (MCP SDK, Azure SDK)
- [ ] Autenticación Azure configurada (.env)
- [ ] Herramienta 1: list_resource_groups ✓
- [ ] Herramienta 2: list_vms ✓
- [ ] Herramienta 3: get_vm_details ✓
- [ ] Herramienta 4: list_app_services ✓
- [ ] Servidor MCP creado y compilado
- [ ] MCP Inspector funciona
- [ ] Pruebas básicas pasadas
- [ ] Desplegado en Azure
- [ ] Conectado con Claude.ai

---

## 🎯 PRÓXIMOS PASOS (Mejoras Futuras)

1. **Más herramientas:**
   - `create_vm` - Crear VMs
   - `delete_vm` - Eliminar VMs
   - `scale_app_service` - Escalar recursos

2. **Funcionalidades avanzadas:**
   - Monitoreo en tiempo real
   - Alertas automáticas
   - Reportes de uso

3. **Monetizar (como startup):**
   - Vender acceso al MCP
   - Crear marketplace de herramientas Azure
   - Ofrecer como SaaS a empresas

4. **Documentación:**
   - Crear guías para clientes
   - Videos de tutorial
   - Casos de uso

---

## 📞 SOPORTE

Si tienes problemas:
1. Revisa los logs: `npm run dev` (modo desarrollo)
2. Verifica credenciales Azure
3. Consulta la documentación MCP: https://modelcontextprotocol.io

¡Buena suerte con tu emprendimiento de tecnología en RD! 🇩🇴💻
