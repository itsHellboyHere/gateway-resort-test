import { resort } from '@/content/site';
export const whatsapp = text => `https://wa.me/${resort.phone}?text=${encodeURIComponent(text)}`;
export const ask = topic => whatsapp(`Hello Gateway Camp & Resort, I would like to know about ${topic}.`);
