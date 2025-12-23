"use client";

import { useState, useEffect } from "react";

/**
 * VideoPlayer Component
 *
 * A robust video player that handles:
 * - YouTube URLs (regular, short, and embed)
 * - Vimeo URLs
 * - Direct video file URLs (mp4, webm, ogg)
 * - Google Drive video links
 */

// Helper function to extract YouTube video ID
function getYouTubeVideoId(url) {
  if (!url) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /youtube\.com\/watch\?.*v=([^&\s]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Just the video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

// Helper function to extract Vimeo video ID
function getVimeoVideoId(url) {
  if (!url) return null;

  const patterns = [
    /vimeo\.com\/(\d+)/,
    /player\.vimeo\.com\/video\/(\d+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

// Helper function to check if URL is a direct video file
function isDirectVideoUrl(url) {
  if (!url) return false;
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
  const lowerUrl = url.toLowerCase();
  return videoExtensions.some(ext => lowerUrl.includes(ext));
}

// Helper function to get Google Drive embed URL
function getGoogleDriveEmbedUrl(url) {
  if (!url) return null;

  // Match Google Drive file URLs
  const patterns = [
    /drive\.google\.com\/file\/d\/([^/]+)/,
    /drive\.google\.com\/open\?id=([^&]+)/,
    /docs\.google\.com\/file\/d\/([^/]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  }
  return null;
}

export default function VideoPlayer({
  url,
  title = "Video",
  autoplay = false,
  className = "",
  onError = null,
  onLoad = null
}) {
  const [videoType, setVideoType] = useState(null);
  const [embedUrl, setEmbedUrl] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!url) {
      setError("No video URL provided");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Check YouTube
    const youtubeId = getYouTubeVideoId(url);
    if (youtubeId) {
      setVideoType("youtube");
      const autoplayParam = autoplay ? "&autoplay=1" : "";
      setEmbedUrl(`https://www.youtube.com/embed/${youtubeId}?rel=0${autoplayParam}`);
      setLoading(false);
      return;
    }

    // Check Vimeo
    const vimeoId = getVimeoVideoId(url);
    if (vimeoId) {
      setVideoType("vimeo");
      const autoplayParam = autoplay ? "&autoplay=1" : "";
      setEmbedUrl(`https://player.vimeo.com/video/${vimeoId}?${autoplayParam}`);
      setLoading(false);
      return;
    }

    // Check Google Drive
    const driveUrl = getGoogleDriveEmbedUrl(url);
    if (driveUrl) {
      setVideoType("gdrive");
      setEmbedUrl(driveUrl);
      setLoading(false);
      return;
    }

    // Check direct video URL
    if (isDirectVideoUrl(url)) {
      setVideoType("direct");
      setEmbedUrl(url);
      setLoading(false);
      return;
    }

    // Try to use URL directly as embed (for other embed URLs)
    if (url.includes("embed") || url.includes("player")) {
      setVideoType("iframe");
      setEmbedUrl(url);
      setLoading(false);
      return;
    }

    // Default to trying as direct video
    setVideoType("direct");
    setEmbedUrl(url);
    setLoading(false);

  }, [url, autoplay]);

  const handleVideoError = () => {
    setError("Failed to load video. Please check the URL.");
    if (onError) onError();
  };

  const handleVideoLoad = () => {
    setLoading(false);
    if (onLoad) onLoad();
  };

  // Loading state
  if (loading) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gray-900 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-gray-400">Loading video...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gray-900 ${className}`}>
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🎬</div>
          <h3 className="text-xl font-semibold text-white mb-2">Video Unavailable</h3>
          <p className="text-gray-400 max-w-md mx-auto mb-4">{error}</p>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gdsc-blue hover:underline text-sm"
            >
              Open video in new tab →
            </a>
          )}
        </div>
      </div>
    );
  }

  // No URL state
  if (!embedUrl) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gray-900 ${className}`}>
        <div className="text-center p-8">
          <div className="text-6xl mb-4 opacity-50">📹</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Video</h3>
          <p className="text-gray-400">This lesson doesn't have a video yet.</p>
        </div>
      </div>
    );
  }

  // Render YouTube or Vimeo or Google Drive (iframe)
  if (videoType === "youtube" || videoType === "vimeo" || videoType === "gdrive" || videoType === "iframe") {
    return (
      <div className={`w-full h-full ${className}`}>
        <iframe
          src={embedUrl}
          title={title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={handleVideoLoad}
          onError={handleVideoError}
        />
      </div>
    );
  }

  // Render direct video file
  if (videoType === "direct") {
    return (
      <div className={`w-full h-full bg-black ${className}`}>
        <video
          src={embedUrl}
          title={title}
          className="w-full h-full"
          controls
          autoPlay={autoplay}
          onLoadedData={handleVideoLoad}
          onError={handleVideoError}
          playsInline
        >
          <source src={embedUrl} type="video/mp4" />
          <source src={embedUrl} type="video/webm" />
          <source src={embedUrl} type="video/ogg" />
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  // Fallback
  return (
    <div className={`w-full h-full flex items-center justify-center bg-gray-900 ${className}`}>
      <div className="text-center p-8">
        <div className="text-6xl mb-4">🎬</div>
        <h3 className="text-xl font-semibold text-white mb-2">Unsupported Video Format</h3>
        <p className="text-gray-400 max-w-md mx-auto mb-4">
          This video format is not supported for inline playback.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-4 py-2 bg-gdsc-blue text-white rounded-lg hover:bg-blue-600 transition"
        >
          Open Video →
        </a>
      </div>
    </div>
  );
}
