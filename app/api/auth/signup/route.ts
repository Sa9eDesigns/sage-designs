import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PasswordService } from '@/lib/services/password'
import { EmailService } from '@/lib/services/email'
import { TokenService } from '@/lib/services/tokens'
import { signUpCredentialsSchema } from '@/lib/validations/schemas'
import { ErrorHandler } from '@/lib/services/error-handler'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Validate input
    const validatedFields = signUpCredentialsSchema.safeParse(body)
    
    if (!validatedFields.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input', 
          details: validatedFields.error.flatten().fieldErrors 
        },
        { status: 400 }
      )
    }

    const { name, email, password } = validatedFields.data

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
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

    // Hash password
    const hashedPassword = await PasswordService.hashPassword(password)

    // Create user
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'USER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      }
    })

    // Generate email verification token
    const verificationToken = await TokenService.createEmailVerificationToken(user.id, user.email)

    // Send welcome email with verification link
    try {
      await EmailService.sendWelcomeEmail(user.email, user.name || 'User')
      // Note: In production, you might want to send a separate verification email
      // await EmailService.sendEmailVerification(user.email, user.name || 'User', verificationToken)
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError)
      // Don't fail the registration if email fails
    }

    return NextResponse.json(
      {
        message: 'Account created successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Signup error:', error)
    return ErrorHandler.handleError(error)
  }
}
