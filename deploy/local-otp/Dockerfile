FROM ghcr.io/bitwarden/web:2026.11.5

ARG SOURCE_REVISION=unknown
LABEL org.opencontainers.image.source="https://github.com/JustSuperHuman/bitwarden-clients" \
      org.opencontainers.image.revision=$SOURCE_REVISION \
      org.opencontainers.image.version="2026.11.5-justvault.1"

# Keep the supported server runtime and replace only the web client assets.
COPY build/ /app/
