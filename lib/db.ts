import { neon } from '@neondatabase/serverless'

export type ApplicationRow = {
  id: number
  code: string
  track: string
  role: string
  name: string
  email: string
  discord: string
  age: number
  ign: string
  game_id: string
  server_id: string
  rank: string
  main_heroes: string
  experience: string
  availability: string
  timezone: string
  links: string
  message: string
  staff_role: string
  portfolio: string
  tools: string
  hours: string
  past_teams: string
  pitch: string
  flex_lane: string
  shotcalling: string
  trial_day: string
  trial_time: string
  gender: string
  status: string
  rating: number
  admin_notes: string
  public_note: string
  discord_sent: boolean
  created_at: string
  updated_at: string
}

export type MessageRow = {
  id: number
  topic: string
  name: string
  email: string
  organisation: string
  message: string
  status: string
  discord_sent: boolean
  created_at: string
}

export type BoardPostRow = {
  id: number
  category: string
  post_type: string
  org_name: string
  title: string
  detail: string
  role_needed: string
  rank: string
  speciality: string
  experience: string
  languages: string
  sells: string
  buy_how: string
  instagram: string
  contact_type: string
  contact_value: string
  owner_added: boolean
  logo: string
  banner: string
  featured_days: number
  featured_until: string | null
  status: string
  discord_sent: boolean
  created_at: string
  updated_at: string
}

export type TournamentRow = {
  id: number
  title: string
  host_org: string
  poster: string
  dates_label: string
  registration_deadline: string | null
  prize_pool: number
  format: string
  slots: number
  rules: string
  discord_webhook: string
  discord_invite: string
  featured: boolean
  created_at: string
  updated_at: string
}

export type TournamentRegistrationRow = {
  id: number
  tournament_id: number
  team_name: string
  team_tag: string
  players: string
  filler_discord: string
  filler_whatsapp: string
  discord_sent: boolean
  created_at: string
}

export type TournamentPlayer = {
  label: string
  ign: string
  gameId: string
  role: string
  discord: string
}

export function getSql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not configured')
  return neon(url)
}

let ready: Promise<void> | null = null

