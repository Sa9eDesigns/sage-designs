#!/usr/bin/env node

/**
 * SAGE Designs Configuration Validator
 * This script validates that the SAGE agent configuration is properly set up
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function validateSAGEConfig() {
  log('🤖 SAGE Designs Configuration Validator', 'cyan');
  log('========================================', 'cyan');
  log('');

  let issues = 0;

  // Check if SAGE agent config file exists
  const sageConfigPath = path.join(process.cwd(), 'lib/ai/sage-agent.ts');
  
  if (!fs.existsSync(sageConfigPath)) {
    log('❌ SAGE agent configuration file not found at lib/ai/sage-agent.ts', 'red');
    issues++;
    return;
  }

  log('✅ SAGE agent configuration file found', 'green');

  try {
    // Read and validate the configuration
    const configContent = fs.readFileSync(sageConfigPath, 'utf8');
    
    // Check for required exports
    const requiredExports = [
      'SAGE_AGENT_CONFIG',
      'getSAGEConfig',
      'getSAGEGreeting',
      'getSAGESystemPrompt',
      'getSAGECapabilities',
      'getSAGESpecialties'
    ];

    log('Checking required exports...', 'blue');
    requiredExports.forEach(exportName => {
      if (configContent.includes(exportName)) {
        log(`  ✅ ${exportName}`, 'green');
      } else {
        log(`  ❌ Missing: ${exportName}`, 'red');
        issues++;
      }
    });

    // Check for required configuration properties
    const requiredProps = [
      'name: "SAGE"',
      'fullName: "Smart Assistant for Generative Excellence"',
      'role:',
      'personality:',
      'capabilities:',
      'specialties:',
      'greeting:',
      'systemPrompt:'
    ];

    log('', '');
    log('Checking configuration properties...', 'blue');
    requiredProps.forEach(prop => {
      if (configContent.includes(prop)) {
        log(`  ✅ ${prop.split(':')[0]}`, 'green');
      } else {
        log(`  ❌ Missing property: ${prop}`, 'red');
        issues++;
      }
    });

    // Check for SAGE branding consistency
    log('', '');
    log('Checking branding consistency...', 'blue');
    
    if (configContent.includes('SAGE Designs')) {
      log('  ✅ SAGE Designs branding found', 'green');
    } else {
      log('  ⚠️  SAGE Designs branding not found in config', 'yellow');
    }

    if (configContent.includes('Smart Assistant for Generative Excellence')) {
      log('  ✅ SAGE full name defined', 'green');
    } else {
      log('  ❌ SAGE full name not properly defined', 'red');
      issues++;
    }

  } catch (error) {
    log(`❌ Error reading configuration file: ${error.message}`, 'red');
    issues++;
  }

  // Check if AI assistant component uses SAGE config
  const aiAssistantPath = path.join(process.cwd(), 'components/workspace/ai-assistant.tsx');
  
  if (fs.existsSync(aiAssistantPath)) {
    log('', '');
    log('Checking AI assistant integration...', 'blue');
    
    try {
      const assistantContent = fs.readFileSync(aiAssistantPath, 'utf8');
      
      if (assistantContent.includes('getSAGEConfig')) {
        log('  ✅ AI assistant imports SAGE config', 'green');
      } else {
        log('  ❌ AI assistant does not import SAGE config', 'red');
        issues++;
      }

      if (assistantContent.includes('sageConfig')) {
        log('  ✅ AI assistant uses SAGE config', 'green');
      } else {
        log('  ❌ AI assistant does not use SAGE config', 'red');
        issues++;
      }

    } catch (error) {
      log(`  ❌ Error reading AI assistant file: ${error.message}`, 'red');
      issues++;
    }
  } else {
    log('  ⚠️  AI assistant component not found', 'yellow');
  }

  // Summary
  log('', '');
  log('========================================', 'cyan');
  if (issues === 0) {
    log('🎉 All SAGE configuration checks passed!', 'green');
    log('', '');
    log('SAGE is ready to assist users with:', 'green');
    log('  • Code generation and optimization', 'green');
    log('  • Design system creation', 'green');
    log('  • Workspace organization', 'green');
    log('  • Creative problem solving', 'green');
  } else {
    log(`⚠️  Found ${issues} configuration issues that need attention.`, 'red');
    log('', '');
    log('Please review and fix the issues above.', 'yellow');
  }

  return issues === 0;
}

// Run the validator
if (require.main === module) {
  const success = validateSAGEConfig();
  process.exit(success ? 0 : 1);
}

module.exports = { validateSAGEConfig };
