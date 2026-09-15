export const mediaSlots = {
  events: {
    label: 'Events & packages photo',
    kind: 'image',
    src: '/media/private-event-reception.png',
    alt: 'Event setting',
  },
  welcome: {
    label: 'Welcome video',
    kind: 'video',
    src: 'https://d2ol7oe51mr4n9.cloudfront.net/user_2zFvZFghpuB0eHFJ9dts4QnWDxL/0436f62d-1a3d-4217-b97c-efa76f2d5e28.mp4',
    alt: 'Welcome from Carlos',
  },
  cover: {
    label: 'Welcome video cover photo',
    kind: 'image',
    src: '/media/carlos-editorial-portrait.png',
    alt: 'Carlos Ontiveros, the barber behind Los Cuts',
  },
} as const;
export type MediaSlot = keyof typeof mediaSlots;
export type SiteMedia = Record<MediaSlot, { src: string; alt: string }>;
