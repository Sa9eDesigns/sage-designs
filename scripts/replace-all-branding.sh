#!/bin/bash

# SAGE Designs Comprehensive Branding Replacement Script
# This script replaces ALL remaining old branding references

echo "🔄 SAGE Designs Comprehensive Branding Replacement"
echo "=================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to replace text in files
replace_in_files() {
    local old_text="$1"
    local new_text="$2"
    local description="$3"
    
    echo -e "${BLUE}Replacing: $description${NC}"
    echo "  From: $old_text"
    echo "  To: $new_text"
    
    # Find files containing the old text
    files=$(grep -r -l "$old_text" \
        --exclude-dir=node_modules \
        --exclude-dir=.git \
        --exclude-dir=.next \
        --exclude-dir=dist \
        --exclude-dir=.history \
        --exclude="*.log" \
        --exclude="*.lock" \
        --exclude="pnpm-lock.yaml" \
        --include="*.tsx" \
        --include="*.ts" \
        --include="*.jsx" \
        --include="*.js" \
        --include="*.md" \
        . 2>/dev/null)
    
    if [ -n "$files" ]; then
        echo "  Found in files:"
        echo "$files" | sed 's/^/    /'
        
        # Replace in each file
        for file in $files; do
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                sed -i '' "s|$old_text|$new_text|g" "$file"
            else
                # Linux
                sed -i "s|$old_text|$new_text|g" "$file"
            fi
        done
        echo -e "${GREEN}  ✅ Replaced in $(echo "$files" | wc -l) files${NC}"
    else
        echo -e "${GREEN}  ✅ No files need updating${NC}"
    fi
    echo ""
}

# Function to replace case-insensitive text
replace_case_insensitive() {
    local old_text="$1"
    local new_text="$2"
    local description="$3"
    
    echo -e "${BLUE}Replacing (case-insensitive): $description${NC}"
    
    # Find files containing the old text (case insensitive)
    files=$(grep -r -i -l "$old_text" \
        --exclude-dir=node_modules \
        --exclude-dir=.git \
        --exclude-dir=.next \
        --exclude-dir=dist \
        --exclude-dir=.history \
        --exclude="*.log" \
        --exclude="*.lock" \
        --exclude="pnpm-lock.yaml" \
        --include="*.tsx" \
        --include="*.ts" \
        --include="*.jsx" \
        --include="*.js" \
        --include="*.md" \
        . 2>/dev/null)
    
    if [ -n "$files" ]; then
        echo "  Found in files:"
        echo "$files" | sed 's/^/    /'
        
        # Replace in each file (case insensitive)
        for file in $files; do
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                sed -i '' "s|$old_text|$new_text|gI" "$file"
            else
                # Linux - use perl for case insensitive replacement
                perl -i -pe "s|$old_text|$new_text|gi" "$file"
            fi
        done
        echo -e "${GREEN}  ✅ Replaced in $(echo "$files" | wc -l) files${NC}"
    else
        echo -e "${GREEN}  ✅ No files need updating${NC}"
    fi
    echo ""
}

echo "Starting comprehensive branding replacement..."
echo ""

# Replace exact brand names
replace_in_files "SAGE Designs" "SAGE Designs" "Company name (SAGE Designs → SAGE Designs)"
replace_in_files "SAGE Designs" "SAGE Designs" "Company name (SAGE Designs → SAGE Designs)"

# Replace component names
replace_in_files "SAGEDashboard" "SAGEDashboard" "Dashboard component name"
replace_in_files "SAGEWorkspaceLayout" "SAGEWorkspaceLayout" "Workspace layout component name"
replace_in_files "SAGEAgent" "SAGEAgent" "Agent class name"
replace_in_files "SAGEUIMessage" "SAGEUIMessage" "UI message type"

# Replace file references
replace_in_files "sage-dashboard" "sage-dashboard" "Dashboard file references"
replace_in_files "sage-workspace-layout" "sage-workspace-layout" "Workspace layout file references"
replace_in_files "sage-settings" "sage-settings" "Settings file references"
replace_in_files "sage-layout" "sage-layout" "Layout file references"

# Replace URLs and domains
replace_in_files "sagedesigns.ai" "sagedesigns.ai" "Domain references"
replace_in_files "sagedesigns.ai" "sagedesigns.ai" "Domain references"
replace_in_files "github.com/Sa9eDesigns" "github.com/Sa9eDesigns" "GitHub references"
replace_in_files "twitter.com/Sa9eDesigns" "twitter.com/Sa9eDesigns" "Twitter references"

# Replace email addresses
replace_in_files "support@sagedesigns.ai" "support@sagedesigns.ai" "Support email"
replace_in_files "hello@sagedesigns.ai" "hello@sagedesigns.ai" "Contact email"
replace_in_files "privacy@sagedesigns.ai" "privacy@sagedesigns.ai" "Privacy email"
replace_in_files "legal@sagedesigns.ai" "legal@sagedesigns.ai" "Legal email"
replace_in_files "noreply@sagedesigns.ai" "noreply@sagedesigns.ai" "No-reply email"

# Replace storage names
replace_in_files "sage-chat-storage" "sage-chat-storage" "Chat storage name"
replace_in_files "sage-workspace-storage" "sage-workspace-storage" "Workspace storage name"
replace_in_files "sage-app-store" "sage-app-store" "App store name"

# Replace user agent strings
replace_in_files "SAGE Designs/1.0" "SAGE-Designs/1.0" "User agent string"
replace_in_files "compatible; SAGE Designs" "compatible; SAGE-Designs" "User agent compatibility"

# Replace file paths and directories
replace_in_files "sage-sandbox" "sage-sandbox" "Sandbox directory"
replace_in_files "sage-workspaces" "sage-workspaces" "Workspaces directory"

# Replace welcome messages and content
replace_in_files "Welcome to SAGE Designs" "Welcome to SAGE Designs" "Welcome messages"
replace_in_files "Welcome to your SAGE Designs Workspace" "Welcome to your SAGE Designs Workspace" "Workspace welcome"
replace_in_files "Welcome to SAGE Terminal" "Welcome to SAGE Terminal" "Terminal welcome"

# Replace copyright notices
replace_in_files "© 2024 SAGE Designs" "© 2025 SAGE Designs" "Copyright 2024"
replace_in_files "© 2025 SAGE Designs" "© 2025 SAGE Designs" "Copyright 2025"

# Replace system prompts and descriptions
replace_in_files "You are SAGE, an advanced AI assistant" "You are SAGE, an advanced AI assistant" "System prompt"

echo "=================================================="
echo -e "${GREEN}🎉 Comprehensive branding replacement completed!${NC}"
echo ""
echo "📋 Summary of replacements:"
echo "  • Company names: SAGE Designs → SAGE Designs"
echo "  • Component names: Manus* → SAGE*"
echo "  • File references: manus-* → sage-*"
echo "  • URLs: sagedesigns.ai → sagedesigns.ai"
echo "  • Social: github.com/Sa9eDesigns → github.com/Sa9eDesigns"
echo "  • Emails: *@sagedesigns.ai → *@sagedesigns.ai"
echo "  • Storage: manus-* → sage-*"
echo "  • Copyright: 2024/2025 SAGE Designs → 2025 SAGE Designs"
echo ""
echo -e "${YELLOW}🔍 Run the branding check script to verify:${NC}"
echo "  ./scripts/check-branding.sh"
