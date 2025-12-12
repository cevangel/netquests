import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { authConfig } from "./auth.config"
import { z } from "zod"
import bcrypt from "bcryptjs"

// In-memory user store (replace with database in production)
// Format: { email: string, password: string (hashed), name: string, id: string }
const users: Array<{ email: string; password: string; name: string; id: string }> = []

// Helper to find or create user
async function getUser(email: string) {
  return users.find((user) => user.email === email)
}

async function createUser(email: string, password: string, name: string) {
  const hashedPassword = await bcrypt.hash(password, 10)
  const user = {
    id: Date.now().toString(),
    email,
    password: hashedPassword,
    name,
  }
  users.push(user)
  return user
}

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials)

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data
          const user = await getUser(email)

          if (!user) {
            // Auto-create user on first login (for demo purposes)
            // In production, you'd want a separate signup flow
            const newUser = await createUser(email, password, email.split("@")[0])
            return {
              id: newUser.id,
              email: newUser.email,
              name: newUser.name,
            }
          }

          const passwordsMatch = await bcrypt.compare(password, user.password)

          if (passwordsMatch) {
            return {
              id: user.id,
              email: user.email,
              name: user.name,
            }
          }
        }

        return null
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
      }
      return session
    },
  },
})

