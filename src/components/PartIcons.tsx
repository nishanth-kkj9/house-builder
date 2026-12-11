import React from 'react';
import type { PartType } from '../game/constructionRules';

export const PartSvgIcon: React.FC<{ type: PartType | 'move' | 'demolish'; className?: string }> = ({
  type,
  className = 'w-5 h-5',
}) => {
  const stroke = 'currentColor';
  switch (type) {
    case 'foundation_slab':
    case 'porch_footing':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 14l9-5 9 5-9 5-9-5z" fill="currentColor" fillOpacity="0.18" />
          <path d="M3 14v4l9 5 9-5v-4" />
          <path d="M12 19v4" />
        </svg>
      );
    case 'stud_wall':
    case 'interior_wall':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9 4v16M15 4v16M4 12l16-8" strokeOpacity="0.85" />
        </svg>
      );
    case 'window_frame':
    case 'window_unit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="4" width="16" height="16" rx="1" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
    case 'door_frame':
    case 'door_unit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M6 21V4h12v17" />
          <path d="M4 21h16" />
          <circle cx="15" cy="13" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'roof_truss':
    case 'porch_frame':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M2 17L12 6l10 11H2z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 6v11M7 17l5-5 5 5" />
        </svg>
      );
    case 'wall_cladding':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <path d="M3 10h18M3 14.5h18M9 5v5M15 10v4.5M9 14.5V19" />
        </svg>
      );
    case 'roof_shingles':
    case 'porch_roof':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 14l9-7 9 7v4l-9-7-9 7v-4z" fill="currentColor" fillOpacity="0.2" />
          <path d="M6 12l6-4.5L18 12" />
        </svg>
      );
    case 'metal_roof':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 15l9-8 9 8v3.5l-9-7.5-9 7.5V15z" fill="currentColor" fillOpacity="0.24" />
          <path d="M8 10.5v5.5M12 7v6M16 10.5v5.5" />
        </svg>
      );
    case 'hardwood_floor':
    case 'porch_deck':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="6" width="18" height="12" rx="1" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 10h18M3 14h18M10 6v4M15 10v4M8 14v4" />
        </svg>
      );
    case 'stone_chimney':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M7 21V9h2V4h6v5h2v12H7z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 4h8M7 14h10M7 17.5h10" />
        </svg>
      );
    case 'hvac_utility':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="6" width="16" height="13" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="10.5" cy="12.5" r="3.5" />
          <path d="M16 9v7M18 9v7" />
        </svg>
      );
    case 'front_walkway':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M9 20l1.5-15h3L15 20" fill="currentColor" fillOpacity="0.14" />
          <path d="M5 17c0-2 1.5-3 3-3M19 17c0-2-1.5-3-3-3" />
          <path d="M9.5 14h5M10 10h4" />
        </svg>
      );
    case 'sofa_set':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 13v4h16v-4" fill="currentColor" fillOpacity="0.15" />
          <path d="M5 13V8a2 2 0 012-2h10a2 2 0 012 2v5" />
          <path d="M3 11a1.5 1.5 0 013 0v6M18 11a1.5 1.5 0 013 0v6M6 17v2M18 17v2" />
        </svg>
      );
    case 'dining_set':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M5 11h14v2H5z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7 13v6M17 13v6M3 10v9M21 10v9M3 15h3M18 15h3" />
        </svg>
      );
    case 'bed_set':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 12h18v5H3z" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 7v12M21 11v8M6 9h5v3H6z" />
        </svg>
      );
    case 'kitchen_counter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="10" width="18" height="9" rx="1" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 10v9M6 14h2M16 14h2M7 10V7a2 2 0 013 0" />
        </svg>
      );
    case 'desk_set':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 11h16M6 11v8M18 11v8" />
          <rect x="8" y="5" width="8" height="4.5" rx="0.8" fill="currentColor" fillOpacity="0.14" />
        </svg>
      );
    case 'staircase_unit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 19h4v-4h4v-4h4V7h4v12H4z" fill="currentColor" fillOpacity="0.15" />
          <path d="M4 14L17 4" />
        </svg>
      );
    case 'tv_entertainment':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="11" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 19h6M12 16v3" />
        </svg>
      );
    case 'refrigerator_unit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="6" y="3" width="12" height="18" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 3v11M6 14h12M9.5 7v4M14.5 7v4" />
        </svg>
      );
    case 'washer_dryer':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="4" width="16" height="16" rx="1.5" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="13.5" r="4" />
          <path d="M7 7.5h2M14 7.5h3" />
        </svg>
      );
    case 'gaming_pc_setup':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="5" width="12" height="8" rx="1" fill="currentColor" fillOpacity="0.14" />
          <rect x="17" y="6" width="4" height="13" rx="0.8" />
          <path d="M3 16h12M7 13v3" />
        </svg>
      );
    case 'espresso_microwave':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="6" width="18" height="12" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <rect x="5.5" y="9" width="9.5" height="6" rx="0.5" />
          <path d="M18 10v4" />
        </svg>
      );
    case 'home_server_solar':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="5" y="4" width="14" height="16" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M13 8l-3 4h4l-3 4" />
        </svg>
      );
    case 'potted_fiddle_fig':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M8 15h8l-1 6H9l-1-6z" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 15V7" />
          <path d="M12 11c-3.5 0-5-2-4.5-4.5C10 6.5 12 8 12 11zM12 9c3.5 0 5-2 4.5-4.5C14 4.5 12 6 12 9z" />
        </svg>
      );
    case 'monstera_planter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M7 13h10l-1 5H8l-1-5z" fill="currentColor" fillOpacity="0.15" />
          <path d="M9 18l-1 3M15 18l1 3" />
          <path d="M12 13V6M8 9c-2-2-1-5 2-5M16 9c2-2 1-5-2-5" />
        </svg>
      );
    case 'olive_tree_pot':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M8 14h8c0 3.5-1.5 6-4 6s-4-2.5-4-6z" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 14V9" />
          <circle cx="12" cy="6.5" r="4" fill="currentColor" fillOpacity="0.12" />
        </svg>
      );
    case 'flower_garden_bed':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="14" width="16" height="6" rx="1" fill="currentColor" fillOpacity="0.15" />
          <path d="M8 14v-3M12 14v-4M16 14v-3" />
          <circle cx="8" cy="9" r="2" />
          <circle cx="12" cy="8" r="2" />
          <circle cx="16" cy="9" r="2" />
        </svg>
      );
    case 'japanese_maple':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M12 20v-7M12 15l-3-2M12 14l3-2" />
          <path d="M5 12c0-3.5 3-6.5 7-6.5s7 3 7 6.5c0 1.5-1.2 2.5-3 2.5H8c-1.8 0-3-1-3-2.5z" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'cypress_hedge':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="16" width="18" height="4" rx="1" />
          <path d="M4 16V10a3 3 0 016 0v6M9.5 16V9a2.5 2.5 0 015 0v7M14 16v-6a3 3 0 016 0v6" fill="currentColor" fillOpacity="0.15" />
        </svg>
      );
    case 'garage_slab':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 17l3-10h10l3 10H4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7 13h10M8 10h8" />
        </svg>
      );
    case 'balcony_deck':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="15" width="18" height="3.5" rx="0.8" fill="currentColor" fillOpacity="0.18" />
          <path d="M4 9h16v6M8 9v6M12 9v6M16 9v6" />
        </svg>
      );
    case 'arch_opening':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 20V5h16v15" />
          <path d="M8 20v-7a4 4 0 018 0v7" fill="currentColor" fillOpacity="0.14" />
        </svg>
      );
    case 'garage_door':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="15" rx="1" fill="currentColor" fillOpacity="0.12" />
          <path d="M3 9h18M3 13h18M3 16.5h18M8 5v4M12 5v4M16 5v4" />
        </svg>
      );
    case 'skylight_roof':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 15l9-8 9 8H3z" fill="currentColor" fillOpacity="0.14" />
          <rect x="9.5" y="10" width="5" height="3.5" rx="0.5" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );
    case 'pergola_patio':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 7h18M5 5v4M9 5v4M15 5v4M19 5v4" />
          <path d="M6 9v11M18 9v11M4 20h16" />
        </svg>
      );
    case 'garden_fence':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 5v15M20 5v15M4 8h16M4 12h16M4 16h16" />
        </svg>
      );
    case 'fireplace_hearth':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M5 20V8h14v12M3 8h18M3 20h18" />
          <path d="M9 20v-6a3 3 0 016 0v6" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'bathroom_vanity':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 12h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4v-3z" fill="currentColor" fillOpacity="0.15" />
          <path d="M7 19v2M17 19v2M7 12V7a2 2 0 013 0" />
        </svg>
      );
    case 'home_theater_projector':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 5h16" />
          <rect x="5" y="7" width="14" height="9" rx="1" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 19h8" />
        </svg>
      );
    case 'ev_wall_charger':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="6" y="4" width="10" height="15" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 8l-2 3.5h3L11 15M16 11h2a2 2 0 012 2v4" />
        </svg>
      );
    case 'bamboo_planter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="15" width="16" height="5" rx="1" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 15V5M12 15V4M16 15V6M8 9l-2-1M12 8l2-1M16 10l2-1" />
        </svg>
      );
    case 'koi_water_garden':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <ellipse cx="12" cy="14" rx="8" ry="5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.5" cy="13" r="1.8" />
          <path d="M13 15c1.5-.8 2.5-.8 3.5 0" />
        </svg>
      );
    case 'golden_retriever':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 11l6-5 6 5v8H4v-8z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="17.5" cy="13" r="2.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M15 19v-3.5M19 19v-3M20 14l2-1.5" />
        </svg>
      );
    case 'tabby_cat_tree':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M5 20h14M9 20v-7M15 20v-4M7 13h6M10 13V8M7 8h8" />
          <path d="M11 8l1-2.5L13.5 7l1.5-1.5L16 8" />
        </svg>
      );
    case 'aquarium_fish_tank':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="5" width="16" height="10" rx="1" fill="currentColor" fillOpacity="0.16" />
          <path d="M5 15v5M19 15v5M4 17h16" />
          <path d="M8.5 10c1.5-1.4 3-1.4 4.5 0-1.5 1.4-3 1.4-4.5 0zM13 10l2-1.2v2.4L13 10z" />
        </svg>
      );
    case 'backyard_chicken_coop':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 10l5-4 5 4v6H3v-6z" fill="currentColor" fillOpacity="0.15" />
          <path d="M13 12h7v6H5v-2" />
          <circle cx="16.5" cy="15.5" r="1.4" />
        </svg>
      );
    case 'songbird_bath_feeder':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M5 12h10c0 2.2-2.2 3.5-5 3.5S5 14.2 5 12z" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 15.5V20M7 20h6M17.5 12V6M15.5 6l2-2 2 2" />
          <path d="M7.5 11.5c1-1.6 2.5-1.6 3.5 0" />
        </svg>
      );
    case 'cottontail_bunny_hutch':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="8" width="13" height="8" rx="1" fill="currentColor" fillOpacity="0.15" />
          <path d="M6 16v4M15 16v4M18 13l1-3M20 13l1-3" />
          <circle cx="19.5" cy="16.5" r="2.2" />
        </svg>
      );
    case 'cobble_street':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 10h18M3 14.5h18M9 5v5M15 10v4.5M10 14.5V19" />
        </svg>
      );
    case 'village_lamp_bench':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M7 20V6h2" />
          <circle cx="9.5" cy="6" r="2" fill="currentColor" fillOpacity="0.22" />
          <path d="M11 14h9v3h-9zM12 17v3M19 17v3M12 11h7" />
        </svg>
      );
    case 'plaza_fountain':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 16h16v3H4zM7 12h10l-1 4H8l-1-4zM12 12V7" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 6c1.5-2 4.5-2 6 0" />
        </svg>
      );
    case 'market_stall':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 9l2-4h14l2 4H3z" fill="currentColor" fillOpacity="0.18" />
          <path d="M5 9v11M19 9v11M4 15h16v5H4z" />
        </svg>
      );
    case 'bakery_cafe':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 10l9-6 9 6v10H3V10z" fill="currentColor" fillOpacity="0.14" />
          <path d="M4 13h16M7 20v-4h4v4M14 15h4v3h-4z" />
        </svg>
      );
    case 'clock_tower':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M8 21V9l4-6 4 6v12H8z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 10.7V12l1 .8" />
        </svg>
      );
    case 'village_gazebo':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 10l9-6 9 6H3z" fill="currentColor" fillOpacity="0.18" />
          <path d="M6 10v9M18 10v9M12 10v4M4 19h16M7 15h10" />
        </svg>
      );
    case 'craft_barn':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 11l4-5 5-2 5 2 4 5v9H3v-9z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 20v-6h8v6M8 14l8 6M16 14l-8 6" />
        </svg>
      );
    case 'timber_bridge':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 15c5-4 13-4 18 0" />
          <path d="M3 12c5-4 13-4 18 0M6 11v4M12 9.5v4M18 11v4M3 19h18" />
        </svg>
      );
    case 'village_folk':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <circle cx="8" cy="7" r="2.2" fill="currentColor" fillOpacity="0.18" />
          <circle cx="16" cy="8" r="2" fill="currentColor" fillOpacity="0.18" />
          <path d="M4.5 18v-4a3.5 3.5 0 017 0v4M13 18v-3a3 3 0 016 0v3" />
        </svg>
      );
    case 'outdoor_bbq_grill':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M5 10h14a6 6 0 01-12 0" fill="currentColor" fillOpacity="0.16" />
          <path d="M7 10V7c0-1.5 2-2.5 5-2.5S17 5.5 17 7v3M8 15l-2 5M16 15l2 5M12 16v4" />
        </svg>
      );
    case 'grand_piano':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 13V7a4 4 0 014-4h2c3 0 4 3 7 3h3v7H4z" fill="currentColor" fillOpacity="0.18" />
          <path d="M4 13h16v3H4zM6 16v4M18 16v4M12 16v3" />
        </svg>
      );
    case 'library_reading_nook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="4" y="4" width="16" height="16" rx="1" fill="currentColor" fillOpacity="0.12" />
          <path d="M4 10h16M4 15h16M8 4v6M12 10v5M16 4v6" />
        </svg>
      );
    case 'vinyl_hifi_console':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <rect x="3" y="6" width="18" height="12" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="9.5" cy="12" r="3.5" />
          <circle cx="9.5" cy="12" r="1" fill="currentColor" />
          <path d="M16 9v6M18 9v6" />
        </svg>
      );
    case 'home_gym_rack':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M3 12h18M6 8v8M18 8v8M4 10v4M20 10v4" />
        </svg>
      );
    case 'glass_greenhouse':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 10l8-6 8 6v10H4V10z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 4v16M4 10h16M9 20v-6h6v6" />
        </svg>
      );
    case 'heritage_oak_swing':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M9 20v-7M9 13c-3 0-5-2-5-4.5S6.5 4 11 4s7 2 7 4.5-2 4.5-5 4.5H9z" fill="currentColor" fillOpacity="0.16" />
          <path d="M15 13v4" />
          <circle cx="15" cy="18.5" r="2" />
        </svg>
      );
    case 'beehive_apiary':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M6 8h12l1 10H5L6 8z" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 8h16M6 12h12M5.5 15.5h13M9 18v2M15 18v2" />
        </svg>
      );
    case 'corner_general_store':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 9l1.5-4h13L20 9v11H4V9z" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 12h18M7 20v-5h4v5M14 15h4v3h-4z" />
        </svg>
      );
    case 'village_windmill':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M8 21l2-11h4l2 11H8z" fill="currentColor" fillOpacity="0.16" />
          <path d="M6 4l12 12M18 4L6 16" />
        </svg>
      );
    case 'village_playground':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 20l4-13h8l4 13M8 7h8M11 7v8M15 7v8" />
          <path d="M9.5 15h3M13.5 15h3" />
        </svg>
      );
    case 'transit_bike_shelter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M4 6h14l-1.5 3H4V6z" fill="currentColor" fillOpacity="0.16" />
          <path d="M6 9v11M16 9v11M4 20h16" />
          <circle cx="10.5" cy="16" r="2.2" />
          <circle cx="18" cy="16" r="2.2" />
        </svg>
      );
    case 'move':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v18M3 12h18" />
          <path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
        </svg>
      );
    case 'demolish':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8">
          <path d="M14.5 5.5l4 4L9 19H5v-4l9.5-9.5z" />
          <path d="M12 8l4 4" />
        </svg>
      );
  }
};

