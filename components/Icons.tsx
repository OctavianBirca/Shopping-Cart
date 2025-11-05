
import React from 'react';

const iconProps = {
  className: "w-6 h-6",
  strokeWidth: 2,
  stroke: "currentColor",
  fill: "none",
  strokeLinecap: "round" as "round",
  strokeLinejoin: "round" as "round",
};

export const ProductIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 24 24">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M3 8v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2 -2v-8a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2z" />
    <path d="M7 15h10" />
    <path d="M7.5 10a2.5 2.5 0 0 1 0 5" />
    <path d="M16.5 10a2.5 2.5 0 0 1 0 5" />
  </svg>
);

export const StoreIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 24 24">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M3 21l18 0" />
    <path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" />
    <path d="M5 21l0 -10.15" />
    <path d="M19 21l0 -10.15" />
    <path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" />
  </svg>
);

export const RecipeBookIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
        <path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
        <line x1="3" y1="6" x2="3" y2="19" />
        <line x1="12" y1="6" x2="12" y2="19" />
        <line x1="21" y1="6" x2="21" y2="19" />
    </svg>
);

export const ListIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 24 24">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M9 5h10" />
    <path d="M9 9h10" />
    <path d="M9 13h10" />
    <path d="M9 17h10" />
    <path d="M5 5h.01" />
    <path d="M5 9h.01" />
    <path d="M5 13h.01" />
    <path d="M5 17h.01" />
  </svg>
);

export const SparklesIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 24 24">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2z" />
    <path d="M8 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2z" />
    <path d="M12 10a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2z" />
    <path d="M12 2v4" />
    <path d="M12 14v8" />
    <path d="M10.828 3.172l2.828 2.828" />
    <path d="M10.828 17.172l2.828 2.828" />
    <path d="M3.172 10.828l2.828 2.828" />
    <path d="M17.172 10.828l2.828 2.828" />
    <path d="M2 12h4" />
    <path d="M18 12h4" />
    <path d="M3.172 13.172l-2.828 -2.828" />
    <path d="M17.172 13.172l-2.828 -2.828" />
    <path d="M13.172 3.172l-2.828 2.828" />
    <path d="M13.172 17.172l-2.828 2.828" />
  </svg>
);

export const PlusIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

export const PriceTagIcon: React.FC = () => (
    <svg {...iconProps} className="w-4 h-4" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M11 3l9 9a1.5 1.5 0 0 1 0 2.12l-4.34 4.34a1.5 1.5 0 0 1 -2.12 0l-9 -9v-4a4 4 0 0 1 4 -4h4" />
        <circle cx="9" cy="9" r="2" />
    </svg>
);

export const CameraIcon: React.FC = () => (
    <svg {...iconProps} className="w-5 h-5" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2" />
        <circle cx="12" cy="13" r="3" />
    </svg>
);

export const BarcodeIcon: React.FC = () => (
    <svg {...iconProps} className="w-5 h-5" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M4 7v-1a2 2 0 0 1 2 -2h2" />
        <path d="M4 17v1a2 2 0 0 0 2 2h2" />
        <path d="M16 4h2a2 2 0 0 1 2 2v1" />
        <path d="M16 20h2a2 2 0 0 0 2 -2v-1" />
        <rect x="5" y="11" width="1" height="2" />
        <line x1="10" y1="11" x2="10" y2="13" />
        <rect x="14" y="11" width="1" height="2" />
        <line x1="19" y1="11" x2="19" y2="13" />
    </svg>
);

export const ChartBarIcon: React.FC = () => (
    <svg {...iconProps} className="w-4 h-4" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <rect x="3" y="12" width="6" height="8" rx="1" />
        <rect x="9" y="8" width="6" height="12" rx="1" />
        <rect x="15" y="4" width="6" height="16" rx="1" />
        <line x1="4" y1="20" x2="18" y2="20" />
    </svg>
);

export const TrashIcon: React.FC = () => (
    <svg {...iconProps} className="w-5 h-5" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="10" y1="11" x2="10" y2="17" />
        <line x1="14" y1="11" x2="14" y2="17" />
        <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
        <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
    </svg>
);

export const CheckCircleIcon: React.FC = () => (
  <svg {...iconProps} className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10 -10 10s-10 -4.477 -10 -10s4.477 -10 10 -10zm-2.03 7.293a1 1 0 0 0 -1.414 1.414l3.03 3.03a1 1 0 0 0 1.414 0l6.03 -6.03a1 1 0 0 0 -1.414 -1.414l-5.323 5.323l-2.313 -2.313z" />
  </svg>
);

export const ChevronLeftIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
      <polyline points="15 6 9 12 15 18" />
    </svg>
);

export const ChevronDownIcon: React.FC = () => (
    <svg {...iconProps} className="w-5 h-5" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <polyline points="6 9 12 15 18 9" />
    </svg>
);


export const FruitIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M10 10c-1.333 .667 -2 2.333 -2 5s.667 4.333 2 5" />
        <path d="M14 10c1.333 .667 2 2.333 2 5s-.667 4.333 -2 5" />
        <path d="M12 14a4 4 0 0 0 4 -4h-8a4 4 0 0 0 4 4z" />
        <path d="M12 14v7" />
        <path d="M12 4a2 2 0 0 0 -2 2" />
    </svg>
);

