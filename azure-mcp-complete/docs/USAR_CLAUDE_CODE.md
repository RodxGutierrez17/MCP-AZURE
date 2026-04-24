# 🤖 USAR CLAUDE CODE CON TU PROYECTO

**Cómo usar Claude Code para que te ayude a desarrollar Azure MCP Server**

---

## 🎯 ¿QUÉ ES CLAUDE CODE?

Claude Code es una herramienta de línea de comandos que te permite:
- ✅ Usar Claude para escribir/editar código
- ✅ Automatizar tareas de desarrollo
- ✅ Generar documentación
- ✅ Refactorizar código
- ✅ Hacer análisis de código

---

## 📥 INSTALACIÓN

### Paso 1: Instalar Claude Code
```bash
npm install -g @anthropic-ai/claude-code
```

O con Homebrew (macOS):
```bash
brew install anthropic/brew/claude-code
```

### Paso 2: Configurar API Key
```bash
# Obtén tu API key de: https://console.anthropic.com/
export ANTHROPIC_API_KEY="sk-ant-..."

# O en Windows (PowerShell):
$env:ANTHROPIC_API_KEY = "sk-ant-..."
```

### Paso 3: Verificar instalación
```bash
claude-code --version
```

---

## 🚀 CASOS DE USO COMUNES

### 1️⃣ Generar Una Nueva Herramienta

```bash
# Quieres crear una herramienta para deletar VMs
claude-code generate-tool "create a tool to delete VMs in Azure, follow the pattern of create-vm.ts"

# O más específico:
claude-code --file src/tools/delete-vm.ts --prompt "
Crea una herramienta para eliminar máquinas virtuales siguiendo el patrón de create-vm.ts
Incluye:
- Validación de parámetros
- Error handling
- Confirmación antes de eliminar
- Logging
"
```

### 2️⃣ Refactorizar Código

```bash
# Mejorar la calidad de un archivo
claude-code refactor src/tools/list-vms.ts --style "professional" --output src/tools/list-vms.ts

# O manualmente:
claude-code --file src/tools/list-vms.ts --prompt "
Refactoriza este código para:
- Mejor naming
- Reducir duplicación
- Mejor error handling
- Agregar tipos más específicos
"
```

### 3️⃣ Agregar Tests

```bash
claude-code test src/tools/list-resource-groups.ts --output src/tools/__tests__/list-resource-groups.test.ts

# O:
claude-code --file src/tools/list-resource-groups.ts --prompt "
Crea tests unitarios para esta herramienta usando Jest.
Incluye:
- Test para respuesta exitosa
- Test para errores
- Test para validación de inputs
"
```

### 4️⃣ Documentar Código

```bash
claude-code document src/ --output docs/API.md

# O:
claude-code --file src/server.ts --prompt "
Genera documentación detallada de este servidor incluyendo:
- Arquitectura general
- Cómo agregar nuevas herramientas
- Ejemplos de uso
- Troubleshooting
"
```

### 5️⃣ Analizar Código

```bash
claude-code analyze src/ --report code-analysis.md

# O:
claude-code --file src/server.ts --prompt "
Analiza este código y sugerencias:
- Seguridad
- Performance
- Mantenibilidad
- Escalabilidad
- Cambios recomendados
"
```

---

## 💡 FLUJO DE TRABAJO RECOMENDADO

### Para Agregar Una Feature Nueva

```bash
# 1. Crear archivo de la herramienta
claude-code --file src/tools/my-new-tool.ts --prompt "
Crea una herramienta MCP que [describe tu idea].
Sigue el patrón de las herramientas existentes en src/tools/
Incluye schema de validación con Zod, error handling completo, y documentación."

# 2. Actualizar server.ts para registrar la herramienta
claude-code --file src/server.ts --prompt "
Agrega la nueva herramienta 'my_new_tool' al servidor.
Importa la función y schema del archivo src/tools/my-new-tool.ts
Registra en la lista de tools y en CallToolRequest"

# 3. Crear tests
claude-code --file src/tools/my-new-tool.ts --prompt "
Crea tests unitarios completos para esta herramienta con Jest"

# 4. Documentar
claude-code --file src/tools/my-new-tool.ts --prompt "
Escribe documentación detallada: Qué hace, parámetros, ejemplos, errores posibles"

# 5. Compilar y probar
npm run build
npm run inspect
```

