// pages/RegisterPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { getErrorMessage } from '../lib/utils';

export default function RegisterPage() {
  const [form, setForm]   = useState({ displayName: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { setAuth } = useAuthStore();
  const navigate    = useNavigate();

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register(form);
      setAuth(data);
      navigate('/discover');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <div className="text-4xl mb-2">🤝</div>
        <h1 className="text-2xl font-bold text-gray-900">Join SkillSwap</h1>
        <p className="text-gray-500 text-sm mt-1">Start trading skills with your community</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Display name
          </label>
          <input
            type="text"
            value={form.displayName}
            onChange={(e) => updateField('displayName', e.target.value)}
            className="input"
            placeholder="How you'll appear to neighbors"
            required
            autoComplete="name"
          />
          <p className="text-xs text-gray-400 mt-1">
            First name + last initial works well (e.g. "Marcus R.")
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className="input"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            className="input"
            placeholder="At least 8 characters"
            required
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating your account…' : 'Create account'}
        </button>

        <p className="text-xs text-gray-400 text-center leading-relaxed">
          By joining, you agree to be a good neighbor. No spam, no scams.
        </p>
      </form>

      <p className="text-center text-sm text-gray-500 mt-4">
        Already have an account?{' '}
        <Link to="/login" className="text-sage-600 font-medium hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}