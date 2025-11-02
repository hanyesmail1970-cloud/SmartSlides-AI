import React from 'react';
import { Presentation, Slide } from '../types';
import Sidebar from './Sidebar';
import SlideCanvas from './SlideCanvas';
import Toolbar from './Toolbar';
import { themes } from '../themes';


type Props = {
  presentation: Presentation;
  currentSlideIndex: number;
  onPresentationUpdate: (updatedPresentation: Presentation) => void;
  onSelectSlide: (index: number) => void;
};

const SlideEditor: React.FC<Props> = ({ presentation, currentSlideIndex, onPresentationUpdate, onSelectSlide }) => {
  const currentSlide = presentation.slides[currentSlideIndex];

  const updateSlide = (id: string, updatedSlide: Partial<Slide>) => {
    const updatedSlides = presentation.slides.map(slide =>
      slide.id === id ? { ...slide, ...updatedSlide } : slide
    );
    onPresentationUpdate({ ...presentation, slides: updatedSlides });
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: crypto.randomUUID(),
      title: "New Slide Title",
      content: ["New bullet point."],
      layout: 'title_and_content',
    };
    const newSlides = [...presentation.slides];
    newSlides.splice(currentSlideIndex + 1, 0, newSlide);
    onPresentationUpdate({ ...presentation, slides: newSlides });
    onSelectSlide(currentSlideIndex + 1);
  };
  
  const deleteSlide = () => {
    if (presentation.slides.length <= 1) return;
    const newSlides = presentation.slides.filter((_, index) => index !== currentSlideIndex);
    onPresentationUpdate({ ...presentation, slides: newSlides });
    onSelectSlide(Math.max(0, currentSlideIndex - 1));
  };
  
  const handleThemeChange = (themeId: string) => {
    onPresentationUpdate({ ...presentation, theme: themeId });
  };

  const theme = themes.find(t => t.id === presentation.theme) || themes[0];

  const renderVisualForExport = (slide: Slide) => {
    if (!slide.visual) return null;

    switch (slide.visual.type) {
        case 'image':
            return slide.visual.dataUrl ? (
                <div className="w-1/2 flex-shrink-0 p-4">
                    <img src={`data:image/png;base64,${slide.visual.dataUrl}`} alt={slide.visual.description} className="w-full h-full object-contain" />
                </div>
            ) : null;
        case 'statistic':
            return (
                <div className="w-1/2 flex-shrink-0 p-4 flex justify-center items-center">
                    <div className="w-full h-full bg-gray-900 rounded-lg flex flex-col justify-center items-center text-center p-4 border border-teal-500">
                        <p className="text-4xl font-bold text-teal-300">{slide.visual.description}</p>
                    </div>
                </div>
            );
        case 'chart':
            return (
                <div className="w-1/2 flex-shrink-0 p-4 flex justify-center items-center">
                    <div className="w-full h-full bg-gray-900 rounded-lg flex flex-col justify-center items-center text-center p-4 border border-cyan-500">
                       <p className="text-lg text-gray-300">Chart Suggestion:</p>
                       <p className="text-md text-gray-400 italic">"{slide.visual.description}"</p>
                    </div>
                </div>
            );
        default:
            return null;
    }
}

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900">
      <Toolbar 
        presentation={presentation}
        addSlide={addSlide}
        deleteSlide={deleteSlide}
        canDelete={presentation.slides.length > 1}
        onThemeChange={handleThemeChange}
      />
      <div className="flex flex-grow overflow-hidden">
        <Sidebar slides={presentation.slides} currentSlideIndex={currentSlideIndex} onSelectSlide={onSelectSlide} />
        {currentSlide && <SlideCanvas slide={currentSlide} onUpdate={updateSlide} themeId={presentation.theme || 'obsidian'} />}
      </div>
      {/* Hidden container for PDF export */}
      <div id="slides-container-for-export" className="absolute -left-[9999px] -top-[9999px] w-auto h-auto">
        {presentation.slides.map(slide => {
          const hasVisual = !!slide.visual;
          return (
            <div key={slide.id} className={`w-[1280px] h-[720px] p-12 flex flex-col ${theme.styles.bg}`}>
               <div className={`text-5xl font-bold p-2 ${theme.styles.title} ${hasVisual ? 'text-left' : 'text-center'}`}>{slide.title}</div>
               <div className="flex flex-grow mt-8">
                {slide.layout === 'title_and_content' && (
                    <div className={`text-2xl p-2 space-y-4 ${theme.styles.content} ${hasVisual ? 'w-1/2' : 'w-full'}`}>
                        {slide.content.map((line, idx) => <div key={idx}>- {line}</div>)}
                    </div>
                )}
                {renderVisualForExport(slide)}
               </div>
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default SlideEditor;