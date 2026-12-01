'use client';

import { useState } from 'react';

// Lightweight YouTube embed: shows only the thumbnail until tapped, then loads
// the privacy-enhanced (youtube-nocookie) player. Saves ~1 MB on slow phones.
export default function VideoEmbed({ youtubeId, title, playLabel = 'Play video' }) {
  const [playing, setPlaying] = useState(false);
  const params = 'autoplay=1&rel=0&modestbranding=1&playsinline=1';

  return (
    <div className="video-embed">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?${params}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" className="video-embed-poster" onClick={() => setPlaying(true)} aria-label={`${playLabel}: ${title}`}>
          <img
            src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            width="480"
            height="360"
          />
          <span className="video-embed-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
