'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_PRESETS, type MockPreset } from '@/lib/practice-engine';

/**
 * One-tap custom mocks: DU / BCS / Bank x 25 / 50 / 100 questions.
 * Starts a real server-scored attempt (answers stay server-side) and
 * routes straight to the attempt. Negative marking follows the track.
 */
export function MockPresets() {
  const router = useRouter();
  const [startingId, setStartingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState('');

  async function startPreset(preset: MockPreset) {
    setError('');
    setStartingId(preset.id);
    try {
      const response = await fetch('/api/exams/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topics: preset.topics,
          count: preset.count,
          durationMinutes: preset.durationMinutes,
          questionOrder: 'shuffled',
          shuffleOptions: true,
          mode: 'exam',
          negativeMarking: preset.negativeMarking,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to start the mock.');
      router.push(`/exams/mcq/attempt/${payload.attemptId}`);
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Unable to start the mock.');
      setStartingId(null);
    }
  }

  const tracks = ['du', 'bcs', 'bank'] as const;
  const trackLabel: Record<string, string> = { du: 'DU Admission', bcs: 'BCS Preliminary', bank: 'Bank Officer' };

  return (
    <section className="rounded-[20px] bg-white p-4 sm:p-6 space-y-4 max-md:rounded-3xl max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]" aria-label="One-tap mock tests">
      <div className="space-y-0.5">
        <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-extrabold text-[#181818] max-md:text-[#14201B]">One-tap mock tests</h2>
        <p className="text-sm sm:text-[13px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
          Pick a track and a size — questions are sampled from the real bank, with the track&apos;s negative marking.
          A 25-question mock fits on one page; 50- and 100-question mocks split into pages of 30, with a Submit button below each page.
        </p>
      </div>
      {error && <p role="alert" className="app-state-error text-[15px] sm:text-sm leading-relaxed font-semibold text-rose-600">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {tracks.map((track) => (
          <div key={track} className="rounded-[16px] bg-[#F5F5F5] p-4 sm:p-5 max-md:rounded-[20px] max-md:bg-[#F7F5EF] space-y-3">
            <h3 className="text-[17px] sm:text-[16px] font-semibold max-md:font-extrabold text-[#181818] max-md:text-[#14201B]">{trackLabel[track]}</h3>
            <p className="text-[13px] sm:text-[12px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
              {track === 'du' ? '25 mins · −0.25 per wrong answer' : track === 'bcs' ? '35 mins · −0.50 per wrong answer' : '20 mins · −0.50 per wrong answer'}
            </p>
            <div className="flex gap-2">
              {MOCK_PRESETS.filter((preset) => preset.track === track).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={startingId !== null}
                  onClick={() => void startPreset(preset)}
                  className="flex-1 h-[52px] sm:h-[42px] rounded-[12px] bg-[#181818] hover:bg-[#007AFF] text-white max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold text-sm sm:text-[13px] font-semibold transition-colors disabled:opacity-50"
                >
                  {startingId === preset.id ? 'Starting…' : `${preset.count} Qs`}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
