'use client';

import { useEffect } from 'react';
import { Toolbar } from '@/components/editor/Toolbar';
import { LeftPanel } from '@/components/editor/LeftPanel';
import { RightPanel } from '@/components/editor/RightPanel';
import { Viewport3D } from '@/components/viewer/Viewport3D';
import { BeforeAfterComparison } from '@/components/viewer/BeforeAfterComparison';
import { useEditorStore } from '@/store/editorStore';

export default function Home() {
  const { project, isLoading, loadingMessage, error } = useEditorStore();
  const { viewMode } = project;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === 'z') {
          e.preventDefault();
          if (e.shiftKey) useEditorStore.getState().redo();
          else useEditorStore.getState().undo();
        }
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const { project, removeObject } = useEditorStore.getState();
        if (project.selectedObjectId) removeObject(project.selectedObjectId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-studio-bg">
      <Toolbar />

      <div className="flex-1 flex overflow-hidden">
        <LeftPanel />

        <main className="flex-1 relative">
          {viewMode === 'before-after' ? (
            <BeforeAfterComparison />
          ) : (
            <Viewport3D />
          )}

          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 shadow-xl text-center">
                <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-medium text-studio-700">{loadingMessage}</p>
              </div>
            </div>
          )}

          {/* Error toast */}
          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50 max-w-md">
              <p className="text-sm">{error}</p>
              <button
                onClick={() => useEditorStore.getState().setError(null)}
                className="text-xs text-red-600 hover:text-red-800 mt-1 font-medium"
              >
                Dismiss
              </button>
            </div>
          )}
        </main>

        <RightPanel />
      </div>
    </div>
  );
}