export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const sql = getSql()
      await sql`CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        track TEXT NOT NULL DEFAULT 'player',
        role TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        discord TEXT NOT NULL,
        age INTEGER NOT NULL,
        ign TEXT NOT NULL DEFAULT '',
        game_id TEXT NOT NULL DEFAULT '',
        server_id TEXT NOT NULL DEFAULT '',
        rank TEXT NOT NULL DEFAULT '',
        main_heroes TEXT NOT NULL DEFAULT '',
        experience TEXT NOT NULL,
        availability TEXT NOT NULL,
        timezone TEXT NOT NULL,
        links TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        staff_role TEXT NOT NULL DEFAULT '',
        portfolio TEXT NOT NULL DEFAULT '',
        tools TEXT NOT NULL DEFAULT '',
        hours TEXT NOT NULL DEFAULT '',
        past_teams TEXT NOT NULL DEFAULT '',
        pitch TEXT NOT NULL DEFAULT '',
        flex_lane TEXT NOT NULL DEFAULT '',
        shotcalling TEXT NOT NULL DEFAULT '',
        trial_day TEXT NOT NULL DEFAULT '',
        trial_time TEXT NOT NULL DEFAULT '',
        gender TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        rating INTEGER NOT NULL DEFAULT 0,
        admin_notes TEXT NOT NULL DEFAULT '',
        public_note TEXT NOT NULL DEFAULT '',
        discord_sent BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
      // Backfill for databases created before the Ashen Wings split.
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'player'`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS staff_role TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS portfolio TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS tools TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS hours TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS past_teams TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS pitch TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS flex_lane TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS shotcalling TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS trial_day TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS trial_time TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT ''`
      await sql`UPDATE applications SET track = 'staff' WHERE track = 'player' AND code LIKE 'AW-S-%'`
      await sql`CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        topic TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        organisation TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        discord_sent BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
      await sql`CREATE INDEX IF NOT EXISTS applications_created_idx ON applications (created_at DESC)`
      await sql`CREATE TABLE IF NOT EXISTS board_posts (
        id SERIAL PRIMARY KEY,
        category TEXT NOT NULL,
        post_type TEXT NOT NULL DEFAULT 'requirement',
        org_name TEXT NOT NULL,
        title TEXT NOT NULL,
        detail TEXT NOT NULL DEFAULT '',
        role_needed TEXT NOT NULL DEFAULT '',
        rank TEXT NOT NULL DEFAULT '',
        speciality TEXT NOT NULL DEFAULT '',
        experience TEXT NOT NULL DEFAULT '',
        languages TEXT NOT NULL DEFAULT '',
        sells TEXT NOT NULL DEFAULT '',
        buy_how TEXT NOT NULL DEFAULT '',
        instagram TEXT NOT NULL DEFAULT '',
        contact_type TEXT NOT NULL DEFAULT 'instagram',
        contact_value TEXT NOT NULL DEFAULT '',
        owner_added BOOLEAN NOT NULL DEFAULT FALSE,
        logo TEXT NOT NULL DEFAULT '',
        banner TEXT NOT NULL DEFAULT '',
        featured_days INTEGER NOT NULL DEFAULT 0,
        featured_until TIMESTAMPTZ,
        status TEXT NOT NULL DEFAULT 'pending',
        discord_sent BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
      await sql`CREATE INDEX IF NOT EXISTS board_posts_status_idx ON board_posts (status, created_at DESC)`
      // Backfill for boards created before contact methods / owner posts.
      await sql`ALTER TABLE board_posts ADD COLUMN IF NOT EXISTS contact_type TEXT NOT NULL DEFAULT 'instagram'`
      await sql`ALTER TABLE board_posts ADD COLUMN IF NOT EXISTS contact_value TEXT NOT NULL DEFAULT ''`
      await sql`ALTER TABLE board_posts ADD COLUMN IF NOT EXISTS owner_added BOOLEAN NOT NULL DEFAULT FALSE`
      // Backfill for boards created before post types (promote vs requirement).
      await sql`ALTER TABLE board_posts ADD COLUMN IF NOT EXISTS post_type TEXT NOT NULL DEFAULT 'requirement'`
      // Backfill for boards created before featured auto-expiry (2026-11-23).
      // Existing rows keep featured_until NULL, which the featured rule treats
      // as still featured while featured_days > 0.
      await sql`ALTER TABLE board_posts ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ`
      await sql`CREATE TABLE IF NOT EXISTS tournaments (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        host_org TEXT NOT NULL DEFAULT '',
        poster TEXT NOT NULL DEFAULT '',
        dates_label TEXT NOT NULL DEFAULT 'Dates to be announced',
        registration_deadline DATE,
        prize_pool INTEGER NOT NULL DEFAULT 0,
        format TEXT NOT NULL DEFAULT '5v5',
        slots INTEGER NOT NULL DEFAULT 16,
        rules TEXT NOT NULL DEFAULT '',
        discord_webhook TEXT NOT NULL DEFAULT '',
        discord_invite TEXT NOT NULL DEFAULT '',
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
      await sql`CREATE TABLE IF NOT EXISTS tournament_registrations (
        id SERIAL PRIMARY KEY,
        tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
        team_name TEXT NOT NULL,
        team_tag TEXT NOT NULL DEFAULT '',
        players JSONB NOT NULL DEFAULT '[]'::jsonb,
        filler_discord TEXT NOT NULL DEFAULT '',
        filler_whatsapp TEXT NOT NULL DEFAULT '',
        discord_sent BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
      await sql`CREATE INDEX IF NOT EXISTS tournament_registrations_tournament_idx ON tournament_registrations (tournament_id, created_at DESC)`
      // One team name per tournament, enforced by the database itself — the
      // duplicate check in the registration route can be raced by two
      // simultaneous submits. Wrapped in a DO block so that, if a database
      // somehow already holds duplicate team names, the index creation fails
      // softly instead of breaking ensureSchema (and the whole site) on
      // every cold start.
      await sql`DO $$ BEGIN
        CREATE UNIQUE INDEX IF NOT EXISTS tournament_registrations_team_unique_idx
          ON tournament_registrations (tournament_id, LOWER(team_name));
      EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'tournament_registrations has duplicate team names; unique index skipped';
      END $$`
    })().catch((error) => {
      ready = null
      throw error
    })
  }
  return ready
}

export function trackingCode(track: 'player' | 'staff' = 'player') {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  const prefix = track === 'staff' ? 'AW-S-' : 'AW-P-'
  return `${prefix}${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')}`
}

// The public shape of a board post — what the API route returns and what the
// board page and homepage slider render. Shared so the server-rendered pages
// and the API route can never drift apart.
export type PublicBoardPost = {
  id: number
  category: string
  postType: string
  orgName: string
  title: string
  detail: string
  roleNeeded: string
  rank: string
  speciality: string
  experience: string
  languages: string
  sells: string
  buyHow: string
  instagram: string
  contactType: string
  contactValue: string
  ownerAdded: boolean
  logo: string
  banner: string
  featuredDays: number
  featuredUntil: string | null
  createdAt: string
}

export function toPublicBoardPost(row: BoardPostRow): PublicBoardPost {
  return {
    id: row.id,
    category: row.category,
    postType: row.post_type,
    orgName: row.org_name,
    title: row.title,
    detail: row.detail,
    roleNeeded: row.role_needed,
    rank: row.rank,
    speciality: row.speciality,
    experience: row.experience,
    languages: row.languages,
    sells: row.sells,
    buyHow: row.buy_how,
    instagram: row.instagram,
    // Older rows only have instagram — treat them as Instagram contacts.
    contactType: row.contact_type || 'instagram',
    contactValue: row.contact_value || row.instagram,
    ownerAdded: row.owner_added,
    logo: row.logo,
    banner: row.banner,
    featuredDays: row.featured_days,
    featuredUntil: row.featured_until,
    createdAt: row.created_at,
  }
}

// Days left to register, counted to the end of the deadline day. Null when
// the tournament has no deadline — registration stays open until slots fill.
export function tournamentDaysLeft(deadline: string | null): number | null {
  if (!deadline) return null
  const end = new Date(`${deadline}T23:59:59`).getTime()
  if (Number.isNaN(end)) return null
  return Math.ceil((end - Date.now()) / 86400000)
}

export const formatPrize = (prizePool: number) => (prizePool > 0 ? `₹${prizePool.toLocaleString('en-IN')}` : 'TBA')

// The public shape of a tournament — what the pages and API routes render.
// filled counts team registrations (one team = one slot).
export type PublicTournament = {
  id: number
  title: string
  hostOrg: string
  poster: string
  datesLabel: string
  registrationDeadline: string | null
  daysLeft: number | null
  prizePool: number
  prizeLabel: string
  format: string
  slots: number
  filled: number
  rules: string[]
  discordInvite: string
  featured: boolean
  isOpen: boolean
  createdAt: string
}

export function toPublicTournament(row: TournamentRow & { filled?: number }): PublicTournament {
  const filled = row.filled ?? 0
  const daysLeft = tournamentDaysLeft(row.registration_deadline)
  return {
    id: row.id,
    title: row.title,
    hostOrg: row.host_org,
    poster: row.poster,
    datesLabel: row.dates_label,
    registrationDeadline: row.registration_deadline,
    daysLeft,
    prizePool: row.prize_pool,
    prizeLabel: formatPrize(row.prize_pool),
    format: row.format,
    slots: row.slots,
    filled,
    rules: row.rules
      .split('\n')
      .map((rule) => rule.trim())
      .filter(Boolean),
    discordInvite: row.discord_invite,
    featured: row.featured,
    isOpen: (daysLeft === null || daysLeft >= 0) && filled < row.slots,
    createdAt: row.created_at,
  }
}

// Server-side tournament list for the homepage slider, the list page and the
// API route, so the tournaments are in the HTML Google and visitors see —
// no client-side fetch, no loading spinner. Never throws: if the database is
// unreachable (e.g. at build time) it returns an empty list and the pages
// render their empty state.
export async function getPublicTournaments(): Promise<PublicTournament[]> {
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = (await sql`SELECT t.*, COALESCE(COUNT(r.id), 0)::int AS filled
      FROM tournaments t
      LEFT JOIN tournament_registrations r ON r.tournament_id = t.id
      GROUP BY t.id
      ORDER BY t.featured DESC, t.created_at DESC`) as (TournamentRow & { filled: number })[]
    return rows.map(toPublicTournament)
  } catch (error) {
    console.error('[tournaments] failed to load for render', error)
    return []
  }
}

