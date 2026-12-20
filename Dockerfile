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
COPY welcome.js /app/public/assets/js/welcome.js
RUN mkdir -p /app/public/assets/audio
COPY assets/welcome.mp3 /app/public/assets/audio/welcome.mp3
COPY assets/welcome-2.mp3 /app/public/assets/audio/welcome-2.mp3
RUN mkdir -p /app/public/assets/img
COPY assets/hero.jpg /app/public/assets/img/hero.jpg
COPY assets/mascot.png /app/public/assets/img/mascot.png
COPY assets/crest.jpg /app/public/assets/img/crest.jpg
COPY patch.mjs /app/patch.mjs
COPY settings-window.sql /app/db/settings-window.sql
RUN node /app/patch.mjs && \
    sed -i 's|</head>|<link rel="stylesheet" href="/assets/css/theme.css?v=24"></head>|' /app/public/*.html /app/public/admin/*.html && \
    sed -i 's|</body>|<script src="/assets/js/welcome.js?v=24" defer></script></body>|' /app/public/index.html /app/public/register.html && \
    sed -i 's|/assets/js/app.js|/assets/js/app.js?v=24|g' /app/public/*.html && \
    sed -i 's|/assets/css/app.css|/assets/css/app.css?v=24|g' /app/public/*.html /app/public/admin/*.html && \
    sed -i 's|/assets/js/admin.js|/assets/js/admin.js?v=24|g' /app/public/admin/*.html && \
    sed -i 's|admin-practice.js|admin-practice.js?v=24|g' /app/public/admin/practice.html && \
    cat /app/db/settings-window.sql >> /app/db/seed.sql && \
    grep -c 'registration_open = true' /app/db/seed.sql
RUN mkdir -p /data/backups && chown -R app:app /data /app
USER app
EXPOSE 8080
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["sh", "-c", "node scripts/migrate.js && node src/server.js"]