export const TitleEmblemSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 118"
    className="w-[320px] sm:w-[360px] h-auto select-none"
    role="img"
    aria-label="Timber and Mortar"
  >
    {/* Architectural blueprint crest */}
    <g transform="translate(6, 12)">
      <rect
        x="2"
        y="2"
        width="82"
        height="82"
        rx="12"
        fill="#161c24"
        fillOpacity="0.92"
        stroke="#d4a36a"
        strokeWidth="2"
      />
      {/* Roof gable & timber truss lines */}
      <path
        d="M14 48 L43 20 L72 48"
        fill="none"
        stroke="#f3efe6"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 48 V70 H64 V48"
        fill="#d4a36a"
        fillOpacity="0.18"
        stroke="#d4a36a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M43 20 V48 M27 48 L43 34 L59 48" stroke="#d4a36a" strokeWidth="1.8" />
      <rect x="37" y="53" width="12" height="17" fill="#161c24" stroke="#f3efe6" strokeWidth="1.8" />
    </g>

    {/* Wordmark */}
    <text
      x="104"
      y="48"
      fill="#f8f6f0"
      fontFamily="Outfit, system-ui, sans-serif"
      fontWeight="700"
      fontSize="31"
      letterSpacing="-0.02em"
      style={{ paintOrder: 'stroke fill', stroke: 'rgba(14,18,24,0.85)', strokeWidth: 5 }}
    >
      TIMBER &amp;
    </text>
    <text
      x="104"
      y="84"
      fill="#e3b174"
      fontFamily="Outfit, system-ui, sans-serif"
      fontWeight="700"
      fontSize="34"
      letterSpacing="-0.02em"
      style={{ paintOrder: 'stroke fill', stroke: 'rgba(14,18,24,0.85)', strokeWidth: 5 }}
    >
      MORTAR
    </text>
  </svg>
);
