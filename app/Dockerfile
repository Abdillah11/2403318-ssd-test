FROM node:20-alpine
WORKDIR /usr/src/app
COPY package.json .
RUN npm install
COPY server.js .
COPY public ./public
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
EXPOSE 3000
CMD ["node", "server.js"]