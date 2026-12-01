// All site videos in one place. To change a video, paste the new YouTube ID
// (the part after youtu.be/ or watch?v=) into `youtubeId`.

// Public video shown above the consultation form (English and Arabic pages)
export const formVideo = {
  youtubeId: 'LMAvskS0_rM',
  title: {
    en: 'Before you fill the form',
    ar: 'قبل أن تملأ النموذج',
  },
};

// Hidden pages, reachable only by direct link: https://2italy.co/watch/<slug>
// Changing a slug changes the link, so any old link you already sent will stop working.
export const hiddenVideos = [
  { key: 'confirmation', slug: 'xfwu8v-confirmation', youtubeId: 'ty_sB8dTe0c', title: "You're booked!" },
  { key: 'not-yet', slug: 'ja5um9-not-yet', youtubeId: 'oxtt1PD-ASs', title: "Not ready yet? Here's what to do" },
  { key: 'process', slug: 'az5tdt-process', youtubeId: 'LdsCtrvLIhs', title: 'The full journey, step by step' },
  { key: 'questions', slug: 'yz6jdz-questions', youtubeId: 'PFJbtsa_xTE', title: 'Your questions, answered' },
  { key: 'pricing', slug: 'qrfy8q-pricing', youtubeId: 'iQSrI25KSwc', title: "What you pay, and how you're protected" },
];
