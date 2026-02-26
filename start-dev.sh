#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Box drawing characters
BOX_H="─"
BOX_V="│"
BOX_TL="┌"
BOX_TR="┐"
BOX_BL="└"
BOX_BR="┘"
BOX_CROSS="┼"
BOX_T="┬"
BOX_B="┴"
BOX_L="├"
BOX_R="┤"

# Function to print section header
print_section() {
    local title=$1
    local width=70
    echo ""
    echo -e "${CYAN}${BOX_TL}$(printf "%*s" $width | tr ' ' "${BOX_H}")${BOX_TR}${NC}"
    echo -e "${CYAN}${BOX_V}${NC} ${BOLD}${title}${NC} $(printf "%*s" $((width - ${#title} - 3)) | tr ' ' ' ')${CYAN}${BOX_V}${NC}"
    echo -e "${CYAN}${BOX_BL}$(printf "%*s" $width | tr ' ' "${BOX_H}")${BOX_BR}${NC}"
}

# Function to print info box
print_info() {
    local label=$1
    local value=$2
    local width=70
    local label_width=20
    local value_width=$((width - label_width - 5))
    printf "${BOX_V} ${BLUE}%-${label_width}s${NC} ${BOLD}%-${value_width}s${NC} ${BOX_V}\n" "$label" "$value"
}

# Function to print status
print_status() {
    local status=$1
    local message=$2
    if [ "$status" = "success" ]; then
        echo -e "${GREEN}✅${NC} ${message}"
    elif [ "$status" = "error" ]; then
        echo -e "${RED}❌${NC} ${message}"
    elif [ "$status" = "warning" ]; then
        echo -e "${YELLOW}⚠️${NC}  ${message}"
    elif [ "$status" = "info" ]; then
        echo -e "${BLUE}ℹ️${NC}  ${message}"
    fi
}

# Function to print separator
print_separator() {
    local width=70
    echo -e "${CYAN}${BOX_L}$(printf "%*s" $width | tr ' ' "${BOX_H}")${BOX_R}${NC}"
}

# Function to setup terminal with scroll region and status bar
setup_terminal_with_status_bar() {
    # Get terminal dimensions
    local term_height=$(tput lines)
    local term_width=$(tput cols)
    
    # Status bar takes 7 lines from bottom (1 separator + 6 content)
    local status_bar_lines=12
    local scroll_end=$((term_height - status_bar_lines - 1))
    
    # Ensure scroll_end is valid (at least 1 line for scrolling)
    if [ $scroll_end -lt 1 ]; then
        scroll_end=1
        status_bar_lines=$((term_height - 2))
    fi
    
    # Set scroll region: lines 0 to scroll_end can scroll
    # Lines (scroll_end + 1) to (height - 1) are fixed for status bar
    tput csr 0 $scroll_end
    
    # Move cursor to bottom fixed area (outside scroll region)
    tput cup $((scroll_end + 1)) 0
    
    # Clear the status bar area
    local i
    for i in {0..6}; do
        tput cup $((scroll_end + 1 + i)) 0
        printf "%*s" $term_width ""
    done
    
    # Move back to start of status bar
    tput cup $((scroll_end + 1)) 0
    
    # Print separator line (horizontal line only)
    echo -e "${CYAN}$(printf "%*s" $term_width | tr ' ' "${BOX_H}")${NC}"
    
    # Print status bar content (simple format, no boxes)
    echo -e "${BOLD}Services Configuration${NC}"
    echo ""
    # Get protocol from env, default to http
    FRONTEND_PROTOCOL=${VITE_API_PROTOCOL:-http}
    BACKEND_PROTOCOL=${VITE_API_PROTOCOL:-http}
    printf "  ${BLUE}%-15s${NC} %s\n" "Frontend:" "${FRONTEND_PROTOCOL}://localhost:${FRONTEND_PORT}"
    printf "  ${BLUE}%-15s${NC} %s\n" "Backend API:" "${BACKEND_PROTOCOL}://localhost:${BACKEND_PORT}"
    printf "  ${BLUE}%-15s${NC} %s\n" "MongoDB:" "mongodb://${MONGO_HOST}:${MONGO_PORT} (Docker network only)"
    echo ""
    echo -e "${BLUE}ℹ️  MongoDB: mongodb://${MONGO_HOST}:${MONGO_PORT}/${MONGO_DATABASE}${NC}"
    
    # Move cursor to last line of scroll region for docker compose output
    tput cup $scroll_end 0
}

