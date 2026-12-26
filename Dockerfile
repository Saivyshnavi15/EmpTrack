# ============================================================
# EmpTrack Full-Stack Production Dockerfile
# Builds React frontend + Spring Boot backend into one
# same-origin container (ideal for HttpOnly cookies & CSRF).
# ============================================================

# Stage 1: Build React Vite frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ENV VITE_API_BASE_URL=/api
RUN npm run build

# Stage 2: Build Spring Boot backend with bundled frontend static assets
FROM maven:3.9-eclipse-temurin-17 AS backend-build
WORKDIR /app/backend
COPY backend/pom.xml ./
RUN mvn -B dependency:go-offline
COPY backend/src ./src
COPY --from=frontend-build /app/frontend/dist ./src/main/resources/static
RUN mvn -B clean package -DskipTests

# Stage 3: Minimal JRE runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S emptrack && adduser -S emptrack -G emptrack
COPY --from=backend-build /app/backend/target/emptrack-backend-1.0.0.jar app.jar
RUN chown emptrack:emptrack app.jar
USER emptrack

ENV PORT=8081
EXPOSE 8081

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT} -Xms128m -Xmx320m -XX:+UseSerialGC -jar app.jar"]
