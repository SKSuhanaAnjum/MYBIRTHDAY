// Everything you might want to change lives in this file:
// names, the secret code, photo captions, the letter and the book notes.

export const NAME = 'Suhana';
export const FULL_NAME = 'Suhana Anjum';
export const BIRTHDAY = { day: 13, month: 12 }; // 13 December
export const SIGN_OFF = '— your brother';

// The keypad code in "The Blossom Path". Her birthday as DDMM (MMDD works too).
export const CODES = ['1312', '1213'];

// `pos` = which part of the photo stays in view on tall cards,
// `sq`  = the same for the small square tiles at the end of "The Starry Night".
export const PHOTOS = [
  { src: 'assets/photos/suhana-1.jpg', caption: 'purple really suits you ✨', pos: '50% 30%', sq: '50% 28%' },
  { src: 'assets/photos/suhana-2.jpg', caption: 'the bear-cap era 🐻', pos: '50% 45%', sq: '50% 42%' },
  { src: 'assets/photos/suhana-3.jpg', caption: 'royalty, obviously 👑', pos: '50% 25%', sq: '50% 18%' },
  { src: 'assets/photos/suhana-4.jpg', caption: 'too cool for the sun 😎', pos: '50% 35%', sq: '50% 22%' },
];

export const CAT_GIF = 'assets/dancing-cat.gif';

// How late the wishes are, worked out from today's date.
export function lateDays(now = new Date()) {
  let bd = new Date(now.getFullYear(), BIRTHDAY.month - 1, BIRTHDAY.day);
  if (now < bd) bd = new Date(now.getFullYear() - 1, BIRTHDAY.month - 1, BIRTHDAY.day);
  return Math.floor((now - bd) / 864e5);
}
export function lateLabel(n = lateDays()) {
  if (n <= 0) return 'right on time';
  return n === 1 ? '1 day late' : `${n} days late`;
}

// Way 01, after the second blossom.
export const HELLO = (late) => [
  `Hey ${NAME},`,
  late === 'right on time' ? 'I made it on time this year…' : `I know these wishes are ${late}…`,
  "and this isn't a normal birthday card either.",
  'But I made it just for you, Sis. 🌸',
];

// Way 01, the letter under the lamp. One string per paragraph.
export const LETTER = (late) => [
  `Happiest birthday, ${NAME}! 🎂`,
  late === 'right on time'
    ? 'For once I am right on time, so you are getting every single wish today. 😄'
    : `Okay, okay… I know I'm ${late}. But the wishes aren't. I've just been saving them up, so you're getting double. 😄`,
  "We only know each other from behind our screens, but somewhere along the way you became like a little sister to me. 🌸",
  'Thank you for the laughs, the random chats, and for always being so kind and so real.',
  'I hope this new year of yours brings good health, big wins, peace of mind and lots of reasons to smile, just like you do in these pictures. ✨',
  'May Allah bless you with happiness, success and everything good your heart wishes for. 🤲',
  'Stay the way you are: kind, cheerful and always shining.',
  'Happy birthday once again, Sis!',
  SIGN_OFF,
];

// Way 02, the countdown. '*' draws a star.
export const COUNTDOWN = ['3', '2', '1', 'Happy', 'Birthday', NAME, '*'];

// Way 02, the note above the photo book: one per page turn, then the closing line.
export const BOOK_NOTES = [
  `Happy birthday, ${NAME}! 🎂`,
  'Keep smiling like this. It really suits you ✨',
  'Even the cat showed up to wish you 🐱',
  'Happy birthday once again, Sis! 🌸',
];

// Way 02, the last page of the book.
export const LAST_PAGE = ['Late, but with the warmest wishes.', 'Stay happy, stay blessed and keep shining, Sis ✦', SIGN_OFF];