# Function to restore terminal scroll region
restore_terminal() {
    # Reset scroll region to full terminal
    local term_height=$(tput lines)
    tput csr 0 $((term_height - 1))
}

# Main header
clear
echo -e "${BOLD}${MAGENTA}"
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                                                                ║"
echo "║          🌀 Sinergy of Carmen - Development Server 🌀        ║"
echo "║                                                                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# ============================================================================
# ENVIRONMENT VARIABLES
# ============================================================================
print_section "Environment Configuration"

if [ -f .env ]; then
    print_status "success" "Loading environment variables from .env"
    export $(cat .env | grep -v '^#' | xargs)
else
    print_status "error" "No .env file found"
    echo -e "${YELLOW}   Please create .env file from env.example${NC}"
    exit 1
fi

# Check required environment variables
MISSING_VARS=()
[ -z "$BACKEND_HOST" ] && MISSING_VARS+=("BACKEND_HOST")
[ -z "$FRONTEND_HOST" ] && MISSING_VARS+=("FRONTEND_HOST")
[ -z "$BACKEND_PORT" ] && MISSING_VARS+=("BACKEND_PORT")
[ -z "$FRONTEND_PORT" ] && MISSING_VARS+=("FRONTEND_PORT")

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
    print_status "error" "Required environment variables not set:"
    for var in "${MISSING_VARS[@]}"; do
        echo -e "${RED}   - ${var}${NC}"
    done
    echo -e "${YELLOW}   Please set these variables in your .env file${NC}"
    exit 1
fi

print_status "success" "All required environment variables are set"

# ============================================================================
# DOCKER CHECK
# ============================================================================
print_section "Docker Environment Check"

# Check if Docker is installed
if ! command -v docker >/dev/null 2>&1; then
    print_status "error" "Docker is not installed"
    echo -e "${YELLOW}   Please install Docker:${NC}"
    echo -e "${BLUE}   Visit: https://docs.docker.com/get-docker/${NC}"
    exit 1
fi
print_status "success" "Docker is installed"

# Check if Docker daemon is running
if ! docker info >/dev/null 2>&1; then
    print_status "error" "Docker daemon is not running"
    echo -e "${YELLOW}   Please start Docker daemon manually:${NC}"
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo -e "${BLUE}   Start Docker Desktop application${NC}"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo -e "${BLUE}   sudo systemctl start docker${NC}"
        echo -e "${BLUE}   Or if using WSL: Start Docker Desktop on Windows${NC}"
    else
        echo -e "${BLUE}   Start Docker service and try again${NC}"
    fi
    exit 1
fi
print_status "success" "Docker daemon is running"

# Check if Docker Compose is installed
if ! command -v docker-compose >/dev/null 2>&1 && ! docker compose version >/dev/null 2>&1; then
    print_status "error" "Docker Compose is not installed"
    echo -e "${YELLOW}   Please install Docker Compose:${NC}"
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo -e "${BLUE}   sudo apt-get install docker-compose-plugin${NC}"
    else
        echo -e "${BLUE}   https://docs.docker.com/compose/install/${NC}"
    fi
    exit 1
fi

# Determine docker compose command
if docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi
print_status "success" "Docker Compose is available"

# ============================================================================
# DOCKER IMAGES
# ============================================================================
print_section "Docker Images Check"

