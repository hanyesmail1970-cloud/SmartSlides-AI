
import React from 'react';
import { Slide } from '../types';

type Props = {
  slides: Slide[];
  currentSlideIndex: number;
  onSelectSlide: (index: number) => void;
};

const Sidebar: React.FC<Props> = ({ slides, currentSlideIndex, onSelectSlide }) => {
  return (
    <div className="w-64 bg-gray-800 p-4 overflow-y-auto border-r border-gray-700 flex-shrink-0">
      <h2 className="text-lg font-bold mb-4 text-violet-300">Slides</h2>
      <div className="space-y-2">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            onClick={() => onSelectSlide(index)}
            className={`cursor-pointer rounded-md p-2 transition-all duration-200 border-2 ${
              currentSlideIndex === index
                ? 'border-violet-500 bg-gray-700'
                : 'border-transparent hover:bg-gray-700/50'
            }`}
          >
            <div className="flex items-start space-x-3">
              <span className="text-sm text-gray-400 mt-1">{index + 1}</span>
              <div className="flex-grow aspect-video bg-gray-900 rounded-sm p-1 overflow-hidden">
                <p className="text-xs text-violet-400 truncate">{slide.title}</p>
                {slide.content.slice(0, 2).map((line, i) => (
                    <p key={i} className="text-[8px] text-gray-300 truncate">- {line}</p>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
