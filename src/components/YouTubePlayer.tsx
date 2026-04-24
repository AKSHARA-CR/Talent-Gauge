import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Play, Clock } from 'lucide-react';

interface YouTubePlayerProps {
  youtubeUrl: string;
  title: string;
  duration: number;
  onComplete?: () => void;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  youtubeUrl,
  title,
  duration,
  onComplete
}) => {
  // Extract video ID from YouTube URL (supports multiple formats)
  const getYouTubeVideoId = (url: string): string | null => {
    try {
      // Support various YouTube URL formats:
      // - https://www.youtube.com/watch?v=VIDEO_ID
      // - https://youtu.be/VIDEO_ID
      // - https://www.youtube.com/embed/VIDEO_ID
      // - https://www.youtube.com/v/VIDEO_ID
      // - https://m.youtube.com/watch?v=VIDEO_ID
      // - https://www.youtube.com/shorts/VIDEO_ID
      const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]*).*/;
      const match = url.match(regExp);
      return (match && match[1] && match[1].length === 11) ? match[1] : null;
    } catch (error) {
      console.error('Error parsing YouTube URL:', error);
      return null;
    }
  };

  const videoId = getYouTubeVideoId(youtubeUrl);
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : null;

  const handleMarkComplete = () => {
    onComplete?.();
  };

  if (!embedUrl) {
    return (
      <Card className="p-6">
        <div className="text-center text-red-600">
          <p className="font-semibold">Invalid YouTube URL</p>
          <p className="text-sm mt-1">Please check the video link</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Play className="w-5 h-5 text-red-500" />
            {title}
          </h3>
          <Badge variant="secondary" className="bg-red-600 text-white">
            <Clock className="w-3 h-3 mr-1" />
            {duration} min
          </Badge>
        </div>
        
        <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Open in YouTube
          </a>
          
          <Button
            onClick={handleMarkComplete}
            className="bg-green-600 hover:bg-green-700"
          >
            Mark as Complete
          </Button>
        </div>
        
        <div className="mt-3 text-sm text-gray-600">
          <p>💡 <strong>Tip:</strong> Take notes while watching and practice the concepts discussed.</p>
        </div>
      </div>
    </Card>
  );
};
