# No dependencies to install — the app is Node stdlib only, so there is no
# npm install layer and no build stage. Copy and run.
FROM node:22-alpine

WORKDIR /app

# Seed content ships in the image. On first boot the entrypoint copies it into
# the mounted volume if that volume is still empty, so a redeploy never
# overwrites content the client has edited through the CMS.
COPY . .
RUN mv data seed-data \
 && mkdir -p data \
 && addgroup -S app && adduser -S app -G app \
 && chown -R app:app /app

COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

USER app
ENV NODE_ENV=production PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
