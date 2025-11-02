import React from 'react';
import { Slide } from '../types';
import { Icon } from './Icons';
import { themes } from '../themes';

type Props = {
  slide: Slide;
  onUpdate: (id: string, updatedSlide: Partial<Slide>) => void;
  themeId: string;
};

const SlideCanvas: React.FC<Props> = ({ slide, onUpdate, themeId }) => {
  const handleContentUpdate = (field: 'title' | 'content', value: string) => {
    if (field === 'title') {
      onUpdate(slide.id, { title: value });
    } else {
      const bulletPoints = value.split('<div>').map(line => line.replace(/<\/div>|&nbsp;|<br>/g, '').trim()).filter(Boolean);
      onUpdate(slide.id, { content: bulletPoints });
    }
  };

  const createMarkup = (htmlString: string) => ({ __html: htmlString });
  
  const contentAsHtml = slide.content.map(line => `<div>${line}</div>`).join('');
  
  const theme = themes.find(t => t.id === themeId) || themes[0];

  const renderVisual = () => {
    if (!slide.visual) return null;

    switch (slide.visual.type) {
      case 'image':
        return slide.visual.dataUrl ? (
          <img src={`data:image/png;base64,${slide.visual.dataUrl}`} alt={slide.visual.description} className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="w-full h-full bg-black/20 rounded-lg flex flex-col justify-center items-center text-gray-400">
             <div className="w-8 h-8 border-2 border-dashed rounded-full animate-spin border-violet-300 mb-2"></div>
             <span>Generating image...</span>
          </div>
        );
      case 'statistic':
        return (
          <div className="w-full h-full bg-black/20 rounded-lg flex flex-col justify-center items-center text-center p-4 border border-teal-500/50">
            <Icon name="statistic" className="w-12 h-12 text-teal-400 mb-4" />
            <p className="text-4xl font-bold text-teal-300">{slide.visual.description}</p>
          </div>
        );
      case 'chart':
        return (
          <div className="w-full h-full bg-black/20 rounded-lg flex flex-col justify-center items-center text-center p-4 border border-cyan-500/50">
            <Icon name="chart" className="w-12 h-12 text-cyan-400 mb-4" />
            <p className="text-lg text-gray-300">Chart Suggestion:</p>
            <p className="text-md text-gray-400 italic">"{slide.visual.description}"</p>
          </div>
        );
      default:
        return null;
    }
  };
  
  const hasVisual = !!slide.visual;

  return (
    <div className="flex-grow p-8 bg-gray-900 flex justify-center items-center overflow-auto">
      <div 
        id={`slide-canvas-${slide.id}`}
        className={`w-full aspect-video shadow-2xl rounded-lg p-12 flex flex-col border max-w-6xl ${theme.styles.bg} ${theme.styles.accent}`}
      >
        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => handleContentUpdate('title', e.currentTarget.innerText)}
          className={`text-5xl font-bold outline-none p-2 hover:bg-black/10 focus:bg-black/10 rounded ${theme.styles.title} ${hasVisual ? 'text-left' : 'text-center'}`}
        >
          {slide.title}
        </div>
        
        <div className={`flex-grow mt-8 flex ${hasVisual ? 'space-x-8' : ''}`}>
          {slide.layout === 'title_and_content' && (
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => handleContentUpdate('content', e.currentTarget.innerHTML)}
              dangerouslySetInnerHTML={createMarkup(contentAsHtml)}
              className={`text-2xl outline-none flex-grow p-2 hover:bg-black/10 focus:bg-black/10 rounded space-y-4 ${theme.styles.content} ${hasVisual ? 'w-1/2' : 'w-full'}`}
            />
          )}
          {hasVisual && (
            <div className="w-1/2 flex-shrink-0">
                {renderVisual()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlideCanvas;