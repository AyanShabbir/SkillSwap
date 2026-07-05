// pages/ProfilePage.jsx

import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PageLoader, ErrorMessage, EmptyState } from '../components/ui/Feedback';
import { timeAgo, reputationColors, availabilityLabels } from '../lib/utils';

function StarRating({ rating }) {
  return (
    <span className="text-yellow-400 text-sm" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuthStore();
  const isOwnProfile = currentUser?.id === id;

  const { data, isLoading, error } = useQuery({
    queryKey: ['profile', id],
    queryFn:  () => usersApi.getProfile(id),
  });

  if (isLoading) return <PageLoader />;
  if (error)     return <div className="max-w-2xl mx-auto px-4 py-8"><ErrorMessage message={error.message} /></div>;

  const { profile, offers, reviews } = data;

  const reputationLabel = profile.reputation_label || 'New Member';
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="card p-6 mb-5">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-sage-200 flex items-center justify-center text-sage-700 font-bold text-2xl shrink-0">
            {profile.display_name?.[0]?.toUpperCase()}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{profile.display_name}</h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className={`reputation-badge border ${reputationColors(reputationLabel)}`}>
                    {reputationLabel}
                  </span>
                  {profile.neighborhood && (
                    <span className="text-sm text-gray-500">📍 {profile.neighborhood}{profile.city ? `, ${profile.city}` : ''}</span>
                  )}
                </div>
              </div>

              {isOwnProfile && (
                <Link to="/settings" className="btn-secondary text-sm py-1.5">
                  Edit profile
                </Link>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-5 mt-3 text-sm">
              <div>
                <span className="font-semibold text-gray-900">{profile.exchange_count}</span>
                <span className="text-gray-500 ml-1">exchanges</span>
              </div>
              {avgRating && (
                <div className="flex items-center gap-1">
                  <StarRating rating={Math.round(avgRating)} />
                  <span className="text-gray-500">{avgRating} avg ({reviews.length} reviews)</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">Member since {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>

            {profile.bio && (
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">{profile.bio}</p>
            )}
          </div>
        </div>
      </div>

      {/* Skill offers */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Skills offered ({offers.length})
        </h2>

        {offers.length === 0 ? (
          <EmptyState
            icon="🌱"
            title="No skills posted yet"
            message={isOwnProfile ? "Post your first skill offer to get started." : undefined}
            action={isOwnProfile ? <Link to="/post" className="btn-primary inline-block mt-2">Post a skill</Link> : undefined}
          />
        ) : (
          <div className="space-y-3">
            {offers.map((offer) => (
              <Link
                key={offer.id}
                to={`/skills/${offer.id}`}
                className="card block p-4 hover:border-sage-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      {offer.category_icon && <span>{offer.category_icon}</span>}
                      {offer.category_name && <span className="category-badge">{offer.category_name}</span>}
                    </div>
                    <h3 className="font-medium text-gray-900">{offer.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{availabilityLabels[offer.availability_type]}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo(offer.created_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Reviews ({reviews.length})
          </h2>
          <div className="space-y-3">
            {reviews.map((review) => (
              <div key={review.id} className="card p-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-sand-200 flex items-center justify-center text-xs font-medium text-gray-600">
                      {review.reviewer_name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{review.reviewer_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating rating={review.rating} />
                    <span className="text-xs text-gray-400">{timeAgo(review.created_at)}</span>
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}