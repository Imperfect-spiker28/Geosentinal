import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

/** Theme toggle button — subtle, matches sidebar/header styling */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-lg transition-colors duration-200 ${
        isDark
          ? 'text-yellow-400 hover:bg-gray-700'
          : 'text-gray-500 hover:bg-gray-100'
      } ${className}`}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? (
        <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
      ) : (
        <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
      )}
    </button>
  );
};
