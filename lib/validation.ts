import { boardCategories, experienceLevels, getRole, ranks, staffExperienceLevels, staffRoles, topics, trialTimeSlots } from './site'

export type Track = 'player' | 'staff'

export type ApplicationInput = {
  track: Track
  role: string
  name: string
  email: string
  discord: string
  age: string
  ign: string
  gameId: string
  serverId: string
  rank: string
  mainHeroes: string
  experience: string
  availability: string
  timezone: string
  links: string
  message: string
  // Staff track
  staffRole: string
  portfolio: string
  tools: string
  hours: string
  pastTeams: string
  pitch: string
  // Player track
  flexLane: string
  shotcalling: string
  trialDay: string
  trialTime: string
  gender: string
  consent: boolean
  website: string
}

export type ApplicationErrors = Partial<Record<keyof ApplicationInput, string>>

export const emptyApplication: ApplicationInput = {
  track: 'player',
  role: '',
  name: '',
  email: '',
  discord: '',
  age: '',
  ign: '',
  gameId: '',
  serverId: '',
  rank: '',
  mainHeroes: '',
  experience: '',
  availability: '',
  timezone: '',
  links: '',
  message: '',
  staffRole: '',
  portfolio: '',
  tools: '',
  hours: '',
  pastTeams: '',
  pitch: '',
  flexLane: '',
  shotcalling: '',
  trialDay: '',
  trialTime: '',
  gender: '',
  consent: false,
  website: '',
}

export const playerSteps: { label: string; fields: (keyof ApplicationInput)[] }[] = [
  { label: 'Role', fields: ['role', 'name', 'email', 'discord', 'age', 'gender'] },
  { label: 'Game profile', fields: ['ign', 'gameId', 'serverId', 'rank', 'mainHeroes', 'flexLane', 'shotcalling', 'experience', 'availability', 'timezone', 'trialDay', 'trialTime'] },
  { label: 'Your story', fields: ['message', 'links'] },
  { label: 'Review', fields: ['consent'] },
]

export const staffSteps: { label: string; fields: (keyof ApplicationInput)[] }[] = [
  { label: 'Role', fields: ['staffRole', 'name', 'email', 'discord', 'age'] },
  { label: 'Experience', fields: ['experience', 'portfolio', 'tools', 'hours', 'pastTeams', 'availability', 'timezone'] },
  { label: 'Your pitch', fields: ['pitch', 'message', 'links'] },
  { label: 'Review', fields: ['consent'] },
]

// Backwards-compatible name used by the old single form.
export const applicationSteps = playerSteps

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateApplication(input: ApplicationInput): ApplicationErrors {
  const errors: ApplicationErrors = {}
  const length = (value: string) => value.trim().length

  if (input.track !== 'player' && input.track !== 'staff') errors.track = 'Choose player or staff.'
  if (length(input.name) < 2 || length(input.name) > 60) errors.name = 'Enter your name (2-60 characters).'
  if (!emailPattern.test(input.email.trim()) || length(input.email) > 120) errors.email = 'Enter a valid email address.'
  if (length(input.discord) < 2 || length(input.discord) > 40) errors.discord = 'Enter your Discord username.'

  const age = Number(input.age)
  if (!Number.isInteger(age) || age < 13 || age > 60) errors.age = 'Age must be between 13 and 60.'

  if (input.track === 'staff') {
    if (!staffRoles.some((item) => item.id === input.staffRole)) errors.staffRole = 'Choose the staff role you are applying for.'
    if (!staffExperienceLevels.some((level) => level.value === input.experience)) errors.experience = 'Select your experience level.'
    if (length(input.portfolio) < 4 || length(input.portfolio) > 300) errors.portfolio = 'Add a portfolio link (or a link to your work).'
    if (length(input.tools) < 2 || length(input.tools) > 200) errors.tools = 'List the tools or skills you use.'
    // A bare number like "5" or a range like "6-8" is a valid answer — it just
    // means that many hours a week.
    const hours = input.hours.trim()
    const hoursIsNumber = /^\d+(\s*-\s*\d+)?$/.test(hours)
    if ((!hoursIsNumber && length(input.hours) < 2) || length(input.hours) > 100) errors.hours = 'Tell us how many hours a week you can commit.'
    if (length(input.pastTeams) > 300) errors.pastTeams = 'Keep this under 300 characters.'
    if (length(input.pitch) < 30) errors.pitch = 'Give us your first idea in a few sentences (30+ characters).'
    if (length(input.pitch) > 800) errors.pitch = 'Please keep your pitch under 800 characters.'
    if (length(input.availability) < 3 || length(input.availability) > 200) errors.availability = 'Tell us when you can work.'
    if (length(input.timezone) < 2 || length(input.timezone) > 60) errors.timezone = 'Enter your timezone or country.'
    if (length(input.links) > 600) errors.links = 'Keep links under 600 characters.'
    if (length(input.message) < 30) errors.message = 'Tell us about yourself in a few sentences (30+ characters).'
    if (length(input.message) > 1200) errors.message = 'Please keep this under 1200 characters.'
  } else {
    const role = getRole(input.role)
    if (!role || !('player' in role && role.player)) errors.role = 'Choose the lane you are applying for.'
    if (length(input.ign) < 2 || length(input.ign) > 40) errors.ign = 'Enter your in-game name.'
    if (!/^\d{5,15}$/.test(input.gameId.trim())) errors.gameId = 'Game ID should be numbers only.'
    if (!/^\d{1,6}$/.test(input.serverId.trim())) errors.serverId = 'Server ID should be numbers only.'
    if (!(ranks as readonly string[]).includes(input.rank)) errors.rank = 'Select your current or peak rank.'
    if (length(input.mainHeroes) < 2 || length(input.mainHeroes) > 200) errors.mainHeroes = 'List the heroes you play most.'
    if (!experienceLevels.some((level) => level.value === input.experience)) errors.experience = 'Select your experience level.'
    if (length(input.availability) < 3 || length(input.availability) > 200) errors.availability = 'Tell us when you can play.'
    if (length(input.timezone) < 2 || length(input.timezone) > 60) errors.timezone = 'Enter your timezone or country.'
    if (input.gender !== 'male' && input.gender !== 'female') errors.gender = 'Choose an option.'
    // Trial day and time are optional — only validate them when given.
    if (input.trialDay) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const picked = new Date(`${input.trialDay}T00:00:00`)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.trialDay) || Number.isNaN(picked.getTime()) || picked < today) {
        errors.trialDay = 'Pick today or a future date.'
      }
    }
    if (input.trialTime && !trialTimeSlots.some((slot) => slot.value === input.trialTime)) {
      errors.trialTime = 'Choose a trial time slot.'
    }
    if (length(input.links) > 600) errors.links = 'Keep links under 600 characters.'
    if (length(input.message) < 30) errors.message = 'Give us at least a few sentences (30+ characters).'
    if (length(input.message) > 1200) errors.message = 'Please keep this under 1200 characters.'
  }

  if (!input.consent) errors.consent = 'You need to confirm before submitting.'

  return errors
}

export function cleanApplication(raw: Partial<Record<keyof ApplicationInput, unknown>>): ApplicationInput {
  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  // A bare number like "5" means "5 hours" a week — store it spelled out so
  // the admin panel and Discord embed read clearly.
  const hours = (value: unknown) => {
    const cleaned = text(value, 120)
    return /^\d+(\s*-\s*\d+)?$/.test(cleaned) ? `${cleaned.replace(/\s/g, '')} hours` : cleaned
  }
  const track = raw.track === 'staff' ? 'staff' : 'player'
  const trialDay = text(raw.trialDay, 10)
  return {
    track,
    role: text(raw.role, 20),
    name: text(raw.name, 80),
    email: text(raw.email, 140).toLowerCase(),
    discord: text(raw.discord, 60),
    age: text(raw.age, 3),
    ign: text(raw.ign, 60),
    gameId: text(raw.gameId, 20),
    serverId: text(raw.serverId, 10),
    rank: text(raw.rank, 40),
    mainHeroes: text(raw.mainHeroes, 240),
    experience: text(raw.experience, 20),
    availability: text(raw.availability, 240),
    timezone: text(raw.timezone, 80),
    links: text(raw.links, 700),
    message: text(raw.message, 1400),
    staffRole: text(raw.staffRole, 20),
    portfolio: text(raw.portfolio, 400),
    tools: text(raw.tools, 240),
    hours: hours(raw.hours),
    pastTeams: text(raw.pastTeams, 400),
    pitch: text(raw.pitch, 1000),
    flexLane: text(raw.flexLane, 20),
    shotcalling: text(raw.shotcalling, 10),
    trialDay: /^\d{4}-\d{2}-\d{2}$/.test(trialDay) ? trialDay : '',
    trialTime: text(raw.trialTime, 40),
    gender: raw.gender === 'male' || raw.gender === 'female' ? raw.gender : '',
    consent: raw.consent === true,
    website: text(raw.website, 100),
  }
}

export type ContactInput = {
  topic: string
  name: string
  email: string
  organisation: string
  message: string
  website: string
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>

export const emptyContact: ContactInput = { topic: 'partnership', name: '', email: '', organisation: '', message: '', website: '' }

export function cleanContact(raw: Partial<Record<keyof ContactInput, unknown>>): ContactInput {
  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  return {
    topic: text(raw.topic, 30),
    name: text(raw.name, 80),
    email: text(raw.email, 140).toLowerCase(),
    organisation: text(raw.organisation, 100),
    message: text(raw.message, 2000),
    website: text(raw.website, 100),
  }
}

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {}
  if (!topics.some((topic) => topic.value === input.topic)) errors.topic = 'Choose a topic.'
  if (input.name.length < 2) errors.name = 'Enter your name.'
  if (!emailPattern.test(input.email)) errors.email = 'Enter a valid email address.'
  if (input.message.length < 20) errors.message = 'Tell us a bit more (20+ characters).'
  if (input.message.length > 2000) errors.message = 'Please keep this under 2000 characters.'
  return errors
}

export type BoardPostInput = {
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
  contact: string
  logo: string
  featuredDays: number
  website: string
}

export type BoardPostErrors = Partial<Record<keyof BoardPostInput, string>>

export const emptyBoardPost: BoardPostInput = {
  category: 'organisation',
  postType: 'requirement',
  orgName: '',
  title: '',
  detail: '',
  roleNeeded: '',
  rank: '',
  speciality: '',
  experience: '',
  languages: '',
  sells: '',
  buyHow: '',
  instagram: '',
  contactType: 'instagram',
  contact: '',
  logo: '',
  featuredDays: 0,
  website: '',
}

export function cleanBoardPost(raw: Partial<Record<keyof BoardPostInput, unknown>>): BoardPostInput {
  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const days = Number(raw.featuredDays)
  const contactType = raw.contactType === 'discord' ? 'discord' : 'instagram'
  const contact = text(raw.contact, 80)
  const category = text(raw.category, 20)
  // Only organisations choose between promote and requirement — every other
  // category is promote-only. Organisations default to requirement.
  const postType = category === 'organisation' ? (raw.postType === 'promote' ? 'promote' : 'requirement') : 'promote'
  // Role and rank only apply to an organisation requirement — drop stale
  // values if the poster switched to promote or another category.
  const isOrgRequirement = category === 'organisation' && postType === 'requirement'
  return {
    category,
    postType,
    orgName: text(raw.orgName, 80),
    title: text(raw.title, 120),
    detail: text(raw.detail, 400),
    roleNeeded: isOrgRequirement ? text(raw.roleNeeded, 20) : '',
    rank: isOrgRequirement ? text(raw.rank, 40) : '',
    speciality: text(raw.speciality, 120),
    experience: text(raw.experience, 20),
    languages: text(raw.languages, 120),
    sells: text(raw.sells, 20),
    buyHow: text(raw.buyHow, 240),
    // instagram is kept for backwards compatibility with older rows and the
    // Discord embed — it mirrors the contact when the method is Instagram.
    instagram: contactType === 'instagram' ? contact : text(raw.instagram, 80),
    contactType,
    contact,
    // Logos must be a real image data URI (PNG, JPEG, WebP or GIF) and no
    // bigger than 500 KB. The client-side check is trivially bypassed by
    // calling the API directly, so anything else is dropped here.
    logo: (() => {
      const rawLogo = typeof raw.logo === 'string' ? raw.logo : ''
      const isImage = /^(data:image\/(png|jpeg|webp|gif);base64,)/.test(rawLogo)
      return isImage && rawLogo.length <= 500_000 ? rawLogo : ''
    })(),
    featuredDays: [0, 1, 2, 3, 4, 5, 6, 7].includes(days) ? days : 0,
    website: text(raw.website, 100),
  }
}

