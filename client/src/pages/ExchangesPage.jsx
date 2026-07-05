// pages/ExchangesPage.jsx
// Shows all active exchanges for the logged-in user.

import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exchangesApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PageLoader, ErrorMessage, EmptyState } from '../components/ui/Feedback';
import { timeAgo } from '../lib/utils';

const STATUS_LABELS = {
  proposed:    { label: 'Awaiting response', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  accepted:    { label: 'Accepted',           color: 'bg-blue-50 text-blue-700 border-blue-200' },
  in_progress: { label: 'In progress',        color: 'bg-sage-50 text-sage-700 border-sage-200' },
  completed:   { label: 'Completed ✓',        color: 'bg-gray-50 text-gray-600 border-gray-200' },
};

export default function ExchangesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['my-exchanges'],
    queryFn:  exchangesApi.getMyList,
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }) => exchangesApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-exchanges'] }),
  });

  if (isLoading) return <PageLoader />;
  if (error)     return <div className="max-w-3xl mx-auto px-4 py-8"><ErrorMessage message={error.message} /></div>;

  const exchanges = data?.exchanges || [];
  const active    = exchanges.filter(e => e.status !== 'completed');
  const completed = exchanges.filter(e => e.status === 'completed');

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Exchanges</h1>
        <Link to="/discover" className="btn-secondary text-sm">
          Find more skills
        </Link>
      </div>

      {exchanges.length === 0 ? (
        <EmptyState
          icon="🤝"
          title="No exchanges yet"
          message="Browse the discover page and reach out to someone whose skill you need."
          action={<Link to="/discover" className="btn-primary inline-block mt-2">Browse skills</Link>}
        />
      ) : (
        <>
          {active.length > 0 && (
            <section className="mb-8">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Active</h2>
              <div className="space-y-3">
                {active.map((exchange) => (
                  <ExchangeCard
                    key={exchange.id}
                    exchange={exchange}
                    currentUserId={user.id}
                    onUpdateStatus={updateStatus}
                  />
                ))}
              </div>
            </section>
          )}

          {completed.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Completed</h2>
              <div className="space-y-3">
                {completed.map((exchange) => (
                  <ExchangeCard
                    key={exchange.id}
                    exchange={exchange}
                    currentUserId={user.id}
                    onUpdateStatus={updateStatus}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function ExchangeCard({ exchange, currentUserId, onUpdateStatus }) {
  const isInitiator = exchange.initiator_id === currentUserId;
  const otherUser   = isInitiator
    ? { name: exchange.responder_name, avatar: exchange.responder_avatar, id: exchange.responder_id }
    : { name: exchange.initiator_name, avatar: exchange.initiator_avatar, id: exchange.initiator_id };

  const statusInfo = STATUS_LABELS[exchange.status] || { label: exchange.status, color: 'bg-gray-100 text-gray-600' };

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-sage-200 flex items-center justify-center text-sage-700 font-semibold text-sm shrink-0">
            {otherUser.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <Link to={`/profile/${otherUser.id}`} className="font-medium text-gray-900 hover:text-sage-700 text-sm">
              {otherUser.name}
            </Link>
            <p className="text-xs text-gray-400">{timeAgo(exchange.initiated_at)}</p>
          </div>
        </div>

        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusInfo.color} shrink-0`}>
          {statusInfo.label}
        </span>
      </div>

      {/* What's being exchanged */}
      <div className="text-sm text-gray-600 mb-3">
        {exchange.offer_title && <p>📋 {exchange.offer_title}</p>}
        {exchange.agreed_terms && (
          <p className="text-gray-500 mt-1 italic">"{exchange.agreed_terms}"</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        {exchange.conversation_id && (
          <Link to={`/chat/${exchange.conversation_id}`} className="btn-secondary text-sm py-1.5 relative">
            💬 Chat
            {exchange.unread_count > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-clay-500 text-white rounded-full text-xs flex items-center justify-center">
                {exchange.unread_count}
              </span>
            )}
          </Link>
        )}

        {/* Status transition buttons */}
        {exchange.status === 'proposed' && !isInitiator && (
          <button
            onClick={() => onUpdateStatus({ id: exchange.id, status: 'accepted' })}
            className="btn-primary text-sm py-1.5"
          >
            Accept
          </button>
        )}
        {exchange.status === 'accepted' && (
          <button
            onClick={() => onUpdateStatus({ id: exchange.id, status: 'in_progress' })}
            className="btn-secondary text-sm py-1.5"
          >
            Mark in progress
          </button>
        )}
        {exchange.status === 'in_progress' && (
          <button
            onClick={() => onUpdateStatus({ id: exchange.id, status: 'completed' })}
            className="btn-accent text-sm py-1.5"
          >
            Mark complete
          </button>
        )}
      </div>
    </div>
  );
}