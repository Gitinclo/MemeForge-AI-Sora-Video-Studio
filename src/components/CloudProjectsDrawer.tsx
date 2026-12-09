import React, { useState } from 'react';
import {
  Cloud,
  X,
  LogIn,
  LogOut,
  Save,
  Trash2,
  RefreshCw,
  FolderOpen,
  ShieldAlert,
  Check,
  HardDrive,
} from 'lucide-react';
import { CloudProjectRecord, useFirebase } from '../contexts/FirebaseContext';

interface CloudProjectsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCurrentMeme: (title: string) => Promise<void>;
  onSaveCurrentAnimation: (title: string) => Promise<void>;
  onLoadProject: (project: CloudProjectRecord) => void;
}

export const CloudProjectsDrawer: React.FC<CloudProjectsDrawerProps> = ({
  isOpen,
  onClose,
  onSaveCurrentMeme,
  onSaveCurrentAnimation,
  onLoadProject,
}) => {
  const {
    user,
    authReady,
    authError,
    isSyncing,
    lastSyncedAt,
    cloudProjects,
    youtubeDrafts,
    signInWithGoogle,
    signOutUser,
    refreshCloudLibrary,
    deleteProjectFromCloud,
    deleteAllMyData,
  } = useFirebase();

  const [projectTitle, setProjectTitle] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteScope, setConfirmDeleteScope] = useState<'local' | 'cloud' | 'all' | null>(null);

  if (!isOpen) return null;

  const handleSave = async (kind: 'meme' | 'animation') => {
    const cleanTitle = projectTitle.trim() || (kind === 'meme' ? 'Meme Composition' : 'Animation Storyboard');
    setStatusMessage(null);
    setActionError(null);
    try {
      if (kind === 'meme') {
        await onSaveCurrentMeme(cleanTitle);
      } else {
        await onSaveCurrentAnimation(cleanTitle);
      }
      setProjectTitle('');
      setStatusMessage(`Saved "${cleanTitle}" to cloud library.`);
    } catch {
      setActionError('Could not save to cloud right now. Your local browser draft is still safe.');
    }
  };

  const handleDeleteAll = async (scope: 'local' | 'cloud' | 'all') => {
    setActionError(null);
    try {
      const result = await deleteAllMyData(scope);
      setConfirmDeleteScope(null);
      setStatusMessage(
        `Data deleted (${result.localRemoved} local keys, ${result.cloudRemoved} cloud records).`
      );
    } catch {
      setConfirmDeleteScope(null);
      setActionError('Could not complete cloud deletion. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-drawer-title"
    >
      <div className="w-full max-w-md h-full bg-[#0d1320] border-l border-slate-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-4 h-4 text-cyan-400" />
            <div>
              <h2 id="cloud-drawer-title" className="text-sm font-semibold text-white">
                Account &amp; Cloud Sync
              </h2>
              <p className="text-xs text-slate-400">
                Local offline storage + Firestore sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cloud panel"
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Account Section */}
          <section className="space-y-3">
            {!authReady ? (
              <div className="h-16 rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse" />
            ) : user ? (
              <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Account avatar'}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-cyan-500/20 text-cyan-300 font-semibold text-sm flex items-center justify-center shrink-0">
                        {(user.displayName || user.email || 'C').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {user.displayName || 'Creator Account'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">{user.email}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  <span className="tabular-figures">
                    {cloudProjects.length} projects · {youtubeDrafts.length} drafts
                    {lastSyncedAt
                      ? ` · Synced ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={refreshCloudLibrary}
                    disabled={isSyncing}
                    className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 font-medium disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-3">
                <div className="text-sm font-semibold text-white">Sync projects across devices</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Local browser storage works automatically offline. Sign in with Google to back up meme layouts, animation storyboards, and YouTube drafts to Firestore.
                </p>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Continue with Google</span>
                </button>
              </div>
            )}

            {(authError || actionError) && (
              <div className="p-3 rounded-lg border border-red-500/30 bg-red-950/30 text-xs text-red-300">
                {actionError || authError}
              </div>
            )}

            {statusMessage && (
              <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-950/30 text-xs text-emerald-300 flex items-center gap-2">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
          </section>

          {/* Save Current Work */}
          {user && (
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-300">Save Current Workspace</h3>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                maxLength={120}
                placeholder="Project name (e.g. Q4 Launch Meme or Time War Episode 1)"
                className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => handleSave('meme')}
                  className="min-h-[40px] px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Save Meme 2D</span>
                </button>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => handleSave('animation')}
                  className="min-h-[40px] px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Save Animation</span>
                </button>
              </div>
            </section>
          )}

          {/* Cloud Projects List */}
          {user && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-300">Saved Cloud Projects</h3>
                <span className="text-xs text-slate-500 tabular-figures">{cloudProjects.length} / 50</span>
              </div>

              {cloudProjects.length === 0 ? (
                <div className="p-5 rounded-xl border border-dashed border-slate-800 text-center space-y-1.5">
                  <FolderOpen className="w-5 h-5 text-slate-600 mx-auto" />
                  <p className="text-xs font-medium text-slate-300">No cloud projects yet</p>
                  <p className="text-xs text-slate-500">
                    Save your active Meme 2D canvas or Text-to-Animation storyboard above.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-[#111827]">
                  {cloudProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{proj.title}</div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5 tabular-figures">
                          <span className="capitalize">{proj.kind}</span>
                          <span aria-hidden="true">·</span>
                          <span>{new Date(proj.updatedAtMs).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadProject(proj);
                            onClose();
                          }}
                          className="min-h-[32px] px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-medium transition-colors"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setActionError(null);
                            try {
                              await deleteProjectFromCloud(proj.id);
                            } catch {
                              setActionError('Could not delete that cloud project right now.');
                            }
                          }}
                          aria-label={`Delete ${proj.title}`}
                          className="min-h-[32px] min-w-[32px] rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/40 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Privacy & Granular Delete My Data */}
          <section className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Privacy &amp; Delete My Data</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Clear cached local browser drafts or permanently remove your cloud profile, projects, and YouTube drafts from Firestore.
            </p>

            {confirmDeleteScope ? (
              <div className="p-3.5 rounded-xl border border-red-500/40 bg-red-950/20 space-y-3">
                <p className="text-xs text-red-200 font-medium">
                  Confirm permanent deletion of{' '}
                  {confirmDeleteScope === 'all'
                    ? 'all local storage and cloud Firestore records'
                    : confirmDeleteScope === 'cloud'
                    ? 'all Firestore cloud records'
                    : 'local browser drafts'}
                  ?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteAll(confirmDeleteScope)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteScope(null)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteScope('local')}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300 inline-flex items-center gap-1.5 transition-colors"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Clear Local Cache</span>
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteScope('all')}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-950/20 hover:bg-red-950/40 text-xs font-medium text-red-300 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete All My Data</span>
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