export function validateBoardPost(input: BoardPostInput): BoardPostErrors {
  const errors: BoardPostErrors = {}
  if (!boardCategories.some((item) => item.id === input.category)) errors.category = 'Choose what you are.'
  if (input.orgName.length < 2) errors.orgName = 'Enter the organisation or your name.'
  if (input.title.length < 5) errors.title = 'Give the post a short title (5+ characters).'
  if (input.detail.length < 10)
    errors.detail =
      input.postType === 'promote'
        ? 'Add a short line about what you offer (10+ characters).'
        : 'Add a short line about the requirement (10+ characters).'
  if (!input.contact) {
    errors.contact = 'Add a contact so people can reach you.'
  } else if (input.contactType === 'instagram' && !/^@?[A-Za-z0-9._]{2,40}$/.test(input.contact)) {
    errors.contact = 'Enter a valid Instagram handle.'
  } else if (input.contactType === 'discord' && !/^[A-Za-z0-9._]{2,32}$/.test(input.contact)) {
    errors.contact = 'Enter a valid Discord username (letters, numbers, . and _).'
  }
  if (input.category === 'organisation' && input.postType === 'requirement') {
    if (!input.roleNeeded) errors.roleNeeded = 'Choose the role you need.'
    if (!input.rank) errors.rank = 'Choose a rank.'
  }
  if (input.category === 'coach' || input.category === 'analyst') {
    if (input.speciality.length < 3) errors.speciality = 'Tell us what you coach or analyse.'
    if (!input.experience) errors.experience = 'Choose your experience level.'
  }
  if (input.category === 'caster') {
    if (input.languages.length < 2) errors.languages = 'List the languages you cast in.'
    if (!input.experience) errors.experience = 'Choose your experience level.'
  }
  if (input.category === 'store') {
    if (!input.sells) errors.sells = 'Choose what you sell.'
    if (input.buyHow.length < 5) errors.buyHow = 'Tell people how to buy from you.'
  }
  return errors
}

export type TournamentInput = {
  id?: number
  title: string
  hostOrg: string
  poster: string
  datesLabel: string
  registrationDeadline: string
  prizePool: string
  format: string
  slots: string
  rules: string
  discordWebhook: string
  discordInvite: string
  featured: boolean
}

export type TournamentErrors = Partial<Record<keyof TournamentInput, string>>

export const emptyTournament: TournamentInput = {
  title: '',
  hostOrg: '',
  poster: '',
  datesLabel: 'Dates to be announced',
  registrationDeadline: '',
  prizePool: '',
  format: '5v5',
  slots: '16',
  rules: '',
  discordWebhook: '',
  discordInvite: '',
  featured: false,
}

// Posters are uploaded by the admin and downscaled client-side to at most
// 1080 px wide JPEG. The server-side check is the same idea as the board
// logo rule: a real image data URI and no bigger than ~700 KB of base64, so
// a huge upload can never blow up a server-action payload.
const MAX_POSTER_CHARS = 700_000

export function cleanTournament(raw: Partial<Record<keyof TournamentInput, unknown>>): TournamentInput {
  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const deadline = text(raw.registrationDeadline, 10)
  const slots = Math.max(2, Math.min(512, Number(raw.slots) || 16))
  const prize = Math.max(0, Math.min(100_000_000, Number(raw.prizePool) || 0))
  return {
    id: Number(raw.id) || undefined,
    title: text(raw.title, 120),
    hostOrg: text(raw.hostOrg, 80),
    poster: (() => {
      const rawPoster = typeof raw.poster === 'string' ? raw.poster : ''
      const isImage = /^(data:image\/(png|jpeg|webp|gif);base64,)/.test(rawPoster)
      return isImage && rawPoster.length <= MAX_POSTER_CHARS ? rawPoster : ''
    })(),
    datesLabel: text(raw.datesLabel, 80) || 'Dates to be announced',
    registrationDeadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : '',
    prizePool: String(prize),
    format: text(raw.format, 20) || '5v5',
    slots: String(slots),
    rules: text(raw.rules, 4000),
    discordWebhook: text(raw.discordWebhook, 300),
    discordInvite: text(raw.discordInvite, 300),
    featured: raw.featured === true,
  }
}

export function validateTournament(input: TournamentInput): TournamentErrors {
  const errors: TournamentErrors = {}
  if (input.title.length < 3) errors.title = 'Give the tournament a title (3+ characters).'
  if (input.hostOrg.length < 2) errors.hostOrg = 'Enter the host organisation.'
  if (!input.poster) errors.poster = 'Upload the organiser’s poster.'
  if (!input.discordWebhook) {
    errors.discordWebhook = 'Paste the organiser’s Discord webhook — registrations are forwarded there.'
  } else if (!/^https:\/\/discord\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(input.discordWebhook)) {
    errors.discordWebhook = 'That does not look like a Discord webhook URL.'
  }
  if (!input.discordInvite) {
    errors.discordInvite = 'Paste the organiser’s Discord invite link — it is the “Check on Discord” button after registration.'
  } else if (!/^https:\/\/(discord\.gg|discord\.com\/invite)\/[\w-]+$/.test(input.discordInvite)) {
    errors.discordInvite = 'That does not look like a Discord invite link (discord.gg/...).'
  }
  if (input.registrationDeadline) {
    const picked = new Date(`${input.registrationDeadline}T00:00:00`)
    if (Number.isNaN(picked.getTime())) errors.registrationDeadline = 'Pick a valid date.'
  }
  if (Number(input.slots) < 2 || Number(input.slots) > 512) errors.slots = 'Slots must be between 2 and 512.'
  if (Number(input.prizePool) < 0) errors.prizePool = 'Prize pool cannot be negative.'
  return errors
}

