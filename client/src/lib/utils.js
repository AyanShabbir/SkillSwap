// lib/utils.js
// Small utility functions used across the app.

// Format a date as a human-friendly relative string: "just now", "3 hours ago", "May 2"
export function timeAgo(dateString) {
  const date = new Date(dateString);
  const now  = new Date();
  const diffSeconds = Math.floor((now - date) / 1000);

  if (diffSeconds < 60)  return 'just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Format a distance: "0.8 miles" or "< 1 mile"
export function formatDistance(miles) {
  if (miles === null || miles === undefined) return null;
  if (miles < 0.1) return '< 0.1 miles';
  if (miles < 1) return `${miles} miles`;
  return `${miles} mi`;
}

// Get reputation label color classes for the badge
export function reputationColors(label) {
  const map = {
    'Community Pillar': 'bg-clay-100 text-clay-800 border-clay-200',
    'Trusted':          'bg-sage-100 text-sage-800 border-sage-200',
    'Established':      'bg-blue-50 text-blue-700 border-blue-200',
    'New Member':       'bg-gray-100 text-gray-600 border-gray-200',
  };
  return map[label] || map['New Member'];
}

// Truncate a string to a max length, adding ellipsis
export function truncate(str, maxLength) {
  if (!str || str.length <= maxLength) return str;
  return str.slice(0, maxLength).trimEnd() + '…';
}

// Parse API error into a human message
export function getErrorMessage(error) {
  return error?.message || 'Something went wrong. Please try again.';
}

// Availability type labels
export const availabilityLabels = {
  local:  'In person',
  remote: 'Remote / online',
  both:   'Flexible',
};