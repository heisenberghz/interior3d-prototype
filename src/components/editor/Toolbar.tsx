'use client';

import { Save, Download, Camera, RotateCcw, Grid3X3 } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';

export function Toolbar() {
  const { project, resetProject } = useEditorStore();

  return (
    <div className="h-14 bg-studio-panel border-b border-studio-200 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center">
            <Grid3X3 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-studio-800">Interior Studio</h1>
            <p className="text-[10px] text-studio-500">Lightweight CAD</p>
          </div>
        </div>

        <div className="h-6 w-px bg-studio-200 mx-2" />

        <input
          type="text"
          value={project.name}
          onChange={e => useEditorStore.getState().updateProject({ name: e.target.value })}
          className="text-sm font-medium text-studio-700 bg-transparent border-none focus:outline-none w-48"
        />
      </div>

      <div className="flex items-center gap-2">
        <ToolbarButton
          icon={<Camera className="w-4 h-4" />}
          label="Snapshot"
          onClick={() => {
            const canvas = document.querySelector('canvas');
            if (canvas) {
              const link = document.createElement('a');
              link.download = `${project.name}-snapshot.png`;
              link.href = canvas.toDataURL();
              link.click();
            }
          }}
        />
        <ToolbarButton
          icon={<Save className="w-4 h-4" />}
          label="Save"
          onClick={() => {
            localStorage.setItem(`project-${project.id}`, JSON.stringify(project));
          }}
        />
        <ToolbarButton
          icon={<Download className="w-4 h-4" />}
          label="Export"
          onClick={() => {
            const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `${project.name}.json`;
            link.href = url;
            link.click();
          }}
        />
        <div className="h-6 w-px bg-studio-200 mx-1" />
        <ToolbarButton
          icon={<RotateCcw className="w-4 h-4" />}
          label="Reset"
          onClick={() => {
            if (confirm('Clear all changes?')) resetProject();
          }}
        />
      </div>
    </div>
  );
}

function ToolbarButton({ icon, label, onClick }: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-studio-600 hover:text-studio-800 hover:bg-studio-100 rounded-lg transition-colors"
    >
      {icon}
      {label}
    </button>
  );
}
