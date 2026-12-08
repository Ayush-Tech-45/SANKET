import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { SupportedLanguage, UserProfile } from '../types/sanket';
import { LanguageSelector } from './LanguageSelector';

interface SignInModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSaveProfile: (updated: UserProfile) => void;
}

export function SignInModal({
  open,
  profile,
  onClose,
  onSaveProfile,
}: SignInModalProps) {
  const [name, setName] = useState(profile.name || 'Aarav Kulkarni');
  const [region, setRegion] = useState(profile.region || 'Pune, Maharashtra');
  const [role, setRole] = useState<UserProfile['role']>(profile.role);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    profile.preferredLanguage,
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(profile.name || 'Aarav Kulkarni');
      setRegion(profile.region || 'Pune, Maharashtra');
      setRole(profile.role);
      setPreferredLanguage(profile.preferredLanguage);
      setError('');
    }
  }, [open, profile]);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a display name.');
      return;
    }
    setError('');
    onSaveProfile({
      signedIn: true,
      name: name.trim(),
      region: region.trim() || 'India',
      role,
      preferredLanguage,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#292D29]/40 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-6 text-[#292D29]">
        <div className="flex items-start justify-between gap-4 border-b border-[#DEDCD2] pb-4">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#35483D]">
              Workspace Profile
            </p>
            <h2
              id="signin-modal-title"
              className="mt-1 font-display text-xl font-semibold text-[#292D29]"
            >
              {profile.signedIn ? 'Update SANKET Profile' : 'Sign in to SANKET'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="rounded-lg p-2 text-[#292D29]/70 transition-colors hover:bg-[#F3F0E8] hover:text-[#292D29]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#292D29]">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mt-1.5 w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3.5 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-region" className="block text-xs font-medium text-[#292D29]">
              Neighborhood or Region
            </label>
            <input
              id="profile-region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="e.g. Kothrud, Pune"
              className="mt-1.5 w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3.5 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-role" className="block text-xs font-medium text-[#292D29]">
                Role
              </label>
              <select
                id="profile-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserProfile['role'])}
                className="mt-1.5 w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
              >
                <option value="Citizen Reporter">Citizen Reporter</option>
                <option value="Community Coordinator">Community Coordinator</option>
                <option value="Field Responder">Field Responder</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292D29]">
                Preferred Output Language
              </label>
              <LanguageSelector
                value={preferredLanguage}
                onChange={setPreferredLanguage}
                variant="field"
                mode="ai"
                label="Profile preferred output language"
                align="right"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B42318]">
              {error}
            </p>
          )}

          <p className="text-xs leading-relaxed text-[#292D29]/70">
            Session profiles are stored locally in your browser for this prototype. No external account credentials are required.
          </p>

          <div className="flex items-center justify-end gap-3 pt-2">
            {profile.signedIn && (
              <button
                type="button"
                onClick={() => {
                  onSaveProfile({ ...profile, signedIn: false });
                  onClose();
                }}
                className="mr-auto rounded-lg px-3 py-2 text-xs font-medium text-[#B42318] transition-colors hover:bg-[#B42318]/10"
              >
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DEDCD2] px-4 py-2 text-sm font-medium text-[#292D29] transition-colors hover:bg-[#F3F0E8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#35483D] px-5 py-2 text-sm font-medium text-[#FAF9F5] transition-colors hover:bg-[#2a3930]"
            >
              {profile.signedIn ? 'Save Profile' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
