-- Seed data for local development
-- These are fictional people but they feel like real neighbors.
-- Passwords are all "devpassword123" — hashed with bcrypt, cost factor 10.

-- Categories first (these ship with the real app too)
INSERT INTO skill_categories (name, icon) VALUES
  ('Home Repair & DIY',     '🔧'),
  ('Cooking & Food',        '🍳'),
  ('Tech Help',             '💻'),
  ('Tutoring & Education',  '📚'),
  ('Transportation',        '🚗'),
  ('Childcare & Family',    '👶'),
  ('Arts & Crafts',         '🎨'),
  ('Health & Wellness',     '🌿'),
  ('Language Exchange',     '🗣️'),
  ('Music',                 '🎸'),
  ('Garden & Outdoors',     '🌱'),
  ('Legal & Financial',     '📋');


-- A handful of users. Real-feeling names, real-feeling bios.
-- Locations are rough neighborhood centroids in Chicago (a good city for this).
INSERT INTO users (id, email, password_hash, display_name, bio, neighborhood, city, state, location, reputation_score, exchange_count) VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'marcus.reyes@example.com',
    '$2b$10$XvZ7xK9mN3pQ8wL2jH6uOeR1sT4nM7kP9dG5hA2bC8eF3iJ6lN0qW', -- devpassword123
    'Marcus R.',
    'Mechanic by trade, amateur chef by passion. Been fixing cars in Pilsen for 12 years. Happy to help neighbors with basic maintenance — oil changes, tire rotation, brake checks. I learn better by doing, so I''m always looking to trade for something I can pick up hands-on.',
    'Pilsen',
    'Chicago',
    'IL',
    ST_SetSRID(ST_MakePoint(-87.6614, 41.8534), 4326)::geography,
    47,
    8
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'priya.nair@example.com',
    '$2b$10$XvZ7xK9mN3pQ8wL2jH6uOeR1sT4nM7kP9dG5hA2bC8eF3iJ6lN0qW',
    'Priya N.',
    'Software engineer, former teacher. I can help with web stuff — React, basic Python, setting up a small business website. I''m also fluent in Malayalam and pretty decent at Bharatanatyam (classical Indian dance). Looking for help with my kitchen garden and maybe some cooking lessons.',
    'Logan Square',
    'Chicago',
    'IL',
    ST_SetSRID(ST_MakePoint(-87.7040, 41.9228), 4326)::geography,
    23,
    4
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'darnell.washington@example.com',
    '$2b$10$XvZ7xK9mN3pQ8wL2jH6uOeR1sT4nM7kP9dG5hA2bC8eF3iJ6lN0qW',
    'Darnell W.',
    'Retired electrician. 30 years doing residential and commercial work. Can help with most home electrical stuff — outlets, fixtures, panel questions (though I''ll tell you honestly when something needs a licensed pull). Also coach youth basketball on weekends. Need help with technology stuff — my grandkids say I''m hopeless.',
    'South Shore',
    'Chicago',
    'IL',
    ST_SetSRID(ST_MakePoint(-87.5706, 41.7601), 4326)::geography,
    89,
    16
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'rosa.gutierrez@example.com',
    '$2b$10$XvZ7xK9mN3pQ8wL2jH6uOeR1sT4nM7kP9dG5hA2bC8eF3iJ6lN0qW',
    'Rosa G.',
    'Home cook with 20+ years of practice. I can teach tamales, mole, the basics of Mexican regional cooking. Also teach conversational Spanish — been doing informal lessons with neighbors for years. My car needs attention and I have zero mechanical knowledge.',
    'Little Village',
    'Chicago',
    'IL',
    ST_SetSRID(ST_MakePoint(-87.7147, 41.8282), 4326)::geography,
    61,
    11
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    'james.okafor@example.com',
    '$2b$10$XvZ7xK9mN3pQ8wL2jH6uOeR1sT4nM7kP9dG5hA2bC8eF3iJ6lN0qW',
    'James O.',
    'Music teacher (guitar, bass, basic piano). I work with adults and kids — no prior experience needed. Also pretty handy with basic carpentry. Looking for someone who can help me understand my taxes and small business finances.',
    'Hyde Park',
    'Chicago',
    'IL',
    ST_SetSRID(ST_MakePoint(-87.5931, 41.7943), 4326)::geography,
    34,
    6
  );


