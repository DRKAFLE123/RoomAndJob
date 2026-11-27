export type VideoPlatform = 'tiktok' | 'facebook' | 'youtube' | 'instagram' | 'other';

export interface VideoPlatformInfo {
  platform: VideoPlatform;
  platformName: string;
  badgeLabel: string;
  ctaText: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  buttonClass: string;
  embedUrl?: string | null;
}

export function getVideoPlatformInfo(url: string = ''): VideoPlatformInfo {
  const cleanUrl = url.trim().toLowerCase();

  // TikTok
  if (cleanUrl.includes('tiktok.com')) {
    return {
      platform: 'tiktok',
      platformName: 'TikTok',
      badgeLabel: 'TikTok Video',
      ctaText: 'Watch on TikTok ↗',
      bgClass: 'bg-black text-white',
      textClass: 'text-white',
      borderClass: 'border-neutral-700',
      buttonClass: 'bg-black hover:bg-neutral-800 text-white font-black border border-neutral-700 shadow-2xs',
    };
  }

  // Facebook (Reels or Video)
  if (cleanUrl.includes('facebook.com') || cleanUrl.includes('fb.watch') || cleanUrl.includes('fb.com')) {
    return {
      platform: 'facebook',
      platformName: 'Facebook',
      badgeLabel: 'Facebook Reel',
      ctaText: 'Watch on Facebook ↗',
      bgClass: 'bg-blue-50 text-[#1877F2]',
      textClass: 'text-[#1877F2]',
      borderClass: 'border-[#1877F2]/40',
      buttonClass: 'bg-[#1877F2] hover:bg-[#166fe5] text-white font-black shadow-2xs',
    };
  }

  // YouTube (Video or Shorts)
  if (cleanUrl.includes('youtube.com') || cleanUrl.includes('youtu.be')) {
    // Extract video ID for possible embed
    let embedUrl: string | null = null;
    try {
      if (cleanUrl.includes('youtu.be/')) {
        const id = url.split('youtu.be/')[1]?.split('?')[0];
        if (id) embedUrl = `https://www.youtube.com/embed/${id}`;
      } else if (cleanUrl.includes('youtube.com/watch')) {
        const urlObj = new URL(url);
        const v = urlObj.searchParams.get('v');
        if (v) embedUrl = `https://www.youtube.com/embed/${v}`;
      } else if (cleanUrl.includes('youtube.com/shorts/')) {
        const id = url.split('youtube.com/shorts/')[1]?.split('?')[0];
        if (id) embedUrl = `https://www.youtube.com/embed/${id}`;
      }
    } catch (e) {}

    return {
      platform: 'youtube',
      platformName: 'YouTube',
      badgeLabel: 'YouTube Video',
      ctaText: 'Watch on YouTube ↗',
      bgClass: 'bg-red-50 text-[#E60000]',
      textClass: 'text-[#E60000]',
      borderClass: 'border-[#E60000]/40',
      buttonClass: 'bg-[#E60000] hover:bg-[#cc0000] text-white font-black shadow-2xs',
      embedUrl,
    };
  }

  // Instagram
  if (cleanUrl.includes('instagram.com')) {
    return {
      platform: 'instagram',
      platformName: 'Instagram',
      badgeLabel: 'Instagram Reel',
      ctaText: 'Watch on Instagram ↗',
      bgClass: 'bg-pink-50 text-[#E1306C]',
      textClass: 'text-[#E1306C]',
      borderClass: 'border-[#E1306C]/40',
      buttonClass: 'bg-[#E1306C] hover:bg-[#c8235a] text-white font-black shadow-2xs',
    };
  }

  // Generic / Other
  return {
    platform: 'other',
    platformName: 'Video Tour',
    badgeLabel: 'Video Walkthrough',
    ctaText: 'Watch Video ↗',
    bgClass: 'bg-blue-50 text-[#073B70]',
    textClass: 'text-[#073B70]',
    borderClass: 'border-[#073B70]/30',
    buttonClass: 'bg-[#073B70] hover:bg-[#052A50] text-white font-black shadow-2xs',
  };
}