BACKEND_IMAGE=$(docker images --format "{{.Repository}}" | grep -E "^limbus.*backend|^backend" | head -1)
FRONTEND_IMAGE=$(docker images --format "{{.Repository}}" | grep -E "^limbus.*frontend|^frontend" | head -1)
MONGO_IMAGE=$(docker images --format "{{.Repository}}" | grep -E "^limbus.*mongo|^mongo" | head -1)

if [ -n "$BACKEND_IMAGE" ] && [ -n "$FRONTEND_IMAGE" ] && [ -n "$MONGO_IMAGE" ]; then
    print_status "success" "Docker images found - skipping build"
    echo -e "${BLUE}   💡 Tip: Use 'docker compose build' to force rebuild${NC}"
else
    print_status "info" "Building Docker images (first time or images missing)..."
    
    # Load environment variables first
    if [ -f .env ]; then
        export $(cat .env | grep -v '^#' | xargs)
    fi
    
    # Build mongo
    print_status "info" "Building mongo..."
    if ! docker build \
        -f ./database/mongo/Dockerfile.dev \
        -t limbus-mongo:latest \
        ./database/mongo; then
        print_status "error" "Failed to build mongo image"
        exit 1
    fi
    
    # Build backend after mongo
    print_status "info" "Building backend..."
    if ! docker build \
        --build-arg BACKEND_PORT=${BACKEND_PORT} \
        -f ./backend/Dockerfile.dev \
        -t limbus-backend:latest \
        ./backend; then
        print_status "error" "Failed to build backend image"
        exit 1
    fi
    
    # Build frontend
    print_status "info" "Building frontend..."
    if ! docker build \
        --build-arg FRONTEND_PORT=${FRONTEND_PORT} \
        -f ./frontend/Dockerfile.dev \
        -t limbus-frontend:latest \
        ./frontend; then
        print_status "error" "Failed to build frontend image"
        exit 1
    fi
    
    print_status "success" "Docker images built successfully"
fi

# ============================================================================
# SERVICES INFORMATION
# ============================================================================
# Note: Services information will be displayed in the fixed status bar at bottom

# ============================================================================
# STARTING CONTAINERS
# ============================================================================
print_section "Starting Containers"

echo -e "${YELLOW}🚀 Starting containers with watch mode...${NC}"
echo -e "${BLUE}   • Containers will run in foreground${NC}"
echo -e "${BLUE}   • Press ${BOLD}Ctrl+C${NC}${BLUE} to stop${NC}"
echo -e "${BLUE}   • Code changes will trigger automatic rebuilds${NC}"
echo -e "${YELLOW}   ⚠️  Frontend will wait for backend to be healthy before starting${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    print_separator
    print_status "warning" "Stopping Docker containers..."
    $DOCKER_COMPOSE down 2>/dev/null || true
    exit 0
}

# Set up signal handlers
cleanup_with_restore() {
    restore_terminal
    cleanup
}
trap cleanup_with_restore SIGINT SIGTERM

# All setup steps are complete, now setup terminal with status bar
# This divides terminal into scroll region (top) and fixed status bar (bottom)
echo -e "${GREEN}✅ Setup complete! Starting containers...${NC}"
echo ""

# Setup terminal: divide into scroll region (top) and fixed status bar (bottom)
setup_terminal_with_status_bar

# Run docker-compose up
# Output will scroll in the top region, status bar stays fixed at bottom
$DOCKER_COMPOSE up

# Restore terminal scroll region
restore_terminal

# Check exit code
EXIT_CODE=$?

echo ""
print_separator

if [ $EXIT_CODE -eq 0 ]; then
    print_status "success" "Containers stopped gracefully"
elif [ $EXIT_CODE -eq 130 ]; then
    print_status "warning" "Containers stopped by user (Ctrl+C)"
    cleanup
else
    print_status "error" "Containers stopped with error (exit code: $EXIT_CODE)"
    cleanup
fi

