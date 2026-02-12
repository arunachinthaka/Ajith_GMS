# Stage 1: Build the application
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copy the pom.xml and download dependencies (cached layer)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy the source code and build the package
COPY src ./src
RUN mvn package -DskipTests

# Stage 2: Runtime
FROM eclipse-temurin:21-jre
WORKDIR /app

# Create a non-root user for security
RUN useradd -ms /bin/bash gmsuser
USER gmsuser

# Copy the jar from the build stage
# Based on your pom.xml, the artifact name is gms-0.0.1-SNAPSHOT.jar
COPY --from=build /app/target/gms-0.0.1-SNAPSHOT.jar gms-backend.jar

# Expose the port from your properties
EXPOSE 8081

# Run the application
ENTRYPOINT ["java", "-jar", "gms-backend.jar"]