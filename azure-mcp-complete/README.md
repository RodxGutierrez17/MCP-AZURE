# 🚀 Azure MCP Server - Proyecto Completo para VSCode

**Estado:** ✅ Listo para VSCode + Claude Code  
**Versión:** 2.0.0  
**Última actualización:** Marzo 2024

---

## 📁 ESTRUCTURA DEL PROYECTO

```
azure-mcp-server/
├── src/
│   ├── server.ts                 ← Servidor MCP (COMIENZA AQUÍ)
│   ├── utils/
│   │   ├── azure-auth.ts         ← Autenticación
│   │   └── azure-client.ts       ← Cliente Azure SDK
│   └── tools/                    ← 8 Herramientas
│       ├── list-resource-groups.ts
│       ├── list-vms.ts
│       ├── get-vm-details.ts
│       ├── list-app-services.ts
│       ├── create-vm.ts
│       ├── scale-app-service.ts
│       ├── cost-analysis.ts
│       └── infrastructure-report.ts
│
├── public/
│   └── dashboard.html            ← Interface web
│
├── docs/
│   ├── PASOS_RAPIDOS.md
│   ├── GUIA_MCP_AZURE_COMPLETA.md
│   ├── DEPLOY_AZURE.md
│   ├── ROADMAP_EMPRESARIAL.md
│   └── USAR_CLAUDE_CODE.md       ← LEER ESTO PRIMERO
│
├── .vscode/
│   ├── settings.json             ← Configuración VSCode
│   └── extensions.json           ← Extensiones recomendadas
│
├── package.json                  ← Dependencias
├── tsconfig.json                 ← TypeScript config
├── .env.example                  ← Variables de entorno
├── .gitignore                    ← Qué no commitar
├── Dockerfile                    ← Para desplegar
└── install.sh                    ← Setup automático
```

---

## ⚡ EMPEZAR EN 3 PASOS

### Paso 1: Abrir en VSCode
```bash
# Desde terminal
code azure-mcp-server

# O manual: File > Open Folder > seleccionar esta carpeta
```

### Paso 2: Instalar dependencias
```bash
# En la terminal de VSCode (Ctrl + `)
npm install

# O usar el script:
bash install.sh
```

### Paso 3: Compilar y probar
```bash
npm run build
npm run inspect

# Abre http://localhost:8000 en tu navegador (si usa servidor web)
```

---

## 🤖 USAR CON CLAUDE CODE

### Instalación (Una sola vez)
```bash
# Instalar Claude Code
npm install -g @anthropic-ai/claude-code

# Configurar API key (get en https://console.anthropic.com/)
export ANTHROPIC_API_KEY="sk-ant-..."
```

### Usar en el proyecto
```bash
# Abrir VSCode
code azure-mcp-server

# En la terminal de VSCode, ejemplo:
claude-code --file src/tools/list-vms.ts --prompt "
Mejora este código:
- Mejor naming
- Más documentación
- Mejor error handling
"

# O para generar algo nuevo:
claude-code --file src/tools/new-tool.ts --prompt "
Crea una herramienta que [tu idea aquí]
Usa el patrón de las otras herramientas.
"
```

**Ver `docs/USAR_CLAUDE_CODE.md` para más ejemplos.**

---

## 📋 EXTENSIONES DE VSCode RECOMENDADAS

Las extensiones están listadas en `.vscode/extensions.json`. VSCode te preguntará si instalarlas.

**Básicas (instala mínimo estas):**
- ✅ **TypeScript Next** - Soporte TypeScript mejorado
- ✅ **Prettier** - Formatea código automáticamente
- ✅ **ESLint** - Valida código
- ✅ **GitHub Copilot** - IA para código (alternativa a Claude Code)

**Opcionales (muy útiles):**
- 🔧 **Docker** - Soporta Dockerfile
- ☁️ **Azure Tools** - Para interactuar con Azure desde VSCode
- 🔍 **GitLens** - Mejor integración de Git
- 📝 **TODO Tree** - Visualiza TODOs en el código

---

## 🎯 FLUJO DE TRABAJO RECOMENDADO

### Para Agregar Una Feature
```
1. Leer la documentación relevante
   └─ docs/PASOS_RAPIDOS.md o docs/GUIA_MCP_AZURE_COMPLETA.md

