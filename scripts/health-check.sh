#!/bin/bash

# Health Check Script for Payment Service Platform
# This script checks the health of all services

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
BACKEND_URL="${BACKEND_URL:-http://localhost:3001}"
FRONTEND_URL="${FRONTEND_URL:-http://localhost:3000}"
POSTGRES_CONTAINER="${POSTGRES_CONTAINER:-payment-platform-db}"
REDIS_CONTAINER="${REDIS_CONTAINER:-payment-platform-redis}"

echo "========================================="
echo "Payment Platform Health Check"
echo "========================================="
echo ""

# Function to check HTTP endpoint
check_http() {
    local name=$1
    local url=$2
    local expected_code=${3:-200}
    
    echo -n "Checking $name... "
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")
    
    if [ "$response" = "$expected_code" ]; then
        echo -e "${GREEN}✓ OK${NC} (HTTP $response)"
        return 0
    else
        echo -e "${RED}✗ FAILED${NC} (HTTP $response)"
        return 1
    fi
}

# Function to check Docker container
check_container() {
    local name=$1
    local container=$2
    
    echo -n "Checking $name... "
    
    if docker ps --format '{{.Names}}' | grep -q "^${container}$"; then
        status=$(docker inspect --format='{{.State.Health.Status}}' "$container" 2>/dev/null || echo "unknown")
        
        if [ "$status" = "healthy" ] || [ "$status" = "unknown" ]; then
            echo -e "${GREEN}✓ Running${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠ Running but unhealthy${NC} (Status: $status)"
            return 1
        fi
    else
        echo -e "${RED}✗ Not running${NC}"
        return 1
    fi
}

# Check Docker containers
echo "Docker Containers:"
echo "-------------------"
check_container "PostgreSQL" "$POSTGRES_CONTAINER"
postgres_status=$?

check_container "Redis" "$REDIS_CONTAINER"
redis_status=$?

check_container "Backend" "payment-platform-backend"
backend_container_status=$?

check_container "Frontend" "payment-platform-frontend"
frontend_container_status=$?

echo ""

# Check HTTP endpoints
echo "HTTP Endpoints:"
echo "---------------"
check_http "Backend API" "$BACKEND_URL/health"
backend_http_status=$?

check_http "Frontend" "$FRONTEND_URL"
frontend_http_status=$?

echo ""

# Check database connectivity
echo "Database Connectivity:"
echo "----------------------"
echo -n "PostgreSQL connection... "
if docker exec "$POSTGRES_CONTAINER" pg_isready -U payment_user -d payment_platform >/dev/null 2>&1; then
    echo -e "${GREEN}✓ OK${NC}"
    db_status=0
else
    echo -e "${RED}✗ FAILED${NC}"
    db_status=1
fi

# Check Redis connectivity
echo -n "Redis connection... "
if docker exec "$REDIS_CONTAINER" redis-cli ping >/dev/null 2>&1; then
    echo -e "${GREEN}✓ OK${NC}"
    redis_conn_status=0
else
    echo -e "${RED}✗ FAILED${NC}"
    redis_conn_status=1
fi

echo ""

# Check disk space
echo "System Resources:"
echo "-----------------"
disk_usage=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
echo -n "Disk usage: ${disk_usage}% "
if [ "$disk_usage" -lt 80 ]; then
    echo -e "${GREEN}✓ OK${NC}"
    disk_status=0
elif [ "$disk_usage" -lt 90 ]; then
    echo -e "${YELLOW}⚠ Warning${NC}"
    disk_status=1
else
    echo -e "${RED}✗ Critical${NC}"
    disk_status=1
fi

# Check memory usage
memory_usage=$(free | awk 'NR==2 {printf "%.0f", $3/$2 * 100}')
echo -n "Memory usage: ${memory_usage}% "
if [ "$memory_usage" -lt 80 ]; then
    echo -e "${GREEN}✓ OK${NC}"
    memory_status=0
elif [ "$memory_usage" -lt 90 ]; then
    echo -e "${YELLOW}⚠ Warning${NC}"
    memory_status=1
else
    echo -e "${RED}✗ Critical${NC}"
    memory_status=1
fi

echo ""

# Summary
echo "========================================="
echo "Summary:"
echo "========================================="

total_checks=10
failed_checks=$((postgres_status + redis_status + backend_container_status + frontend_container_status + backend_http_status + frontend_http_status + db_status + redis_conn_status + disk_status + memory_status))
passed_checks=$((total_checks - failed_checks))

echo "Passed: $passed_checks/$total_checks"

if [ $failed_checks -eq 0 ]; then
    echo -e "${GREEN}All checks passed!${NC}"
    exit 0
else
    echo -e "${RED}$failed_checks check(s) failed!${NC}"
    exit 1
fi
