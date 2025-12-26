import { ReactNode } from 'react';
import { Filter, X } from 'lucide-react';

interface FilterPanelProps {
  children: ReactNode;
  onClear?: () => void;
  isOpen?: boolean;
  onToggle?: () => void;
}

export default function FilterPanel({ children, onClear, isOpen = true, onToggle }: FilterPanelProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {onToggle && (
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors lg:hidden"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-600" />
            <span className="font-medium text-slate-900">Filters</span>
          </div>
          <span className="text-sm text-slate-600">{isOpen ? 'Hide' : 'Show'}</span>
        </button>
      )}

      {isOpen && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-600" />
              <h3 className="font-semibold text-slate-900">Filters</h3>
            </div>
            {onClear && (
              <button
                onClick={onClear}
                className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-4">{children}</div>
        </div>
      )}
    </div>
  );
}

interface FilterGroupProps {
  label: string;
  children: ReactNode;
}

export function FilterGroup({ label, children }: FilterGroupProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      {children}
    </div>
  );
}

interface FilterCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  count?: number;
}

export function FilterCheckbox({ label, checked, onChange, count }: FilterCheckboxProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
      />
      <span className="text-sm text-slate-700 group-hover:text-slate-900 flex-1">{label}</span>
      {count !== undefined && (
        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{count}</span>
      )}
    </label>
  );
}