2. Crear/editar archivos en src/
   └─ Usar Claude Code para generar código

3. Compilar
   └─ npm run build

4. Probar localmente
   └─ npm run inspect

5. Documentar cambios
   └─ Actualizar docs/ si es necesario

6. Commitar
   └─ git add . && git commit -m "descripción"
```

### Ejemplo con Claude Code
```bash
# 1. Crear herramienta para deletar VMs
claude-code --file src/tools/delete-vm.ts --prompt "
Crea una herramienta para eliminar VMs.
Parámetros: resourceGroup, vmName
Sigue el patrón de create-vm.ts
"

# 2. Registrar en server.ts
claude-code --file src/server.ts --prompt "
Agrega delete_vm al servidor.
Importa y registra como las otras herramientas.
"

# 3. Compilar
npm run build

# 4. Probar
npm run inspect

# 5. Si hay bugs, arreglar con Claude Code
claude-code refactor src/tools/delete-vm.ts

# 6. Commit
git add src/
git commit -m "feat: add delete-vm tool"
```

---

## 🔧 CONFIGURACIÓN INICIAL

### 1. Configurar .env
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env (Ctrl+P > .env) y reemplazar:
AZURE_SUBSCRIPTION_ID=tu-id-aqui
AZURE_TENANT_ID=tu-tenant-aqui
AZURE_CLIENT_ID=tu-client-id-aqui
AZURE_CLIENT_SECRET=tu-secret-aqui
```

### 2. Verificar que compila
```bash
npm run build

# Deberías ver "✅ Compilación exitosa"
```

### 3. Ver el dashboard
```bash
npm run inspect

# Se abre http://localhost:8000
# Prueba una herramienta desde el dashboard
```

---

## 📝 COMANDOS PRINCIPALES

```bash
# Instalar dependencias
npm install

# Compilar TypeScript a JavaScript
npm run build

# Ejecutar servidor con interfaz web
npm run inspect

# Desarrollo (hot reload)
npm run dev

# Ver ayuda
npm run help
```

---

## 🐛 TROUBLESHOOTING

### "Module not found"
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
npm run build
```

### "TypeScript compilation error"
```bash
# Verificar sintaxis
npm run build

# Si hay errores, VSCode los mostrará
# Hacer hover sobre el error para ver qué está mal
```

### "No such file or directory"
```bash
# Verificar que estás en la carpeta correcta
pwd

# Debería mostrar: .../azure-mcp-server

# Si no, navegar:
cd azure-mcp-server
```

### "Port already in use"
```bash
# Si el puerto 8000 está en uso:
# Matar el proceso anterior o usar otro puerto

# macOS/Linux:
lsof -i :8000
kill -9 PID

# O en VSCode, cambiar puerto en src/server.ts
```

---

## 🚀 PRÓXIMOS PASOS

### Opción 1: Aprender (Recomendado)
```bash
# 1. Leer documentación completa
cat docs/PASOS_RAPIDOS.md
cat docs/GUIA_MCP_AZURE_COMPLETA.md

# 2. Estudiar el código
# - Abre src/server.ts
# - Lee las 8 herramientas en src/tools/
# - Entiende la arquitectura

# 3. Hacer cambios pequeños
# - Mejora logs
# - Agrega validación
# - Refactoriza con Claude Code
```

### Opción 2: Escalar (Rápido)
```bash
# 1. Leer ROADMAP_EMPRESARIAL.md
cat docs/ROADMAP_EMPRESARIAL.md