export const VegetableIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M12 21.828c-2.667 -1.41 -4.333 -4.084 -5 -7.828c-.289 -1.56 .234 -3.123 1.396 -4.284c1.163 -1.16 2.724 -1.684 4.284 -1.396c3.744 .667 6.418 2.333 7.828 5c1.41 2.667 1.41 5.333 0 8a5.657 5.657 0 0 1 -8.512 .004z" />
        <path d="M16 11c.333 -1.333 .333 -2.667 0 -4" />
        <path d="M13 14c.667 -1.333 .667 -2.667 0 -4" />
    </svg>
);

export const MeatIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M8.899 7.51c2.613 -2.257 6.27 -2.477 9.101 -.658c2.83 1.82 4.101 5.378 3 8.51c-1.102 3.133 -4.14 4.88 -7 4.51c-2.86 -.37 -5.33 -2.578 -6.5 -5.51c-1.17 -2.933 .12 -6.446 2.5 -8.653" />
        <path d="M13.414 11.586c-1.282 -1.282 -.89 -3.53 1 -5c1.89 -1.47 4.138 -1.082 5 1" />
    </svg>
);

export const DairyIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M8 7h8v-3a1 1 0 0 0 -1 -1h-6a1 1 0 0 0 -1 1v3z" />
        <path d="M16 7l-1.424 9.963a3 3 0 0 1 -2.973 2.037h-3.206a3 3 0 0 1 -2.973 -2.037l-1.424 -9.963" />
    </svg>
);

export const FrozenIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M12 2l-1.5 5h3z" />
        <path d="M12 22l1.5 -5h-3z" />
        <path d="M2 12l5 -1.5v3z" />
        <path d="M22 12l-5 1.5v-3z" />
        <path d="M6.2 6.2l3.8 1.3v3.5z" />
        <path d="M17.8 6.2l-3.8 1.3v3.5z" />
        <path d="M6.2 17.8l3.8 -1.3v-3.5z" />
        <path d="M17.8 17.8l-3.8 -1.3v-3.5z" />
    </svg>
);

export const BakeryIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M3 8.35a1.2 1.2 0 0 1 .4 -1.35l5 -3.5a1.2 1.2 0 0 1 1.2 0l5 3.5a1.2 1.2 0 0 1 .4 1.35v9.65a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" />
        <path d="M3 13h18" />
    </svg>
);

export const PantryIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M8 7h8v-3a1 1 0 0 0 -1 -1h-6a1 1 0 0 0 -1 1v3" />
        <path d="M6 7v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2v-11" />
        <path d="M10 14h4" />
    </svg>
);

export const DrinksIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M10 5h4v-2a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v2z" />
        <path d="M14 5l-1 14a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l-1 -14" />
        <path d="M9 10h6" />
    </svg>
);

export const OtherIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </svg>
);

export const PencilIcon: React.FC = () => (
    <svg {...iconProps} className="w-4 h-4" viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M4 20h4l10.5 -10.5a1.5 1.5 0 0 0 -4 -4l-10.5 10.5v4" />
        <line x1="13.5" y1="6.5" x2="17.5" y2="10.5" />
    </svg>
);

export const SettingsIcon: React.FC = () => (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
      <path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37a1.724 1.724 0 0 0 2.572 -1.065z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
);

export const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg {...iconProps} className={className || iconProps.className} viewBox="0 0 24 24">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <circle cx="10" cy="10" r="7" />
        <line x1="21" y1="21" x2="15" y2="15" />
    </svg>
);

export const HeartIcon: React.FC<{ filled?: boolean }> = ({ filled }) => (
    <svg 
        className={`w-5 h-5 ${filled ? 'text-red-500 fill-current' : ''}`} 
        strokeWidth="2" 
        stroke="currentColor" 
        fill={filled ? "currentColor" : "none"}
        strokeLinecap="round" 
        strokeLinejoin="round" 
        viewBox="0 0 24 24"
    >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
    </svg>
);

export const ArrowUpIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "w-4 h-4"} viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
      <path d="M12 5l-8 8h16z" />
    </svg>
);

export const ArrowDownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "w-4 h-4"} viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
      <path d="M12 19l8-8h-16z" />
    </svg>
);

export const iconRegistry: Record<string, React.FC> = {
    'fruits': FruitIcon,
    'vegetables': VegetableIcon,
    'meat': MeatIcon,
    'dairy': DairyIcon,
    'frozen': FrozenIcon,
    'bakery': BakeryIcon,
    'pantry': PantryIcon,
    'drinks': DrinksIcon,
    'other': OtherIcon,
    'product': ProductIcon,
    'store': StoreIcon,
    'recipe': RecipeBookIcon,
    'list': ListIcon,
    'price': PriceTagIcon,
};

export const getIconByKey = (key: string): React.ReactNode => {
    const IconComponent = iconRegistry[key];
    return IconComponent ? <IconComponent /> : <OtherIcon />;
};