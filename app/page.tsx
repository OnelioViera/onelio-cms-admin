// app/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { authAPI, initializeApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken, setError, user, token } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setLocalError] = useState('');

  // If already logged in, redirect to dashboard
  if (user && token) {
    router.push('/dashboard');
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLocalError('');

    try {
      const response = await authAPI.login(email, password);
      const { data } = response.data;

      setUser(data.user);
      setToken(data.token);
      initializeApiClient();

      router.push('/dashboard');
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Login failed';
      setLocalError(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100">
      <Card className="w-full max-w-md shadow-lg border-amber-200">
        <CardHeader className="space-y-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
          <CardTitle className="text-3xl font-bold text-amber-900">Onelio CMS</CardTitle>
          <CardDescription className="text-amber-700">Sign in to your account to manage content</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-300 rounded-md text-sm text-red-900 font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-amber-900">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="admin@onelio-cms.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-semibold text-amber-900">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg text-sm">
            <p className="font-bold text-amber-900 mb-2">Demo Credentials:</p>
            <p className="text-amber-900"><span className="font-semibold">Email:</span> admin@onelio-cms.com</p>
            <p className="text-amber-900"><span className="font-semibold">Password:</span> Test123456</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

