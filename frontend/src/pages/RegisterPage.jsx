import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('');
  const [roleError, setRoleError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation: role is mandatory
    if (!role) {
      setRoleError('Please select the role');
      toast.error('Please select the role');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        userName: name,
        userEmail: email,
        password,
        role,
      };

      const response = await axios.post('/userAuthentication/register', payload);

      // Store user info if auto-login is enabled (if token is returned)
      if (response.data.token) {
        const { token, userId, userName, role: userRole, permissions } = response.data;
        localStorage.setItem('token', token);
        if (userId) localStorage.setItem('userId', userId);
        if (userName) localStorage.setItem('username', userName);
        if (userRole) localStorage.setItem('userRole', userRole);
        if (permissions) localStorage.setItem('userPermissions', JSON.stringify(permissions));
        toast.success('Registration successful!');
        navigate('/dashboard');
      } else {
        toast.success('Registration successful! Please login.');
        navigate('/login', { state: { registered: true } });
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center auth-background">
      {/* Floating particles */}
      <div className="particles">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="particle" />
        ))}
      </div>

      {/* Glass card */}
      <div className="glass-card rounded-2xl p-10 w-full max-w-md relative z-10">
        <h2 className="text-3xl font-bold text-center text-white mb-8">
          Register
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name field */}
          <div className="relative">
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="glass-input w-full py-3 px-1 pr-10 text-white peer"
              placeholder=" "
            />
            <label
              htmlFor="name"
              className="absolute left-1 top-3 text-white/70 transition-all duration-300 pointer-events-none
                         peer-focus:-top-3 peer-focus:text-sm peer-focus:text-white/90
                         peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-sm"
            >
              Name
            </label>
            <span className="absolute right-2 top-3 text-white/70">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </span>
          </div>

          {/* Email field */}
          <div className="relative">
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="glass-input w-full py-3 px-1 pr-10 text-white peer"
              placeholder=" "
            />
            <label
              htmlFor="email"
              className="absolute left-1 top-3 text-white/70 transition-all duration-300 pointer-events-none
                         peer-focus:-top-3 peer-focus:text-sm peer-focus:text-white/90
                         peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-sm"
            >
              Email
            </label>
            <span className="absolute right-2 top-3 text-white/70">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
            </span>
          </div>

          {/* Password field */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="glass-input w-full py-3 px-1 pr-10 text-white peer"
              placeholder=" "
            />
            <label
              htmlFor="password"
              className="absolute left-1 top-3 text-white/70 transition-all duration-300 pointer-events-none
                         peer-focus:-top-3 peer-focus:text-sm peer-focus:text-white/90
                         peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-sm"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-3 text-white/70 hover:text-white focus:outline-none transition-colors"
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                  <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          </div>

          {/* Role field */}
          <div className="relative">
            <select
              id="role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (roleError) setRoleError('');
              }}
              className="glass-select w-full py-3 px-1 text-white/70 focus:text-white appearance-none cursor-pointer"
              aria-invalid={!!roleError}
            >
              <option value="">Select a role</option>
              <option value="ADMIN">Admin</option>
              <option value="DEVELOPER">Developer</option>
              <option value="MANAGER">Manager</option>
              <option value="TESTER">Tester</option>
              <option value="PRODUCTION">Production</option>
              <option value="SUPPORT">Support</option>
              <option value="NON_TECH">Non-Tech</option>
              <option value="DEVOPS">DevOps</option>
            </select>
            <span className="absolute right-2 top-3 text-white/70 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </span>
            {roleError ? (
              <p className="mt-1 text-sm text-red-300">{roleError}</p>
            ) : null}
          </div>

          {/* Register button */}
          <button
            type="submit"
            disabled={loading}
            className="auth-btn w-full py-3 rounded-full text-lg mt-4"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        {/* Login link */}
        <p className="mt-6 text-center text-white/80">
          Already have an account?{' '}
          <a href="/login" className="text-white font-semibold hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;

