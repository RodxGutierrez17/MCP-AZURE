# 🚀 DESPLIEGUE EN AZURE - Guía Completa

Dos opciones: **Container Instances** (simple) o **App Service** (escalable)

---

## OPCIÓN 1: Azure Container Instances (Recomendado para empezar)

### Paso 1: Preparar Dockerfile

Tu proyecto ya tiene un `Dockerfile`. Verifica que esté en la raíz:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
COPY tsconfig.json ./
RUN npm run build
CMD ["npm", "start"]
```

### Paso 2: Crear Azure Container Registry

```bash
# Cambiar valores
RESOURCE_GROUP="azure-mcp-rg"
ACR_NAME="azuremcpregistry" # Debe ser único

# Crear resource group
az group create --name $RESOURCE_GROUP --location eastus

# Crear registry
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic

# Login (opcional pero útil para testing local)
az acr login --name $ACR_NAME
```

### Paso 3: Build y Push de Imagen

```bash
# Build la imagen
az acr build \
  --registry $ACR_NAME \
  --image azure-mcp:v1.0 \
  .

# Esperar hasta que termine (2-5 minutos)
# Verás: "Run ID: abc123xyz completed successfully"
```

### Paso 4: Crear Container Instance

```bash
# Obtener credenciales del registry
az acr credential show \
  --name $ACR_NAME \
  --query "passwords[0].value" \
  -o tsv > /tmp/acr-password.txt

ACR_PASSWORD=$(cat /tmp/acr-password.txt)
ACR_LOGIN_SERVER="$ACR_NAME.azurecr.io"

# Crear el contenedor
az container create \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container \
  --image "$ACR_LOGIN_SERVER/azure-mcp:v1.0" \
  --image-registry-login-server $ACR_LOGIN_SERVER \
  --image-registry-username $ACR_NAME \
  --image-registry-password $ACR_PASSWORD \
  --cpu 1 \
  --memory 1 \
  --environment-variables \
    AZURE_SUBSCRIPTION_ID="$AZURE_SUBSCRIPTION_ID" \
    AZURE_TENANT_ID="$AZURE_TENANT_ID" \
    AZURE_CLIENT_ID="$AZURE_CLIENT_ID" \
    AZURE_CLIENT_SECRET="$AZURE_CLIENT_SECRET" \
  --ports 8000 \
  --protocol TCP
```

### Paso 5: Verificar Deployment

```bash
# Ver estado del contenedor
az container show \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container \
  --query instanceView.state

# Obtener IP y logs
az container logs \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container

# Probar que funciona
curl http://<IP>:8000
```

### Paso 6: Conectar con Claude.ai

1. Obtén la IP pública del contenedor:
```bash
az container show \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container \
  --query ipAddress.ip
```

2. En Claude.ai Settings > MCP Servers:
   - URL: `http://<IP>:8000`
   - Nombre: Azure MCP
   - ✅ Agregar

---

## OPCIÓN 2: Azure App Service (Para producción)

### Paso 1: Crear App Service Plan

```bash
RESOURCE_GROUP="azure-mcp-rg"
APP_SERVICE_PLAN="azure-mcp-plan"
APP_SERVICE="azure-mcp-app"

# Crear plan (B1 = pequeño, barato)
az appservice plan create \
  --name $APP_SERVICE_PLAN \
  --resource-group $RESOURCE_GROUP \
  --sku B1 \
  --is-linux
```

### Paso 2: Crear Web App

```bash
# Crear app service
az webapp create \
  --name $APP_SERVICE \
  --plan $APP_SERVICE_PLAN \
  --resource-group $RESOURCE_GROUP \
  --runtime "node|18-lts"

# Configurar variables de entorno
az webapp config appsettings set \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE \
  --settings \
    AZURE_SUBSCRIPTION_ID="$AZURE_SUBSCRIPTION_ID" \
    AZURE_TENANT_ID="$AZURE_TENANT_ID" \
    AZURE_CLIENT_ID="$AZURE_CLIENT_ID" \
    AZURE_CLIENT_SECRET="$AZURE_CLIENT_SECRET"
```

