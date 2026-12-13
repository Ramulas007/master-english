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
  // Answered count is the server stat, not an old seeded profile value.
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
      <div className="w-full max-md:w-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Student </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Profile</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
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
          className="inline-flex items-center justify-center gap-2 h-12 sm:h-[42px] px-5 rounded-[14px] bg-white hover:bg-rose-50 hover:text-rose-600 text-[#181818] max-md:text-white max-md:bg-white/15 max-md:hover:bg-white/25 max-md:hover:text-white max-md:rounded-[16px] max-md:h-[52px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors cursor-pointer w-full sm:w-fit"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>

      {logoutError && (
        <p role="alert" className="app-state-error rounded-[14px] bg-rose-50 border border-rose-200 p-4 sm:p-3.5 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-rose-700 font-medium">
          {logoutError}
        </p>
      )}

      {/* Main 2-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Identity (with Profile Picture Upload) + Goal */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Dark Identity Card */}
          <div className="rounded-[20px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-5 sm:p-6 space-y-5 max-md:rounded-[28px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:p-6">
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
                  className="group relative h-16 w-16 rounded-[16px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center font-semibold max-md:font-bold text-[22px] overflow-hidden cursor-pointer ring-2 ring-[#BBF451]/40 max-md:ring-[#B8E62E]/40 hover:ring-[#BBF451] max-md:hover:ring-[#B8E62E] transition-all"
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
                  className="absolute -bottom-1 -right-1 h-9 w-9 sm:h-7 sm:w-7 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] hover:bg-[#A6DB46] text-[#181818] max-md:text-[#14201B] border-2 border-[#181818] max-md:border-[#0B3D2E] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold text-white break-words sm:truncate leading-snug sm:leading-tight">
                  {user?.name || profile.name}
                </p>
                <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/65 break-all sm:truncate">
                  {user?.email || 'student@masterenglish.com'}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-11 sm:min-h-0 items-center px-1 sm:px-0 text-[13px] sm:text-[11px] font-semibold max-md:font-bold text-[#BBF451] max-md:text-[#B8E62E] hover:underline cursor-pointer"
                  >
                    {avatarUrl ? 'Change photo' : 'Upload photo'}
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="inline-flex min-h-11 sm:min-h-0 items-center gap-1 px-1 sm:px-0 text-[13px] sm:text-[11px] font-medium text-[#8E8E8E] max-md:text-white/65 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {uploadError && (
              <p role="alert" className="app-state-error text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-rose-400 font-medium">{uploadError}</p>
            )}

            <div className="pt-4 border-t border-white/10 space-y-3 sm:space-y-2.5 text-[14px] sm:text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E] max-md:text-white/65">Status</span>
                <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[12px] sm:text-[11px] font-semibold max-md:font-bold uppercase">
                  {user?.accountStatus || 'ACTIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E] max-md:text-white/65">Role</span>
                <span className="font-medium text-white capitalize">
                  {user?.role || 'student'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E] max-md:text-white/65">Questions answered</span>
                <span className="font-medium text-white">
                  {stats.answered.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E] max-md:text-white/65">Joined</span>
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
          <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] sm:text-[11px] uppercase text-[#8E8E8E] max-md:text-[#5C6B63]">
                  Primary Goal
                </span>
                <Link
                  href="/onboarding"
                  className="inline-flex min-h-11 sm:min-h-0 items-center px-1 sm:px-0 text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#007AFF] max-md:text-[#0B7A55] hover:underline"
                >
                  Change
                </Link>
              </div>

              <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-3.5 sm:p-4 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#007AFF] max-md:text-[#0B7A55] shrink-0" />
                  <p className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B] leading-snug break-words">
                    {primaryExam?.shortName || 'No target exam selected'}
                  </p>
                </div>
                <p className="pl-6 text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
                  {primaryExam?.name ?? ''}
                </p>
                <p className="pl-6 text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
                  {user?.targetExamDate ? `Target: ${user.targetExamDate}` : 'No target date set'}
                  {user?.dailyStudyMinutes ? ` · ${user.dailyStudyMinutes}m/day` : ''}
                </p>
              </div>
            </div>

            <Link
              href="/study-plan"
              className="inline-flex items-center justify-center gap-1.5 h-12 sm:h-[42px] w-full rounded-[12px] bg-[#F5F5F5] max-md:bg-[#EFF7E4] hover:bg-[#181818] max-md:hover:bg-[#0B3D2E] hover:text-white max-md:h-[52px] max-md:rounded-[16px] text-[#181818] max-md:text-[#14201B] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors"
            >
              <span>View Study Plan</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Edit name & exam date, in place (no onboarding round-trip) */}
          <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <span className="font-mono text-[12px] sm:text-[11px] uppercase text-[#8E8E8E] max-md:text-[#5C6B63] block">
                Edit Name &amp; Exam Date
              </span>
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                Saved to your account right here. To change the target exam itself, use Change above.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-[14px] sm:text-[13px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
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
                className="w-full h-12 sm:h-[44px] px-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] border border-transparent focus:border-[#007AFF] max-md:focus:border-[#0B7A55] focus:bg-white max-md:h-[54px] max-md:rounded-[16px] max-md:border-[#E7EFE9] text-[16px] sm:text-[15px] text-[#181818] max-md:text-[#14201B] outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-exam-date" className="block text-[14px] sm:text-[13px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                Target exam date
              </label>
              <input
                id="profile-exam-date"
                type="text"
                inputMode="numeric"
                placeholder="YYYY-MM-DD"
                value={editDate}
                onChange={(event) => handleDateInput(event.target.value)}
                className="w-full h-12 sm:h-[44px] px-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] border border-transparent focus:border-[#007AFF] max-md:focus:border-[#0B7A55] focus:bg-white max-md:h-[54px] max-md:rounded-[16px] max-md:border-[#E7EFE9] text-[16px] sm:text-[15px] text-[#181818] max-md:text-[#14201B] placeholder:text-[#8E8E8E] outline-none transition-colors"
              />
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                Type the date as year-month-day. Leave it blank to clear the saved date.
              </p>
            </div>

            {profileError && (
              <p role="alert" className="app-state-error rounded-[12px] bg-rose-50 border border-rose-200 p-3.5 sm:p-3 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-rose-700 font-medium">
                {profileError}
              </p>
            )}
            {profileSaved && (
              <p role="status" className="app-state-success rounded-[12px] bg-emerald-50 border border-emerald-200 p-3.5 sm:p-3 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-emerald-700 font-medium">
                Saved — your name and exam date are updated.
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="inline-flex items-center justify-center h-12 sm:h-[42px] w-full rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] disabled:opacity-60 text-white max-md:h-[52px] max-md:rounded-[16px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors cursor-pointer"
            >
              {savingProfile ? 'Saving…' : 'Save name & exam date'}
            </button>
          </div>
        </div>

        {/* Right Column: Subscription Plan */}
        <div className="lg:col-span-8">
          <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-7 h-full flex flex-col justify-between gap-6">
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E0E0E0]/70">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-[#007AFF] max-md:text-[#0B7A55]" />
                    <h2 className="text-[20px] sm:text-[19px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">
                      Current Subscription Plan
                    </h2>
                  </div>
                  <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                    Enrolled in the Master English Academy seasonal preparation package.
                  </p>
                </div>

                <span className="px-3.5 py-1.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[13px] sm:text-[12px] font-semibold max-md:font-bold uppercase self-start sm:self-auto">
                  {planFeatures.title}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-3.5 sm:p-4 min-w-0">
                  <span className="font-mono text-[11px] sm:text-[10px] text-[#8E8E8E] max-md:text-[#5C6B63] uppercase block">
                    Billing Mode
                  </span>
                  <p className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B] mt-1">Seasonal Pass</p>
                  <span className="text-[12px] sm:text-[11px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">Exam Season 2026</span>
                </div>

                <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-3.5 sm:p-4 min-w-0">
                  <span className="font-mono text-[11px] sm:text-[10px] text-[#8E8E8E] max-md:text-[#5C6B63] uppercase block">
                    Status
                  </span>
                  <p className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold leading-snug break-words text-emerald-600 mt-1">
                    {user?.subscriptionStatus === 'demo_active' ? 'Demo Active' : 'Active'}
                  </p>
                  <span className="text-[12px] sm:text-[11px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">Valid access</span>
                </div>

                <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-3.5 sm:p-4 min-w-0 col-span-2 sm:col-span-1">
                  <span className="font-mono text-[11px] sm:text-[10px] text-[#8E8E8E] max-md:text-[#5C6B63] uppercase block">
                    Valid Through
                  </span>
                  {/* The date comes from the account's own currentPeriodEnd
                      (the demo account has Dec 31, 2026 stored). Never
                      invent an expiry: an account with no period end
                      says so instead of showing a made-up date. The
                      stored value is end-of-day UTC, so it is rendered
                      in UTC: rendering it in the viewer's timezone
                      shifted it to Jan 1, 2027 in +06. */}
                  <p className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B] mt-1">
                    {user?.currentPeriodEnd
                      ? new Date(user.currentPeriodEnd).toLocaleDateString(undefined, {
                          timeZone: 'UTC',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'No expiry set'}
                  </p>
                  <span className="text-[12px] sm:text-[11px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                    {user?.currentPeriodEnd
                      ? 'End of current period'
                      : user?.subscriptionStatus === 'demo_active'
                        ? 'Demo access has no expiry date'
                        : 'No period end on record'}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <span className="font-mono text-[12px] sm:text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#5C6B63] block">
                  Included Features
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {planFeatures.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#181818] max-md:text-[#14201B]">
                      <span className="mt-0.5 h-5 w-5 sm:h-4 sm:w-4 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E0E0E0]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                Looking for unlimited full mock tests &amp; priority adaptive study queues?
              </p>
              <Link
                href="/pricing"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 h-12 sm:h-[42px] px-5 rounded-[14px] bg-[#007AFF] max-md:bg-[#0B3D2E] hover:bg-[#0061D6] max-md:hover:bg-[#0B7A55] text-white max-md:h-[52px] max-md:rounded-[16px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors shrink-0"
              >
                <span>Explore Plans</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Academic Data Privacy & Security Card */}
      <div className="w-full rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-[16px] sm:text-[15px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
            <Shield className="h-4 w-4 text-[#007AFF] max-md:text-[#0B7A55] shrink-0" />
            <span>Academic Data Privacy &amp; Security</span>
          </div>
          <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
            Your learning progress, saved vocabulary, mistake recovery ledger, and profile photo are stored securely under your account session. Review our policies anytime for full transparency.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
          <Link
            href="/privacy"
            className="inline-flex flex-1 md:flex-none items-center justify-center h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] text-[#181818] max-md:text-[#14201B] max-md:rounded-full max-md:border max-md:border-[#E7EFE9] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="inline-flex flex-1 md:flex-none items-center justify-center h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] text-[#181818] max-md:text-[#14201B] max-md:rounded-full max-md:border max-md:border-[#E7EFE9] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </div>
  );
}
