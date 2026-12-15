FROM node:22-alpine
WORKDIR /app
COPY public ./public
COPY server.cjs ./
RUN mkdir -p /data && chown node:node /data
USER node
ENV DATA_DIR=/data PORT=1225 HOST=0.0.0.0
VOLUME ["/data"]
EXPOSE 1225
CMD ["node","server.cjs"]
