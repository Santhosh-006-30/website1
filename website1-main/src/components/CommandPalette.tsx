import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  Briefcase,
  Users,
  Compass,
  FileText,
  Image,
  ArrowRight,
  X,
  Flag,
  Mail,
  HeartHandshake,
} from 'lucide-react';
import { EVENTS } from '../data/events';
import { PROJECTS } from '../data/projects';
import { TEAM_MEMBERS } from '../data/team';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenJoinModal?: () => void;
}

interface SearchItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'Pages' | 'Events' | 'Projects' | 'Team' | 'Actions';
  icon: React.ReactNode;
  url: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const staticItems: SearchItem[] = useMemo(
    () => [
      {
        id: 'page-home',
        title: 'Home',
        subtitle: 'Club overview, leadership & latest events',
        category: 'Pages',
        icon: <Compass className="w-4 h-4 text-[#C9A961]" />,
        url: '/',
      },
      {
        id: 'page-about',
        title: 'About Team LIA',
        subtitle: 'Who we are, mission, vision, avenues, timeline & partners',
        category: 'Pages',
        icon: <FileText className="w-4 h-4 text-[#C9A961]" />,
        url: '/about',
      },
      {
        id: 'page-team',
        title: 'Team Directory',
        subtitle: 'Executive Council & General Board 2026–27',
        category: 'Pages',
        icon: <Users className="w-4 h-4 text-[#C9A961]" />,
        url: '/team',
      },
      {
        id: 'page-events',
        title: 'Events & Meetings',
        subtitle: 'Upcoming events, past events & club meetings',
        category: 'Pages',
        icon: <Calendar className="w-4 h-4 text-[#C9A961]" />,
        url: '/events',
      },
      {
        id: 'page-projects',
        title: 'Projects',
        subtitle: 'Service projects with measurable community impact',
        category: 'Pages',
        icon: <Briefcase className="w-4 h-4 text-[#C9A961]" />,
        url: '/projects',
      },
      {
        id: 'page-flagships',
        title: 'Flagships',
        subtitle: 'Signature programmes of Rotaract LIA',
        category: 'Pages',
        icon: <Flag className="w-4 h-4 text-[#C9A961]" />,
        url: '/flagships',
      },
      {
        id: 'page-bulletins',
        title: 'Bulletins',
        subtitle: 'Monthly editions & archives by tenure (26–27, 25–26, 24–25)',
        category: 'Pages',
        icon: <FileText className="w-4 h-4 text-[#C9A961]" />,
        url: '/bulletins',
      },
      {
        id: 'page-gallery',
        title: 'Gallery',
        subtitle: 'Photo albums and event archives',
        category: 'Pages',
        icon: <Image className="w-4 h-4 text-[#C9A961]" />,
        url: '/gallery',
      },
      {
        id: 'page-contact',
        title: 'Contact',
        subtitle: 'Secretariat details & inquiry form',
        category: 'Pages',
        icon: <Mail className="w-4 h-4 text-[#C9A961]" />,
        url: '/contact',
      },
      {
        id: 'action-join',
        title: 'Join Team LIA',
        subtitle: 'Apply as a Member or Volunteer',
        category: 'Actions',
        icon: <HeartHandshake className="w-4 h-4 text-[#C9A961]" />,
        url: '/join',
      },
    ],
    []
  );

  const searchableItems: SearchItem[] = useMemo(() => {
    const eventItems: SearchItem[] = EVENTS.map((e) => ({
      id: `event-${e.id}`,
      title: e.title,
      subtitle: `${e.category} · ${e.displayDate}`,
      category: 'Events',
      icon: <Calendar className="w-4 h-4 text-[#C9A961]" />,
      url: `/events/${e.slug}`,
    }));

    const projectItems: SearchItem[] = PROJECTS.map((p) => ({
      id: `project-${p.id}`,
      title: p.title,
      subtitle: `${p.category} · ${p.date}`,
      category: 'Projects',
      icon: <Briefcase className="w-4 h-4 text-[#C9A961]" />,
      url: `/projects/${p.slug}`,
    }));

    const teamItems: SearchItem[] = TEAM_MEMBERS.map((t) => ({
      id: `team-${t.id}`,
      title: t.name,
      subtitle: `${t.position} · ${t.term}`,
      category: 'Team',
      icon: <Users className="w-4 h-4 text-[#C9A961]" />,
      url: '/team',
    }));

    return [...staticItems, ...eventItems, ...projectItems, ...teamItems];
  }, [staticItems]);

  const filteredItems = useMemo(() => {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return staticItems;
    return searchableItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(cleanQuery) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(cleanQuery)) ||
          item.category.toLowerCase().includes(cleanQuery)
      )
      .slice(0, 8);
  }, [query, staticItems, searchableItems]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    navigate(item.url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredItems.length - 1) : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement | undefined;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 pb-6 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#040812]/80"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] z-10 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[rgba(245,241,232,0.12)] bg-[#152A4A]">
          <Search className="w-5 h-5 text-[#C9A961] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, events, projects, team..."
            className="w-full bg-transparent text-sm text-[#F5F1E8] placeholder-[#8E9DAE] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-[#8E9DAE] hover:text-[#F5F1E8]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="hidden sm:inline-flex text-[11px] font-mono text-[#8E9DAE] px-2 py-0.5 border border-[rgba(245,241,232,0.12)]">
              ESC
            </span>
          )}
        </div>

        <div
          ref={listRef}
          className="max-h-[380px] overflow-y-auto p-2 divide-y divide-[rgba(245,241,232,0.08)]"
        >
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#8E9DAE]">
              No matching pages or records found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#152A4A] text-[#F5F1E8]' : 'text-[#8E9DAE] hover:bg-[#152A4A]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 flex items-center justify-center shrink-0 border border-[rgba(245,241,232,0.12)] bg-[#07111F]">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-[#F5F1E8] truncate">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <p className="text-xs text-[#8E9DAE] truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#C9A961]' : 'text-[#8E9DAE]'}`} />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
