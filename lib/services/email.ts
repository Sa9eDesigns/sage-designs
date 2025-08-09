import nodemailer from 'nodemailer'
import { render } from '@react-email/render'

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

// Verify email configuration on startup
if (process.env.NODE_ENV === 'production') {
  transporter.verify((error, success) => {
    if (error) {
      console.error('Email configuration error:', error)
    } else {
      console.log('Email server is ready to send messages')
    }
  })
}

export interface EmailOptions {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
}

export class EmailService {
  private static defaultFrom = process.env.SMTP_FROM || 'noreply@sagedesigns.ai'

  static async sendEmail(options: EmailOptions) {
    try {
      const result = await transporter.sendMail({
        from: options.from || this.defaultFrom,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      })

      console.log('Email sent successfully:', result.messageId)
      return result
    } catch (error) {
      console.error('Failed to send email:', error)
      throw error
    }
  }

  static async sendWelcomeEmail(to: string, name: string) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome to SAGE Designs</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to SAGE Designs!</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>Welcome to SAGE Designs, your intelligent workspace assistant! We're excited to have you on board.</p>
              
              <p>With SAGE Designs, you can:</p>
              <ul>
                <li>🤖 Get AI-powered coding assistance</li>
                <li>💻 Collaborate with your team in real-time</li>
                <li>📁 Manage files and projects efficiently</li>
                <li>🔍 Search and browse the web seamlessly</li>
                <li>⚡ Automate your development workflow</li>
              </ul>
              
              <p>Ready to get started?</p>
              <a href="${process.env.NEXTAUTH_URL}/workspace" class="button">Open Your Workspace</a>
              
              <p>If you have any questions, feel free to reach out to our support team at support@sagedesigns.ai.</p>
              
              <p>Happy coding!</p>
              <p>The SAGE Designs Team</p>
            </div>
            <div class="footer">
              <p>© 2024 SAGE Designs. All rights reserved.</p>
              <p>You received this email because you signed up for SAGE Designs.</p>
            </div>
          </div>
        </body>
      </html>
    `

    return this.sendEmail({
      to,
      subject: 'Welcome to SAGE Designs - Your Intelligent Workspace Awaits!',
      html,
    })
  }

  static async sendPasswordResetEmail(to: string, name: string, resetToken: string) {
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Reset Your Password - SAGE Designs</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
            .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>We received a request to reset your password for your SAGE Designs account.</p>
              
              <p>Click the button below to reset your password:</p>
              <a href="${resetUrl}" class="button">Reset Password</a>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px;">${resetUrl}</p>
              
              <div class="warning">
                <strong>Security Notice:</strong>
                <ul>
                  <li>This link will expire in 24 hours</li>
                  <li>If you didn't request this reset, please ignore this email</li>
                  <li>Never share this link with anyone</li>
                </ul>
              </div>
              
              <p>If you continue to have problems, please contact our support team at support@sagedesigns.ai.</p>
              
              <p>Best regards,</p>
              <p>The SAGE Designs Team</p>
            </div>
            <div class="footer">
              <p>© 2024 SAGE Designs. All rights reserved.</p>
              <p>This email was sent to ${to}</p>
            </div>
          </div>
        </body>
      </html>
    `

    return this.sendEmail({
      to,
      subject: 'Reset Your SAGE Designs Password',
      html,
    })
  }

  static async sendEmailVerification(to: string, name: string, verificationToken: string) {
    const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify-email?token=${verificationToken}&email=${encodeURIComponent(to)}`
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Verify Your Email - SAGE Designs</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Verify Your Email Address</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>Thank you for signing up for SAGE Designs! To complete your registration, please verify your email address.</p>
              
              <p>Click the button below to verify your email:</p>
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px;">${verificationUrl}</p>
              
              <p><strong>Note:</strong> This verification link will expire in 24 hours.</p>
              
              <p>If you didn't create an account with SAGE Designs, please ignore this email.</p>
              
              <p>Welcome aboard!</p>
              <p>The SAGE Designs Team</p>
            </div>
            <div class="footer">
              <p>© 2024 SAGE Designs. All rights reserved.</p>
              <p>This email was sent to ${to}</p>
            </div>
          </div>
        </body>
      </html>
    `

    return this.sendEmail({
      to,
      subject: 'Verify Your Email Address - SAGE Designs',
      html,
    })
  }

  static async sendWorkspaceInvitation(to: string, inviterName: string, workspaceName: string, inviteToken: string) {
    const inviteUrl = `${process.env.NEXTAUTH_URL}/workspace/invite?token=${inviteToken}`
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>You're Invited to Join ${workspaceName} - SAGE Designs</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>You're Invited!</h1>
            </div>
            <div class="content">
              <h2>Join ${workspaceName} on SAGE Designs</h2>
              <p><strong>${inviterName}</strong> has invited you to collaborate in the <strong>${workspaceName}</strong> workspace on SAGE Designs.</p>
              
              <p>SAGE Designs is an intelligent workspace platform that helps teams:</p>
              <ul>
                <li>🤖 Collaborate with AI assistance</li>
                <li>💻 Share code and projects</li>
                <li>📁 Manage files together</li>
                <li>💬 Communicate in real-time</li>
              </ul>
              
              <p>Click the button below to accept the invitation:</p>
              <a href="${inviteUrl}" class="button">Join Workspace</a>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px;">${inviteUrl}</p>
              
              <p><strong>Note:</strong> This invitation will expire in 7 days.</p>
              
              <p>If you don't want to join this workspace, you can safely ignore this email.</p>
              
              <p>Happy collaborating!</p>
              <p>The SAGE Designs Team</p>
            </div>
            <div class="footer">
              <p>© 2024 SAGE Designs. All rights reserved.</p>
              <p>This invitation was sent to ${to} by ${inviterName}</p>
            </div>
          </div>
        </body>
      </html>
    `

    return this.sendEmail({
      to,
      subject: `You're invited to join ${workspaceName} on SAGE Designs`,
      html,
    })
  }

  static async sendNotificationEmail(to: string, subject: string, message: string) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${subject}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>SAGE Designs Notification</h1>
            </div>
            <div class="content">
              ${message}
            </div>
            <div class="footer">
              <p>© 2024 SAGE Designs. All rights reserved.</p>
              <p>This notification was sent to ${to}</p>
            </div>
          </div>
        </body>
      </html>
    `

    return this.sendEmail({
      to,
      subject,
      html,
    })
  }
}