### Para Refactorizar

```bash
# 1. Analizar código actual
claude-code analyze src/ --report code-issues.md

# 2. Refactorizar archivo por archivo
claude-code refactor src/utils/azure-client.ts

# 3. Revisar cambios
git diff

# 4. Compilar
npm run build

# 5. Probar
npm run inspect
```

---

## 🎯 PROMPTS ESPECÍFICOS QUE FUNCIONAN BIEN

### Agregar una característica
```
"Agrega [feature] al archivo [path]. 
Debe ser compatible con [existe en proyecto].
Incluye validación, error handling, y logging.
Sigue el estilo del código existente."
```

### Fixear un bug
```
"El código en [path] tiene un bug: [descripción].
Arréglalo y explica qué cambió.
Asegúrate de no romper funcionalidad existente."
```

### Mejorar performance
```
"Optimiza [path] para:
- Reducir llamadas a API
- Mejor manejo de memoria
- Respuesta más rápida
Muestra métricas de antes/después si es posible."
```

### Seguridad
```
"Revisa [path] para vulnerabilidades de seguridad.
Implementa fixes para:
- Input validation
- Credential handling
- Rate limiting
Explica cada cambio."
```

---

## 📊 WORKFLOW VISUAL

```
┌─────────────────┐
│  Idea / Feature │
└────────┬────────┘
         │
         ▼
┌──────────────────────────┐
│  Claude Code Generate    │
│  claude-code --file ...  │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Revisar código (tú)     │
│  git diff / cat file     │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Ajustes (si necesario)  │
│  claude-code refactor    │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Compilar & Probar       │
│  npm run build           │
│  npm run inspect         │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Documentar              │
│  claude-code document    │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Commit & Push           │
│  git add/commit/push     │
└──────────────────────────┘
```

---

## 🛠️ COMANDOS ÚTILES

### Generar código
```bash
claude-code generate --prompt "tu prompts aquí"
```

### Editar archivo
```bash
claude-code edit src/file.ts --prompt "cambios a hacer"
```

### Refactorizar
```bash
claude-code refactor src/file.ts
```

### Analizar
```bash
claude-code analyze src/
```

### Documentar
```bash
claude-code document src/file.ts
```

### Con output específico
```bash
claude-code --file src/file.ts --prompt "..." --output src/file-new.ts
```

---

## 🎓 MEJORES PRÁCTICAS

### ✅ HAZE ESTO
```bash
# Prompts específicos
"Agrega logging a la función getVmDetails() en src/tools/get-vm-details.ts"

# Con contexto
"Crea una herramienta tipo [aquí existe], para [tu idea], usando [patterns existentes]"

# Paso a paso
"1) Primero genera el tipo TypeScript
 2) Luego el schema Zod  
 3) Luego la función
 4) Finalmente el export"
```

### ❌ EVITA ESTO
```bash
# Demasiado vago
"Mejora el código"

# Sin contexto
"Haz una herramienta nueva"

# Demasiado específico del IDE
"Abre el archivo y haz cambios"
```

---

## 🔄 INTEGRACIÓN CON GIT

### Antes de commitear
```bash
# Analizar cambios
claude-code analyze --files git diff --name-only

# Generar mensaje de commit
claude-code --prompt "Generate a meaningful git commit message for these changes" > commit-msg.txt
```

### Guardar para después
```bash
# Si no quieres que Claude sobrescriba el archivo
claude-code --file src/tool.ts --prompt "..." --output src/tool-v2.ts

# Luego comparar:
diff src/tool.ts src/tool-v2.ts
```

