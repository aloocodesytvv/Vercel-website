'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminConfigured, assertAdmin, checkPassword, createSession, destroySession } from './auth'
import { ensureSchema, getSql } from './db'
import { isOverLimit, recordHit } from './rate-limit'
import { boardBannerFor, statuses } from './site'
import { cleanBoardPost, cleanTournament, validateBoardPost, validateTournament, type BoardPostErrors, type BoardPostInput, type TournamentErrors, type TournamentInput } from './validation'

export type LoginState = { error?: string } | undefined

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: 'Admin password is not configured yet. Add ADMIN_PASSWORD in project Vars.' }
  // 5 wrong tries per IP per 15 minutes — without this, the single admin
  // password could be guessed forever (the 800 ms delay alone is not a lock).
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (isOverLimit(`login:${ip}`, 5, 15 * 60 * 1000)) {
    return { error: 'Too many attempts. Try again in 15 minutes.' }
  }
  const password = String(formData.get('password') ?? '')
  if (!checkPassword(password)) {
    recordHit(`login:${ip}`)
    await new Promise((resolve) => setTimeout(resolve, 800))
    return { error: 'Incorrect password.' }
  }
  try {
    await createSession()
  } catch {
    // The session secret is missing — admin login is refused rather than
    // falling back to a weaker signing key (see lib/auth.ts).
    return { error: 'Admin session secret is not configured. Add ADMIN_SESSION_SECRET in project Vars.' }
  }
  redirect('/admin')
}

export async function logoutAction() {
  await destroySession()
  redirect('/admin/login')
}

export async function updateApplicationAction(formData: FormData) {
  await assertAdmin()
  await ensureSchema()
  const id = Number(formData.get('id'))
  const requested = String(formData.get('quick') || formData.get('status') || '')
  const status = statuses.find((item) => item.value === requested)?.value
  const rating = Math.min(5, Math.max(0, Number(formData.get('rating')) || 0))
  const adminNotes = String(formData.get('adminNotes') ?? '').slice(0, 4000)
  const publicNote = String(formData.get('publicNote') ?? '').slice(0, 600)
  if (!Number.isInteger(id) || !status) return

  const sql = getSql()
  await sql`UPDATE applications
    SET status = ${status}, rating = ${rating}, admin_notes = ${adminNotes}, public_note = ${publicNote}, updated_at = NOW()
    WHERE id = ${id}`
  revalidatePath('/admin', 'layout')
  redirect(`/admin/applications/${id}?saved=1`)
}

export async function deleteApplicationAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id)) return
  await getSql()`DELETE FROM applications WHERE id = ${id}`
  revalidatePath('/admin', 'layout')
  redirect('/admin/applications')
}

export async function setMessageStatusAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  const status = formData.get('status') === 'handled' ? 'handled' : 'new'
  if (!Number.isInteger(id)) return
  await getSql()`UPDATE contact_messages SET status = ${status} WHERE id = ${id}`
  revalidatePath('/admin', 'layout')
}

export async function deleteMessageAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id)) return
  await getSql()`DELETE FROM contact_messages WHERE id = ${id}`
  revalidatePath('/admin', 'layout')
}

export async function setBoardPostStatusAction(formData: FormData) {
  await assertAdmin()
  await ensureSchema()
  const id = Number(formData.get('id'))
  const status = String(formData.get('status') ?? '')
  if (!Number.isInteger(id) || !['approved', 'declined', 'pending'].includes(status)) return
  const sql = getSql()
  // Approving a featured post starts its featuring clock now.
  await sql`UPDATE board_posts
    SET status = ${status}, updated_at = NOW(),
      featured_until = CASE WHEN ${status} = 'approved' AND featured_days > 0
        THEN NOW() + featured_days * INTERVAL '1 day' ELSE featured_until END
    WHERE id = ${id}`
  revalidatePath('/admin/board')
  revalidatePath('/board')
  revalidatePath('/')
}

// Owner adds a featured post himself: it goes live immediately, in gold,
// and it is free — no payment. Same fields as the public board form.
export async function addBoardPostAction(input: BoardPostInput): Promise<{ ok: boolean; errors?: BoardPostErrors }> {
  await assertAdmin()
  const cleaned = cleanBoardPost(input)
  const errors = validateBoardPost(cleaned)
  if (cleaned.featuredDays < 1 || cleaned.featuredDays > 7) {
    errors.featuredDays = 'Pick 1 to 7 days of featuring.'
  }
  if (Object.keys(errors).length) return { ok: false, errors }
  await ensureSchema()
  const sql = getSql()
  const banner = boardBannerFor(`${cleaned.orgName}:${cleaned.title}`)
  // Owner posts go live featured straight away, so the clock starts now.
  const featuredUntil = new Date(Date.now() + cleaned.featuredDays * 86400000).toISOString()
  await sql`INSERT INTO board_posts
    (category, post_type, org_name, title, detail, role_needed, rank, speciality, experience, languages, sells, buy_how,
     instagram, contact_type, contact_value, logo, banner, featured_days, featured_until, status, owner_added)
    VALUES (${cleaned.category}, ${cleaned.postType}, ${cleaned.orgName}, ${cleaned.title}, ${cleaned.detail}, ${cleaned.roleNeeded},
      ${cleaned.rank}, ${cleaned.speciality}, ${cleaned.experience}, ${cleaned.languages}, ${cleaned.sells},
      ${cleaned.buyHow}, ${cleaned.instagram}, ${cleaned.contactType}, ${cleaned.contact}, ${cleaned.logo},
      ${banner}, ${cleaned.featuredDays}, ${featuredUntil}, 'approved', TRUE)`
  revalidatePath('/admin/board')
  revalidatePath('/board')
  revalidatePath('/')
  redirect('/admin/board?added=1')
}

