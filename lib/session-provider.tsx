"use client"

import { useEffect } from "react"
import { SessionProvider, useSession } from "next-auth/react"
import { setUserIdForStorage, clearUserStorage } from "./store"

function UserStorageSync() {
  const { data: session } = useSession()

  useEffect(() => {
    if (session?.user?.id) {
      setUserIdForStorage(session.user.id)
    } else {
      clearUserStorage()
    }
  }, [session])

  return null
}

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <UserStorageSync />
      {children}
    </SessionProvider>
  )
}