---

## 🤝 TRABAJO EN EQUIPO

Si trabajas con alguien más usando Claude Code:

```bash
# Actualiza frecuentemente
git pull

# Antes de generar código nuevo
git checkout -b feature/nueva-herramienta

# Generar en rama
claude-code --file src/tools/feature.ts --prompt "..."

# Revisar juntos
git diff
git log --oneline

# Merge cuando esté listo
git merge feature/nueva-herramienta
```

---

## ⚡ TIPS Y TRUCOS

### 1️⃣ Usar patrones existentes
```bash
# Claude Code aprende del código existente
# Así que siempre referencia archivos similares en tus prompts

"Crea [cosa] similar a src/tools/create-vm.ts"
```

### 2️⃣ Iteración rápida
```bash
# No esperes perfección en el primer intento
# Genera → Revisa → Refactoriza → Repite

claude-code generate ...
npm run build  # ¿Compila?
npm run inspect  # ¿Funciona?
claude-code refactor ...  # ¿Mejor?
```

### 3️⃣ Usar contexto del proyecto
```bash
# Coloca el .md en la raíz para que Claude sepa la estructura
ls -la *.md

# Menciona archivos específicos en tus prompts
"Siguiendo el patrón en src/tools/list-vms.ts..."
```

### 4️⃣ Guardar prompts útiles
```bash
# Crea un archivo prompts.md con prompts que funcionan bien
cat > prompts.md << 'EOF'
## Agregar herramienta nueva
[tu prompt aquí]

## Mejorar error handling
[tu prompt aquí]
EOF
```

---

## 🚨 TROUBLESHOOTING

### "API key inválida"
```bash
# Verificar
echo $ANTHROPIC_API_KEY

# Re-configurar
export ANTHROPIC_API_KEY="tu-key-aqui"
```

### "Comando no encontrado"
```bash
# Reinstalar
npm install -g @anthropic-ai/claude-code
# O
brew install anthropic/brew/claude-code
```

### "Archivo no se actualiza"
```bash
# Usar --output para crear nuevo archivo
claude-code --file src/tool.ts --prompt "..." --output src/tool-new.ts

# Luego mover manualmente
mv src/tool-new.ts src/tool.ts
```

---

## 📚 RECURSOS

- **Claude Code Docs:** https://github.com/anthropics/claude-code
- **Anthropic API:** https://console.anthropic.com/
- **Ejemplos:** Ver `/docs/` en este proyecto

---

## 🎬 EJEMPLO COMPLETO: AGREGAR UNA HERRAMIENTA

```bash
# 1. Crear archivo
claude-code --file src/tools/stop-vm.ts --prompt "
Crea una herramienta MCP para detener máquinas virtuales en Azure.
Parámetros:
- resourceGroup: string
- vmName: string

Sigue el patrón de create-vm.ts pero para detener VMs.
Usa el computeClient existente.
Incluye validación y error handling."

# 2. Verificar
cat src/tools/stop-vm.ts
npm run build

# 3. Registrar en servidor
claude-code --file src/server.ts --prompt "
Agrega la nueva herramienta stop_vm.
Importa: import { stopVm, stopVmSchema } from './tools/stop-vm';
Registra en el array de tools.
Agrega en el switch statement."

# 4. Compilar
npm run build

# 5. Probar
npm run inspect

# 6. Documentar
claude-code document src/tools/stop-vm.ts >> docs/API.md

# 7. Commit
git add src/tools/stop-vm.ts src/server.ts docs/API.md
git commit -m "feat: add stop-vm tool using Claude Code"
git push
```

---

## 🎉 ¡LISTO!

Ahora puedes:
- ✅ Generar código con Claude
- ✅ Agregar features rápido
- ✅ Mantener consistencia
- ✅ Documentar automáticamente
- ✅ Escalar el proyecto fácilmente

**Con Claude Code + VSCode, ¡el desarrollo es 10x más rápido!** 🚀
