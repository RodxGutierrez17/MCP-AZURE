import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { ClientSecretCredential } from "@azure/identity";
import { ResourceManagementClient } from "@azure/arm-resources";
import { ComputeManagementClient } from "@azure/arm-compute";
import { WebSiteManagementClient } from "@azure/arm-appservice";
import { NetworkManagementClient } from "@azure/arm-network";
import { StorageManagementClient } from "@azure/arm-storage";
import { SqlManagementClient } from "@azure/arm-sql";
import { KeyVaultManagementClient } from "@azure/arm-keyvault";
import { ContainerServiceClient } from "@azure/arm-containerservice";
import * as dotenv from "dotenv";

dotenv.config();

const subscriptionId = process.env.AZURE_SUBSCRIPTION_ID!;
const tenantId = process.env.AZURE_TENANT_ID!;
const credential = new ClientSecretCredential(
  tenantId,
  process.env.AZURE_CLIENT_ID!,
  process.env.AZURE_CLIENT_SECRET!
);

const resourceClient = new ResourceManagementClient(credential, subscriptionId);
const computeClient = new ComputeManagementClient(credential, subscriptionId);
const webClient = new WebSiteManagementClient(credential, subscriptionId);
const networkClient = new NetworkManagementClient(credential, subscriptionId);
const storageClient = new StorageManagementClient(credential, subscriptionId);
const sqlClient = new SqlManagementClient(credential, subscriptionId);
const kvClient = new KeyVaultManagementClient(credential, subscriptionId);
const aksClient = new ContainerServiceClient(credential, subscriptionId);

const server = new Server(
  { name: "azure-mcp", version: "3.0.0" },
  { capabilities: { tools: {} } }
);