-- Skill offers
INSERT INTO skill_offers (user_id, category_id, title, description, tags, availability_type) VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    (SELECT id FROM skill_categories WHERE name = 'Transportation'),
    'Basic car maintenance — oil changes, tires, brakes',
    'I can walk you through an oil change, show you how to rotate your own tires, check your brake pads, and do a general safety inspection. I have tools and a lift. Happy to do the work with you watching so you learn, or just do it while we talk. This is not a substitute for major repairs but it covers the stuff most people overpay at quick-lube shops.',
    ARRAY['oil change', 'tire rotation', 'brakes', 'car maintenance', 'inspection'],
    'local'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    (SELECT id FROM skill_categories WHERE name = 'Tech Help'),
    'Website help for small businesses or personal projects',
    'I can build you a simple website or help fix/improve one that already exists. React, HTML/CSS, basic backend stuff. Also happy to just sit with you and explain how things work if you want to learn. Have helped a few neighbors with their food businesses and freelance portfolios.',
    ARRAY['website', 'react', 'html', 'css', 'small business', 'web design'],
    'both'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    (SELECT id FROM skill_categories WHERE name = 'Home Repair & DIY'),
    'Home electrical help — outlets, fixtures, switches',
    'I can help you swap out outlets, install or replace light fixtures, troubleshoot switches that aren''t working, and answer questions about your electrical panel. I''ll always be straight with you about what''s safe to DIY and what needs a permit. Retired electrician, 30 years residential and commercial.',
    ARRAY['electrical', 'outlets', 'fixtures', 'home repair', 'wiring'],
    'local'
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    (SELECT id FROM skill_categories WHERE name = 'Cooking & Food'),
    'Mexican cooking lessons — tamales, mole, salsas',
    'I learned from my mother and grandmother. I can teach you real tamales (not the quick version), a couple of different moles, and the fundamentals of Mexican regional cooking. Good for people who want to cook for their families or just learn. Sessions usually 2-3 hours, we cook together and you take food home.',
    ARRAY['tamales', 'mole', 'mexican food', 'cooking lessons', 'salsas'],
    'local'
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    (SELECT id FROM skill_categories WHERE name = 'Language Exchange'),
    'Conversational Spanish — from beginner to comfortable',
    'I teach Spanish the way I''d want to be taught: through conversation, not textbooks. We figure out what you actually need to say in your life and practice that. Good for people nervous about speaking. I have been doing this informally with neighbors for years.',
    ARRAY['spanish', 'language', 'conversation', 'ESL', 'bilingual'],
    'both'
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    (SELECT id FROM skill_categories WHERE name = 'Music'),
    'Guitar lessons for beginners and frustrated intermediates',
    'Teaching guitar for 8 years. Good with beginners who feel intimidated, and also with intermediate players who''ve plateaued. We''ll learn songs you actually want to play. Have a spare acoustic you can use if you don''t own one yet.',
    ARRAY['guitar', 'music lessons', 'beginner', 'acoustic', 'electric'],
    'both'
  );


-- Skill requests
INSERT INTO skill_requests (user_id, category_id, title, description, offering_in_exchange, tags) VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    (SELECT id FROM skill_categories WHERE name = 'Cooking & Food'),
    'Want to learn to cook real meals — not just pasta',
    'I can grill and I make a decent chili but my day-to-day cooking is boring. I want to learn to actually cook — maybe 4-6 sessions with someone who knows what they''re doing. Comfortable in the kitchen, just don''t know what I''m doing.',
    'Car maintenance help in return — oil changes, tire rotation, general inspection. Happy to help multiple times.',
    ARRAY['cooking', 'lessons', 'beginner cook', 'kitchen skills']
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    (SELECT id FROM skill_categories WHERE name = 'Tech Help'),
    'Need help understanding my phone and tablet — feel lost',
    'My grandkids set up my devices but didn''t explain anything. I need patient help understanding how to use my phone, video call my family, manage photos, that kind of thing. Not in a rush, happy to do a few sessions.',
    'Electrical help in return — happy to help with outlets, fixtures, any home electrical questions.',
    ARRAY['phone help', 'tablet', 'senior tech', 'video calls', 'patience required']
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    (SELECT id FROM skill_categories WHERE name = 'Transportation'),
    'Car making a grinding noise — scared to drive it',
    'My car (2009 Honda Civic) started making a grinding noise when I brake. I don''t know if it''s dangerous and I can''t afford a shop right now. Would love someone who actually knows cars to take a look and tell me what''s going on.',
    'Cooking lessons or Spanish tutoring in exchange. Also happy to cook a meal.',
    ARRAY['car repair', 'brakes', 'honda', 'grinding noise', 'urgent']
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    (SELECT id FROM skill_categories WHERE name = 'Legal & Financial'),
    'Help understanding small business taxes — completely overwhelmed',
    'Started teaching music lessons officially this year and suddenly I have to deal with quarterly taxes, deductions, all of it. I''m not asking for legal advice — I just need someone who understands this stuff to explain it in plain English so I can ask better questions of an actual accountant.',
    'Guitar lessons in exchange. Also happy to help with basic carpentry.',
    ARRAY['taxes', 'small business', 'self-employed', 'financial literacy', '1099']
  );