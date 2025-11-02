import React from 'react';
import { themes } from '../themes';

type Props = {
  onSelectTheme: (themeId: string) => void;
};

const ThemeSelector: React.FC<Props> = ({ onSelectTheme }) => {
  return (
    <div className="absolute top-14 left-0 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl p-4 z-20 w-80">
      <h3 className="text-lg font-semibold mb-3 text-violet-300">Select a Theme</h3>
      <div className="grid grid-cols-3 gap-3">
        {themes.map(theme => (
          <div key={theme.id} className="cursor-pointer group" onClick={() => onSelectTheme(theme.id)}>
            <div className={`w-full aspect-video rounded-md ${theme.styles.preview.bg} p-2 flex flex-col justify-between border-2 border-gray-700 group-hover:border-violet-500 transition-colors`}>
                <div className={`w-3/4 h-2 rounded-sm ${theme.styles.preview.primary}`}></div>
                <div className={`w-full h-1 rounded-sm ${theme.styles.preview.secondary}`}></div>
                <div className={`w-1/2 h-1 rounded-sm ${theme.styles.preview.secondary}`}></div>
            </div>
            <p className="text-center text-sm mt-1 text-gray-400 group-hover:text-white">{theme.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;