/** What people can write to Moriel about. `/speaking?type=podcast` opens the form with that one chosen. */
export const BOOKING = [
  { value: 'speaking', label: 'Speaking at an event', tag: 'Speaking' },
  { value: 'workshop', label: 'Workshop', tag: 'Workshop' },
  { value: 'comedy', label: 'Comedy set', tag: 'Comedy' },
  { value: 'podcast', label: 'Podcast or interview', tag: 'Podcast' },
  { value: 'other', label: 'Something else', tag: 'Contact' },
] as const
export type Booking = typeof BOOKING[number]['value']

export const isBooking = (value: unknown): value is Booking => BOOKING.some(b => b.value === value)

/** The email subject: "[Speaking] DDD Europe 2027". */
export function bookingSubject(type: Booking, answers: FormData) {
  const about = answers.get(type === 'podcast' ? 'show' : type === 'other' ? 'fullname' : 'event')
  return `[${BOOKING.find(b => b.value === type)!.tag}] ${String(about ?? '').trim()}`
}
