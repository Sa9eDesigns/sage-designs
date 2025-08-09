# SAGE Designs Transition Scripts

This directory contains helpful scripts to assist with the transition from the old branding to SAGE Designs.

## 📁 Scripts Overview

### 🔍 `check-branding.sh`
**Purpose**: Searches for any remaining references to old branding throughout the codebase.

**Usage**:
```bash
chmod +x scripts/check-branding.sh
./scripts/check-branding.sh
```

**What it checks**:
- Manus references
- SAGE Designs references  
- Old domain references (sagedesigns.ai)
- Old GitHub references (github.com/Sa9eDesigns)
- Old Twitter references (twitter.com/Sa9eDesigns)

### 🔄 `update-imports.sh`
**Purpose**: Updates import statements and component usage to use the new SAGE Designs component names.

**Usage**:
```bash
chmod +x scripts/update-imports.sh
./scripts/update-imports.sh
```

**What it updates**:
- `ManusLayout` → `SAGELayout`
- `ManusSettings` → `SAGESettings`
- Import paths and component usage
- Interface names and prop types

### 🤖 `validate-sage-config.js`
**Purpose**: Validates that the SAGE agent configuration is properly set up and integrated.

**Usage**:
```bash
node scripts/validate-sage-config.js
```

**What it validates**:
- SAGE agent configuration file exists
- Required exports are present
- Configuration properties are defined
- AI assistant component integration
- Branding consistency

### 🎨 `generate-sage-assets.js`
**Purpose**: Generates various assets and configurations for SAGE Designs.

**Usage**:
```bash
node scripts/generate-sage-assets.js
```

**What it generates**:
- Favicon configuration (`lib/config/favicon.ts`)
- SEO metadata configuration (`lib/config/seo.ts`)
- Branding constants (`lib/config/branding.ts`)
- Environment template (`.env.example`)

## 🚀 Quick Start

To run all transition scripts in sequence:

```bash
# Make scripts executable
chmod +x scripts/*.sh

# 1. Check for old branding references
./scripts/check-branding.sh

# 2. Update imports and component usage
./scripts/update-imports.sh

# 3. Validate SAGE configuration
node scripts/validate-sage-config.js

# 4. Generate new assets and configurations
node scripts/generate-sage-assets.js

# 5. Final branding check
./scripts/check-branding.sh
```

## 📋 Manual Steps After Running Scripts

1. **Review Generated Files**:
   - Check `lib/config/` directory for new configuration files
   - Review `.env.example` and update your `.env.local`

2. **Update Imports**:
   - Import and use the new branding constants in your components
   - Update metadata in `app/layout.tsx` to use SEO config

3. **Create Visual Assets**:
   - Generate actual favicon files (16x16, 32x32, etc.)
   - Create OG images for social sharing
   - Design Twitter cards

4. **Test Everything**:
   - Run `npm run build` to check for TypeScript errors
   - Test all pages and components
   - Verify SAGE AI assistant functionality

## 🎯 SAGE Designs Brand Guidelines

### Company Information
- **Name**: SAGE Designs
- **Tagline**: "Intelligent Design. Exceptional Results."
- **Description**: AI-powered workspace assistant and design platform

### AI Agent
- **Name**: SAGE
- **Full Name**: Smart Assistant for Generative Excellence
- **Role**: AI-Powered Workspace Assistant & Design Companion

### Online Presence
- **Website**: https://sagedesigns.ai
- **GitHub**: https://github.com/Sa9eDesigns
- **Twitter**: https://twitter.com/Sa9eDesigns

### Brand Colors
- **Primary**: #3b82f6 (Blue)
- **Secondary**: #8b5cf6 (Purple)
- **Accent**: #10b981 (Green)
- **Background**: #0a0a0a (Dark)

## 🔧 Troubleshooting

### Script Permission Issues
```bash
chmod +x scripts/*.sh
```

### Node.js Script Issues
Make sure you have Node.js installed:
```bash
node --version
npm --version
```

### Import Update Issues
If the automatic import updates don't work perfectly, you may need to manually update some complex import patterns.

### Configuration Issues
Check that all required files exist and have the correct exports by running the validation script.

## 📝 Contributing

When adding new scripts:
1. Follow the existing naming convention
2. Include proper error handling and colored output
3. Add documentation to this README
4. Test scripts on different operating systems (macOS/Linux)

## 📄 License

These scripts are part of the SAGE Designs project and follow the same licensing terms.
