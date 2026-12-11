import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  PROJECT_NAME_MAX_LENGTH,
  type CloudProjectSummary,
} from '../game/cloudPersistence';
import {
  LOCAL_SLOT_IDS,
  type LocalSaveSlotRecord,
  type LocalSlotId,
} from '../game/localSaveStorage';
import { LocalSlotsTab } from './LocalSlotsTab';

interface CloudSavesModalProps {
  open: boolean;
  authReady: boolean;
  user: User | null;
  authBusy: boolean;
  authError: string | null;
  isEmbeddedIframe: boolean;
  projects: CloudProjectSummary[];
  loadingProjects: boolean;
  savingProject: boolean;
  actionError: string | null;
  localSlots: LocalSaveSlotRecord[];
  loadingLocalSlots: boolean;
  currentPartsCount: number;
  onClose: () => void;
  onSignIn: () => void;
  onSignInRedirect: () => void;
  onCancelSignIn: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
  onSaveNew: (name: string) => Promise<void>;
  onOverwrite: (project: CloudProjectSummary) => Promise<void>;
  onLoad: (projectId: string) => Promise<void>;
  onRename: (projectId: string, newName: string) => Promise<void>;
  onDelete: (projectId: string) => Promise<void>;
  onRefreshLocal: () => Promise<void>;
  onSaveLocalSlot: (slotId: LocalSlotId, name?: string) => Promise<void>;
  onLoadLocalSlot: (slotId: LocalSlotId) => Promise<void>;
  onDeleteLocalSlot: (slotId: LocalSlotId) => Promise<void>;
}

function formatSavedTime(ms: number): string {
  if (!ms) return 'Just now';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Saved';
  }
}

