// components/ui/EmptyState.jsx
export function EmptyState({ icon = '🔍', title, message, action }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="text-5xl mb-3">{icon}</div>
      <h3 className="font-semibold text-gray-800 text-lg mb-1">{title}</h3>
      {message && <p className="text-gray-500 text-sm mb-4">{message}</p>}
      {action}
    </div>
  );
}

// components/ui/LoadingSpinner.jsx
export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div
      className={`${sizes[size]} border-2 border-sage-200 border-t-sage-600 rounded-full animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-64">
      <LoadingSpinner size="lg" />
    </div>
  );
}

// components/ui/ErrorMessage.jsx
export function ErrorMessage({ message, retry }) {
  return (
    <div className="card p-4 border-red-200 bg-red-50 text-red-700 text-sm flex items-start gap-2">
      <span>⚠️</span>
      <div>
        <p>{message || 'Something went wrong.'}</p>
        {retry && (
          <button onClick={retry} className="underline mt-1 hover:no-underline">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}