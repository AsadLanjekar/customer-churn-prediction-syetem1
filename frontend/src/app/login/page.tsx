"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ShaderBackground from "@/components/ShaderBackground";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API authentication call
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem("isLoggedIn", "true");
      router.push("/");
    }, 1500);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden p-4 md:p-10 font-body selection:bg-primary-container selection:text-on-primary-container">
      {/* Animated WebGL Shader Background */}
      <ShaderBackground />

      {/* Ambient Glow Effect behind card */}
      <div className="absolute w-[600px] h-[600px] bg-secondary-container/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Auth Card (Glow Edition) */}
      <div className="relative w-full max-w-[440px] new-card p-8 md:p-10 z-10 border border-white/10 shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-headline text-4xl font-bold text-white tracking-tight mb-2">ChurnAI</h1>
          <p className="font-body text-sm text-[#bec4cf] opacity-80 uppercase tracking-wider">Enterprise Suite</p>
        </div>

        {/* Login Form */}
        <form className="flex flex-col gap-6" onSubmit={handleLogin}>
          {/* Email Input */}
          <div className="relative w-full">
            <input
              type="email"
              id="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="peer w-full h-14 rounded-lg bg-black/40 border border-[#bec4cf]/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 px-4 pt-5 pb-1 text-white placeholder-transparent transition-all outline-none font-body text-sm"
              placeholder="name@company.com"
            />
            <label
              htmlFor="email"
              className="absolute left-4 top-4 text-[#bec4cf]/70 font-body text-sm pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:font-medium peer-focus:text-indigo-300 peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[11px] peer-[&:not(:placeholder-shown)]:text-indigo-300"
            >
              Email address
            </label>
          </div>

          {/* Password Input */}
          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="peer w-full h-14 rounded-lg bg-black/40 border border-[#bec4cf]/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 pl-4 pr-12 pt-5 pb-1 text-white placeholder-transparent transition-all outline-none font-body text-sm"
              placeholder="••••••••"
            />
            <label
              htmlFor="password"
              className="absolute left-4 top-4 text-[#bec4cf]/70 font-body text-sm pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:font-medium peer-focus:text-indigo-300 peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[11px] peer-[&:not(:placeholder-shown)]:text-indigo-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#bec4cf]/70 hover:text-white transition-colors flex items-center justify-center focus:outline-none rounded-full focus:bg-white/10"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>

          {/* Options Row */}
          <div className="flex items-center justify-between w-full">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="peer appearance-none w-5 h-5 border-2 border-[#bec4cf]/30 rounded bg-black/20 checked:bg-indigo-600 checked:border-indigo-600 focus:ring-2 focus:ring-indigo-500/40 cursor-pointer transition-all"
                />
                <span className="material-symbols-outlined absolute text-white opacity-0 peer-checked:opacity-100 text-[14px] pointer-events-none transition-opacity font-bold">
                  check
                </span>
              </div>
              <span className="font-body text-sm text-[#bec4cf] group-hover:text-white transition-colors select-none">
                Remember me
              </span>
            </label>
            <a href="#" className="font-body text-sm text-[#8c82ff] hover:text-white transition-colors font-medium">
              Forgot password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="relative w-full h-14 mt-2 bg-gradient-to-r from-primary to-secondary rounded-lg text-white font-semibold text-sm flex items-center justify-center gap-2 overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] glow-btn disabled:opacity-85 disabled:pointer-events-none cursor-pointer"
          >
            {isLoading ? (
              <>
                <span>Authenticating...</span>
                <span className="material-symbols-outlined text-[20px] spinner">progress_activity</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                  arrow_forward
                </span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-8">
          <div className="h-px bg-white/10 flex-1" />
          <span className="font-body text-xs text-[#bec4cf]/50 uppercase tracking-wider">Or continue with</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        {/* Social Logins */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            className="flex items-center justify-center gap-3 h-12 rounded-lg bg-black/20 border border-white/10 hover:bg-white/10 transition-colors font-medium text-sm text-white cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Google
          </button>
          <button
            type="button"
            className="flex items-center justify-center gap-3 h-12 rounded-lg bg-black/20 border border-white/10 hover:bg-white/10 transition-colors font-medium text-sm text-white cursor-pointer"
          >
            <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg>
            GitHub
          </button>
        </div>

        {/* Footer info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-[#bec4cf]">
            Don't have an account?
            <a href="#" className="text-[#8c82ff] hover:text-white font-medium transition-colors ml-1">
              Request Access
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
