#!/usr/bin/env node

/**
 * Integration test script for Authentication API endpoints
 * Run with: node scripts/test-auth-api.js
 * 
 * Note: This requires the development server to be running
 */

const fetch = require('node-fetch')

const BASE_URL = 'http://localhost:3001'

async function testAuthAPI() {
  console.log('🧪 Testing Authentication API endpoints...\n')

  // Test data
  const testUser = {
    name: 'Test User',
    email: `test-${Date.now()}@example.com`,
    password: 'TestPassword123!',
    confirmPassword: 'TestPassword123!'
  }

  // Test 1: User Registration
  console.log('1. Testing user registration...')
  
  try {
    const signupResponse = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    })

    const signupResult = await signupResponse.json()
    
    if (signupResponse.ok) {
      console.log('✅ User registration successful')
      console.log(`   User ID: ${signupResult.user.id}`)
      console.log(`   Email: ${signupResult.user.email}`)
    } else {
      console.log('❌ User registration failed')
      console.log(`   Error: ${signupResult.error}`)
      if (signupResult.details) {
        console.log(`   Details:`, signupResult.details)
      }
    }
  } catch (error) {
    console.log('❌ User registration request failed:', error.message)
  }

  console.log()

  // Test 2: Duplicate Email Registration
  console.log('2. Testing duplicate email registration...')
  
  try {
    const duplicateResponse = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    })

    const duplicateResult = await duplicateResponse.json()
    
    if (!duplicateResponse.ok && duplicateResult.error.includes('already exists')) {
      console.log('✅ Duplicate email protection working')
    } else {
      console.log('❌ Duplicate email protection failed')
      console.log(`   Response: ${JSON.stringify(duplicateResult)}`)
    }
  } catch (error) {
    console.log('❌ Duplicate email test failed:', error.message)
  }

  console.log()

  // Test 3: Invalid Password Registration
  console.log('3. Testing invalid password registration...')
  
  try {
    const invalidUser = {
      ...testUser,
      email: `test-invalid-${Date.now()}@example.com`,
      password: 'weak',
      confirmPassword: 'weak'
    }

    const invalidResponse = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(invalidUser),
    })

    const invalidResult = await invalidResponse.json()
    
    if (!invalidResponse.ok && invalidResult.error.includes('requirements')) {
      console.log('✅ Password validation working')
    } else {
      console.log('❌ Password validation failed')
      console.log(`   Response: ${JSON.stringify(invalidResult)}`)
    }
  } catch (error) {
    console.log('❌ Invalid password test failed:', error.message)
  }

  console.log()

  // Test 4: Password Reset Request
  console.log('4. Testing password reset request...')
  
  try {
    const resetResponse = await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: testUser.email }),
    })

    const resetResult = await resetResponse.json()
    
    if (resetResponse.ok) {
      console.log('✅ Password reset request successful')
      console.log(`   Message: ${resetResult.message}`)
    } else {
      console.log('❌ Password reset request failed')
      console.log(`   Error: ${resetResult.error}`)
    }
  } catch (error) {
    console.log('❌ Password reset request failed:', error.message)
  }

  console.log()

  // Test 5: Password Reset Request for Non-existent Email
  console.log('5. Testing password reset for non-existent email...')
  
  try {
    const nonExistentResponse = await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: 'nonexistent@example.com' }),
    })

    const nonExistentResult = await nonExistentResponse.json()
    
    if (nonExistentResponse.ok && nonExistentResult.message.includes('If an account')) {
      console.log('✅ Email enumeration protection working')
    } else {
      console.log('❌ Email enumeration protection failed')
      console.log(`   Response: ${JSON.stringify(nonExistentResult)}`)
    }
  } catch (error) {
    console.log('❌ Non-existent email test failed:', error.message)
  }

  console.log()

  // Test 6: Invalid Password Reset Token
  console.log('6. Testing invalid password reset token...')
  
  try {
    const invalidTokenResponse = await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token: 'invalid-token',
        password: 'NewPassword123!'
      }),
    })

    const invalidTokenResult = await invalidTokenResponse.json()
    
    if (!invalidTokenResponse.ok && invalidTokenResult.error.includes('Invalid or expired')) {
      console.log('✅ Invalid token protection working')
    } else {
      console.log('❌ Invalid token protection failed')
      console.log(`   Response: ${JSON.stringify(invalidTokenResult)}`)
    }
  } catch (error) {
    console.log('❌ Invalid token test failed:', error.message)
  }

  console.log('\n🎉 Authentication API tests completed!')
  console.log('\n📝 Note: Some tests require email service configuration to fully work.')
  console.log('   Check the server logs for any email-related errors.')
}

// Run tests if this script is executed directly
if (require.main === module) {
  testAuthAPI().catch(console.error)
}

module.exports = { testAuthAPI }
