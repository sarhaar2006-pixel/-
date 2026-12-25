import {
  Activity,
  Atom,
  Bot,
  Code2,
  Cog,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  HeartPulse,
  Layers,
  Microscope,
  Network,
  Orbit,
  Palette,
  PawPrint,
  Recycle,
  Sigma,
  Sprout,
  Stethoscope,
  Users,
  Zap,
} from 'lucide-react';

interface CategoryIconProps {
  iconKey: string;
  className?: string;
}

export function CategoryIcon({ iconKey, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (iconKey) {
    case 'paw-print':
      return <PawPrint className={className} strokeWidth={1.75} />;
    case 'users':
      return <Users className={className} strokeWidth={1.75} />;
    case 'flask-conical':
      return <FlaskConical className={className} strokeWidth={1.75} />;
    case 'heart-pulse':
      return <HeartPulse className={className} strokeWidth={1.75} />;
    case 'activity':
      return <Activity className={className} strokeWidth={1.75} />;
    case 'dna':
      return <Dna className={className} strokeWidth={1.75} />;
    case 'atom':
      return <Atom className={className} strokeWidth={1.75} />;
    case 'network':
      return <Network className={className} strokeWidth={1.75} />;
    case 'globe':
      return <Globe className={className} strokeWidth={1.75} />;
    case 'cpu':
      return <Cpu className={className} strokeWidth={1.75} />;
    case 'zap':
      return <Zap className={className} strokeWidth={1.75} />;
    case 'cog':
      return <Cog className={className} strokeWidth={1.75} />;
    case 'recycle':
      return <Recycle className={className} strokeWidth={1.75} />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.75} />;
    case 'sigma':
      return <Sigma className={className} strokeWidth={1.75} />;
    case 'microscope':
      return <Microscope className={className} strokeWidth={1.75} />;
    case 'orbit':
      return <Orbit className={className} strokeWidth={1.75} />;
    case 'sprout':
      return <Sprout className={className} strokeWidth={1.75} />;
    case 'bot':
      return <Bot className={className} strokeWidth={1.75} />;
    case 'code-2':
      return <Code2 className={className} strokeWidth={1.75} />;
    case 'sparkles':
      return <Palette className={className} strokeWidth={1.75} />;
    case 'stethoscope':
      return <Stethoscope className={className} strokeWidth={1.75} />;
    default:
      return <FlaskConical className={className} strokeWidth={1.75} />;
  }
}
