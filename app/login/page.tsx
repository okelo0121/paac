"use client";

import Image from "next/image";
import { GitBranch } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-8">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Image src="/img/logo.png" alt="PAAC" width={96} height={34} priority />
          </div>

          {/* Heading */}
          <h1 className="text-lg font-semibold text-black text-center mb-1">
            Sign in to PAAC
          </h1>
          <p className="text-sm text-gray-500 text-center mb-8">
            Your organizational memory, always on.
          </p>

          {/* GitHub OAuth */}
          <button className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-md px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors mb-6">
            <GitBranch className="w-4 h-4" />
            Continue with GitHub
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400">or continue with email</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Email / Password form */}
          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                className="border border-gray-200 rounded-md px-3 py-2.5 text-sm text-black placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 transition"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-700" htmlFor="password">
                  Password
                </label>
                <a href="#" className="text-xs text-gray-400 hover:text-black transition-colors">
                  Forgot password?
                </a>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                className="border border-gray-200 rounded-md px-3 py-2.5 text-sm text-black placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 transition"
              />
            </div>

            <button
              type="submit"
              className="mt-1 w-full bg-black text-white text-sm font-medium py-2.5 rounded-md hover:bg-gray-800 transition-colors"
            >
              Sign In
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Don&apos;t have an account?{" "}
          <a href="#" className="text-black font-medium hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
