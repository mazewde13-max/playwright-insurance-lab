FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --chown=node:node server.mjs index.html quote.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
