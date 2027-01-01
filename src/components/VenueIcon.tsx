import {
  Armchair,
  ArrowUpDown,
  Award,
  Building2,
  Car,
  ChefHat,
  Crown,
  DoorOpen,
  Flower2,
  HeartHandshake,
  MapPin,
  Maximize2,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';

interface VenueIconProps {
  name: string;
  className?: string;
}

export function VenueIcon({ name, className = 'w-5 h-5' }: VenueIconProps) {
  switch (name.toLowerCase()) {
    case 'snowflake':
      return <Snowflake className={className} />;
    case 'utensils':
      return <UtensilsCrossed className={className} />;
    case 'door':
      return <DoorOpen className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'arrow-up-down':
      return <ArrowUpDown className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'chef-hat':
      return <ChefHat className={className} />;
    case 'armchair':
      return <Armchair className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'flower':
      return <Flower2 className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'shield-check':
      return <ShieldCheck className={className} />;
    case 'maximize':
      return <Maximize2 className={className} />;
    case 'map-pin':
      return <MapPin className={className} />;
    case 'heart-handshake':
      return <HeartHandshake className={className} />;
    case 'sliders':
      return <SlidersHorizontal className={className} />;
    case 'award':
      return <Award className={className} />;
    default:
      return <Building2 className={className} />;
  }
}