### Paso 3: Deploy desde GitHub (Recomendado)

```bash
# Conectar GitHub repo
az webapp deployment user set \
  --user-name $GITHUB_USER \
  --password $GITHUB_TOKEN

# Deploy desde main branch
az webapp up \
  --name $APP_SERVICE \
  --resource-group $RESOURCE_GROUP \
  --plan $APP_SERVICE_PLAN

# O usa GitHub Actions (CI/CD automático)
```

### Paso 4: Configurar Custom Domain (Opcional)

```bash
# Comprar dominio (.com.do, .com, etc)
# Luego:
az webapp config ssl bind \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE \
  --certificate-name <cert-name>
```

---

## OPCIÓN 3: Azure Functions (Serverless)

Para una solución ultra-económica:

```bash
# Crear function app
az functionapp create \
  --resource-group $RESOURCE_GROUP \
  --consumption-plan-location eastus \
  --runtime node \
  --runtime-version 18 \
  --name azure-mcp-function \
  --storage-account <storage-account-name>

# Deploy
func azure functionapp publish azure-mcp-function
```

**Ventaja:** Pagas solo por lo que usas ($0.20 por millón de requests)  
**Desventaja:** Startup lento (cold start)

---

## 🔒 SEGURIDAD EN PRODUCCIÓN

### 1. Usar Key Vault para Credenciales

```bash
# Crear Key Vault
az keyvault create \
  --name azure-mcp-kv \
  --resource-group $RESOURCE_GROUP

# Almacenar secretos
az keyvault secret set \
  --vault-name azure-mcp-kv \
  --name AZURE-CLIENT-SECRET \
  --value "$AZURE_CLIENT_SECRET"

# Acceder desde el código:
from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

credential = DefaultAzureCredential()
client = SecretClient(vault_url=vault_url, credential=credential)
secret = client.get_secret("AZURE-CLIENT-SECRET")
```

### 2. Usar Managed Identity (Mejor)

```bash
# Asignar identidad a la app
az webapp identity assign \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE

# Asignar permisos
az role assignment create \
  --assignee <principal-id> \
  --role Contributor \
  --scope /subscriptions/$AZURE_SUBSCRIPTION_ID
```

### 3. Habilitar HTTPS

```bash
# Azure proporciona certificado gratis
az webapp config set \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE \
  --https-only true
```

### 4. WAF (Firewall de Aplicaciones Web)

```bash
# Crear WAF policy
az network application-gateway waf-policy create \
  --name azure-mcp-waf \
  --resource-group $RESOURCE_GROUP

# Asociar a App Service
```

---

## 📊 MONITOREO Y LOGS

### Ver Logs

```bash
# Logs en tiempo real
az container logs \
  --follow \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container

# O desde App Service
az webapp log tail \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE
```

### Configurar Application Insights

```bash
# Crear Application Insights
az monitor app-insights component create \
  --app azure-mcp-insights \
  --location eastus \
  --resource-group $RESOURCE_GROUP \
  --application-type web

# Conectar a la app
az webapp config appsettings set \
  --resource-group $RESOURCE_GROUP \
  --name $APP_SERVICE \
  --settings APPINSIGHTS_INSTRUMENTATIONKEY="<key>"
```

### Alertas

```bash
# Crear alerta si % de error > 5%
az monitor metrics alert create \
  --name azure-mcp-error-alert \
  --resource-group $RESOURCE_GROUP \
  --scopes "/subscriptions/$AZURE_SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.Web/sites/$APP_SERVICE" \
  --condition "avg web:FailedRequests > 5" \
  --window-size 5m
```

---

## 💰 OPTIMIZAR COSTOS

### Estimativa Mensual

