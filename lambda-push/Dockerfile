# Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.mjs ./
RUN mkdir -p /data && chown node:node /data
USER node
ENV DATA_FILE=/data/lambda.json
EXPOSE 8080
CMD ["node","server.mjs"]
