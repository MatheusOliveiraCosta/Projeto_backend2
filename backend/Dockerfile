# Usa uma imagem super leve do Node.js
FROM node:18-alpine

# Cria a pasta de trabalho dentro do container
WORKDIR /app

# Copia os arquivos de dependência primeiro
COPY package*.json ./

# Instala as dependências
RUN npm install

# Copia todo o resto do seu código
COPY . .

# Expõe a porta que a sua API usa (se for outra, mude aqui)
EXPOSE 3001

# Comando para iniciar o servidor
CMD ["npm", "start"]