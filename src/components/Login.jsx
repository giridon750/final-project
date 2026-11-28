import React from 'react';
import { Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-purple-100">
        <h2 className="text-4xl font-extrabold text-gray-900 mb-2 text-center tracking-tight">Welcome Back</h2>
        <p className="text-gray-500 text-center mb-8">Please enter your details to continue</p>
        
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-purple-400" size={18} />
              <input 
                type="email" 
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-purple-400" size={18} />
              <input 
                type="password" 
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-2">
            <label className="flex items-center text-sm text-gray-600 cursor-pointer">
              <input type="checkbox" className="mr-2 accent-purple-600 w-4 h-4 rounded border-gray-300" />
              Remember me
            </label>
            <a href="#" className="text-sm text-purple-600 font-semibold hover:text-purple-700 transition">Forgot password?</a>
          </div>

          <button className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-purple-700 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-purple-500/30">
            Sign In <ArrowRight size={20} />
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          Don't have an account? <a href="#" className="text-purple-600 font-bold hover:text-purple-700 transition underline decoration-2 underline-offset-4">Sign up</a>
        </p>
      </div>
    </div>
  );
};

export default Login;

