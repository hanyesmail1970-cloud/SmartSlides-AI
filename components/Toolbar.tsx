import React, { useState } from 'react';
import { Presentation, Slide } from '../types';
import { Icon } from './Icons';
import { themes } from '../themes';
import ThemeSelector from './ThemeSelector';


type Props = {
  presentation: Presentation;
  addSlide: () => void;
  deleteSlide: () => void;
  canDelete: boolean;
  onThemeChange: (themeId: string) => void;
};

const Toolbar: React.FC<Props> = ({ presentation, addSlide, deleteSlide, canDelete, onThemeChange }) => {
  const [isThemeSelectorOpen, setIsThemeSelectorOpen] = useState(false);

  const handleExportPPTX = () => {
    const pptx = new (window as any).PptxGenJS();
    const theme = themes.find(t => t.id === presentation.theme) || themes[0];

    presentation.slides.forEach(slide => {
      const pptxSlide = pptx.addSlide();
      pptxSlide.background = { color: theme.pptx.background };
      
      const hasVisual = slide.visual && slide.visual.type === 'image' && slide.visual.dataUrl;
      const textX = hasVisual ? 4.75 : 0.5;
      const textW = hasVisual ? 4.75 : 9;

      pptxSlide.addText(slide.title, { x: 0.5, y: 0.25, w: '90%', h: 1, fontSize: 24, bold: true, align: hasVisual ? 'left' : 'center', color: theme.pptx.titleColor });
      
      if (slide.content && slide.content.length > 0) {
        pptxSlide.addText(slide.content.join('\n'), { x: textX, y: 1.5, w: textW, h: 3.5, fontSize: 18, bullet: true, color: theme.pptx.contentColor });
      }

      if (hasVisual) {
        pptxSlide.addImage({
            data: slide.visual.dataUrl,
            x: 0.5, y: 1.5, w: 4, h: 2.25
        });
      }
    });
    pptx.writeFile({ fileName: `${presentation.title}.pptx` });
  };

  const handleExportPDF = async () => {
    const { jsPDF } = (window as any).jspdf;
    const html2canvas = (window as any).html2canvas;
    const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1280, 720]
    });

    const slidesContainer = document.getElementById('slides-container-for-export');
    if (!slidesContainer) return;
    
    const slideElements = slidesContainer.children;

    for (let i = 0; i < slideElements.length; i++) {
      const slideElement = slideElements[i] as HTMLElement;
      const canvas = await html2canvas(slideElement, { scale: 2, useCORS: true, allowTaint: true });
      const imgData = canvas.toDataURL('image/png');
      
      if (i > 0) {
        pdf.addPage();
      }
      pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
    }

    pdf.save(`${presentation.title}.pdf`);
  };
  
  const handleFormat = (command: string) => {
    document.execCommand(command, false);
  };

  return (
    <div className="bg-gray-800 p-2 flex items-center justify-between border-b border-gray-700">
      <div className="flex items-center space-x-2">
        <button onClick={addSlide} className="p-2 rounded hover:bg-gray-700" title="Add Slide"><Icon name="add" /></button>
        <button onClick={deleteSlide} disabled={!canDelete} className="p-2 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" title="Delete Slide"><Icon name="trash" /></button>
        <div className="h-6 w-px bg-gray-600 mx-2"></div>
        <button onClick={() => handleFormat('bold')} className="p-2 rounded hover:bg-gray-700" title="Bold"><Icon name="bold" /></button>
        <button onClick={() => handleFormat('italic')} className="p-2 rounded hover:bg-gray-700" title="Italic"><Icon name="italic" /></button>
        <button onClick={() => handleFormat('underline')} className="p-2 rounded hover:bg-gray-700" title="Underline"><Icon name="underline" /></button>
        <div className="h-6 w-px bg-gray-600 mx-2"></div>
        <div className="relative">
            <button onClick={() => setIsThemeSelectorOpen(!isThemeSelectorOpen)} className="p-2 rounded hover:bg-gray-700" title="Change Theme">
                <Icon name="design" />
            </button>
            {isThemeSelectorOpen && (
                <ThemeSelector
                    onSelectTheme={(themeId) => {
                        onThemeChange(themeId);
                        setIsThemeSelectorOpen(false);
                    }}
                />
            )}
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <button onClick={handleExportPPTX} className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded transition duration-300">
          <Icon name="ppt" className="w-5 h-5" />
          <span>Export PPTX</span>
        </button>
        <button onClick={handleExportPDF} className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-300">
          <Icon name="pdf" className="w-5 h-5" />
          <span>Export PDF</span>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;