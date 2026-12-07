import { useState } from 'react';
import { Plus, X } from 'lucide-react';

/**
 * Reusable subject tag picker supporting quick suggestion chips and custom subject entry.
 */
function SubjectTagSelector({
  label,
  helperText,
  suggestions,
  selected,
  onChange,
  accent = 'indigo'
}) {
  const [customSubject, setCustomSubject] = useState('');

  const addSubject = (rawValue) => {
    const cleaned = rawValue.trim();
    if (!cleaned) return;

    const alreadySelected = selected.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (!alreadySelected) {
      onChange([...selected, cleaned]);
    }
    setCustomSubject('');
  };

  const toggleSuggestion = (subject) => {
    const exists = selected.some(
      (item) => item.toLowerCase() === subject.toLowerCase()
    );
    if (exists) {
      onChange(selected.filter((item) => item.toLowerCase() !== subject.toLowerCase()));
    } else {
      onChange([...selected, subject]);
    }
  };

  const removeSubject = (subject) => {
    onChange(selected.filter((item) => item !== subject));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubject(customSubject);
    }
  };

  const activeChipClasses =
    accent === 'purple'
      ? 'border-purple-600 bg-purple-600 text-white'
      : 'border-indigo-600 bg-indigo-600 text-white';

  const selectedBadgeClasses =
    accent === 'purple'
      ? 'border-purple-200 bg-purple-50 text-purple-800'
      : 'border-indigo-200 bg-indigo-50 text-indigo-800';

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          {label} <span className="text-red-500">*</span>
        </p>
        {helperText && <p className="mt-0.5 text-xs text-slate-500">{helperText}</p>}
      </div>

      {/* Selected Tags */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((subject) => (
            <span
              key={subject}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${selectedBadgeClasses}`}
            >
              {subject}
              <button
                type="button"
                aria-label={`Remove ${subject}`}
                onClick={() => removeSubject(subject)}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Quick Suggestions */}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((subject) => {
          const isSelected = selected.some(
            (item) => item.toLowerCase() === subject.toLowerCase()
          );
          return (
            <button
              key={subject}
              type="button"
              onClick={() => toggleSuggestion(subject)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isSelected
                  ? activeChipClasses
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {isSelected ? `✓ ${subject}` : `+ ${subject}`}
            </button>
          );
        })}
      </div>

      {/* Custom Subject Entry */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={customSubject}
          onChange={(e) => setCustomSubject(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add another subject (e.g. Linear Algebra)"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => addSubject(customSubject)}
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

export default SubjectTagSelector;
