'use client'

// components/auth/LoginForm.tsx — AeuxGlobal Design System Redesign
import { useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, Lock, AlertCircle, Leaf } from 'lucide-react'

interface FormState {
  email: string
  password: string
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') ?? '/dashboard'
  const urlError = searchParams.get('error')
  const isTimeout = searchParams.get('timeout') === 'admin'

  const [form, setForm] = useState<FormState>({ email: '', password: '' })
  const [error, setError] = useState<string | null>(
    isTimeout
      ? 'Security Lockout: Your administrative session timed out after 15 minutes of inactivity. Please re-authenticate to resume.'
      : urlError
  )
  const [isEmailLoading, setIsEmailLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const supabase = createClient()

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setError(null)
      setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    },
    []
  )

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.email || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    setIsEmailLoading(true)

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      })

      if (authError) {
        if (authError.message.includes('Invalid login credentials')) {
          setError('Incorrect email or password. Please try again.')
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Please confirm your email address before logging in.')
        } else {
          setError(authError.message)
        }
        return
      }

      router.push(redirectTo)
      router.refresh()
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsEmailLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError(null)
    setIsGoogleLoading(true)

    try {
      const { data, error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
          skipBrowserRedirect: true,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })

      if (authError) {
        setError(authError.message)
        setIsGoogleLoading(false)
        return
      }

      if (data?.url) {
        // Preflight check if provider is enabled to prevent raw 400 error page
        try {
          const res = await fetch(data.url, { method: 'HEAD', redirect: 'manual' })
          if (res.status === 400) {
            setError('Google sign-in is not enabled in your Supabase project. Please enter your password below to sign in with email.')
            setIsGoogleLoading(false)
            return
          }
        } catch {
          // Continue if CORS blocks HEAD check
        }

        // If rendered inside a sandboxed iframe or preview window, navigate top or open tab
        if (window.self !== window.top) {
          window.open(data.url, '_blank')
        } else {
          window.location.href = data.url
        }
      }
    } catch {
      setError('Failed to initiate Google login. Please try again.')
      setIsGoogleLoading(false)
    }
  }

  const isLoading = isEmailLoading || isGoogleLoading

  return (
    <Card className="w-full rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle">
      {/* Header */}
      <CardHeader className="space-y-1.5 pb-6 pt-8 px-8">
        <div className="mb-2 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C]">
            <Leaf className="h-5 w-5 fill-[#0A373C]" />
          </div>
          <span className="text-xs font-bold tracking-wider text-[#0A4144] uppercase">
            GrowthOS
          </span>
        </div>

        <CardTitle className="text-2xl font-extrabold tracking-tight text-[#172827]">
          Welcome back
        </CardTitle>
        <CardDescription className="text-xs font-medium text-[#7B8985]">
          Sign in to access your engineering dashboard and logs
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 px-8">
        {/* Error alert */}
        {error && (
          <Alert
            variant="destructive"
            className="rounded-xl border-[#B96B70]/30 bg-[#B96B70]/10 text-[#B96B70] text-xs font-semibold"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Google OAuth Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl border-[#E6EEEA] bg-white text-[#172827] hover:bg-[#F8FAF9] font-bold h-11 shadow-xs"
          onClick={handleGoogleLogin}
          disabled={isLoading}
        >
          {isGoogleLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <GoogleIcon className="mr-2 h-4 w-4" />
          )}
          Continue with Google
        </Button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#E6EEEA]" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-[#7B8985] font-semibold">or email sign-in</span>
          </div>
        </div>

        {/* Email / Password form */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-[#172827]">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8985]" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="email"
                className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-semibold text-[#172827]">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-bold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
                tabIndex={-1}
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8985]" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="current-password"
                className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] font-bold text-[#0A373C] shadow-btn-accent transition-all text-sm disabled:opacity-60"
          >
            {isEmailLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign In to GrowthOS'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center pb-8 px-8">
        <p className="text-xs text-[#7B8985] font-medium">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-bold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
          >
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}
