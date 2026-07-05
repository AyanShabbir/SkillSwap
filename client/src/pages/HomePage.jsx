import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { skillsApi } from '../services/api';
import { timeAgo } from '../lib/utils';
import { useEffect, useState } from 'react';

function useLiveListings() {
  const { data: offersData }   = useQuery({ queryKey: ['home-offers'],   queryFn: () => skillsApi.getOffersNear({}) });
  const { data: requestsData } = useQuery({ queryKey: ['home-requests'], queryFn: () => skillsApi.getRequestsNear({}) });

  const offers   = (offersData?.offers   || []).map(o => ({ ...o, _type: 'offer' }));
  const requests = (requestsData?.requests || []).map(r => ({ ...r, _type: 'request' }));

  return [...offers, ...requests]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 8);
}

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();
  const listings = useLiveListings();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}
    >

      {/* ── HERO ── */}
      <section style={{ borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '0 32px' }}>

          {/* Eyebrow */}
          <p style={{
            fontFamily:    'Inter, sans-serif',
            fontSize:      11,
            fontWeight:    600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color:         '#999',
            paddingTop:    56,
            marginBottom:  40,
          }}>
            Hyperlocal skill exchange
          </p>

          {/* Headline + aside */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 64, paddingBottom: 72 }}>

            {/* Left — headline */}
            <div style={{ flex: '1 1 0' }}>
              {/* Brass rule above headline */}
              <div style={{ width: 40, height: 2, background: '#B8860B', marginBottom: 24 }} />

              <h1 style={{
                fontFamily:  '"Playfair Display", Georgia, serif',
                fontSize:    'clamp(3rem, 6vw, 5.5rem)',
                fontWeight:  400,
                lineHeight:  1.05,
                color:       '#0A0A0A',
                margin:      0,
                letterSpacing: '-0.01em',
              }}>
                Trade what<br />
                you know<br />
                <span style={{ fontStyle: 'italic', color: '#555' }}>for what you need.</span>
              </h1>

              <p style={{
                fontFamily:  'Inter, sans-serif',
                fontSize:    16,
                fontWeight:  400,
                color:       '#777',
                lineHeight:  1.7,
                marginTop:   28,
                maxWidth:    420,
              }}>
                A mechanic and a cooking teacher shouldn't have to stay strangers
                because neither can afford to pay the other. No money changes hands here.
              </p>

              <div style={{ display: 'flex', gap: 12, marginTop: 36, flexWrap: 'wrap' }}>
                <Link to="/discover" style={{
                  display:         'inline-block',
                  background:      '#0A0A0A',
                  color:           '#fff',
                  fontFamily:      'Inter, sans-serif',
                  fontSize:        14,
                  fontWeight:      500,
                  padding:         '12px 24px',
                  textDecoration:  'none',
                  letterSpacing:   '0.01em',
                  transition:      'background 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#333'}
                  onMouseLeave={e => e.currentTarget.style.background = '#0A0A0A'}
                >
                  Browse skills
                </Link>
                {!isAuthenticated && (
                  <Link to="/register" style={{
                    display:        'inline-block',
                    background:     'transparent',
                    color:          '#555',
                    fontFamily:     'Inter, sans-serif',
                    fontSize:       14,
                    fontWeight:     400,
                    padding:        '12px 24px',
                    textDecoration: 'none',
                    border:         '1px solid #ddd',
                    transition:     'border-color 0.15s, color 0.15s',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#999'; e.currentTarget.style.color = '#0A0A0A'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#ddd'; e.currentTarget.style.color = '#555'; }}
                  >
                    Join free
                  </Link>
                )}
              </div>
            </div>

            {/* Right — live listings */}
            <div style={{ width: 320, flexShrink: 0, paddingTop: 4 }}>
              <p style={{
                fontFamily:    'Inter, sans-serif',
                fontSize:      10,
                fontWeight:    600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color:         '#bbb',
                marginBottom:  20,
              }}>
                Live in the community
              </p>

              {listings.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[120, 90, 110, 80, 100].map((w, i) => (
                    <div key={i} style={{ height: 44, background: '#f5f5f5', borderRadius: 2 }} />
                  ))}
                </div>
              ) : (
                listings.map((item, i) => (
                  <Link
                    key={item.id}
                    to={item._type === 'offer' ? `/skills/${item.id}` : `/requests/${item.id}`}
                    style={{
                      display:        'block',
                      padding:        '12px 0',
                      borderBottom:   '1px solid #f0f0f0',
                      textDecoration: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{
                        fontFamily:    'Inter, sans-serif',
                        fontSize:      9,
                        fontWeight:    600,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color:         item._type === 'offer' ? '#B8860B' : '#999',
                        flexShrink:    0,
                        width:         36,
                      }}>
                        {item._type === 'offer' ? 'Offer' : 'Need'}
                      </span>
                      <span style={{
                        fontFamily:   'Inter, sans-serif',
                        fontSize:     13,
                        fontWeight:   400,
                        color:        '#1a1a1a',
                        lineHeight:   1.3,
                        overflow:     'hidden',
                        whiteSpace:   'nowrap',
                        textOverflow: 'ellipsis',
                        flex:         1,
                      }}>
                        {item.title}
                      </span>
                    </div>
                    <p style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize:   11,
                      color:      '#bbb',
                      margin:     '3px 0 0 44px',
                    }}>
                      {item.user_name}{item.neighborhood ? ` · ${item.neighborhood}` : ''} · {timeAgo(item.created_at)}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 48 }}>
            {[
              {
                heading: 'Post what you can do',
                body:    'Tell your neighborhood what you know — cooking, car repair, tutoring, electrical work. The best listings are specific and honest.',
              },
              {
                heading: 'Find someone nearby',
                body:    'Browse offers and requests. People are sorted by distance when you share your location, never by who paid for placement.',
              },
              {
                heading: 'Work out the trade',
                body:    'Chat directly. One lesson for one repair. An ongoing arrangement. Whatever makes sense for both of you — no platform takes a cut.',
              },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ width: 24, height: 1, background: '#B8860B', marginBottom: 20 }} />
                <p style={{
                  fontFamily:  '"Playfair Display", Georgia, serif',
                  fontSize:    20,
                  fontWeight:  400,
                  color:       '#0A0A0A',
                  marginBottom: 12,
                  lineHeight:  1.3,
                }}>
                  {item.heading}
                </p>
                <p style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize:   14,
                  color:      '#777',
                  lineHeight: 1.75,
                }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRADE TABLE ── */}
      <section style={{ borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>

            <div>
              <p style={{
                fontFamily:  '"Playfair Display", Georgia, serif',
                fontSize:    32,
                fontWeight:  400,
                color:       '#0A0A0A',
                lineHeight:  1.2,
                marginBottom: 16,
              }}>
                Anyone with a skill<br />
                <span style={{ fontStyle: 'italic', color: '#777' }}>and a need.</span>
              </p>
              <p style={{
                fontFamily: 'Inter, sans-serif',
                fontSize:   14,
                color:      '#888',
                lineHeight: 1.75,
                maxWidth:   360,
              }}>
                SkillSwap started because someone needed their car fixed and couldn't afford a shop.
                They knew how to build websites. The mechanic had no web presence. It was a
                ridiculous problem to have. This is the fix.
              </p>
            </div>

            <div>
              {[
                ['Car maintenance',       'Cooking lessons'],
                ['Website design',        'Spanish tutoring'],
                ['Home electrical work',  'Tech support'],
                ['Guitar lessons',        'Tax help'],
                ['Childcare on weekends', 'Garden advice'],
                ['Legal document help',   'Moving assistance'],
              ].map(([a, b], i) => (
                <div key={i} style={{
                  display:     'flex',
                  alignItems:  'center',
                  gap:         16,
                  padding:     '13px 0',
                  borderBottom: '1px solid #f0f0f0',
                }}>
                  <span style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize:   13,
                    color:      '#1a1a1a',
                    flex:       1,
                  }}>{a}</span>
                  <span style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize:   11,
                    color:      '#ccc',
                    flexShrink: 0,
                  }}>for</span>
                  <span style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize:   13,
                    color:      '#777',
                    flex:       1,
                    textAlign:  'right',
                  }}>{b}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      {!isAuthenticated && (
        <section>
          <div style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32 }}>
              <div>
                <p style={{
                  fontFamily:  '"Playfair Display", Georgia, serif',
                  fontSize:    28,
                  fontWeight:  400,
                  color:       '#0A0A0A',
                  marginBottom: 6,
                }}>
                  Ready to find your neighbors?
                </p>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#999' }}>
                  Free to join. No listing fees. No algorithm deciding who sees your post.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <Link to="/discover" style={{
                  display:        'inline-block',
                  padding:        '11px 22px',
                  fontFamily:     'Inter, sans-serif',
                  fontSize:       14,
                  color:          '#555',
                  textDecoration: 'none',
                  border:         '1px solid #ddd',
                  transition:     'border-color 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#999'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  Browse first
                </Link>
                <Link to="/register" style={{
                  display:        'inline-block',
                  padding:        '11px 22px',
                  fontFamily:     'Inter, sans-serif',
                  fontSize:       14,
                  fontWeight:     500,
                  color:          '#fff',
                  background:     '#0A0A0A',
                  textDecoration: 'none',
                  transition:     'background 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#333'}
                  onMouseLeave={e => e.currentTarget.style.background = '#0A0A0A'}
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}