#!/bin/bash

# SAGE Designs Import Update Script
# This script updates import statements to use the new component names

echo "🔄 SAGE Designs Import Update Script"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to update imports in files
update_imports() {
    local old_import="$1"
    local new_import="$2"
    local description="$3"
    
    echo -e "${BLUE}Updating: $description${NC}"
    
    # Find files with the old import
    files=$(grep -r -l "$old_import" \
        --exclude-dir=node_modules \
        --exclude-dir=.git \
        --exclude-dir=.next \
        --exclude-dir=dist \
        --include="*.tsx" \
        --include="*.ts" \
        --include="*.jsx" \
        --include="*.js" \
        . 2>/dev/null)
    
    if [ -n "$files" ]; then
        echo "Found in files:"
        echo "$files"
        
        # Update each file
        for file in $files; do
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                sed -i '' "s|$old_import|$new_import|g" "$file"
            else
                # Linux
                sed -i "s|$old_import|$new_import|g" "$file"
            fi
            echo -e "${GREEN}✅ Updated: $file${NC}"
        done
        echo ""
    else
        echo -e "${GREEN}✅ No files need updating${NC}"
        echo ""
    fi
}

# Update component imports
echo "Updating component imports..."
echo ""

# Update ManusLayout imports
update_imports \
    "from '@/components/ui/sage-layout'" \
    "from '@/components/ui/sage-layout'" \
    "ManusLayout import paths"

# Update ManusSettings imports
update_imports \
    "from '@/components/ui/sage-settings'" \
    "from '@/components/ui/sage-settings'" \
    "ManusSettings import paths"

# Update component usage
echo "Updating component usage..."
echo ""

# Update ManusLayout usage
update_imports \
    "<ManusLayout" \
    "<SAGELayout" \
    "ManusLayout component usage"

update_imports \
    "</ManusLayout>" \
    "</SAGELayout>" \
    "ManusLayout closing tags"

# Update ManusSettings usage
update_imports \
    "<ManusSettings" \
    "<SAGESettings" \
    "ManusSettings component usage"

update_imports \
    "</ManusSettings>" \
    "</SAGESettings>" \
    "ManusSettings closing tags"

# Update interface names
update_imports \
    "ManusLayoutProps" \
    "SAGELayoutProps" \
    "ManusLayoutProps interface"

update_imports \
    "ManusSettingsProps" \
    "SAGESettingsProps" \
    "ManusSettingsProps interface"

echo "=============================="
echo -e "${GREEN}🎉 Import updates completed!${NC}"
echo ""
echo "📝 Manual verification recommended for:"
echo "   - Component prop types"
echo "   - Export statements"
echo "   - Complex import patterns"
