# ---- Build Stage (JDK 17) ----
FROM eclipse-temurin:17-jdk-jammy AS builder
WORKDIR /workspace

COPY gradlew settings.gradle build.gradle ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies || true

COPY src ./src
RUN ./gradlew --no-daemon clean bootJar -x test

# ---- Runtime Stage (JRE 17, non-root) ----
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

RUN groupadd -r skillbridge && useradd -r -g skillbridge skillbridge \
    && mkdir -p /var/skillbridge/uploads \
    && chown -R skillbridge:skillbridge /app /var/skillbridge

COPY --from=builder --chown=skillbridge:skillbridge /workspace/build/libs/*.jar app.jar

USER skillbridge
EXPOSE 8080

ENV SPRING_PROFILES_ACTIVE=prod \
    STORAGE_LOCAL_DIR=/var/skillbridge/uploads \
    JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0"

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD curl -fsS http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
