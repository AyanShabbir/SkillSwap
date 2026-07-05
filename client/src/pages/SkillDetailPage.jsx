// pages/SkillDetailPage.jsx

import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { skillsApi, exchangesApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PageLoader, ErrorMessage } from '../components/ui/Feedback';
import { timeAgo, availabilityLabels, reputationColors } from '../lib/utils';

export default function SkillDetailPage() {
  const { id }           = useParams();
  const { isAuthenticated, user } = useAuthStore();
  const navigate         = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['skill-offer', id],
    queryFn:  () => skillsApi.getOfferById(id),
  });

  const { mutate: proposeExchange, isPending } = useMutation({
    mutationFn: () => exchangesApi.propose({
      responderId: data.offer.user_id,
      offerId:     id,
    }),
    onSuccess: ({ conversationId }) => {
      navigate(`/chat/${conversationId}`);
    },
  });

  if (isLoading) return <PageLoader />;
  if (error) return <div className="max-w-2xl mx-auto px-4 py-8"><ErrorMessage message={error.message} /></div>;

  const { offer } = data;
  const isOwnOffer = user?.id === offer.user_id;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Category + breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <Link to="/discover" className="text-sm text-gray-400 hover:text-gray-600">
          ← Discover
        </Link>
        {offer.category_icon && (
          <span className="text-lg">{offer.category_icon}</span>
        )}
        {offer.category_name && (
          <span className="category-badge">{offer.category_name}</span>
        )}
      </div>

      <div className="card p-6 mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{offer.title}</h1>

        <div className="flex items-center gap-3 mb-4 text-sm text-gray-500">
          <span>{availabilityLabels[offer.availability_type]}</span>
          <span>·</span>
          <span>Posted {timeAgo(offer.created_at)}</span>
        </div>

        <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-5">
          {offer.description}
        </p>

        {offer.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {offer.tags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-sand-100 text-gray-600 border border-sand-200">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* CTA */}
        {!isOwnOffer && (
          isAuthenticated ? (
            <button
              onClick={() => proposeExchange()}
              disabled={isPending}
              className="btn-accent w-full py-3"
            >
              {isPending ? 'Setting up chat…' : '💬 Reach out about this skill'}
            </button>
          ) : (
            <Link to="/login" className="btn-primary block text-center py-3">
              Log in to connect with {offer.user_name}
            </Link>
          )
        )}
      </div>

      {/* Poster profile card */}
      <div className="card p-5 flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-sage-200 flex items-center justify-center text-sage-700 font-bold text-lg shrink-0">
          {offer.user_name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <Link
            to={`/profile/${offer.user_id}`}
            className="font-semibold text-gray-900 hover:text-sage-700 transition-colors"
          >
            {offer.user_name}
          </Link>

          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {offer.neighborhood && (
              <span className="text-sm text-gray-500">{offer.neighborhood}</span>
            )}
            {offer.reputation_label && (
              <span className={`reputation-badge border ${reputationColors(offer.reputation_label)}`}>
                {offer.reputation_label}
              </span>
            )}
            <span className="text-sm text-gray-400">
              {offer.exchange_count} exchange{offer.exchange_count !== 1 ? 's' : ''} completed
            </span>
          </div>

          {offer.user_bio && (
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">{offer.user_bio}</p>
          )}
        </div>
      </div>
    </div>
  );
}