export const CloudSavesModal: React.FC<CloudSavesModalProps> = ({
  open,
  authReady,
  user,
  authBusy,
  authError,
  isEmbeddedIframe,
  projects,
  loadingProjects,
  savingProject,
  actionError,
  localSlots,
  loadingLocalSlots,
  currentPartsCount,
  onClose,
  onSignIn,
  onSignInRedirect,
  onCancelSignIn,
  onSignOut,
  onRefresh,
  onSaveNew,
  onOverwrite,
  onLoad,
  onRename,
  onDelete,
  onRefreshLocal,
  onSaveLocalSlot,
  onLoadLocalSlot,
  onDeleteLocalSlot,
}) => {
  const [activeTab, setActiveTab] = useState<'local' | 'cloud'>('local');
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [slowPopupHint, setSlowPopupHint] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(user ? 'cloud' : 'local');
      void onRefreshLocal();
    } else {
      setEditingId(null);
      setEditingName('');
      setSlowPopupHint(false);
    }
  }, [open, user, onRefreshLocal]);

  useEffect(() => {
    if (!authBusy) {
      setSlowPopupHint(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setSlowPopupHint(true);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [authBusy]);

  if (!open) return null;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPartsCount === 0 || savingProject) return;
    const trimmed = newName.trim() || 'Neighborhood Build';
    await onSaveNew(trimmed);
    setNewName('');
  };

  const handleRenameSubmit = async (projectId: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    await onRename(projectId, trimmed);
    setEditingId(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-saves-title"
      className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/72 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-[#161c24] border border-white/14 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="text-[11px] font-semibold tracking-wider uppercase text-[#d4a36a]">
              Save Storage · Schema v2
            </div>
            <h2 id="cloud-saves-title" className="font-display text-xl font-bold text-white mt-0.5">
              Saved Neighborhoods
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close saves modal"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#1e2631] hover:bg-[#2a3544] text-[#cbd5e1] hover:text-white flex items-center justify-center text-sm font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Local / Cloud Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-white/10 bg-[#12171f] flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('local')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'local'
                ? 'bg-[#d4a36a] text-[#14181f]'
                : 'bg-[#1b222c] text-[#cbd5e1] hover:bg-[#242e3b]'
            }`}
          >
            Local ({localSlots.length}/{LOCAL_SLOT_IDS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cloud')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'cloud'
                ? 'bg-[#d4a36a] text-[#14181f]'
                : 'bg-[#1b222c] text-[#cbd5e1] hover:bg-[#242e3b]'
            }`}
          >
            Cloud {user ? `(${projects.length})` : ''}
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
          {(authError || actionError) && activeTab === 'cloud' && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#3b1f22] border border-[#f87171]/40 text-xs text-[#fecaca]">
              {actionError || authError}
            </div>
          )}

          {activeTab === 'local' ? (
            <LocalSlotsTab
              localSlots={localSlots}
              loadingLocalSlots={loadingLocalSlots}
              savingProject={savingProject}
              currentPartsCount={currentPartsCount}
              onRefreshLocal={onRefreshLocal}
              onSaveLocalSlot={onSaveLocalSlot}
              onLoadLocalSlot={onLoadLocalSlot}
              onDeleteLocalSlot={onDeleteLocalSlot}
            />
          ) : !authReady ? (
            <div className="bg-[#1b222c] border border-white/10 rounded-xl p-6 text-center text-xs text-[#cbd5e1]">
              Checking for an existing signed-in account...
            </div>
          ) : !user ? (
            <div className="bg-[#1b222c] border border-white/10 rounded-xl p-5 text-center space-y-3.5">
              <p className="text-sm text-[#e2ded5] leading-relaxed">
                Continue with your Google account to save, load, and sync neighborhoods across sessions.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="w-full py-2.5 px-4 rounded-lg bg-white hover:bg-[#f1f5f9] active:bg-[#e2e8f0] disabled:opacity-80 disabled:cursor-wait text-[#1f1f1f] font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2.5 shadow-sm"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.46 1.15-4.22 1.15-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.03 21.14 7.19 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.03 14.01A7.22 7.22 0 0 1 4.65 12c0-.7.13-1.38.38-2.01V6.85H1.02A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.02 5.15l4.01-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.86c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.86 1.02 6.85l4.01 3.14C6.01 7.05 8.76 4.86 12 4.86Z"
                  />
                </svg>
                <span>{authBusy ? 'Waiting for Google Account...' : 'Continue with Google'}</span>
              </button>

              {isEmbeddedIframe && typeof window !== 'undefined' && (slowPopupHint || authError) && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] text-[#cbd5e1] leading-relaxed">
                    If the Google popup opens blank white inside the preview frame, open the app in a full tab to choose your Google account:
                  </p>
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-2 px-4 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] font-semibold text-xs transition-colors"
                  >
                    Open in Full Tab to Sign In
                  </a>
                  {authBusy && (
                    <button
                      type="button"
                      onClick={onCancelSignIn}
                      className="w-full py-1.5 px-3 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] border border-white/10 text-[11px] font-medium text-[#cbd5e1] cursor-pointer"
                    >
                      Cancel Waiting
                    </button>
                  )}
                </div>
              )}

              {!isEmbeddedIframe && (slowPopupHint || (authError && !/not authorized/i.test(authError))) && (
                <div className="pt-1 space-y-2">
                  {slowPopupHint && !authError && (
                    <p className="text-[11px] text-[#cbd5e1] leading-relaxed">
                      Popup stuck or blank white? Use full-page Google Sign-In instead to pick an existing account directly in this tab:
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={onSignInRedirect}
                    className="w-full py-2 px-4 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Use Full-Page Google Sign-In
                  </button>
                  {authBusy && (
                    <button
                      type="button"
                      onClick={onCancelSignIn}
                      className="w-full py-1.5 px-3 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] border border-white/10 text-[11px] font-medium text-[#cbd5e1] cursor-pointer"
                    >
                      Cancel Waiting
                    </button>
                  )}
                </div>
              )}

              {isEmbeddedIframe && typeof window !== 'undefined' && !slowPopupHint && !authError && (
                <div className="pt-0.5">
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[11px] font-medium text-[#d4a36a] hover:text-[#e2b680] underline underline-offset-2"
                  >
                    Popup blank? Open in Full Tab to Sign In
                  </a>
                </div>
              )}

              {!isEmbeddedIframe && !slowPopupHint && !authError && (
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={onSignInRedirect}
                    className="inline-block text-[11px] font-medium text-[#d4a36a] hover:text-[#e2b680] underline underline-offset-2 cursor-pointer"
                  >
                    Popup blank? Use Full-Page Google Sign-In
                  </button>
                </div>
              )}

              <p className="text-[11px] text-[#9aa3ad]">
                Switch to the Local tab anytime to save or load browser IndexedDB slots offline.
              </p>
            </div>
          ) : (
            <>
              {/* Account Bar */}
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#1b222c] border border-white/10">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {user.displayName || 'Architect'}
                  </div>
                  {user.email && (
                    <div className="text-[11px] text-[#9aa3ad] truncate">{user.email}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={loadingProjects}
                    onClick={onRefresh}
                    className="px-2.5 py-1.5 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] text-[11px] font-semibold text-[#e2ded5] cursor-pointer disabled:opacity-50"
                  >
                    {loadingProjects ? 'Loading...' : 'Refresh'}
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignOut}
                    className="px-2.5 py-1.5 rounded-lg border border-white/12 hover:border-[#f87171]/60 text-[11px] font-semibold text-[#cbd5e1] hover:text-[#fecaca] cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Save New Slot */}
              <form onSubmit={handleCreateSubmit} className="space-y-1.5">
                <label
                  htmlFor="cloud-save-name"
                  className="block text-[11px] font-semibold tracking-wider uppercase text-[#9aa3ad]"
                >
                  Save Current Build ({currentPartsCount} parts)
                </label>
                <div className="flex gap-2">
                  <input
                    id="cloud-save-name"
                    type="text"
                    maxLength={PROJECT_NAME_MAX_LENGTH}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Project name (e.g. Hillside Villa)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#0f141a] border border-white/12 focus:border-[#d4a36a] focus:outline-none text-xs text-white placeholder:text-[#64748b]"
                  />
                  <button
                    type="submit"
                    disabled={currentPartsCount === 0 || savingProject}
                    className="px-4 py-2 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] disabled:opacity-45 disabled:cursor-not-allowed text-[#14181f] text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {savingProject ? 'Saving...' : 'Save Slot'}
                  </button>
                </div>
                {currentPartsCount === 0 && (
                  <p className="text-[11px] text-[#9aa3ad]">
                    Place parts or apply a starter house on a lot before saving a new slot.
                  </p>
                )}
              </form>

              {/* Saved Projects List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-[#9aa3ad]">
                  <span>Your Cloud Builds</span>
                  <span className="font-mono-num tabular-nums">{projects.length} saved</span>
                </div>

                {loadingProjects && projects.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#9aa3ad]">
                    Loading saved builds...
                  </div>
                ) : projects.length === 0 ? (
                  <div className="py-6 px-4 rounded-xl bg-[#12171f] border border-white/8 text-center text-xs text-[#9aa3ad]">
                    No cloud builds saved yet. Place parts on a lot and save a slot above.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {projects.map((proj) => {
                      const isEditing = editingId === proj.id;
                      return (
                        <div
                          key={proj.id}
                          className="p-3 rounded-xl bg-[#1b222c] border border-white/10 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              {isEditing ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    maxLength={PROJECT_NAME_MAX_LENGTH}
                                    value={editingName}
                                    onChange={(e) => setEditingName(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        void handleRenameSubmit(proj.id);
                                      } else if (e.key === 'Escape') {
                                        setEditingId(null);
                                      }
                                    }}
                                    className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0f141a] border border-[#d4a36a] text-xs text-white focus:outline-none"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => void handleRenameSubmit(proj.id)}
                                    className="px-2 py-1 rounded bg-[#d4a36a] text-[#14181f] text-[11px] font-semibold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-sm font-semibold text-white truncate">
                                    {proj.name}
                                  </span>
                                  {proj.isAutosave && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#263140] text-[#d4a36a] text-[10px] font-semibold uppercase tracking-wide shrink-0">
                                      Auto
                                    </span>
                                  )}
                                </div>
                              )}
                              <div className="text-[11px] text-[#9aa3ad] mt-0.5 font-mono-num tabular-nums">
                                {proj.houseCount} {proj.houseCount === 1 ? 'House' : 'Houses'} ·{' '}
                                {proj.partsCount} Parts · {proj.footprintSqFt.toLocaleString()} sq ft ·{' '}
                                {proj.maxStory}F · {formatSavedTime(proj.updatedAtMs)}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={savingProject}
                              onClick={() => void onLoad(proj.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Load Build
                            </button>
                            {!proj.isAutosave && currentPartsCount > 0 && (
                              <button
                                type="button"
                                disabled={savingProject}
                                onClick={() => void onOverwrite(proj)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] text-[#e2ded5] text-[11px] font-medium cursor-pointer disabled:opacity-50"
                              >
                                Update Slot
                              </button>
                            )}
                            {!proj.isAutosave && !isEditing && (
                              <button
                                type="button"
                                disabled={savingProject}
                                onClick={() => {
                                  setEditingId(proj.id);
                                  setEditingName(proj.name);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] text-[#cbd5e1] text-[11px] font-medium cursor-pointer disabled:opacity-50"
                              >
                                Rename
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={savingProject}
                              onClick={() => void onDelete(proj.id)}
                              className="ml-auto px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-[#f87171]/60 text-[#fca5a5] text-[11px] font-medium cursor-pointer disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
