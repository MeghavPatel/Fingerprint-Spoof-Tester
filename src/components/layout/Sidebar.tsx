import {
  Activity,
  Cpu,
  Download,
  Eye,
  GitCompare,
  Globe,
  HardDrive,
  Layers,
  Monitor,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId } from '@/types/diagnostics';

const SECTION_ICONS: Record<SectionId, ComponentType<{ className?: string }>> = {
  overview: Activity,
  'cpu-hardware': Cpu,
  gpu: HardDrive,
  webgl: Layers,
  webgpu: Monitor,
  canvas: Eye,
  audiocontext: Volume2,
  'browser-info': Globe,
  'privacy-analysis': ShieldCheck,
  comparison: GitCompare,
  export: Download,
};

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ activeSection, onSelectSection, isOpen, onClose }: SidebarProps) {
  const handleSelect = (id: SectionId) => {
    onSelectSection(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Diagnostic sections"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-950 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Fingerprint Tester
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {DIAGNOSTIC_SECTIONS.map((section) => {
            const Icon = SECTION_ICONS[section.id];
            const isActive = activeSection === section.id;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => handleSelect(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{section.shortTitle}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          100% client-side. Zero telemetry.
        </div>
      </aside>
    </>
  );
}