// Change the featuring of a live post: 1–7 days to lower or extend it,
// 0 to unfeature it (it stays live as a standard blue listing).
export async function setBoardPostFeaturedAction(formData: FormData) {
  await assertAdmin()
  await ensureSchema()
  const id = Number(formData.get('id'))
  const days = Number(formData.get('featuredDays'))
  if (!Number.isInteger(id) || ![0, 1, 2, 3, 4, 5, 6, 7].includes(days)) return
  const sql = getSql()
  // Changing the duration restarts the featuring clock from now;
  // unfeaturing (0 days) clears it.
  await sql`UPDATE board_posts
    SET featured_days = ${days}, updated_at = NOW(),
      featured_until = CASE WHEN ${days} > 0 THEN NOW() + ${days} * INTERVAL '1 day' ELSE NULL END
    WHERE id = ${id}`
  revalidatePath('/admin/board')
  revalidatePath('/board')
  revalidatePath('/')
}

export async function deleteBoardPostAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id)) return
  await getSql()`DELETE FROM board_posts WHERE id = ${id}`
  revalidatePath('/admin/board')
  revalidatePath('/board')
  revalidatePath('/')
}

// ---- Tournaments (admin only) ----
// Only the user adds tournaments — he talks to organisers personally, then
// puts the whole tournament on the site himself from the admin panel. There
// is no organiser-facing form and no approval flow: it goes live straight
// away, exactly like an owner-added board post.
export async function addTournamentAction(input: TournamentInput): Promise<{ ok: boolean; errors?: TournamentErrors }> {
  await assertAdmin()
  const cleaned = cleanTournament(input)
  const errors = validateTournament(cleaned)
  if (Object.keys(errors).length) return { ok: false, errors }
  await ensureSchema()
  const sql = getSql()
  if (cleaned.featured) await sql`UPDATE tournaments SET featured = FALSE`
  await sql`INSERT INTO tournaments
    (title, host_org, poster, dates_label, registration_deadline, prize_pool, format, slots, rules,
     discord_webhook, discord_invite, featured)
    VALUES (${cleaned.title}, ${cleaned.hostOrg}, ${cleaned.poster}, ${cleaned.datesLabel},
      ${cleaned.registrationDeadline || null}, ${Number(cleaned.prizePool)}, ${cleaned.format}, ${Number(cleaned.slots)},
      ${cleaned.rules}, ${cleaned.discordWebhook}, ${cleaned.discordInvite}, ${cleaned.featured})`
  revalidatePath('/admin/tournaments')
  revalidatePath('/tournaments')
  revalidatePath('/')
  redirect('/admin/tournaments?added=1')
}

export async function updateTournamentAction(input: TournamentInput): Promise<{ ok: boolean; errors?: TournamentErrors }> {
  await assertAdmin()
  const cleaned = cleanTournament(input)
  const errors = validateTournament(cleaned)
  if (!cleaned.id) errors.title = 'Tournament not found.'
  if (Object.keys(errors).length) return { ok: false, errors }
  await ensureSchema()
  const sql = getSql()
  if (cleaned.featured) await sql`UPDATE tournaments SET featured = FALSE WHERE id <> ${cleaned.id}`
  await sql`UPDATE tournaments SET
      title = ${cleaned.title}, host_org = ${cleaned.hostOrg}, poster = ${cleaned.poster},
      dates_label = ${cleaned.datesLabel}, registration_deadline = ${cleaned.registrationDeadline || null},
      prize_pool = ${Number(cleaned.prizePool)}, format = ${cleaned.format}, slots = ${Number(cleaned.slots)},
      rules = ${cleaned.rules}, discord_webhook = ${cleaned.discordWebhook}, discord_invite = ${cleaned.discordInvite},
      featured = ${cleaned.featured}, updated_at = NOW()
    WHERE id = ${cleaned.id}`
  revalidatePath('/admin/tournaments')
  revalidatePath('/tournaments')
  revalidatePath('/')
  redirect(`/admin/tournaments/${cleaned.id}?saved=1`)
}

export async function deleteTournamentAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id)) return
  // Registrations go with the tournament (ON DELETE CASCADE).
  await getSql()`DELETE FROM tournaments WHERE id = ${id}`
  revalidatePath('/admin/tournaments')
  revalidatePath('/tournaments')
  revalidatePath('/')
}

// Featuring a tournament makes it the big card on the list page. Only one
// tournament is featured at a time — featuring one unfeatures the rest.
export async function setTournamentFeaturedAction(formData: FormData) {
  await assertAdmin()
  await ensureSchema()
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id)) return
  const sql = getSql()
  await sql`UPDATE tournaments SET featured = FALSE`
  await sql`UPDATE tournaments SET featured = TRUE, updated_at = NOW() WHERE id = ${id}`
  revalidatePath('/admin/tournaments')
  revalidatePath('/tournaments')
  revalidatePath('/')
}

export async function deleteTournamentRegistrationAction(formData: FormData) {
  await assertAdmin()
  const id = Number(formData.get('id'))
  const tournamentId = Number(formData.get('tournamentId'))
  if (!Number.isInteger(id)) return
  await getSql()`DELETE FROM tournament_registrations WHERE id = ${id}`
  revalidatePath('/admin/tournaments')
  revalidatePath('/tournaments')
  revalidatePath('/')
  if (Number.isInteger(tournamentId)) redirect(`/admin/tournaments/${tournamentId}?deleted=1`)
}