export async function getPublicTournament(id: number): Promise<PublicTournament | null> {
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = (await sql`SELECT t.*, COALESCE(COUNT(r.id), 0)::int AS filled
      FROM tournaments t
      LEFT JOIN tournament_registrations r ON r.tournament_id = t.id
      WHERE t.id = ${id}
      GROUP BY t.id`) as (TournamentRow & { filled: number })[]
    const row = rows[0]
    return row ? toPublicTournament(row) : null
  } catch (error) {
    console.error('[tournaments] failed to load for render', error)
    return null
  }
}

// Server-side board list for the board page and the homepage slider, so the
// posts are in the HTML Google and visitors see — no client-side fetch, no
// loading spinner. Never throws: if the database is unreachable (e.g. at
// build time) it returns an empty list and the page renders the empty state.
export async function getApprovedBoardPosts(featuredOnly = false): Promise<PublicBoardPost[]> {
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = (await sql`SELECT * FROM board_posts
      WHERE status = 'approved'
        AND (${featuredOnly ? 1 : 0} = 0 OR (featured_days > 0 AND (featured_until IS NULL OR featured_until > NOW())))
      ORDER BY (CASE WHEN featured_days > 0 AND (featured_until IS NULL OR featured_until > NOW()) THEN 1 ELSE 0 END) DESC,
        featured_days DESC, created_at DESC
      LIMIT 30`) as BoardPostRow[]
    return rows.map(toPublicBoardPost)
  } catch (error) {
    console.error('[board-posts] failed to load for render', error)
    return []
  }
}
