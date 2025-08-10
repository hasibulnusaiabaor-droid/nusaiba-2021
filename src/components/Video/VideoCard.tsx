import { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Play, Volume2, VolumeX, Settings, Monitor, PlayCircle, Zap } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Video } from '@/types';
import { useVideos } from '@/hooks/useVideos';

interface VideoCardProps {
  video: Video;
  isShort?: boolean;
}

export default function VideoCard({ video, isShort = false }: VideoCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [videoQuality, setVideoQuality] = useState<'auto' | '1080p' | '720p' | '480p'>('auto');
  const [autoplay, setAutoplay] = useState(false);
  const [hdEnabled, setHdEnabled] = useState(true);
  const [lowLatency, setLowLatency] = useState(false);
  const { likeVideo, shareVideo } = useVideos();
  const settingsRef = useRef<HTMLDivElement>(null);

  // Close settings when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    };

    if (showSettings) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  // Handle quality change with visual feedback
  const handleQualityChange = (quality: 'auto' | '1080p' | '720p' | '480p') => {
    setVideoQuality(quality);
    // Show brief feedback
    const qualityLabels = {
      'auto': 'Auto HD',
      '1080p': 'Full HD 1080p',
      '720p': 'HD 720p',
      '480p': 'SD 480p'
    };
    
    // You could add a toast notification here
    console.log(`Quality changed to: ${qualityLabels[quality]}`);
  };

  // Handle HD enhancement toggle
  const handleHdToggle = (enabled: boolean) => {
    setHdEnabled(enabled);
    console.log(`HD Enhancement: ${enabled ? 'Enabled' : 'Disabled'}`);
  };

  // Handle low latency toggle
  const handleLowLatencyToggle = (enabled: boolean) => {
    setLowLatency(enabled);
    console.log(`Low Latency: ${enabled ? 'Enabled' : 'Disabled'}`);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    if (!isLiked) {
      likeVideo(video.id);
    }
  };

  const handleShare = () => {
    shareVideo(video.id);
    // In real app, this would open share dialog
  };

  const formatCount = (count: number) => {
    if (count < 1000) return count.toString();
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
    return `${(count / 1000000).toFixed(1)}M`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isShort) {
    // Short video format (TikTok-style)
    return (
      <Card className="relative w-full max-w-sm mx-auto aspect-[9/16] bg-black rounded-xl overflow-hidden group">
        {/* Video background */}
        <div 
          className="absolute inset-0 cursor-pointer"
          onClick={() => setShowVideoPlayer(true)}
        >
          <img 
            src={video.thumbnailUrl} 
            alt={video.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full w-16 h-16 bg-white/20 backdrop-blur-sm hover:bg-white/30 hover:scale-110 transition-transform duration-200"
            onClick={() => setShowVideoPlayer(true)}
          >
            <Play className="h-8 w-8 text-white ml-1" />
          </Button>
        </div>

        {/* Right side actions */}
        <div className="absolute right-3 bottom-20 space-y-4">
          <div className="flex flex-col items-center space-y-1">
            <Button
              size="sm"
              variant="ghost"
              className={`rounded-full w-12 h-12 ${isLiked ? 'text-red-500' : 'text-white'} bg-black/20 backdrop-blur-sm`}
              onClick={handleLike}
            >
              <Heart className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
            <span className="text-xs text-white font-medium">{formatCount(video.likes)}</span>
          </div>

          <div className="flex flex-col items-center space-y-1">
            <Button
              size="sm"
              variant="ghost"
              className="rounded-full w-12 h-12 text-white bg-black/20 backdrop-blur-sm"
            >
              <MessageCircle className="h-6 w-6" />
            </Button>
            <span className="text-xs text-white font-medium">{formatCount(video.comments)}</span>
          </div>

          <div className="flex flex-col items-center space-y-1">
            <Button
              size="sm"
              variant="ghost"
              className="rounded-full w-12 h-12 text-white bg-black/20 backdrop-blur-sm"
              onClick={handleShare}
            >
              <Share2 className="h-6 w-6" />
            </Button>
            <span className="text-xs text-white font-medium">{formatCount(video.shares)}</span>
          </div>

          <div className="flex flex-col items-center space-y-1">
            <Button
              size="sm"
              variant="ghost"
              className="rounded-full w-12 h-12 text-white bg-black/20 backdrop-blur-sm"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="h-6 w-6" />
            </Button>
            <span className="text-xs text-white font-medium">Settings</span>
          </div>

          <Button
            size="sm"
            variant="ghost"
            className={`rounded-full w-12 h-12 ${isBookmarked ? 'text-yellow-500' : 'text-white'} bg-black/20 backdrop-blur-sm`}
            onClick={() => setIsBookmarked(!isBookmarked)}
          >
            <Bookmark className={`h-6 w-6 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-16 p-4 text-white">
          <div className="flex items-center space-x-2 mb-2">
            <Avatar className="w-8 h-8 border-2 border-white">
              <AvatarImage src={video.user.profilePicture} alt={video.user.name} />
              <AvatarFallback>{video.user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="font-semibold text-sm">{video.user.username}</span>
            {video.user.isVerified && (
              <Badge className="bg-blue-500 text-white text-xs p-1">✓</Badge>
            )}
          </div>
          <p className="text-sm mb-2 line-clamp-2">{video.description}</p>
          <div className="flex flex-wrap gap-1">
            {video.hashtags.map((tag) => (
              <span key={tag} className="text-xs text-blue-200">#{tag}</span>
            ))}
          </div>
        </div>

        {/* Mute/Unmute button */}
        <Button
          size="sm"
          variant="ghost"
          className="absolute top-4 right-4 rounded-full w-8 h-8 text-white bg-black/20 backdrop-blur-sm"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>

        {/* Settings button */}
        <Button
          size="sm"
          variant="ghost"
          className="absolute top-16 right-4 rounded-full w-8 h-8 text-white bg-black/20 backdrop-blur-sm"
          onClick={() => setShowSettings(!showSettings)}
        >
          <Settings className="h-4 w-4" />
        </Button>

        {/* Settings Panel for Short Videos */}
        {showSettings && (
          <div ref={settingsRef} className="absolute top-24 right-4 w-64 bg-black/80 backdrop-blur-sm rounded-lg p-3 text-white">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium flex items-center">
                <Monitor className="h-4 w-4 mr-2 text-blue-400" />
                Quality
              </h4>
              <Badge variant="secondary" className="text-xs bg-blue-600">
                HD
              </Badge>
            </div>
            
            <div className="space-y-3">
              {/* Quality Selector */}
              <div className="space-y-1">
                <label className="text-xs text-gray-300">Video Quality</label>
                <Select value={videoQuality} onValueChange={(value: 'auto' | '1080p' | '720p' | '480p') => handleQualityChange(value)}>
                  <SelectTrigger className="h-7 text-xs bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="auto" className="text-white hover:bg-gray-700">Auto (Recommended)</SelectItem>
                    <SelectItem value="1080p" className="text-white hover:bg-gray-700">1080p Full HD</SelectItem>
                    <SelectItem value="720p" className="text-white hover:bg-gray-700">720p HD</SelectItem>
                    <SelectItem value="480p" className="text-white hover:bg-gray-700">480p SD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Quick Toggles */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-300">HD Enhancement</span>
                  <Switch
                    checked={hdEnabled}
                    onCheckedChange={handleHdToggle}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-300">Low Latency</span>
                  <Switch
                    checked={lowLatency}
                    onCheckedChange={handleLowLatencyToggle}
                    className="data-[state=checked]:bg-purple-600"
                  />
                </div>
              </div>

              {/* Quality Info */}
              <div className="pt-2 border-t border-white/20">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{videoQuality === 'auto' ? 'Auto' : videoQuality}</span>
                  <span className="flex items-center">
                    <Monitor className="h-3 w-3 mr-1" />
                    {hdEnabled ? 'Enhanced' : 'Standard'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <VideoPlayer 
          video={video}
          isOpen={showVideoPlayer}
          onClose={() => setShowVideoPlayer(false)}
        />
      </Card>
    );
  }

  // Regular video format (YouTube-style)
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Video thumbnail */}
      <div 
        className="relative aspect-video bg-gray-100 cursor-pointer"
        onClick={() => setShowVideoPlayer(true)}
      >
        <img 
          src={video.thumbnailUrl} 
          alt={video.title}
          className="w-full h-full object-cover"
        />
        
        {/* Quality Badge */}
        <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-medium shadow-lg">
          <div className="flex items-center space-x-1">
            <Monitor className="h-3 w-3" />
            <span>{videoQuality === 'auto' ? 'Auto HD' : videoQuality}</span>
          </div>
        </div>
        
        <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-200 flex items-center justify-center group">
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full w-16 h-16 bg-black/60 backdrop-blur-sm hover:bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:scale-110"
            onClick={() => setShowVideoPlayer(true)}
          >
            <Play className="h-8 w-8 text-white ml-1" />
          </Button>
        </div>
        <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs font-medium">
          {formatDuration(video.duration)}
        </div>
      </div>

      {/* Video content */}
      <div className="p-4">
        <div className="flex items-start space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={video.user.profilePicture} alt={video.user.name} />
            <AvatarFallback>{video.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 line-clamp-2 mb-1">
              {video.title}
            </h3>
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm text-gray-600">{video.user.username}</span>
              {video.user.isVerified && (
                <Badge className="bg-blue-500 text-white text-xs">✓</Badge>
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>{formatCount(video.views)} views</span>
              <span>•</span>
              <span>{new Date(video.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className={isLiked ? 'text-red-500' : 'text-gray-500'}
              onClick={handleLike}
            >
              <Heart className={`h-4 w-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              {formatCount(video.likes)}
            </Button>
            
            <Button variant="ghost" size="sm" className="text-gray-500">
              <MessageCircle className="h-4 w-4 mr-1" />
              {formatCount(video.comments)}
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-500"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4 mr-1" />
              {formatCount(video.shares)}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-gray-500"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className={isBookmarked ? 'text-yellow-500' : 'text-gray-500'}
            onClick={() => setIsBookmarked(!isBookmarked)}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Video Settings Panel */}
        {showSettings && (
          <div ref={settingsRef} className="mt-4 pt-4 border-t border-gray-100 bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700 flex items-center">
                <Monitor className="h-4 w-4 mr-2 text-blue-600" />
                Video Quality Settings
              </h4>
              <Badge variant="secondary" className="text-xs">
                HD Ready
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Quality Selector */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-600">Quality</label>
                <Select value={videoQuality} onValueChange={(value: 'auto' | '1080p' | '720p' | '480p') => handleQualityChange(value)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto" className="text-xs">Auto (Recommended)</SelectItem>
                    <SelectItem value="1080p" className="text-xs">1080p Full HD</SelectItem>
                    <SelectItem value="720p" className="text-xs">720p HD</SelectItem>
                    <SelectItem value="480p" className="text-xs">480p SD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Autoplay Toggle */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-600">Autoplay</label>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={autoplay}
                    onCheckedChange={setAutoplay}
                    className="data-[state=checked]:bg-blue-600"
                  />
                  <span className="text-xs text-gray-500">
                    {autoplay ? 'On' : 'Off'}
                  </span>
                </div>
              </div>
            </div>

            {/* Advanced Settings */}
            <div className="mt-4 pt-3 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4">
                {/* HD Enhancement */}
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={hdEnabled}
                    onCheckedChange={handleHdToggle}
                    className="data-[state=checked]:bg-green-600"
                  />
                  <div className="flex items-center space-x-1">
                    <Monitor className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-medium text-gray-700">HD Enhancement</span>
                  </div>
                </div>

                {/* Low Latency */}
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={lowLatency}
                    onCheckedChange={handleLowLatencyToggle}
                    className="data-[state=checked]:bg-purple-600"
                  />
                  <div className="flex items-center space-x-1">
                    <Zap className="h-3 w-3 text-purple-600" />
                    <span className="text-xs font-medium text-gray-700">Low Latency</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quality Info */}
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Current: {videoQuality === 'auto' ? 'Auto-detecting' : videoQuality}</span>
                <span className="flex items-center">
                  <Monitor className="h-3 w-3 mr-1" />
                  {hdEnabled ? 'HD Enhanced' : 'Standard'}
                </span>
              </div>
            </div>
          </div>
        )}

        <VideoPlayer 
          video={video}
          isOpen={showVideoPlayer}
          onClose={() => setShowVideoPlayer(false)}
        />
      </div>
    </Card>
  );
}