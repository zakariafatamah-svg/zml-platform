FROM node:20-alpine AS deps
RUN apk add --no-cache unzip
WORKDIR /src
COPY app.zip /src/app.zip
RUN unzip -q /src/app.zip -d /src && \
    cd /src/zakaria-medical-library && \
    npm install --omit=dev --no-audit --no-fund

FROM node:20-alpine
RUN apk add --no-cache postgresql16-client tini tzdata unzip \
 && addgroup -S app && adduser -S app -G app
ENV NODE_ENV=production \
    TZ=Asia/Aden \
    PORT=8080
WORKDIR /app
COPY --from=deps /src/zakaria-medical-library /app
COPY theme.css /app/public/assets/css/theme.css
RUN sed -i 's|</head>|<link rel="stylesheet" href="/assets/css/theme.css"></head>|' /app/public/*.html /app/public/admin/*.html && \
    grep -c 'assets/css/theme.css' /app/public/index.html
RUN mkdir -p /data/backups && chown -R app:app /data /app
USER app
EXPOSE 8080
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["sh", "-c", "node scripts/migrate.js && node src/server.js"]
