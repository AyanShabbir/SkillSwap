// pages/DiscoverPage.jsx

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { skillsApi } from '../services/api';
import { useLocationStore } from '../store/locationStore';
import SkillCard from '../components/ui/SkillCard';
import { PageLoader, ErrorMessage, EmptyState } from '../components/ui/Feedback';

export default function DiscoverPage() {
  const { longitude, latitude, permissionState, neighborhood, city, requestLocation } = useLocationStore();
  const [activeTab, setActiveTab]   = useState('offers');
  const [searchText, setSearchText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [radius, setRadius]         = useState(15);

  const hasLocation = longitude !== null && latitude !== null;

  // Build params — omit location entirely if we don't have it
  // Backend will fall back to recency-sorted results
  const queryParams = {
    ...(hasLocation ? { longitude, latitude, radius } : {}),
    ...(searchText  ? { q: searchText }        : {}),
    ...(categoryId  ? { category: categoryId } : {}),
  };

  const { data: offersData, isLoading: offersLoading, error: offersError } = useQuery({
    queryKey: ['skill-offers', queryParams],
    queryFn:  () => skillsApi.getOffersNear(queryParams),
    enabled:  activeTab === 'offers',
  });

  const { data: requestsData, isLoading: requestsLoading, error: requestsError } = useQuery({
    queryKey: ['skill-requests', queryParams],
    queryFn:  () => skillsApi.getRequestsNear(queryParams),
    enabled:  activeTab === 'requests',
  });

  const { data: categoriesData } = useQuery({
    queryKey:  ['categories'],
    queryFn:   skillsApi.getCategories,
    staleTime: Infinity,
  });

  const isLoading = activeTab === 'offers' ? offersLoading  : requestsLoading;
  const error     = activeTab === 'offers' ? offersError    : requestsError;
  const items     = activeTab === 'offers'
    ? (offersData?.offers    || [])
    : (requestsData?.requests || []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-end justify-between mb-6 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-3xl text-stone-900">Discover</h1>
          <p className="text-sm text-stone-400 mt-0.5">
            {hasLocation
              ? `Within ${radius} miles of ${neighborhood || city || 'your location'}`
              : 'Showing all recent listings'}
          </p>
        </div>
        <Link to="/post" className="btn-primary">Post a skill</Link>
      </div>

      {/* Location nudge — non-blocking, just a soft banner */}
      {!hasLocation && permissionState !== 'denied' && (
        <div className="flex items-center justify-between border border-stone-200 bg-stone-50 px-4 py-3 mb-5 text-sm">
          <p className="text-stone-600">
            Share your location to see skills sorted by distance.
          </p>
          <button
            onClick={requestLocation}
            className="text-amber-700 font-medium hover:underline shrink-0 ml-4"
          >
            Enable location
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search skills…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="input flex-1 min-w-48"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="input w-44"
        >
          <option value="">All categories</option>
          {categoriesData?.categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {hasLocation && (
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="input w-32"
          >
            <option value={5}>5 miles</option>
            <option value={10}>10 miles</option>
            <option value={15}>15 miles</option>
            <option value={25}>25 miles</option>
            <option value={50}>50 miles</option>
          </select>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-stone-200 mb-0">
        {[
          { key: 'offers',   label: 'Skill offers',   count: offersData?.count },
          { key: 'requests', label: 'Skill requests',  count: requestsData?.count },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-sm pb-3 font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-2 text-stone-400 font-normal">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Column headers */}
      <div className="hidden sm:flex items-center gap-4 px-2 py-2 text-xs font-semibold uppercase tracking-widest text-stone-400 border-b border-stone-200">
        {hasLocation && <div className="w-20 text-right shrink-0">Distance</div>}
        <div className="flex-1">Listing</div>
        <div className="w-32 text-right shrink-0">Posted by</div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="py-16"><PageLoader /></div>
      ) : error ? (
        <div className="py-8"><ErrorMessage message={error.message} /></div>
      ) : items.length === 0 ? (
        <EmptyState
          title={`No ${activeTab === 'offers' ? 'skill offers' : 'requests'} found`}
          message={searchText ? 'Try a different search term.' : 'Be the first to post in your area.'}
          action={<Link to="/post" className="btn-primary inline-block mt-4">Post a skill</Link>}
        />
      ) : (
        <div>
          {items.map((item) => (
            <SkillCard
              key={item.id}
              skill={item}
              type={activeTab === 'offers' ? 'offer' : 'request'}
              showDistance={hasLocation}
            />
          ))}
        </div>
      )}
    </div>
  );
}