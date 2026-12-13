'use client'

import type { User } from '@/payload-types'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

// eslint-disable-next-line no-unused-vars
type ResetPassword = (args: {
  password: string
  passwordConfirm: string
  token: string
}) => Promise<void>

type ForgotPassword = (args: { email: string }) => Promise<void> // eslint-disable-line no-unused-vars

type Create = (args: { email: string; password: string; passwordConfirm: string }) => Promise<void> // eslint-disable-line no-unused-vars

type Login = (args: { email: string; password: string }) => Promise<User> // eslint-disable-line no-unused-vars

type Logout = () => Promise<void>

type AuthContext = {
  create: Create
  forgotPassword: ForgotPassword
  login: Login
  logout: Logout
  resetPassword: ResetPassword
  setUser: (user: User | null) => void // eslint-disable-line no-unused-vars
  status: 'loggedIn' | 'loggedOut' | undefined
  user?: User | null
}

const Context = createContext({} as AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()

  // used to track the single event of logging in or logging out
  // useful for `useEffect` hooks that should only run once
  const [status, setStatus] = useState<'loggedIn' | 'loggedOut' | undefined>()
  const create = useCallback<Create>(async (args) => {
    const res = await fetch('/api/users', {
      body: JSON.stringify({
        email: args.email,
        password: args.password,
        passwordConfirm: args.passwordConfirm,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => null)

    if (res.ok) {
      if (data?.errors?.length) throw new Error(data.errors[0].message)
      const createdUser = data?.doc ?? data?.user ?? null
      setUser(createdUser)
      setStatus(createdUser ? 'loggedIn' : undefined)
      return
    }

    throw new Error(
      data?.errors?.[0]?.message || data?.message || 'There was an error creating the account.',
    )
  }, [])

  const login = useCallback<Login>(async (args) => {
    const res = await fetch('/api/users/login', {
      body: JSON.stringify({
        email: args.email,
        password: args.password,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => null)

    if (res.ok) {
      if (data?.errors?.length) throw new Error(data.errors[0].message)
      setUser(data?.user)
      setStatus('loggedIn')
      try {
        window.localStorage.setItem('the9gifts_auth_sync', String(Date.now()))
      } catch {
        // ignore storage errors
      }
      return data?.user
    }

    throw new Error(
      data?.errors?.[0]?.message || data?.message || 'The email or password provided is incorrect.',
    )
  }, [])

  const logout = useCallback<Logout>(async () => {
    try {
      await fetch('/api/auth/logout', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })
    } finally {
      setUser(null)
      setStatus('loggedOut')
      try {
        window.localStorage.setItem('the9gifts_auth_sync', String(Date.now()))
      } catch {
        // ignore storage errors
      }
    }
  }, [])

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/users/me', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          method: 'GET',
        })

        if (res.ok) {
          const { user: meUser } = await res.json()
          setUser(meUser || null)
          setStatus(meUser ? 'loggedIn' : 'loggedOut')
        } else {
          setUser(null)
          setStatus('loggedOut')
        }
      } catch {
        setUser(null)
        setStatus('loggedOut')
      }
    }

    void fetchMe()

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchMe()
      }
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'the9gifts_auth_sync') {
        void fetchMe()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const forgotPassword = useCallback<ForgotPassword>(async (args) => {
    const res = await fetch('/api/users/forgot-password', {
      body: JSON.stringify({
        email: args.email,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => null)

    if (res.ok) {
      if (data?.errors?.length) throw new Error(data.errors[0].message)
      return
    }

    throw new Error(
      data?.errors?.[0]?.message ||
        data?.message ||
        'There was a problem while attempting to send a password reset email.',
    )
  }, [])

  const resetPassword = useCallback<ResetPassword>(async (args) => {
    const res = await fetch('/api/users/reset-password', {
      body: JSON.stringify({
        password: args.password,
        passwordConfirm: args.passwordConfirm,
        token: args.token,
      }),
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    })

    const data = await res.json().catch(() => null)

    if (res.ok) {
      if (data?.errors?.length) throw new Error(data.errors[0].message)
      const resetUser = data?.user ?? null
      setUser(resetUser)
      setStatus(resetUser ? 'loggedIn' : undefined)
      return
    }

    throw new Error(
      data?.errors?.[0]?.message || data?.message || 'There was an error resetting your password.',
    )
  }, [])

  return (
    <Context.Provider
      value={{
        create,
        forgotPassword,
        login,
        logout,
        resetPassword,
        setUser,
        status,
        user,
      }}
    >
      {children}
    </Context.Provider>
  )
}

type UseAuth<T = User> = () => AuthContext // eslint-disable-line no-unused-vars

export const useAuth: UseAuth = () => useContext(Context)
