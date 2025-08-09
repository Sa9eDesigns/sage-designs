import { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import GoogleProvider from "next-auth/providers/google"
import GitHubProvider from "next-auth/providers/github"
import { db } from "@/lib/db"
import { UserService } from "@/lib/services/database"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
    verifyRequest: "/auth/verify-email",
  },
  debug: process.env.NODE_ENV === 'development',
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "read:user user:email"
        }
      }
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      // Initial sign in
      if (account && user) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
        token.userId = user.id
      }

      // Return previous token if the access token has not expired yet
      if (token.userId) {
        const dbUser = await db.user.findUnique({
          where: { id: token.userId as string },
        })

        if (dbUser) {
          token.id = dbUser.id
          token.name = dbUser.name
          token.email = dbUser.email
          token.picture = dbUser.image
          token.role = dbUser.role
        }
      }

      return token
    },
    async session({ session, token }) {
      // Send properties to the client
      if (token) {
        session.user.id = token.id as string
        session.user.name = token.name as string
        session.user.email = token.email as string
        session.user.image = token.picture as string
        session.user.role = token.role as string
        session.accessToken = token.accessToken as string
      }

      return session
    },
    async signIn({ user, account, profile }) {
      try {
        // Check if user exists and update profile information
        if (user.email) {
          const existingUser = await UserService.findByEmail(user.email)

          if (existingUser && profile) {
            // Update user profile with latest information from OAuth provider
            await UserService.updateProfile(existingUser.id, {
              name: user.name || profile.name,
              ...(profile.bio && { bio: profile.bio }),
              ...(profile.location && { location: profile.location }),
              ...(profile.blog && { website: profile.blog }),
              ...(account?.provider === 'github' && profile.login && { github: profile.login }),
              ...(profile.company && { company: profile.company }),
            })
          }
        }

        return true
      } catch (error) {
        console.error('Sign in error:', error)
        return false
      }
    },
  },
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      console.log(`User ${user.email} signed in with ${account?.provider}`)

      // Track sign-in events for analytics
      if (isNewUser) {
        console.log(`New user registered: ${user.email}`)
        // You could send welcome email here
      }
    },
    async signOut({ session, token }) {
      console.log(`User signed out: ${session?.user?.email}`)
    },
  },
}
