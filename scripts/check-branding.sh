#!/bin/bash

# SAGE Designs Branding Check Script
# This script searches for any remaining references to old branding

echo "🔍 SAGE Designs Branding Check"
echo "=============================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check for patterns
check_pattern() {
    local pattern="$1"
    local description="$2"
    local color="$3"
    
    echo -e "${color}Checking for: $description${NC}"
    
    # Search excluding node_modules, .git, and other irrelevant directories
    results=$(grep -r -i "$pattern" \
        --exclude-dir=node_modules \
        --exclude-dir=.git \
        --exclude-dir=.next \
        --exclude-dir=dist \
        --exclude="*.log" \
        --exclude="*.lock" \
        --exclude="pnpm-lock.yaml" \
        . 2>/dev/null)
    
    if [ -n "$results" ]; then
        echo -e "${RED}❌ Found references:${NC}"
        echo "$results" | head -10
        if [ $(echo "$results" | wc -l) -gt 10 ]; then
            echo "... and $(( $(echo "$results" | wc -l) - 10 )) more"
        fi
        echo ""
        return 1
    else
        echo -e "${GREEN}✅ No references found${NC}"
        echo ""
        return 0
    fi
}

# Check for old branding references
echo "Searching for old branding references..."
echo ""

issues=0

# Check for Manus references
if ! check_pattern "manus" "Manus references" "$YELLOW"; then
    ((issues++))
fi

# Check for SAGE Designs references
if ! check_pattern "manusai" "SAGE Designs references" "$YELLOW"; then
    ((issues++))
fi

# Check for old URLs
if ! check_pattern "manus\.ai" "Old domain references" "$YELLOW"; then
    ((issues++))
fi

# Check for old GitHub references
if ! check_pattern "github\.com/manusai" "Old GitHub references" "$YELLOW"; then
    ((issues++))
fi

# Check for old Twitter references
if ! check_pattern "twitter\.com/manusai" "Old Twitter references" "$YELLOW"; then
    ((issues++))
fi

# Summary
echo "=============================="
if [ $issues -eq 0 ]; then
    echo -e "${GREEN}🎉 All branding checks passed! No old references found.${NC}"
else
    echo -e "${RED}⚠️  Found $issues types of old branding references that need attention.${NC}"
fi

echo ""
echo "✨ SAGE Designs branding should be consistent across:"
echo "   - Company name: SAGE Designs"
echo "   - AI Agent: SAGE (Smart Assistant for Generative Excellence)"
echo "   - Domain: sagedesigns.ai"
echo "   - GitHub: github.com/Sa9eDesigns"
echo "   - Twitter: twitter.com/Sa9eDesigns"
