// pages/PostSkillPage.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { skillsApi } from '../services/api';
import { getErrorMessage } from '../lib/utils';

const TABS = [
  { key: 'offer',   label: '🟢 I can offer this', desc: 'Something you know how to do or teach' },
  { key: 'request', label: '🟠 I need this help',  desc: 'Something you\'re looking for from your community' },
];

export default function PostSkillPage() {
  const navigate = useNavigate();
  const [type, setType] = useState('offer');
  const [form, setForm] = useState({
    title: '', description: '', categoryId: '', tags: '',
    availabilityType: 'both', offeringInExchange: '',
  });
  const [error, setError] = useState(null);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn:  skillsApi.getCategories,
    staleTime: Infinity,
  });

  const { mutate: submit, isPending } = useMutation({
    mutationFn: () => {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      if (type === 'offer') {
        return skillsApi.createOffer({
          title:            form.title,
          description:      form.description,
          categoryId:       form.categoryId || undefined,
          tags,
          availabilityType: form.availabilityType,
        });
      } else {
        return skillsApi.createRequest({
          title:              form.title,
          description:        form.description,
          categoryId:         form.categoryId || undefined,
          tags,
          offeringInExchange: form.offeringInExchange,
        });
      }
    },
    onSuccess: (data) => {
      if (type === 'offer') navigate(`/skills/${data.offer.id}`);
      else navigate('/discover');
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function updateField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    submit();
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Post a skill</h1>
      <p className="text-gray-500 text-sm mb-6">
        Tell your community what you can offer, or what you're looking for.
      </p>

      {/* Type toggle */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setType(tab.key)}
            className={`card p-3 text-left transition-all ${
              type === tab.key
                ? 'border-sage-400 bg-sage-50 shadow-sm'
                : 'hover:border-sand-300'
            }`}
          >
            <div className="text-sm font-medium text-gray-900">{tab.label}</div>
            <div className="text-xs text-gray-500 mt-0.5">{tab.desc}</div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {type === 'offer' ? 'What can you do or teach?' : 'What do you need help with?'}
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="input"
            placeholder={type === 'offer'
              ? 'e.g. Basic car maintenance & oil changes'
              : 'e.g. Need help fixing a leaking faucet'}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tell people more about it
          </label>
          <textarea
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            className="input min-h-28 resize-y"
            placeholder={type === 'offer'
              ? 'What will you actually do? What experience or tools do you have? Any limitations?'
              : 'What exactly do you need? Any context about your situation that would help?'}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={form.categoryId}
            onChange={(e) => updateField('categoryId', e.target.value)}
            className="input"
          >
            <option value="">Select a category (optional)</option>
            {categoriesData?.categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
            ))}
          </select>
        </div>

        {type === 'offer' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
            <select
              value={form.availabilityType}
              onChange={(e) => updateField('availabilityType', e.target.value)}
              className="input"
            >
              <option value="both">Flexible — in person or remote</option>
              <option value="local">In person only</option>
              <option value="remote">Remote / online only</option>
            </select>
          </div>
        )}

        {type === 'request' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              What are you offering in return? <span className="text-gray-400 font-normal">(optional but recommended)</span>
            </label>
            <input
              type="text"
              value={form.offeringInExchange}
              onChange={(e) => updateField('offeringInExchange', e.target.value)}
              className="input"
              placeholder="e.g. Cooking lessons, Spanish tutoring, or I can help with web stuff"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags <span className="text-gray-400 font-normal">(comma separated)</span>
          </label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => updateField('tags', e.target.value)}
            className="input"
            placeholder="e.g. oil change, tire rotation, honda"
          />
        </div>

        <button type="submit" disabled={isPending} className="btn-primary w-full py-2.5">
          {isPending ? 'Posting…' : `Post ${type === 'offer' ? 'skill offer' : 'request'}`}
        </button>
      </form>
    </div>
  );
}