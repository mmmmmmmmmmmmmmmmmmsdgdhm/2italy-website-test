import Image from 'next/image';
import { notFound } from 'next/navigation';
import VideoEmbed from '../../components/VideoEmbed';
import { hiddenVideos } from '../../videos';

const WHATSAPP_NUMBER = '971581808979';

// Only the slugs in app/videos.js exist; anything else under /watch is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return hiddenVideos.map((v) => ({ slug: v.slug }));
}

function findVideo(slug) {
  return hiddenVideos.find((v) => v.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const video = findVideo(slug);
  if (!video) return {};
  return {
    title: video.title,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
}

export default async function WatchPage({ params }) {
  const { slug } = await params;
  const video = findVideo(slug);
  if (!video) notFound();

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi 2italy! I have a question about the video "${video.title}".`)}`;

  return (
    <main className="watch-page">
      <div className="watch-inner">
        <Image
          src="/brand-assets/Asset 165000px.png"
          alt="2italy"
          width={3661}
          height={5000}
          sizes="48px"
          priority
          className="watch-logo"
        />
        <h1 className="watch-title">{video.title}</h1>
        <VideoEmbed youtubeId={video.youtubeId} title={video.title} />
        <p className="watch-next">Your next video arrives soon on WhatsApp.</p>
        <a href={waLink} target="_blank" rel="noopener noreferrer" className="watch-wa">
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
            <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-1-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4C8.3 7 7.5 7.8 7.5 9.4c0 1.6 1.2 3.2 1.3 3.4.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 1.9-.8 2.1-1.5.2-.7.2-1.4.1-1.5-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.4A10 10 0 1 0 12 2z" />
          </svg>
          Questions? WhatsApp us
        </a>
      </div>
    </main>
  );
}
