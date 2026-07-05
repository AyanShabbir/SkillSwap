// components/ui/SkillCard.jsx

import { Link } from 'react-router-dom';
import { timeAgo, formatDistance, truncate, availabilityLabels } from '../../lib/utils';

export default function SkillCard({ skill, type = 'offer', showDistance = false }) {
  const isOffer = type === 'offer';

  return (
    <Link
      to={isOffer ? `/skills/${skill.id}` : `/requests/${skill.id}`}
      className="skill-row group block"
    >
      <div className="flex items-start gap-4 w-full">
        {/* Distance col — only shown when location is available */}
        {showDistance && (
          <div className="shrink-0 w-20 pt-0.5 text-right hidden sm:block">
            {skill.distance_miles !== null && skill.distance_miles !== undefined
              ? <span className="text-xs text-stone-400">{formatDistance(skill.distance_miles)}</span>
              : <span className="text-xs text-stone-300">—</span>
            }
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`type-tag ${isOffer ? 'type-tag--offer' : 'type-tag--request'}`}>
              {isOffer ? 'Offering' : 'Needed'}
            </span>
            {skill.category_name && (
              <span className="text-xs text-stone-400">{skill.category_name}</span>
            )}
          </div>

          <h3 className="font-medium text-stone-900 leading-snug group-hover:text-amber-700 transition-colors">
            {skill.title}
          </h3>

          <p className="text-sm text-stone-500 mt-0.5 leading-relaxed">
            {truncate(skill.description, 100)}
          </p>

          {!isOffer && skill.offering_in_exchange && (
            <p className="text-xs text-stone-500 mt-1">
              <span className="font-medium">Offering:</span> {truncate(skill.offering_in_exchange, 70)}
            </p>
          )}
        </div>

        {/* Right meta */}
        <div className="shrink-0 text-right hidden sm:block pt-0.5 min-w-[7rem]">
          <p className="text-sm text-stone-700">{skill.user_name}</p>
          {(skill.neighborhood || skill.city) && (
            <p className="text-xs text-stone-400">{skill.neighborhood || skill.city}</p>
          )}
          <p className="text-xs text-stone-400 mt-1">{timeAgo(skill.created_at)}</p>
          {isOffer && skill.availability_type && (
            <p className="text-xs text-stone-400">{availabilityLabels[skill.availability_type]}</p>
          )}
        </div>
      </div>
    </Link>
  );
}