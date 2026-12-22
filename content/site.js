// All words, prices and photos on the page. Edit here; the components only do layout.
import carriage from '@/assets/photos/carriage.webp';
import cottages from '@/assets/photos/cottages.webp';
import couple from '@/assets/photos/couple.webp';
import front from '@/assets/photos/front.webp';
import haldi from '@/assets/photos/haldi.webp';
import lawn from '@/assets/photos/lawn.webp';
import path from '@/assets/photos/path.webp';
import poolside from '@/assets/photos/poolside.webp';
import raft from '@/assets/photos/raft.webp';
import rapid from '@/assets/photos/rapid.webp';
import river from '@/assets/photos/river.webp';
import room from '@/assets/photos/room.webp';
import sangeet from '@/assets/photos/sangeet.webp';
import timber from '@/assets/photos/timber.webp';
import twin from '@/assets/photos/twin.webp';
import valley from '@/assets/photos/valley.webp';
import yoga from '@/assets/photos/yoga.webp';

export const LIVE = process.env.NEXT_PUBLIC_SITE_LIVE === 'true';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const resort = {
  name: 'Gateway Camp & Resort',
  phone: '919548270709',
  phoneText: '+91 95482 70709',
  address: 'Jogiyana, Ghattu Ghat, Mohan Chatti, Neelkanth Temple Road, Uttarakhand.',
  title: 'Gateway Camp & Resort | Riverside cottages near Rishikesh',
  description: 'AC cottages on the river at Jogiyana, 16 km from Rishikesh. Pool, buffet meals, rafting, riverside weddings and bonfire nights. From ₹2,500 a person.',
};

export const hero = { title: 'Wake up where the river does', text: 'Air-conditioned cottages on the riverbank at Jogiyana, 16 km from Rishikesh.' };

// The 3D day. "time" labels the switch; "photo" is the real picture that opens beside the scene.
export const chapters = [
  { time: 'Dawn' },
  { time: 'Morning', word: 'Wake', text: 'Red timber cottages with white railings, right on the lawn. Every one has air conditioning and its own washroom.', link: { label: 'See the rooms', href: '#rooms' }, photo: { src: front, alt: 'The real red timber cottages seen from the lawn' } },
  { time: 'Midday', word: 'Leap', text: 'White-water rafting with a guide, helmet and life jacket. Zipline, giant swing and bungee can be added to your stay.', link: { label: 'Ask about rafting', ask: 'river rafting' }, photo: { src: raft, alt: 'A raft full of guests going through white water' } },
  { time: 'Golden hour', word: 'Float', text: 'The pool looks across the lawn to the hills. Stay in until the lamps come on.', link: { label: 'See the pool', href: '#pool' }, photo: { src: poolside, alt: 'The real swimming pool lit up after dark' } },
  { time: 'Dusk', word: 'Vow', text: 'Haldi by the pool, pheras on the riverbank, sangeet on the lawn. Cottages for up to 120 of your guests.', link: { label: 'Plan a wedding', ask: 'a wedding at the resort' }, photo: { src: carriage, alt: 'A couple in wedding clothes in a flower-covered Gateway carriage' } },
  { time: 'Night', word: 'Rest', text: 'Music in the evening, and a bonfire through the winter months. Your cottage is a short walk back across the grass.', link: { label: 'Book a stay', ask: 'booking a stay' } },
];

// Strings and photos alternate inside one sentence.
export const intro = ['Sixteen kilometres from Rishikesh, a wide green lawn,', lawn, 'red timber cottages', front, 'and a clear mountain river', river, 'at the door.'];

export const panels = [
  { id: 'stay', word: 'Stay', src: cottages, alt: 'Two-storey red timber cottages with white railings facing the lawn, forested hills behind', text: 'Two floors of red timber around one wide lawn, with the hills standing right behind.', link: { label: 'Ask for dates', ask: 'cottage availability' } },
  { id: 'river', word: 'River', src: river, focus: '30% 50%', alt: 'The turquoise river Huel curving past a pebble beach below green hills', text: 'The Huel runs clear and cold past the pebble beach in front of the resort.', link: { label: 'Plan a river day', ask: 'a day on the river' }, side: { src: rapid, alt: 'A raft in blue rapids' } },
  { id: 'pool', word: 'Unwind', src: poolside, focus: '50% 100%', dim: true, alt: 'The swimming pool glowing blue at night', text: 'Dinner is a buffet, there is music on the lawn, and the pool glows until late.', link: { label: 'See the rates', href: '#rates' } },
  { id: 'marry', word: 'Marry', src: couple, focus: '77% 8%', alt: 'A bride and groom in coral wedding clothes, laughing', text: 'Haldi, mehndi, sangeet and the wedding itself, hosted in one valley.', link: { label: 'Plan a wedding', ask: 'a wedding at the resort' } },
];

export const rooms = {
  src: room, alt: 'Cottage bedroom with two double beds, gold-veined marble wall panels and a window to the lawn',
  title: 'Marble, warm wood and room for the family',
  text: 'Two double beds with fresh white linen, a sofa, air conditioning and a private washroom. Lunch, evening snacks, dinner and breakfast are part of the stay.',
};
export const breathe = { src: yoga, alt: 'A woman meditating on the lawn in front of the cottages at sunrise', word: 'Breathe', text: 'Morning yoga and pranayama on the grass, before the valley warms up. Ask for the yoga package when you book.' };

export const moments = [
  { src: timber, text: 'The single-storey cottages' }, { src: haldi, text: 'Haldi' }, { src: path, text: 'The garden path' },
  { src: twin, text: 'Two double beds, fresh linen' }, { src: sangeet, text: 'Sangeet night' }, { src: valley, text: 'The lawn and pool from above' },
  { src: carriage, text: 'The wedding carriage' }, { src: lawn, text: 'The big lawn' }, { src: raft, text: 'Rafting' },
];

export const plans = [
  { name: 'The stay', text: 'AC cottage, lunch, snacks, dinner and breakfast, pool, games and Wi-Fi.', price: '2,500' },
  { name: 'Stay and raft', text: 'Everything in the stay, with a guided rafting run.', price: '2,900' },
  { name: 'Stay, raft and bungee', text: 'Everything above, and one very long jump.', price: '6,800' },
];
export const extras = [['River rafting', '800'], ['Giant swing', '1,000'], ['Reverse bungee', '1,500'], ['Zipline', '2,000'], ['Bungee jumping', '3,500'], ['Paragliding', '3,500']];

export const menu = [
  { word: 'Stay', href: '#stay', src: cottages }, { word: 'River', href: '#river', src: river }, { word: 'Unwind', href: '#pool', src: poolside },
  { word: 'Marry', href: '#marry', src: couple }, { word: 'Breathe', href: '#breathe', src: yoga }, { word: 'Rates', href: '#rates', src: room },
];
