# Dockerfile
FROM node:18-alpine

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar código fuente
COPY src ./src
COPY tsconfig.json ./

# Compilar TypeScript
RUN npm run build

# Exponer puerto (opcional para web server)
EXPOSE 8000

# Comando para ejecutar el servidor
CMD ["npm", "start"]
