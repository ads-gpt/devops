# TaskFlow – Multi-Container Docker Compose Application

## Objective
TaskFlow is a simple task-management web application developed to demonstrate Docker containerization, Compose networking, and persistent storage.

## Architecture
- **Frontend:** Nginx serves the web UI and reverse-proxies `/api` requests to the backend.
- **Backend:** Node.js + Express provides the REST API.
- **Database:** MongoDB stores tasks.
- **Network:** All three services communicate over the user-defined `taskflow-net` bridge network.
- **Storage:** MongoDB data is persisted in the named Docker volume `taskflow_data`.

## Files
```text
taskflow/
├── frontend/Dockerfile
├── backend/Dockerfile
├── mongodb/Dockerfile
└── docker-compose.yml
```

## Run
```bash
docker compose up --build -d
```
Open **http://localhost:3001**.

## Check containers
```bash
docker compose ps
docker ps
```

## Validate networking
```bash
docker network ls
docker network inspect taskflow-net
```
The backend reaches MongoDB using the Compose service name `mongodb` on port `27017`. The frontend reaches the backend using the service name `backend` on port `8000`.

Optional checks:
```bash
docker exec taskflow-backend node -e "require('dns').lookup('mongodb',(e,a)=>console.log(e||a))"
docker exec taskflow-frontend getent hosts backend
```

## Validate storage
```bash
docker volume ls
docker volume inspect taskflow_data
```
Create a task, then restart the stack:
```bash
docker compose down
docker compose up -d
```
The task remains because the MongoDB `/data/db` directory is backed by `taskflow_data`.

**Important:** Do not use `docker compose down -v` for the persistence demonstration because `-v` removes the named volume.

## Useful commands
```bash
docker compose logs frontend
docker compose logs backend
docker compose logs mongodb
docker compose down
```
