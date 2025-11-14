#!/bin/bash

# Quick Start Script for Payment Service Platform
# This script helps you get started quickly with Docker deployment

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}Payment Service Platform - Quick Start${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Please install Docker first: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Error: Docker Compose is not installed${NC}"
    echo "Please install Docker Compose first: https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose are installed${NC}"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from template...${NC}"
    
    if [ -f .env.docker ]; then
        cp .env.docker .env
        echo -e "${GREEN}✓ .env file created${NC}"
        echo -e "${YELLOW}⚠ Please edit .env file with your configuration before proceeding${NC}"
        echo ""
        read -p "Press Enter to continue after editing .env file..."
    else
        echo -e "${RED}Error: .env.docker template not found${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

echo ""

# Ask deployment type
echo "Select deployment type:"
echo "1) Development (with hot-reload)"
echo "2) Production (optimized)"
echo "3) Production with monitoring"
read -p "Enter choice [1-3]: " deployment_choice

case $deployment_choice in
    1)
        COMPOSE_FILES="-f docker-compose.yml -f docker-compose.dev.yml"
        DEPLOYMENT_TYPE="Development"
        ;;
    2)
        COMPOSE_FILES="-f docker-compose.yml -f docker-compose.prod.yml"
        DEPLOYMENT_TYPE="Production"
        ;;
    3)
        COMPOSE_FILES="-f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.monitoring.yml"
        DEPLOYMENT_TYPE="Production with Monitoring"
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${BLUE}Starting ${DEPLOYMENT_TYPE} deployment...${NC}"
echo ""

# Build images
echo -e "${YELLOW}Building Docker images...${NC}"
docker-compose $COMPOSE_FILES build

echo ""
echo -e "${GREEN}✓ Images built successfully${NC}"
echo ""

# Start services
echo -e "${YELLOW}Starting services...${NC}"
docker-compose $COMPOSE_FILES up -d

echo ""
echo -e "${GREEN}✓ Services started${NC}"
echo ""

# Wait for services to be healthy
echo -e "${YELLOW}Waiting for services to be healthy...${NC}"
sleep 10

# Check service status
echo ""
docker-compose ps

echo ""

# Initialize database
echo -e "${YELLOW}Initializing database...${NC}"
echo "Running migrations..."
docker-compose exec -T backend npx prisma migrate deploy

echo ""
echo "Seeding initial data..."
if docker-compose exec -T backend npm run db:setup; then
    echo -e "${GREEN}✓ Database initialized${NC}"
else
    echo -e "${YELLOW}⚠ Database seeding failed or already initialized${NC}"
fi

echo ""
echo -e "${BLUE}=========================================${NC}"
echo -e "${GREEN}Deployment Complete!${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""
echo "Services are running:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:3001"
echo "  - PostgreSQL: localhost:5432"
echo "  - Redis: localhost:6379"

if [ "$deployment_choice" = "3" ]; then
    echo "  - Grafana: http://localhost:3002 (admin/admin)"
    echo "  - Prometheus: http://localhost:9090"
fi

echo ""
echo "Useful commands:"
echo "  - View logs: docker-compose logs -f"
echo "  - Stop services: docker-compose down"
echo "  - Restart services: docker-compose restart"
echo "  - Health check: ./scripts/health-check.sh"
echo ""
echo -e "${YELLOW}Note: For production deployment, make sure to:${NC}"
echo "  1. Update all passwords in .env"
echo "  2. Configure SSL certificates"
echo "  3. Update domain names in nginx configuration"
echo "  4. Review security settings"
echo ""
echo "See DOCKER_DEPLOYMENT.md for detailed documentation"
