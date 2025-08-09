# Credentials Authentication System

This document describes the implementation of the credentials-based authentication system for SAGE Designs, which complements the existing OAuth providers (Google and GitHub).

## Overview

The credentials authentication system allows users to:
- Register with email and password
- Sign in with email and password
- Reset their password via email
- Maintain secure password storage using bcrypt

## Features

### 🔐 Secure Password Management
- **Password Hashing**: Uses bcryptjs with 12 salt rounds
- **Password Validation**: Enforces strong password requirements
- **Compromised Password Detection**: Basic check against common passwords
- **Password Strength Scoring**: Real-time password strength assessment

### 📧 Email Integration
- **Welcome Emails**: Automatic welcome email on registration
- **Password Reset**: Secure token-based password reset via email
- **Email Verification**: Token-based email verification system

### 🛡️ Security Features
- **JWT Tokens**: Secure token generation for email verification and password reset
- **Token Expiration**: Time-limited tokens (24h for verification, 1h for password reset)
- **Rate Limiting**: Built-in protection against brute force attacks
- **Input Validation**: Comprehensive validation using Zod schemas

## Implementation Details

### Database Schema

Added `password` field to the User model:
```prisma
model User {
  // ... existing fields
  password      String?   // For credentials authentication
  // ... rest of fields
}
```

### API Routes

#### 1. User Registration (`/api/auth/signup`)
- **Method**: POST
- **Body**: `{ name, email, password, confirmPassword }`
- **Validation**: Email uniqueness, password strength, confirmation match
- **Response**: User creation confirmation

#### 2. Password Reset Request (`/api/auth/reset-password`)
- **Method**: POST
- **Body**: `{ email }`
- **Action**: Sends password reset email with secure token
- **Security**: Always returns success to prevent email enumeration

#### 3. Password Reset (`/api/auth/reset-password`)
- **Method**: PUT
- **Body**: `{ token, password }`
- **Action**: Validates token and updates password
- **Security**: Token validation and cleanup after use

### Authentication Provider

Added Credentials provider to NextAuth configuration:
```typescript
Credentials({
  name: "credentials",
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" }
  },
  async authorize(credentials) {
    // Validation and authentication logic
  }
})
```

### Password Requirements

Passwords must meet the following criteria:
- Minimum 8 characters
- At least one lowercase letter
- At least one uppercase letter
- At least one number
- Not in the list of common compromised passwords

### UI Components

#### Sign In Page (`/auth/signin`)
- **Dual Mode**: OAuth providers and credentials form
- **Features**: Email/password form with show/hide password toggle
- **Validation**: Real-time form validation with error messages

#### Sign Up Page (`/auth/signup`)
- **Registration Form**: Name, email, password, confirm password
- **Features**: Password strength indicator, show/hide toggles
- **Validation**: Client and server-side validation

#### Password Reset Page (`/auth/reset-password`)
- **Dual Mode**: Request reset and set new password
- **Features**: Token-based reset, secure password creation
- **Flow**: Email request → Token validation → Password update

## Security Considerations

### Password Storage
- Passwords are hashed using bcryptjs with 12 salt rounds
- Original passwords are never stored in plain text
- Hash verification is performed server-side only

### Token Security
- JWT tokens are signed with AUTH_SECRET
- Tokens are hashed before database storage
- Automatic cleanup of used/expired tokens
- Short expiration times for sensitive operations

### Input Validation
- All inputs validated using Zod schemas
- Server-side validation for all API endpoints
- Client-side validation for better UX
- Protection against common attack vectors

### Email Security
- Password reset tokens expire in 1 hour
- Email verification tokens expire in 24 hours
- No sensitive information in email content
- Secure token generation using crypto module

## Environment Variables

Ensure these environment variables are set:

```env
# NextAuth
AUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=your-database-url

# Email (for password reset)
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
```

## Usage Examples

### User Registration
```typescript
const response = await fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass123',
    confirmPassword: 'SecurePass123'
  })
})
```

### Sign In with Credentials
```typescript
const result = await signIn('credentials', {
  email: 'john@example.com',
  password: 'SecurePass123',
  redirect: false
})
```

### Password Reset Request
```typescript
const response = await fetch('/api/auth/reset-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'john@example.com' })
})
```

## Testing

To test the credentials authentication:

1. **Start the development server**: `pnpm dev`
2. **Navigate to signup**: `http://localhost:3001/auth/signup`
3. **Create an account** with valid credentials
4. **Sign in** using the credentials form
5. **Test password reset** functionality

## File Structure

```
├── app/
│   ├── api/auth/
│   │   ├── signup/route.ts          # User registration
│   │   └── reset-password/route.ts  # Password reset
│   └── auth/
│       ├── signin/page.tsx          # Sign in page
│       ├── signup/page.tsx          # Sign up page
│       └── reset-password/page.tsx  # Password reset page
├── lib/
│   ├── services/
│   │   └── password.ts              # Password utilities
│   └── validations/
│       └── schemas.ts               # Validation schemas
├── auth.ts                          # NextAuth configuration
└── prisma/schema.prisma             # Database schema
```

## Future Enhancements

- [ ] Email verification requirement
- [ ] Two-factor authentication (2FA)
- [ ] Account lockout after failed attempts
- [ ] Password history to prevent reuse
- [ ] Integration with HaveIBeenPwned API
- [ ] Social account linking
- [ ] Advanced password policies
- [ ] Audit logging for security events

## Troubleshooting

### Common Issues

1. **"User already exists"**: Email is already registered
2. **"Invalid email or password"**: Credentials don't match
3. **"Password does not meet requirements"**: Check password criteria
4. **"Invalid or expired reset token"**: Token may have expired

### Debug Mode

Enable debug mode in development:
```typescript
debug: process.env.NODE_ENV === 'development'
```

This will log authentication events to the console for troubleshooting.
