import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

const JWT_SECRET = process.env.AUTH_SECRET || 'fallback-secret-key'

export interface TokenPayload {
  userId?: string
  email?: string
  type: 'email_verification' | 'password_reset' | 'workspace_invite'
  workspaceId?: string
  role?: string
  exp?: number
}

export class TokenService {
  /**
   * Generate a secure random token
   */
  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex')
  }

  /**
   * Create a JWT token with payload
   */
  static createJWT(payload: TokenPayload, expiresIn: string = '24h'): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn })
  }

  /**
   * Verify and decode a JWT token
   */
  static verifyJWT(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as TokenPayload
    } catch (error) {
      console.error('JWT verification failed:', error)
      return null
    }
  }

  /**
   * Create email verification token
   */
  static async createEmailVerificationToken(userId: string, email: string): Promise<string> {
    const token = this.createJWT({
      userId,
      email,
      type: 'email_verification',
    }, '24h')

    // Store token in database for additional security
    await db.verificationToken.create({
      data: {
        identifier: email,
        token: crypto.createHash('sha256').update(token).digest('hex'),
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    })

    return token
  }

  /**
   * Verify email verification token
   */
  static async verifyEmailVerificationToken(token: string): Promise<{ userId: string; email: string } | null> {
    try {
      const payload = this.verifyJWT(token)
      if (!payload || payload.type !== 'email_verification') {
        return null
      }

      // Check if token exists in database
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
      const dbToken = await db.verificationToken.findFirst({
        where: {
          token: hashedToken,
          expires: { gt: new Date() },
        },
      })

      if (!dbToken) {
        return null
      }

      // Delete the token after successful verification
      await db.verificationToken.delete({
        where: { token: hashedToken },
      })

      return {
        userId: payload.userId!,
        email: payload.email!,
      }
    } catch (error) {
      console.error('Email verification token error:', error)
      return null
    }
  }

  /**
   * Create password reset token
   */
  static async createPasswordResetToken(userId: string, email: string): Promise<string> {
    const token = this.createJWT({
      userId,
      email,
      type: 'password_reset',
    }, '1h') // Shorter expiry for security

    // Store token in database
    await db.verificationToken.create({
      data: {
        identifier: `password_reset:${email}`,
        token: crypto.createHash('sha256').update(token).digest('hex'),
        expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    })

    return token
  }

  /**
   * Verify password reset token
   */
  static async verifyPasswordResetToken(token: string): Promise<{ userId: string; email: string } | null> {
    try {
      const payload = this.verifyJWT(token)
      if (!payload || payload.type !== 'password_reset') {
        return null
      }

      // Check if token exists in database
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
      const dbToken = await db.verificationToken.findFirst({
        where: {
          token: hashedToken,
          identifier: { startsWith: 'password_reset:' },
          expires: { gt: new Date() },
        },
      })

      if (!dbToken) {
        return null
      }

      // Don't delete the token yet - wait for password to be actually reset
      return {
        userId: payload.userId!,
        email: payload.email!,
      }
    } catch (error) {
      console.error('Password reset token error:', error)
      return null
    }
  }

  /**
   * Invalidate password reset token after use
   */
  static async invalidatePasswordResetToken(token: string): Promise<void> {
    try {
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
      await db.verificationToken.deleteMany({
        where: {
          token: hashedToken,
          identifier: { startsWith: 'password_reset:' },
        },
      })
    } catch (error) {
      console.error('Error invalidating password reset token:', error)
    }
  }

  /**
   * Create workspace invitation token
   */
  static async createWorkspaceInviteToken(
    workspaceId: string,
    email: string,
    role: 'ADMIN' | 'MEMBER' | 'VIEWER' = 'MEMBER'
  ): Promise<string> {
    const token = this.createJWT({
      email,
      workspaceId,
      role,
      type: 'workspace_invite',
    }, '7d') // 7 days for workspace invites

    // Store token in database
    await db.verificationToken.create({
      data: {
        identifier: `workspace_invite:${workspaceId}:${email}`,
        token: crypto.createHash('sha256').update(token).digest('hex'),
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    })

    return token
  }

  /**
   * Verify workspace invitation token
   */
  static async verifyWorkspaceInviteToken(token: string): Promise<{
    email: string
    workspaceId: string
    role: string
  } | null> {
    try {
      const payload = this.verifyJWT(token)
      if (!payload || payload.type !== 'workspace_invite') {
        return null
      }

      // Check if token exists in database
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
      const dbToken = await db.verificationToken.findFirst({
        where: {
          token: hashedToken,
          identifier: { startsWith: 'workspace_invite:' },
          expires: { gt: new Date() },
        },
      })

      if (!dbToken) {
        return null
      }

      return {
        email: payload.email!,
        workspaceId: payload.workspaceId!,
        role: payload.role!,
      }
    } catch (error) {
      console.error('Workspace invite token error:', error)
      return null
    }
  }

  /**
   * Invalidate workspace invitation token after use
   */
  static async invalidateWorkspaceInviteToken(token: string): Promise<void> {
    try {
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
      await db.verificationToken.deleteMany({
        where: {
          token: hashedToken,
          identifier: { startsWith: 'workspace_invite:' },
        },
      })
    } catch (error) {
      console.error('Error invalidating workspace invite token:', error)
    }
  }

  /**
   * Clean up expired tokens
   */
  static async cleanupExpiredTokens(): Promise<void> {
    try {
      const result = await db.verificationToken.deleteMany({
        where: {
          expires: { lt: new Date() },
        },
      })
      console.log(`Cleaned up ${result.count} expired tokens`)
    } catch (error) {
      console.error('Error cleaning up expired tokens:', error)
    }
  }

  /**
   * Revoke all tokens for a user (useful for security incidents)
   */
  static async revokeAllUserTokens(email: string): Promise<void> {
    try {
      await db.verificationToken.deleteMany({
        where: {
          OR: [
            { identifier: email },
            { identifier: { startsWith: `password_reset:${email}` } },
            { identifier: { contains: `:${email}` } },
          ],
        },
      })
    } catch (error) {
      console.error('Error revoking user tokens:', error)
    }
  }
}
