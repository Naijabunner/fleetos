# Docker assets

Postgres for local dev is defined in the repo root's `docker-compose.dev.yml` (service `postgres`, container `fleetos-postgres`, host port 5434). This directory is reserved for `nginx/` config and deployment scripts, added once those are needed (see docs/03-System-Architecture.md §6). App Dockerfiles (frontend/backend) are not built yet.
