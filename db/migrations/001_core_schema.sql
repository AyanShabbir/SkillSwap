-- Migration 001: Core schema
-- Sets up the foundational tables for SkillSwap.
--
-- Design notes:
--   - We use PostGIS for location so we can do real "within 10 miles" queries,
--     not the hacky lat/lng bounding box approximation most apps use.
--   - Skills and needs are separate records (not a single "type" column) because
--     they have meaningfully different lifecycles and display logic.
--   - The reputation system is intentionally simple: don't over-engineer trust.

-- PostGIS gives us real geographic distance queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- A small helper to auto-update our updated_at timestamps
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- USERS ------------------------------------------------------------------
-- Keeping this lean. We don't need birthdays, phone numbers, or any of
-- the surveillance-y stuff. Just enough to build trust between neighbors.

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  bio           TEXT,                -- Optional, a few sentences about who you are
  avatar_url    TEXT,

  -- Location stored as a PostGIS geography point (lon, lat).
  -- We store precision at the neighborhood level, not the address level —
  -- people shouldn't have to share their exact home to use this.
  location      GEOGRAPHY(POINT, 4326),
  neighborhood  TEXT,               -- Human-readable: "East Nashville", "Pilsen"
  city          TEXT,
  state         TEXT,

  -- Simple trust score. Starts at 0, goes up with completed exchanges + good ratings.
  -- Displayed as a friendly label ("New", "Trusted", "Community Pillar"), not a raw number.
  reputation_score  INTEGER DEFAULT 0,
  exchange_count    INTEGER DEFAULT 0,  -- Total completed exchanges

  email_verified    BOOLEAN DEFAULT FALSE,
  is_active         BOOLEAN DEFAULT TRUE,

  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Fast lookups by location (for the "nearby" discovery feed)
CREATE INDEX users_location_idx ON users USING GIST(location);


-- SKILL CATEGORIES -------------------------------------------------------
-- A controlled vocabulary so "Car Repair", "Auto Mechanic", and "Vehicle Maintenance"
-- all end up in the same place. Seeded with real community-relevant categories.

CREATE TABLE skill_categories (
  id    SERIAL PRIMARY KEY,
  name  TEXT UNIQUE NOT NULL,   -- "Home Repair", "Cooking & Food", "Tech Help", etc.
  icon  TEXT                    -- Emoji or icon name for the UI
);


-- SKILL OFFERS -----------------------------------------------------------
-- What someone is willing to teach, do, or help with.

CREATE TABLE skill_offers (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  INTEGER REFERENCES skill_categories(id),

  title        TEXT NOT NULL,       -- "Basic car maintenance & oil changes"
  description  TEXT NOT NULL,       -- What you'll actually do/teach, honestly described
  tags         TEXT[],              -- ["oil change", "tire rotation", "brakes"]

  -- Where this skill can be offered. Some things require being in person.
  -- "local" = must meet up, "remote" = can do over video, "both" = flexible
  availability_type  TEXT NOT NULL DEFAULT 'both'
    CHECK (availability_type IN ('local', 'remote', 'both')),

  is_active    BOOLEAN DEFAULT TRUE,
  view_count   INTEGER DEFAULT 0,

  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER skill_offers_updated_at
  BEFORE UPDATE ON skill_offers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX skill_offers_user_idx ON skill_offers(user_id);
CREATE INDEX skill_offers_category_idx ON skill_offers(category_id);
-- Full-text search on title + description
CREATE INDEX skill_offers_search_idx ON skill_offers
  USING GIN(to_tsvector('english', title || ' ' || description));


-- SKILL REQUESTS ---------------------------------------------------------
-- What someone needs from their community.

CREATE TABLE skill_requests (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  INTEGER REFERENCES skill_categories(id),

  title        TEXT NOT NULL,    -- "Need help fixing a leaking bathroom faucet"
  description  TEXT NOT NULL,   -- More context — urgency, your situation, etc.
  tags         TEXT[],

  -- What they're offering in return. Open text — maybe it's another skill,
  -- maybe it's baked goods. We don't constrain this on purpose.
  offering_in_exchange  TEXT,   -- "I can help with Spanish tutoring or home cooking"

  is_fulfilled  BOOLEAN DEFAULT FALSE,  -- Marked true when they found their match
  is_active     BOOLEAN DEFAULT TRUE,

  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER skill_requests_updated_at
  BEFORE UPDATE ON skill_requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX skill_requests_user_idx ON skill_requests(user_id);
CREATE INDEX skill_requests_search_idx ON skill_requests
  USING GIN(to_tsvector('english', title || ' ' || description));


-- EXCHANGES --------------------------------------------------------------
-- When two people actually agree to swap skills, an exchange record is created.
-- This is the core unit of value in the system.

CREATE TABLE exchanges (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Who's involved
  initiator_id    UUID NOT NULL REFERENCES users(id),
  responder_id    UUID NOT NULL REFERENCES users(id),

  -- What's being swapped (both sides optional in case it's a one-way help situation)
  offer_id        UUID REFERENCES skill_offers(id),
  request_id      UUID REFERENCES skill_requests(id),

  -- A brief description of the agreed swap
  agreed_terms    TEXT,  -- "Marcus will fix Rosa's car, Rosa will give Marcus 3 cooking lessons"

  status  TEXT NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed', 'accepted', 'in_progress', 'completed', 'cancelled')),

  initiated_at  TIMESTAMPTZ DEFAULT NOW(),
  accepted_at   TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER exchanges_updated_at
  BEFORE UPDATE ON exchanges
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX exchanges_initiator_idx ON exchanges(initiator_id);
CREATE INDEX exchanges_responder_idx ON exchanges(responder_id);


-- REVIEWS ----------------------------------------------------------------
-- After an exchange completes, both parties can leave a review.
-- We keep it qualitative + a simple 1-5 so it doesn't become a rating game.

CREATE TABLE reviews (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exchange_id  UUID NOT NULL REFERENCES exchanges(id),
  reviewer_id  UUID NOT NULL REFERENCES users(id),
  reviewed_id  UUID NOT NULL REFERENCES users(id),

  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,   -- Optional, but encouraged

  created_at   TIMESTAMPTZ DEFAULT NOW(),

  -- One review per person per exchange
  UNIQUE(exchange_id, reviewer_id)
);

CREATE INDEX reviews_reviewed_idx ON reviews(reviewed_id);


-- CONVERSATIONS ----------------------------------------------------------
-- Each exchange gets a conversation thread. We keep messages simple —
-- no read receipts, no typing indicators (yet). Just reliable delivery.

CREATE TABLE conversations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exchange_id  UUID UNIQUE REFERENCES exchanges(id),

  -- Direct messages (before a formal exchange is proposed) also need conversations
  participant_a_id  UUID NOT NULL REFERENCES users(id),
  participant_b_id  UUID NOT NULL REFERENCES users(id),

  created_at   TIMESTAMPTZ DEFAULT NOW(),
  last_message_at  TIMESTAMPTZ
);

CREATE INDEX conversations_participants_idx
  ON conversations(participant_a_id, participant_b_id);


CREATE TABLE messages (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id  UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id        UUID NOT NULL REFERENCES users(id),

  content    TEXT NOT NULL,
  is_read    BOOLEAN DEFAULT FALSE,

  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX messages_conversation_idx ON messages(conversation_id, created_at);