export type TournamentPlayerInput = {
  label: string
  ign: string
  gameId: string
  role: string
  discord: string
}

export type TournamentRegistrationInput = {
  teamName: string
  teamTag: string
  players: TournamentPlayerInput[]
  fillerDiscord: string
  fillerWhatsapp: string
  website: string
}

export type TournamentRegistrationErrors = Partial<Record<'teamName' | 'teamTag' | 'fillerDiscord' | 'fillerWhatsapp' | 'players', string>> & {
  playerErrors?: Partial<Record<'ign' | 'gameId' | 'role' | 'discord', string>>[]
}

export const tournamentPlayerLabels = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Substitute']

export const emptyTournamentRegistration: TournamentRegistrationInput = {
  teamName: '',
  teamTag: '',
  players: tournamentPlayerLabels.map((label) => ({ label, ign: '', gameId: '', role: '', discord: '' })),
  fillerDiscord: '',
  fillerWhatsapp: '',
  website: '',
}

export const tournamentRoles = [
  { value: 'exp', label: 'EXP' },
  { value: 'gold', label: 'Gold' },
  { value: 'jungle', label: 'Jungle' },
  { value: 'mid', label: 'Mid' },
  { value: 'roam', label: 'Roam' },
]

export function cleanTournamentRegistration(raw: Partial<Record<keyof TournamentRegistrationInput, unknown>>): TournamentRegistrationInput {
  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const rawPlayers = Array.isArray(raw.players) ? raw.players : []
  const players = tournamentPlayerLabels.map((label, index) => {
    const item = (rawPlayers[index] ?? {}) as Partial<TournamentPlayerInput>
    return {
      label,
      ign: text(item.ign, 40),
      gameId: text(item.gameId, 20),
      role: tournamentRoles.some((role) => role.value === item.role) ? String(item.role) : '',
      discord: text(item.discord, 40),
    }
  })
  return {
    teamName: text(raw.teamName, 60),
    teamTag: text(raw.teamTag, 10),
    players,
    fillerDiscord: text(raw.fillerDiscord, 40),
    fillerWhatsapp: text(raw.fillerWhatsapp, 20),
    website: text(raw.website, 100),
  }
}

export function validateTournamentRegistration(input: TournamentRegistrationInput): TournamentRegistrationErrors {
  const errors: TournamentRegistrationErrors = {}
  if (input.teamName.length < 2) errors.teamName = 'Enter your team name.'
  if (input.teamTag.length > 10) errors.teamTag = 'Keep the tag under 10 characters.'
  const playerErrors: TournamentRegistrationErrors['playerErrors'] = []
  let anyPlayerError = false
  input.players.forEach((player, index) => {
    const per: Partial<Record<'ign' | 'gameId' | 'role' | 'discord', string>> = {}
    if (player.ign.length < 2) per.ign = 'Enter the in-game name.'
    if (!/^\d{5,15}$/.test(player.gameId)) per.gameId = 'Game ID should be numbers only (5–15 digits).'
    if (!tournamentRoles.some((role) => role.value === player.role)) per.role = 'Choose a role.'
    if (player.discord.length < 2) per.discord = 'Enter the Discord ID.'
    playerErrors[index] = per
    if (Object.keys(per).length) anyPlayerError = true
  })
  if (anyPlayerError) {
    errors.players = 'Check every player — each one needs an in-game name, game ID, role and Discord ID.'
    errors.playerErrors = playerErrors
  }
  if (input.fillerDiscord.length < 2) errors.fillerDiscord = 'Enter your Discord ID.'
  if (!/^[+\d][\d\s-]{7,17}$/.test(input.fillerWhatsapp)) errors.fillerWhatsapp = 'Enter a valid WhatsApp number.'
  return errors
}
