'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Shield,
  CreditCard,
  Target,
  Check,
  LogOut,
  ArrowRight,
  ExternalLink,
  Camera,
  Trash2,
} from 'lucide-react';
import { getStoredProfile } from '@/lib/store';
import { getAuthenticatedUser, logoutUser, updateStudentProfile } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { useStudentStats } from '@/lib/student-stats';
import { getHumanPlanFeatures } from '@/lib/entitlements';
import { useHasHydrated } from '@/lib/use-hydrated';

const AVATAR_STORAGE_KEY = 'master_english_user_avatar';

function readStoredAvatar(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AVATAR_STORAGE_KEY);
  } catch {
    return null;
  }
}

export default function ProfilePage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState(getStoredProfile);
  const [user, setUser] = React.useState(getAuthenticatedUser);
  // Level and XP are the server stats, not the old seeded profile values.
  const { stats } = useStudentStats();
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(readStoredAvatar);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);
  // In-page name + exam-date edit: the saved values prefill both fields,
  // and saving writes them to the account (PATCH /api/auth/profile) —
  // the old "Change" link was the only way to edit the date, and it
  // reopened all of onboarding without prefilling anything.
  const [editName, setEditName] = React.useState(user?.name ?? '');
  const [editDate, setEditDate] = React.useState(user?.targetExamDate ?? '');
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [profileSaved, setProfileSaved] = React.useState(false);

  const handleDateInput = (value: string) => {
    // Typeable date: digits only, dashes auto-inserted (YYYY-MM-DD).
    // A native date picker forced clicking month segments; this field
    // accepts a typed date like any other text field.
    const digits = value.replace(/\D/g, '').slice(0, 8);
    const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean);
    setEditDate(parts.join('-'));
    setProfileSaved(false);
  };

  const handleSaveProfile = async () => {
    setProfileError(null);
    setProfileSaved(false);
    const name = editName.trim();
    if (name.length < 2 || name.length > 100) {
      setProfileError('Enter a name between 2 and 100 characters.');
      return;
    }
    const date = editDate.trim();
    if (date !== '') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        setProfileError('Enter the exam date as YYYY-MM-DD, or leave it blank to clear it.');
        return;
      }
      const parsed = new Date(`${date}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
        setProfileError('That date does not exist — check the month and day.');
        return;
      }
    }
    setSavingProfile(true);
    try {
      const updated = await updateStudentProfile({
        name,
        targetExamDate: date === '' ? null : date,
      });
      if (!updated) throw new Error('The profile could not be saved.');
      setUser(updated);
      setProfileSaved(true);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Could not save your profile.');
    } finally {
      setSavingProfile(false);
    }
  };
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return null;
  }, [user]);

  const planFeatures = React.useMemo(() => {
    const plan = user?.subscriptionPlan || 'academy';
    return getHumanPlanFeatures(plan);
  }, [user]);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize cleanly to max 256x256 square so it stays crisp and lightweight in localStorage
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        try {
          window.localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
          setAvatarUrl(dataUrl);
          window.dispatchEvent(new Event('master-english-avatar-updated'));
        } catch {
          setUploadError('Could not save profile photo in browser storage.');
        }
      };
      img.onerror = () => setUploadError('Could not read the selected image.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleRemoveAvatar = () => {
    try {
      window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    } catch {}
    setAvatarUrl(null);
    window.dispatchEvent(new Event('master-english-avatar-updated'));
  };

  if (!isHydrated) {
    return (
      <div className="w-full px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Student </span>
            <span className="text-[#8E8E8E]">Profile</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Account preferences, target examination goal, and seasonal pass details.
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            setLogoutError(null);
            try {
              await logoutUser();
            } catch (error) {
              console.error('Unable to sign out.', error);
              setLogoutError(
                error instanceof Error
                  ? error.message
                  : 'Unable to sign out. Please try again.'
              );
            }
          }}
          className="inline-flex items-center gap-2 h-[42px] px-5 rounded-[14px] bg-white hover:bg-rose-50 hover:text-rose-600 text-[#181818] text-[13px] font-semibold transition-colors cursor-pointer w-fit"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>

      {logoutError && (
        <p role="alert" className="rounded-[14px] bg-rose-50 border border-rose-200 p-3.5 text-[13px] text-rose-700 font-medium">
          {logoutError}
        </p>
      )}

      {/* Main 2-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Identity (with Profile Picture Upload) + Goal */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Dark Identity Card */}
          <div className="rounded-[20px] bg-[#181818] text-white p-6 space-y-5">
            <div className="flex items-center gap-4">
              {/* Interactive Profile Picture Uploader */}
              <div className="relative shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  aria-label="Upload profile picture"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload profile picture"
                  className="group relative h-16 w-16 rounded-[16px] bg-[#BBF451] text-[#181818] flex items-center justify-center font-semibold text-[22px] overflow-hidden cursor-pointer ring-2 ring-[#BBF451]/40 hover:ring-[#BBF451] transition-all"
                >
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={user?.name || profile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{user?.name?.[0] || profile.name[0] || 'S'}</span>
                  )}
                  <span className="absolute inset-0 bg-[#181818]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Camera className="h-5 w-5" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change profile photo"
                  className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] border-2 border-[#181818] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[18px] font-semibold text-white truncate leading-tight">
                  {user?.name || profile.name}
                </p>
                <p className="text-[12px] text-[#8E8E8E] truncate">
                  {user?.email || 'student@masterenglish.com'}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-semibold text-[#BBF451] hover:underline cursor-pointer"
                  >
                    {avatarUrl ? 'Change photo' : 'Upload photo'}
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8E8E8E] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {uploadError && (
              <p className="text-[12px] text-rose-400 font-medium">{uploadError}</p>
            )}

            <div className="pt-4 border-t border-white/10 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Status</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold uppercase">
                  {user?.accountStatus || 'ACTIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Role</span>
                <span className="font-medium text-white capitalize">
                  {user?.role || 'student'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Level</span>
                <span className="font-medium text-white">
                  Level {stats.level} ({stats.xp.toLocaleString()} XP)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Joined</span>
                <span className="font-medium text-white">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString(undefined, {
                        // Asia/Dhaka, not UTC: an account created 11 Dec
                        // 01:51 +06 used to show "Joined Dec 10, 2026".
                        // (Valid Through below stays UTC on purpose: the
                        // stored period end is end-of-day UTC, and
                        // rendering it in +06 shifted it a day forward.)
                        timeZone: 'Asia/Dhaka',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Goal Card */}
          <div className="rounded-[20px] bg-white p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">
                  Primary Goal
                </span>
                <Link
                  href="/onboarding"
                  className="text-[12px] font-semibold text-[#007AFF] hover:underline"
                >
                  Change
                </Link>
              </div>

              <div className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#007AFF] shrink-0" />
                  <p className="text-[14px] font-semibold text-[#181818] leading-snug">
                    {primaryExam?.shortName || 'No target exam selected'}
                  </p>
                </div>
                <p className="pl-6 text-[12px] text-[#8E8E8E]">
                  {primaryExam?.name ?? ''}
                </p>
                <p className="pl-6 text-[12px] text-[#8E8E8E]">
                  {user?.targetExamDate ? `Target: ${user.targetExamDate}` : 'No target date set'}
                  {user?.dailyStudyMinutes ? ` · ${user.dailyStudyMinutes}m/day` : ''}
                </p>
              </div>
            </div>

            <Link
              href="/study-plan"
              className="inline-flex items-center justify-center gap-1.5 h-[42px] w-full rounded-[12px] bg-[#F5F5F5] hover:bg-[#181818] hover:text-white text-[#181818] text-[13px] font-semibold transition-colors"
            >
              <span>View Study Plan</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Edit name & exam date, in place (no onboarding round-trip) */}
          <div className="rounded-[20px] bg-white p-6 space-y-4">
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase text-[#8E8E8E] block">
                Edit Name &amp; Exam Date
              </span>
              <p className="text-[12px] text-[#8E8E8E]">
                Saved to your account right here. To change the target exam itself, use Change above.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-[13px] font-semibold text-[#181818]">
                Your name
              </label>
              <input
                id="profile-name"
                type="text"
                value={editName}
                onChange={(event) => {
                  setEditName(event.target.value);
                  setProfileSaved(false);
                }}
                maxLength={100}
                className="w-full h-[44px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-exam-date" className="block text-[13px] font-semibold text-[#181818]">
                Target exam date
              </label>
              <input
                id="profile-exam-date"
                type="text"
                inputMode="numeric"
                placeholder="YYYY-MM-DD"
                value={editDate}
                onChange={(event) => handleDateInput(event.target.value)}
                className="w-full h-[44px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors"
              />
              <p className="text-[12px] text-[#8E8E8E]">
                Type the date as year-month-day. Leave it blank to clear the saved date.
              </p>
            </div>

            {profileError && (
              <p role="alert" className="rounded-[12px] bg-rose-50 border border-rose-200 p-3 text-[13px] text-rose-700 font-medium">
                {profileError}
              </p>
            )}
            {profileSaved && (
              <p role="status" className="rounded-[12px] bg-emerald-50 border border-emerald-200 p-3 text-[13px] text-emerald-700 font-medium">
                Saved — your name and exam date are updated.
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="inline-flex items-center justify-center h-[42px] w-full rounded-[12px] bg-[#181818] hover:bg-[#007AFF] disabled:opacity-60 text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              {savingProfile ? 'Saving…' : 'Save name & exam date'}
            </button>
          </div>
        </div>

        {/* Right Column: Subscription Plan */}
        <div className="lg:col-span-8">
          <div className="rounded-[20px] bg-white p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E0E0E0]/70">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-[#007AFF]" />
                    <h2 className="text-[19px] font-semibold text-[#181818]">
                      Current Subscription Plan
                    </h2>
                  </div>
                  <p className="text-[13px] text-[#8E8E8E]">
                    Enrolled in the Master English Academy seasonal preparation package.
                  </p>
                </div>

                <span className="px-3.5 py-1.5 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold uppercase self-start sm:self-auto">
                  {planFeatures.title}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-[14px] bg-[#F5F5F5] p-4">
                  <span className="font-mono text-[10px] text-[#8E8E8E] uppercase block">
                    Billing Mode
                  </span>
                  <p className="text-[15px] font-semibold text-[#181818] mt-1">Seasonal Pass</p>
                  <span className="text-[11px] text-[#8E8E8E]">Exam Season 2026</span>
                </div>

                <div className="rounded-[14px] bg-[#F5F5F5] p-4">
                  <span className="font-mono text-[10px] text-[#8E8E8E] uppercase block">
                    Status
                  </span>
                  <p className="text-[15px] font-semibold text-emerald-600 mt-1">
                    {user?.subscriptionStatus === 'demo_active' ? 'Demo Active' : 'Active'}
                  </p>
                  <span className="text-[11px] text-[#8E8E8E]">Valid access</span>
                </div>

                <div className="rounded-[14px] bg-[#F5F5F5] p-4 col-span-2 sm:col-span-1">
                  <span className="font-mono text-[10px] text-[#8E8E8E] uppercase block">
                    Valid Through
                  </span>
                  {/* The date comes from the account's own currentPeriodEnd
                      (the demo account has Dec 31, 2026 stored). Never
                      invent an expiry: an account with no period end
                      says so instead of showing a made-up date. The
                      stored value is end-of-day UTC, so it is rendered
                      in UTC: rendering it in the viewer's timezone
                      shifted it to Jan 1, 2027 in +06. */}
                  <p className="text-[15px] font-semibold text-[#181818] mt-1">
                    {user?.currentPeriodEnd
                      ? new Date(user.currentPeriodEnd).toLocaleDateString(undefined, {
                          timeZone: 'UTC',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'No expiry set'}
                  </p>
                  <span className="text-[11px] text-[#8E8E8E]">
                    {user?.currentPeriodEnd
                      ? 'End of current period'
                      : user?.subscriptionStatus === 'demo_active'
                        ? 'Demo access has no expiry date'
                        : 'No period end on record'}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] block">
                  Included Features
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {planFeatures.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-[13px] text-[#181818]">
                      <span className="mt-0.5 h-4 w-4 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E0E0E0]/70 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-[13px] text-[#8E8E8E]">
                Looking for unlimited full mock tests &amp; priority adaptive study queues?
              </p>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[13px] font-semibold transition-colors shrink-0"
              >
                <span>Explore Plans</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Academic Data Privacy & Security Card */}
      <div className="w-full rounded-[20px] bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-[#181818]">
            <Shield className="h-4 w-4 text-[#007AFF] shrink-0" />
            <span>Academic Data Privacy &amp; Security</span>
          </div>
          <p className="text-[13px] text-[#8E8E8E] leading-relaxed">
            Your learning progress, saved vocabulary, mistake recovery ledger, and profile photo are stored securely under your account session. Review our policies anytime for full transparency.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="inline-flex items-center justify-center h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </div>
  );
}
