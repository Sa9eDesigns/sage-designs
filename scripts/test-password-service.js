#!/usr/bin/env node

/**
 * Test script for the Password Service
 * Run with: node scripts/test-password-service.js
 */

const { PasswordService } = require('../lib/services/password.ts')

async function testPasswordService() {
  console.log('🧪 Testing Password Service...\n')

  // Test 1: Password Hashing and Verification
  console.log('1. Testing password hashing and verification...')
  const testPassword = 'TestPassword123!'
  
  try {
    const hashedPassword = await PasswordService.hashPassword(testPassword)
    console.log('✅ Password hashed successfully')
    console.log(`   Hash: ${hashedPassword.substring(0, 20)}...`)
    
    const isValid = await PasswordService.verifyPassword(testPassword, hashedPassword)
    console.log(`✅ Password verification: ${isValid ? 'PASSED' : 'FAILED'}`)
    
    const isInvalid = await PasswordService.verifyPassword('WrongPassword', hashedPassword)
    console.log(`✅ Wrong password verification: ${!isInvalid ? 'PASSED' : 'FAILED'}`)
  } catch (error) {
    console.log('❌ Password hashing/verification failed:', error.message)
  }

  console.log()

  // Test 2: Password Strength Validation
  console.log('2. Testing password strength validation...')
  
  const testPasswords = [
    'weak',                    // Too short, no uppercase, no numbers
    'WeakPassword',           // No numbers
    'weakpassword123',        // No uppercase
    'WEAKPASSWORD123',        // No lowercase
    'WeakPass123',            // Good password
    'StrongPassword123!',     // Strong password with special chars
    'password123',            // Common pattern
    'aaaaaaaaA1',            // Repeated characters
  ]

  testPasswords.forEach((password, index) => {
    const validation = PasswordService.validatePasswordStrength(password)
    console.log(`   Test ${index + 1}: "${password}"`)
    console.log(`   Valid: ${validation.isValid}, Score: ${validation.score}/5`)
    if (!validation.isValid) {
      console.log(`   Errors: ${validation.errors.join(', ')}`)
    }
    console.log()
  })

  // Test 3: Secure Password Generation
  console.log('3. Testing secure password generation...')
  
  try {
    const generatedPassword = PasswordService.generateSecurePassword(16)
    console.log(`✅ Generated password: ${generatedPassword}`)
    
    const validation = PasswordService.validatePasswordStrength(generatedPassword)
    console.log(`✅ Generated password validation: ${validation.isValid ? 'PASSED' : 'FAILED'}`)
    console.log(`   Score: ${validation.score}/5`)
  } catch (error) {
    console.log('❌ Password generation failed:', error.message)
  }

  console.log()

  // Test 4: Compromised Password Detection
  console.log('4. Testing compromised password detection...')
  
  const compromisedPasswords = ['password', '123456', 'qwerty', 'SafePassword123!']
  
  compromisedPasswords.forEach(password => {
    const isCompromised = PasswordService.isPasswordCompromised(password)
    console.log(`   "${password}": ${isCompromised ? 'COMPROMISED' : 'SAFE'}`)
  })

  console.log('\n🎉 Password Service tests completed!')
}

// Run tests if this script is executed directly
if (require.main === module) {
  testPasswordService().catch(console.error)
}

module.exports = { testPasswordService }
