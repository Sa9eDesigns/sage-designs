import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PasswordService } from '@/lib/services/password'
import { EmailService } from '@/lib/services/email'
import { TokenService } from '@/lib/services/tokens'
import { passwordResetSchema } from '@/lib/validations/schemas'
import { z } from 'zod'

// Request password reset
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    const emailSchema = z.object({
      email: z.string().email('Invalid email address')
    })
    
    const validatedFields = emailSchema.safeParse(body)
    
    if (!validatedFields.success) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    const { email } = validatedFields.data

    // Find user by email
    const user = await db.user.findUnique({
      where: { email }
    })

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json(
        { message: 'If an account with that email exists, a password reset link has been sent.' },
        { status: 200 }
      )
    }

    // Generate password reset token
    const resetToken = await TokenService.createPasswordResetToken(user.id, user.email)

    // Send password reset email
    try {
      await EmailService.sendPasswordResetEmail(user.email, user.name || 'User', resetToken)
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError)
      return NextResponse.json(
        { error: 'Failed to send password reset email' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: 'If an account with that email exists, a password reset link has been sent.' },
      { status: 200 }
    )

  } catch (error) {
    console.error('Password reset request error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Reset password with token
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    
    const validatedFields = passwordResetSchema.safeParse(body)
    
    if (!validatedFields.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input', 
          details: validatedFields.error.flatten().fieldErrors 
        },
        { status: 400 }
      )
    }

    const { token, password } = validatedFields.data

    // Verify token
    const tokenData = await TokenService.verifyPasswordResetToken(token)
    
    if (!tokenData) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      )
    }

    // Validate password strength
    const passwordValidation = PasswordService.validatePasswordStrength(password)
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'Password does not meet requirements',
          details: passwordValidation.errors
        },
        { status: 400 }
      )
    }

    // Check for compromised password
    if (PasswordService.isPasswordCompromised(password)) {
      return NextResponse.json(
        { error: 'This password has been compromised. Please choose a different password.' },
        { status: 400 }
      )
    }

    // Hash new password
    const hashedPassword = await PasswordService.hashPassword(password)

    // Update user password
    await db.user.update({
      where: { id: tokenData.userId },
      data: { password: hashedPassword }
    })

    // Clean up used token
    const hashedToken = require('crypto').createHash('sha256').update(token).digest('hex')
    await db.verificationToken.deleteMany({
      where: {
        token: hashedToken,
        identifier: { startsWith: 'password_reset:' }
      }
    })

    return NextResponse.json(
      { message: 'Password reset successfully' },
      { status: 200 }
    )

  } catch (error) {
    console.error('Password reset error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
