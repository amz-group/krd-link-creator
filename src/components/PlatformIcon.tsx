import React from 'react';
import {
  Globe,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  MapPin,
  FileText,
  Newspaper,
  Phone,
  Mail,
  Mic,
  MessageCircle,
  Send,
  Video,
  Camera,
} from 'lucide-react';
import { PlatformId } from '../types/bio';

interface PlatformIconProps {
  platform: PlatformId;
  className?: string;
}

export const PlatformIcon: React.FC<PlatformIconProps> = ({
  platform,
  className = 'w-4 h-4',
}) => {
  switch (platform) {
    case 'instagram':
      return <Instagram className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'maps':
      return <MapPin className={className} />;
    case 'menu':
      return <FileText className={className} />;
    case 'press':
      return <Newspaper className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'email':
      return <Mail className={className} />;
    case 'podcast':
      return <Mic className={className} />;
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'telegram':
      return <Send className={className} />;
    case 'tiktok':
      return <Video className={className} />;
    case 'snapchat':
      return <Camera className={className} />;
    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'website':
    default:
      return <Globe className={className} />;
  }
};
