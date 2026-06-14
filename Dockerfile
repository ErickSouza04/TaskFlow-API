# Imagem base enxuta do Node
FROM node:20-alpine

# Diretório de trabalho dentro do container
WORKDIR /usr/src/app

# Instala dependências primeiro (aproveita o cache de camadas do Docker)
COPY package*.json ./
RUN npm install --omit=dev

# Copia o restante do código
COPY . .

# Porta exposta pela aplicação
EXPOSE 3000

# Comando de inicialização
CMD ["npm", "start"]
