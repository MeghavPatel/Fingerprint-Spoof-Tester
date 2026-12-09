import { BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const EDUCATION_TOPICS = [
  {
    title: 'Browser Fingerprinting',
    body: 'Sites combine many small browser, hardware, and rendering attributes into a probabilistic profile without relying on cookies.',
  },
  {
    title: 'Canvas & WebGL Fingerprinting',
    body: 'Subtle differences in GPU drivers, font rasterizers, and anti-aliasing cause identical drawing commands to produce slightly different pixel bytes.',
  },
  {
    title: 'AudioContext Fingerprinting',
    body: 'OfflineAudioContext renders deterministic oscillator and compressor math in memory; floating-point and DSP differences vary across platforms.',
  },
  {
    title: 'Stability & Uniqueness',
    body: 'A fingerprint hash is not proof of a unique identity. Common devices or browsers with strong uniformity (like Tor Browser) intentionally share hashes with many users.',
  },
  {
    title: 'Spoofing Limitations',
    body: 'Spoofing one signal (like User-Agent) while leaving others unchanged (like WebGL renderer or Client Hints) can create detectable inconsistencies.',
  },
  {
    title: 'Browser Privacy Protections',
    body: 'Modern browsers use techniques like UA reduction, API omission, pixel noise, and letterboxing to reduce entropy rather than blocking every API.',
  },
];

export function EducationPanel() {
  return (
    <Card
      title="How Fingerprinting & Protections Work"
      subtitle="Grounded, non-exaggerated technical context"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EDUCATION_TOPICS.map((topic) => (
          <div
            key={topic.title}
            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
          >
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <BookOpen className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>{topic.title}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {topic.body}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