| Opción | CPU | RAM | Costo/mes |
|--------|-----|-----|-----------|
| Container Instances | 1 | 1GB | $50-80 |
| App Service (B1) | 1 | 1.75GB | $55 |
| Function Serverless | - | - | $20 (bajo tráfico) |
| VM (Standard_B1s) | 1 | 1GB | $12-15 |

### Ahorros

```bash
# Usar reserved instances (1 año)
# Ahorra 30-40% del costo

# Auto-scale (solo pagar por lo que usas)
az appservice plan update \
  --name $APP_SERVICE_PLAN \
  --resource-group $RESOURCE_GROUP \
  --sku B1 \
  --number-of-workers 1

# Usar Function App para baja carga (85% más barato)
```

---

## 📱 ACTUALIZAR CÓDIGO EN PRODUCCIÓN

### Método 1: Rebuild Container

```bash
# Hacer cambios en código
# Luego:

git add .
git commit -m "Fix: updated tools"
git push

# Rebuild
az acr build \
  --registry $ACR_NAME \
  --image azure-mcp:v1.1 \
  .

# Actualizar container
az container create \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container-v2 \
  --image "$ACR_LOGIN_SERVER/azure-mcp:v1.1" \
  # ...resto de parámetros

# Eliminar old container
az container delete \
  --resource-group $RESOURCE_GROUP \
  --name azure-mcp-container
```

### Método 2: GitHub Actions (CI/CD Automático)

Crear `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Login to ACR
        run: |
          az login --service-principal \
            -u ${{ secrets.AZURE_CLIENT_ID }} \
            -p ${{ secrets.AZURE_CLIENT_SECRET }} \
            --tenant ${{ secrets.AZURE_TENANT_ID }}
      
      - name: Build and Push
        run: |
          az acr build \
            --registry ${{ secrets.ACR_NAME }} \
            --image azure-mcp:${{ github.sha }} \
            .
      
      - name: Deploy
        run: |
          az container create \
            --resource-group ${{ secrets.RESOURCE_GROUP }} \
            --name azure-mcp-container \
            --image "${{ secrets.ACR_LOGIN_SERVER }}/azure-mcp:${{ github.sha }}" \
            # ...
```

---

## ✅ CHECKLIST DE DEPLOYMENT

- [ ] Dockerfile probado localmente
- [ ] `npm run build` sin errores
- [ ] Variables de entorno configuradas
- [ ] Credenciales Azure en Key Vault
- [ ] Azure Container Registry creado
- [ ] Imagen buildeada y pusheada
- [ ] Container o App Service creado
- [ ] Puerta 8000 abierta
- [ ] Logs verificados
- [ ] Claude.ai conectado al servidor
- [ ] Primeras herramientas probadas
- [ ] Monitoring/Alertas configuradas
- [ ] DNS/Dominio (opcional)
- [ ] Backup automático (opcional)
- [ ] CI/CD setup (GitHub Actions)

---

## 🆘 TROUBLESHOOTING

### "ImageNotFound"
```bash
# Asegúrate que la imagen existe en el registry
az acr repository list --name $ACR_NAME
```

### "Container keeps restarting"
```bash
# Ver logs
az container logs --resource-group $RESOURCE_GROUP --name azure-mcp-container

# Asegúrate que las credenciales Azure son válidas
az ad sp show --id $AZURE_CLIENT_ID
```

### "Connection refused"
```bash
# Asegúrate que puerto 8000 está open
az container show --resource-group $RESOURCE_GROUP --name azure-mcp-container

# Verifica firewall
az network nsg rule list --resource-group $RESOURCE_GROUP
```

### "Out of memory"
```bash
# Aumentar recursos
az container create \
  --cpu 2 \
  --memory 2 \
  # ...
```

---

## 📞 SOPORTE

- Azure Docs: https://docs.microsoft.com/azure/
- MCP Spec: https://modelcontextprotocol.io/
- Community Help: GitHub Issues

---

**Deployment exitoso = Primera versión en producción** 🎉

Ahora puedes: ✅ Invitar usuarios ✅ Recolectar feedback ✅ Empezar a monetizar