const tools = [
  // ── RESOURCE GROUPS ────────────────────────────────────────────────────────
  {
    name: "azure_list_resource_groups",
    description: "Lista todos los resource groups de la suscripcion Azure",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "azure_create_resource_group",
    description: "Crea un nuevo resource group en Azure",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre del resource group" },
        location: { type: "string", description: "Region Azure (ej: eastus, westeurope)" },
      },
      required: ["name", "location"],
    },
  },
  {
    name: "azure_delete_resource_group",
    description: "Elimina un resource group y todos sus recursos",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre del resource group a eliminar" },
      },
      required: ["name"],
    },
  },
  {
    name: "azure_list_resources",
    description: "Lista todos los recursos dentro de un resource group",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
      },
      required: ["resourceGroupName"],
    },
  },

  // ── NETWORKING ─────────────────────────────────────────────────────────────
  {
    name: "azure_create_vnet",
    description: "Crea una Virtual Network (VNet) con su espacio de direcciones",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vnetName: { type: "string", description: "Nombre de la VNet" },
        location: { type: "string", description: "Region Azure (ej: eastus)" },
        addressPrefix: { type: "string", description: "CIDR del espacio de red (ej: 10.0.0.0/16)", default: "10.0.0.0/16" },
      },
      required: ["resourceGroupName", "vnetName", "location"],
    },
  },
  {
    name: "azure_create_subnet",
    description: "Crea una subnet dentro de una VNet existente",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vnetName: { type: "string", description: "Nombre de la VNet" },
        subnetName: { type: "string", description: "Nombre de la subnet" },
        addressPrefix: { type: "string", description: "CIDR de la subnet (ej: 10.0.1.0/24)" },
      },
      required: ["resourceGroupName", "vnetName", "subnetName", "addressPrefix"],
    },
  },
  {
    name: "azure_create_nsg",
    description: "Crea un Network Security Group (NSG) con reglas de seguridad opcionales",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        nsgName: { type: "string", description: "Nombre del NSG" },
        location: { type: "string", description: "Region Azure" },
        allowSsh: { type: "boolean", description: "Permitir SSH (puerto 22)", default: false },
        allowHttp: { type: "boolean", description: "Permitir HTTP (puerto 80)", default: false },
        allowHttps: { type: "boolean", description: "Permitir HTTPS (puerto 443)", default: false },
        allowRdp: { type: "boolean", description: "Permitir RDP (puerto 3389)", default: false },
      },
      required: ["resourceGroupName", "nsgName", "location"],
    },
  },
  {
    name: "azure_create_public_ip",
    description: "Crea una direccion IP publica estatica en Azure",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        publicIpName: { type: "string", description: "Nombre del recurso de IP publica" },
        location: { type: "string", description: "Region Azure" },
        sku: { type: "string", description: "SKU de la IP: Standard o Basic", default: "Standard" },
      },
      required: ["resourceGroupName", "publicIpName", "location"],
    },
  },
  {
    name: "azure_create_nic",
    description: "Crea una Network Interface Card (NIC) para conectar una VM a la red",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        nicName: { type: "string", description: "Nombre de la NIC" },
        location: { type: "string", description: "Region Azure" },
        subnetId: { type: "string", description: "ID del recurso de la subnet (formato: /subscriptions/.../subnets/...)" },
        publicIpId: { type: "string", description: "ID del recurso de IP publica (opcional)" },
        nsgId: { type: "string", description: "ID del NSG a asociar (opcional)" },
      },
      required: ["resourceGroupName", "nicName", "location", "subnetId"],
    },
  },

  // ── VIRTUAL MACHINES ───────────────────────────────────────────────────────
  {
    name: "azure_list_vms",
    description: "Lista todas las VMs de la suscripcion o de un resource group especifico",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Resource group (opcional)" },
      },
      required: [],
    },
  },
  {
    name: "azure_get_vm",
    description: "Obtiene detalles de una VM (estado, tamano, OS, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vmName: { type: "string", description: "Nombre de la VM" },
      },
      required: ["resourceGroupName", "vmName"],
    },
  },
  {
    name: "azure_create_vm",
    description: "Crea una nueva Virtual Machine en Azure. Requiere una NIC existente.",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vmName: { type: "string", description: "Nombre de la VM" },
        location: { type: "string", description: "Region Azure" },
        vmSize: { type: "string", description: "Tamano de la VM (ej: Standard_D2s_v3, Standard_B2ms)", default: "Standard_B2ms" },
        nicId: { type: "string", description: "ID del recurso NIC (formato: /subscriptions/.../networkInterfaces/...)" },
        osType: { type: "string", description: "Sistema operativo: linux o windows", default: "linux" },
        adminUsername: { type: "string", description: "Nombre de usuario administrador", default: "azureuser" },
        adminPassword: { type: "string", description: "Contrasena del administrador (min 12 chars, mayusculas, numeros, simbolos)" },
        imagePublisher: { type: "string", description: "Publisher de la imagen (ej: Canonical, MicrosoftWindowsServer)", default: "Canonical" },
        imageOffer: { type: "string", description: "Oferta de imagen (ej: UbuntuServer, WindowsServer)", default: "0001-com-ubuntu-server-jammy" },
        imageSku: { type: "string", description: "SKU de la imagen (ej: 22_04-lts-gen2, 2022-datacenter)", default: "22_04-lts-gen2" },
      },
      required: ["resourceGroupName", "vmName", "location", "nicId", "adminPassword"],
    },
  },
  {
    name: "azure_start_vm",
    description: "Inicia una VM de Azure",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vmName: { type: "string", description: "Nombre de la VM" },
      },
      required: ["resourceGroupName", "vmName"],
    },
  },
  {
    name: "azure_stop_vm",
    description: "Detiene y desaloca una VM de Azure",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vmName: { type: "string", description: "Nombre de la VM" },
      },
      required: ["resourceGroupName", "vmName"],
    },
  },
  {
    name: "azure_restart_vm",
    description: "Reinicia una VM de Azure",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vmName: { type: "string", description: "Nombre de la VM" },
      },
      required: ["resourceGroupName", "vmName"],
    },
  },

  // ── STORAGE ────────────────────────────────────────────────────────────────
  {
    name: "azure_create_storage_account",
    description: "Crea una Storage Account en Azure para blobs, files, queues y tables",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        accountName: { type: "string", description: "Nombre unico global de la storage account (3-24 chars, solo minusculas y numeros)" },
        location: { type: "string", description: "Region Azure" },
        sku: { type: "string", description: "SKU de redundancia: Standard_LRS, Standard_GRS, Standard_ZRS, Premium_LRS", default: "Standard_LRS" },
        kind: { type: "string", description: "Tipo de cuenta: StorageV2, BlobStorage, FileStorage", default: "StorageV2" },
      },
      required: ["resourceGroupName", "accountName", "location"],
    },
  },
  {
    name: "azure_list_storage_accounts",
    description: "Lista todas las storage accounts de la suscripcion o de un resource group",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Resource group (opcional)" },
      },
      required: [],
    },
  },

  // ── APP SERVICE ────────────────────────────────────────────────────────────
  {
    name: "azure_create_app_service_plan",
    description: "Crea un App Service Plan (plan de hosting para Web Apps)",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        planName: { type: "string", description: "Nombre del App Service Plan" },
        location: { type: "string", description: "Region Azure" },
        sku: { type: "string", description: "Tier del plan: F1 (gratis), B1, B2, S1, S2, P1v3, P2v3", default: "B1" },
        isLinux: { type: "boolean", description: "true para Linux, false para Windows", default: true },
      },
      required: ["resourceGroupName", "planName", "location"],
    },
  },
  {
    name: "azure_create_web_app",
    description: "Crea una nueva Web App (App Service) en un App Service Plan existente",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        appName: { type: "string", description: "Nombre unico global de la Web App" },
        location: { type: "string", description: "Region Azure" },
        appServicePlanId: { type: "string", description: "ID del App Service Plan (formato: /subscriptions/.../serverfarms/...)" },
        runtime: { type: "string", description: "Runtime stack (ej: NODE|18-lts, PYTHON|3.11, DOTNETCORE|8.0, JAVA|17-java17)", default: "NODE|18-lts" },
        httpsOnly: { type: "boolean", description: "Forzar HTTPS", default: true },
      },
      required: ["resourceGroupName", "appName", "location", "appServicePlanId"],
    },
  },
  {
    name: "azure_list_web_apps",
    description: "Lista todas las Web Apps (App Service) de la suscripcion",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "azure_get_web_app",
    description: "Obtiene detalles de una Web App (URL, estado, plan, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        appName: { type: "string", description: "Nombre de la Web App" },
      },
      required: ["resourceGroupName", "appName"],
    },
  },
  {
    name: "azure_start_web_app",
    description: "Inicia una Web App de Azure App Service",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        appName: { type: "string", description: "Nombre de la Web App" },
      },
      required: ["resourceGroupName", "appName"],
    },
  },
  {
    name: "azure_stop_web_app",
    description: "Detiene una Web App de Azure App Service",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        appName: { type: "string", description: "Nombre de la Web App" },
      },
      required: ["resourceGroupName", "appName"],
    },
  },
  {
    name: "azure_restart_web_app",
    description: "Reinicia una Web App de Azure App Service",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        appName: { type: "string", description: "Nombre de la Web App" },
      },
      required: ["resourceGroupName", "appName"],
    },
  },

  // ── SQL DATABASE ───────────────────────────────────────────────────────────
  {
    name: "azure_create_sql_server",
    description: "Crea un Azure SQL Server (servidor logico para bases de datos SQL)",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        serverName: { type: "string", description: "Nombre unico global del SQL Server" },
        location: { type: "string", description: "Region Azure" },
        adminLogin: { type: "string", description: "Usuario administrador del servidor SQL" },
        adminPassword: { type: "string", description: "Contrasena del administrador (min 8 chars, mayusculas, numeros, simbolos)" },
      },
      required: ["resourceGroupName", "serverName", "location", "adminLogin", "adminPassword"],
    },
  },
  {
    name: "azure_create_sql_database",
    description: "Crea una base de datos SQL en un SQL Server existente",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        serverName: { type: "string", description: "Nombre del SQL Server donde crear la base de datos" },
        databaseName: { type: "string", description: "Nombre de la base de datos" },
        location: { type: "string", description: "Region Azure (debe coincidir con el servidor)" },
        sku: { type: "string", description: "SKU de la BD: Basic, S0, S1, S2, P1, GP_Gen5_2", default: "Basic" },
      },
      required: ["resourceGroupName", "serverName", "databaseName", "location"],
    },
  },
  {
    name: "azure_list_sql_servers",
    description: "Lista todos los SQL Servers de la suscripcion o de un resource group",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Resource group (opcional)" },
      },
      required: [],
    },
  },

  // ── KEY VAULT ──────────────────────────────────────────────────────────────
  {
    name: "azure_create_key_vault",
    description: "Crea un Azure Key Vault para almacenar secretos, claves y certificados",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        vaultName: { type: "string", description: "Nombre unico global del Key Vault (3-24 chars)" },
        location: { type: "string", description: "Region Azure" },
        sku: { type: "string", description: "SKU: standard o premium", default: "standard" },
        enableSoftDelete: { type: "boolean", description: "Habilitar eliminacion suave (recomendado)", default: true },
      },
      required: ["resourceGroupName", "vaultName", "location"],
    },
  },
  {
    name: "azure_list_key_vaults",
    description: "Lista todos los Key Vaults de la suscripcion o de un resource group",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Resource group (opcional)" },
      },
      required: [],
    },
  },

  // ── AKS ────────────────────────────────────────────────────────────────────
  {
    name: "azure_create_aks_cluster",
    description: "Crea un cluster de Azure Kubernetes Service (AKS) gestionado",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Nombre del resource group" },
        clusterName: { type: "string", description: "Nombre del cluster AKS" },
        location: { type: "string", description: "Region Azure" },
        nodeCount: { type: "number", description: "Numero de nodos en el node pool", default: 2 },
        nodeVmSize: { type: "string", description: "Tamano de VM de los nodos (ej: Standard_D2s_v3)", default: "Standard_D2s_v3" },
        kubernetesVersion: { type: "string", description: "Version de Kubernetes (ej: 1.29.0). Omitir para usar la ultima estable." },
        dnsPrefix: { type: "string", description: "Prefijo DNS del cluster (se genera automaticamente si se omite)" },
      },
      required: ["resourceGroupName", "clusterName", "location"],
    },
  },
  {
    name: "azure_list_aks_clusters",
    description: "Lista todos los clusters AKS de la suscripcion o de un resource group",
    inputSchema: {
      type: "object",
      properties: {
        resourceGroupName: { type: "string", description: "Resource group (opcional)" },
      },
      required: [],
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const a = (args ?? {}) as any;

  try {
    // ── RESOURCE GROUPS ──────────────────────────────────────────────────────
    if (name === "azure_list_resource_groups") {
      const groups: any[] = [];
      for await (const rg of resourceClient.resourceGroups.list()) {
        groups.push({ name: rg.name, location: rg.location, state: rg.properties?.provisioningState });
      }
      return { content: [{ type: "text", text: JSON.stringify(groups, null, 2) }] };
    }

    if (name === "azure_create_resource_group") {
      const r = await resourceClient.resourceGroups.createOrUpdate(a.name, { location: a.location });
      return { content: [{ type: "text", text: "Creado: " + r.name + " en " + r.location }] };
    }

    if (name === "azure_delete_resource_group") {
      await resourceClient.resourceGroups.beginDeleteAndWait(a.name);
      return { content: [{ type: "text", text: "Eliminado: " + a.name }] };
    }

    if (name === "azure_list_resources") {
      const res: any[] = [];
      for await (const r of resourceClient.resources.listByResourceGroup(a.resourceGroupName)) {
        res.push({ name: r.name, type: r.type, location: r.location });
      }
      return { content: [{ type: "text", text: JSON.stringify(res, null, 2) }] };
    }

    // ── NETWORKING ───────────────────────────────────────────────────────────
    if (name === "azure_create_vnet") {
      const vnet = await networkClient.virtualNetworks.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.vnetName,
        {
          location: a.location,
          addressSpace: { addressPrefixes: [a.addressPrefix ?? "10.0.0.0/16"] },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: vnet.name,
            id: vnet.id,
            location: vnet.location,
            addressSpace: vnet.addressSpace,
            state: vnet.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_subnet") {
      const subnet = await networkClient.subnets.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.vnetName, a.subnetName,
        { addressPrefix: a.addressPrefix }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: subnet.name,
            id: subnet.id,
            addressPrefix: subnet.addressPrefix,
            state: subnet.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_nsg") {
      const rules: any[] = [];
      let priority = 100;
      if (a.allowSsh) {
        rules.push({ name: "Allow-SSH", priority: priority++, protocol: "Tcp", access: "Allow", direction: "Inbound", sourceAddressPrefix: "*", sourcePortRange: "*", destinationAddressPrefix: "*", destinationPortRange: "22" });
      }
      if (a.allowHttp) {
        rules.push({ name: "Allow-HTTP", priority: priority++, protocol: "Tcp", access: "Allow", direction: "Inbound", sourceAddressPrefix: "*", sourcePortRange: "*", destinationAddressPrefix: "*", destinationPortRange: "80" });
      }
      if (a.allowHttps) {
        rules.push({ name: "Allow-HTTPS", priority: priority++, protocol: "Tcp", access: "Allow", direction: "Inbound", sourceAddressPrefix: "*", sourcePortRange: "*", destinationAddressPrefix: "*", destinationPortRange: "443" });
      }
      if (a.allowRdp) {
        rules.push({ name: "Allow-RDP", priority: priority++, protocol: "Tcp", access: "Allow", direction: "Inbound", sourceAddressPrefix: "*", sourcePortRange: "*", destinationAddressPrefix: "*", destinationPortRange: "3389" });
      }
      const nsg = await networkClient.networkSecurityGroups.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.nsgName,
        { location: a.location, securityRules: rules }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: nsg.name,
            id: nsg.id,
            location: nsg.location,
            rulesCreated: rules.map(r => r.name),
            state: nsg.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_public_ip") {
      const pip = await networkClient.publicIPAddresses.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.publicIpName,
        {
          location: a.location,
          publicIPAllocationMethod: "Static",
          sku: { name: a.sku ?? "Standard" },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: pip.name,
            id: pip.id,
            ipAddress: pip.ipAddress,
            sku: pip.sku?.name,
            state: pip.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_nic") {
      const ipConfig: any = {
        name: "ipconfig1",
        subnet: { id: a.subnetId },
      };
      if (a.publicIpId) {
        ipConfig.publicIPAddress = { id: a.publicIpId };
      }
      const nicParams: any = {
        location: a.location,
        ipConfigurations: [ipConfig],
      };
      if (a.nsgId) {
        nicParams.networkSecurityGroup = { id: a.nsgId };
      }
      const nic = await networkClient.networkInterfaces.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.nicName, nicParams
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: nic.name,
            id: nic.id,
            location: nic.location,
            privateIpAddress: nic.ipConfigurations?.[0]?.privateIPAddress,
            state: nic.provisioningState,
          }, null, 2)
        }]
      };
    }

    // ── VIRTUAL MACHINES ─────────────────────────────────────────────────────
    if (name === "azure_list_vms") {
      const vms: any[] = [];
      const iter = a.resourceGroupName
        ? computeClient.virtualMachines.list(a.resourceGroupName)
        : computeClient.virtualMachines.listAll();
      for await (const vm of iter) {
        vms.push({ name: vm.name, location: vm.location, size: vm.hardwareProfile?.vmSize, state: vm.provisioningState });
      }
      return { content: [{ type: "text", text: JSON.stringify(vms, null, 2) }] };
    }

    if (name === "azure_get_vm") {
      const vm = await computeClient.virtualMachines.get(a.resourceGroupName, a.vmName, { expand: "instanceView" });
      const ps = vm.instanceView?.statuses?.find((s: any) => s.code?.startsWith("PowerState/"))?.displayStatus ?? "Desconocido";
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: vm.name, location: vm.location, size: vm.hardwareProfile?.vmSize,
            osType: vm.storageProfile?.osDisk?.osType, powerState: ps, state: vm.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_vm") {
      const osType = (a.osType ?? "linux").toLowerCase();
      const vmParams: any = {
        location: a.location,
        hardwareProfile: { vmSize: a.vmSize ?? "Standard_B2ms" },
        storageProfile: {
          imageReference: {
            publisher: a.imagePublisher ?? (osType === "windows" ? "MicrosoftWindowsServer" : "Canonical"),
            offer: a.imageOffer ?? (osType === "windows" ? "WindowsServer" : "0001-com-ubuntu-server-jammy"),
            sku: a.imageSku ?? (osType === "windows" ? "2022-datacenter-azure-edition" : "22_04-lts-gen2"),
            version: "latest",
          },
          osDisk: {
            createOption: "FromImage",
            managedDisk: { storageAccountType: "Standard_LRS" },
          },
        },
        networkProfile: {
          networkInterfaces: [{ id: a.nicId, primary: true }],
        },
      };
      if (osType === "windows") {
        vmParams.osProfile = {
          computerName: a.vmName.substring(0, 15),
          adminUsername: a.adminUsername ?? "azureuser",
          adminPassword: a.adminPassword,
        };
      } else {
        vmParams.osProfile = {
          computerName: a.vmName,
          adminUsername: a.adminUsername ?? "azureuser",
          adminPassword: a.adminPassword,
          linuxConfiguration: { disablePasswordAuthentication: false },
        };
      }
      const vm = await computeClient.virtualMachines.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.vmName, vmParams
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: vm.name,
            id: vm.id,
            location: vm.location,
            size: vm.hardwareProfile?.vmSize,
            osType: vm.storageProfile?.osDisk?.osType,
            state: vm.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_start_vm") {
      await computeClient.virtualMachines.beginStartAndWait(a.resourceGroupName, a.vmName);
      return { content: [{ type: "text", text: "VM iniciada: " + a.vmName }] };
    }

    if (name === "azure_stop_vm") {
      await computeClient.virtualMachines.beginDeallocateAndWait(a.resourceGroupName, a.vmName);
      return { content: [{ type: "text", text: "VM detenida y desalocada: " + a.vmName }] };
    }

    if (name === "azure_restart_vm") {
      await computeClient.virtualMachines.beginRestartAndWait(a.resourceGroupName, a.vmName);
      return { content: [{ type: "text", text: "VM reiniciada: " + a.vmName }] };
    }

    // ── STORAGE ──────────────────────────────────────────────────────────────
    if (name === "azure_create_storage_account") {
      const account = await storageClient.storageAccounts.beginCreateAndWait(
        a.resourceGroupName, a.accountName,
        {
          location: a.location,
          kind: a.kind ?? "StorageV2",
          sku: { name: a.sku ?? "Standard_LRS" },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: account.name,
            id: account.id,
            location: account.location,
            kind: account.kind,
            sku: account.sku?.name,
            blobEndpoint: account.primaryEndpoints?.blob,
            state: account.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_list_storage_accounts") {
      const accounts: any[] = [];
      const iter = a.resourceGroupName
        ? storageClient.storageAccounts.listByResourceGroup(a.resourceGroupName)
        : storageClient.storageAccounts.list();
      for await (const acc of iter) {
        accounts.push({ name: acc.name, location: acc.location, kind: acc.kind, sku: acc.sku?.name, state: acc.provisioningState });
      }
      return { content: [{ type: "text", text: JSON.stringify(accounts, null, 2) }] };
    }

    // ── APP SERVICE ──────────────────────────────────────────────────────────
    if (name === "azure_create_app_service_plan") {
      const skuName = a.sku ?? "B1";
      const plan = await webClient.appServicePlans.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.planName,
        {
          location: a.location,
          kind: (a.isLinux ?? true) ? "linux" : "windows",
          reserved: a.isLinux ?? true,
          sku: { name: skuName, tier: skuName.startsWith("F") ? "Free" : skuName.startsWith("B") ? "Basic" : skuName.startsWith("S") ? "Standard" : "PremiumV3" },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: plan.name,
            id: plan.id,
            location: plan.location,
            sku: plan.sku?.name,
            tier: plan.sku?.tier,
            os: plan.reserved ? "Linux" : "Windows",
            state: plan.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_web_app") {
      const app = await webClient.webApps.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.appName,
        {
          location: a.location,
          serverFarmId: a.appServicePlanId,
          httpsOnly: a.httpsOnly ?? true,
          siteConfig: {
            linuxFxVersion: a.runtime ?? "NODE|18-lts",
          },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: app.name,
            id: app.id,
            url: "https://" + app.defaultHostName,
            state: app.state,
            runtime: a.runtime ?? "NODE|18-lts",
            httpsOnly: app.httpsOnly,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_list_web_apps") {
      const apps: any[] = [];
      for await (const app of webClient.webApps.list()) {
        apps.push({ name: app.name, location: app.location, state: app.state, url: "https://" + app.defaultHostName });
      }
      return { content: [{ type: "text", text: JSON.stringify(apps, null, 2) }] };
    }

    if (name === "azure_get_web_app") {
      const app = await webClient.webApps.get(a.resourceGroupName, a.appName);
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: app.name, state: app.state, url: "https://" + app.defaultHostName,
            httpsOnly: app.httpsOnly, outboundIpAddresses: app.outboundIpAddresses,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_start_web_app") {
      await webClient.webApps.start(a.resourceGroupName, a.appName);
      return { content: [{ type: "text", text: "Web App iniciada: " + a.appName }] };
    }

    if (name === "azure_stop_web_app") {
      await webClient.webApps.stop(a.resourceGroupName, a.appName);
      return { content: [{ type: "text", text: "Web App detenida: " + a.appName }] };
    }

    if (name === "azure_restart_web_app") {
      await webClient.webApps.restart(a.resourceGroupName, a.appName);
      return { content: [{ type: "text", text: "Web App reiniciada: " + a.appName }] };
    }

    // ── SQL ──────────────────────────────────────────────────────────────────
    if (name === "azure_create_sql_server") {
      const server = await sqlClient.servers.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.serverName,
        {
          location: a.location,
          administratorLogin: a.adminLogin,
          administratorLoginPassword: a.adminPassword,
          version: "12.0",
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: server.name,
            id: server.id,
            fqdn: server.fullyQualifiedDomainName,
            location: server.location,
            state: server.state,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_create_sql_database") {
      const skuName = a.sku ?? "Basic";
      const db = await sqlClient.databases.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.serverName, a.databaseName,
        {
          location: a.location,
          sku: { name: skuName },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: db.name,
            id: db.id,
            location: db.location,
            sku: db.sku?.name,
            status: db.status,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_list_sql_servers") {
      const servers: any[] = [];
      const iter = a.resourceGroupName
        ? sqlClient.servers.listByResourceGroup(a.resourceGroupName)
        : sqlClient.servers.list();
      for await (const s of iter) {
        servers.push({ name: s.name, location: s.location, fqdn: s.fullyQualifiedDomainName, state: s.state });
      }
      return { content: [{ type: "text", text: JSON.stringify(servers, null, 2) }] };
    }

    // ── KEY VAULT ────────────────────────────────────────────────────────────
    if (name === "azure_create_key_vault") {
      const vault = await kvClient.vaults.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.vaultName,
        {
          location: a.location,
          properties: {
            tenantId: tenantId,
            sku: { family: "A", name: a.sku ?? "standard" },
            accessPolicies: [],
            enableSoftDelete: a.enableSoftDelete ?? true,
          },
        }
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: vault.name,
            id: vault.id,
            vaultUri: vault.properties.vaultUri,
            location: vault.location,
            sku: vault.properties.sku?.name,
            state: vault.properties.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_list_key_vaults") {
      const vaults: any[] = [];
      const iter = a.resourceGroupName
        ? kvClient.vaults.listByResourceGroup(a.resourceGroupName)
        : kvClient.vaults.list();
      for await (const v of iter) {
        vaults.push({ name: v.name, location: v.location, id: v.id });
      }
      return { content: [{ type: "text", text: JSON.stringify(vaults, null, 2) }] };
    }

    // ── AKS ──────────────────────────────────────────────────────────────────
    if (name === "azure_create_aks_cluster") {
      const dnsPrefix = a.dnsPrefix ?? a.clusterName;
      const clusterParams: any = {
        location: a.location,
        dnsPrefix: dnsPrefix,
        agentPoolProfiles: [
          {
            name: "nodepool1",
            count: a.nodeCount ?? 2,
            vmSize: a.nodeVmSize ?? "Standard_D2s_v3",
            osType: "Linux",
            mode: "System",
          },
        ],
        identity: { type: "SystemAssigned" },
      };
      if (a.kubernetesVersion) {
        clusterParams.kubernetesVersion = a.kubernetesVersion;
      }
      const cluster = await aksClient.managedClusters.beginCreateOrUpdateAndWait(
        a.resourceGroupName, a.clusterName, clusterParams
      );
      return {
        content: [{
          type: "text", text: JSON.stringify({
            name: cluster.name,
            id: cluster.id,
            location: cluster.location,
            kubernetesVersion: cluster.kubernetesVersion,
            fqdn: cluster.fqdn,
            nodeCount: a.nodeCount ?? 2,
            nodeVmSize: a.nodeVmSize ?? "Standard_D2s_v3",
            state: cluster.provisioningState,
          }, null, 2)
        }]
      };
    }

    if (name === "azure_list_aks_clusters") {
      const clusters: any[] = [];
      const iter = a.resourceGroupName
        ? aksClient.managedClusters.listByResourceGroup(a.resourceGroupName)
        : aksClient.managedClusters.list();
      for await (const c of iter) {
        clusters.push({ name: c.name, location: c.location, kubernetesVersion: c.kubernetesVersion, fqdn: c.fqdn, state: c.provisioningState });
      }
      return { content: [{ type: "text", text: JSON.stringify(clusters, null, 2) }] };
    }

    return { content: [{ type: "text", text: "Herramienta desconocida: " + name }], isError: true };

  } catch (error: any) {
    return { content: [{ type: "text", text: "Error: " + (error?.message ?? String(error)) }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Azure MCP Server v3.0 iniciado con 30 herramientas de Azure");
}

main().catch(console.error);
