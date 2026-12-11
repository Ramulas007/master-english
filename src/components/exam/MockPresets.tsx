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
    <section className="rounded-[20px] bg-white p-6 space-y-4" aria-label="One-tap mock tests">
      <div className="space-y-0.5">
        <h2 className="text-[18px] font-semibold text-[#181818]">One-tap mock tests</h2>
        <p className="text-[13px] text-[#8E8E8E]">
          Pick a track and a size — questions are sampled from the real bank, with the track&apos;s negative marking.
          A 25-question mock fits on one page; 50- and 100-question mocks split into pages of 30, with a Submit button below each page.
        </p>
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {tracks.map((track) => (
          <div key={track} className="rounded-[16px] bg-[#F5F5F5] p-5 space-y-3">
            <h3 className="text-[16px] font-semibold text-[#181818]">{trackLabel[track]}</h3>
            <p className="text-[12px] text-[#8E8E8E]">
              {track === 'du' ? '25 mins · −0.25 per wrong answer' : track === 'bcs' ? '35 mins · −0.50 per wrong answer' : '20 mins · −0.50 per wrong answer'}
            </p>
            <div className="flex gap-2">
              {MOCK_PRESETS.filter((preset) => preset.track === track).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={startingId !== null}
                  onClick={() => void startPreset(preset)}
                  className="flex-1 h-[42px] rounded-[12px] bg-[#181818] hover:bg-[#007AFF] text-white text-[13px] font-semibold transition-colors disabled:opacity-50"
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