# 2. Desplegar a Azure
cat docs/DEPLOY_AZURE.md

# 3. Contactar usuarios beta
# - 5-10 personas
# - Recolectar feedback
# - Iterar rápido
```

### Opción 3: Monetizar (Negocio)
```bash
# 1. Crear landing page
# 2. Setup pagos (Stripe, Mercado Pago)
# 3. Lanzar MVP pagante
# 4. Ver docs/ROADMAP_EMPRESARIAL.md
```

---

## 💡 TIPS PARA VSCode

### Productividad
```
Ctrl+P       → Buscar archivo rápidamente
Ctrl+Shift+F → Buscar en todo el proyecto
Ctrl+`       → Abrir terminal integrada
F2           → Renombrar variable/función
Ctrl+D       → Seleccionar múltiples ocurrencias
Ctrl+Shift+L → Editar múltiples líneas
```

### Con Claude Code
```bash
# Abrir archivo y usar Claude Code
# Selecciona un archivo y usa:
claude-code --file path/to/file.ts --prompt "tu prompts aquí"

# Ver Claude Code en terminal integrada (Ctrl+`)
# Luego copiar el código generado al archivo
```

### Debugging
```bash
# Agregar breakpoints (click en línea de números)
# Luego:
npm run dev

# O crear .vscode/launch.json para debugging completo
```

---

## 📚 DOCUMENTACIÓN

| Archivo | Para | Lectura |
|---------|------|---------|
| **PASOS_RAPIDOS.md** | Setup en 5 min | 5 min |
| **GUIA_COMPLETA.md** | Entender todo | 1-2 hrs |
| **USAR_CLAUDE_CODE.md** | Usar Claude Code | 15 min |
| **DEPLOY_AZURE.md** | Desplegar | 30 min |
| **ROADMAP_EMPRESARIAL.md** | Negocio | 45 min |

**Comienza con: USAR_CLAUDE_CODE.md ← ESTO ES LO MÁS IMPORTANTE**

---

## 🎯 OBJETIVO

Al final tendrás:
- ✅ Entendimiento completo de MCP Protocol
- ✅ 8 herramientas Azure funcionales
- ✅ Código production-ready
- ✅ Capacidad de agregar features rápido con Claude Code
- ✅ Plan para escalar a empresa
- ✅ Oportunidad de ingresos significativos

---

## 🔐 SEGURIDAD

⚠️ **NUNCA**:
```bash
# Commitar .env con credenciales reales
git add .env  # ❌ NO

# Compartir AZURE_CLIENT_SECRET
echo $AZURE_CLIENT_SECRET  # ❌ NO

# Hardcodear credenciales en código
const secret = "sk-..."  # ❌ NO
```

✅ **SÍ**:
```bash
# Usar .env.example como template
cp .env.example .env

# Usar variables de entorno
echo $AZURE_CLIENT_SECRET

# En producción, usar Key Vault
# Ver docs/DEPLOY_AZURE.md
```

---

## 🤝 AYUDA

### VSCode Tips
- **Ctrl+Shift+P** → Abrir Command Palette
- **Busca "TypeScript"** → Ver versión/ayuda TypeScript

### Claude Code Help
```bash
claude-code --help
```

### Azure SDK Help
```bash
npm search @azure/arm-compute
```

---

## ✨ FINAL

**Este proyecto está 100% listo para:**
- ✅ Aprender
- ✅ Desarrollo
- ✅ Despliegue
- ✅ Monetización

**El código está listo. La documentación está lista. Tu éxito depende solo de ti.** 🚀

---

**¿Listo para empezar?**

1. Abre VSCode
2. Lee `docs/USAR_CLAUDE_CODE.md`
3. Ejecuta `npm install && npm run build`
4. ¡Comienza a crear! 🎉

---

*Proyecto completado: Marzo 2024*  
*Licencia: MIT*  
*Hecho con ❤️ para emprendedores*
