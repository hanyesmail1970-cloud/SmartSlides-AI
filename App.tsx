import React, { useState, useRef, useCallback } from 'react';
import { Presentation, Slide, VisualElement } from './types';
import { generateSlidesFromPdfText, generateSlidesFromTopic, generateSlidesFromUrl, generateImageFromPrompt } from './services/geminiService';
import SlideEditor from './components/SlideEditor';
import Loader from './components/Loader';
import CreatePresentationDialog from './components/CreatePresentationDialog';
import CreateFromUrlDialog from './components/CreateFromUrlDialog';
import { Icon } from './components/Icons';

const App: React.FC = () => {
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isTopicDialogOpen, setIsTopicDialogOpen] = useState(false);
  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processAndSetPresentation = async (generationFn: () => Promise<Presentation>) => {
    setError(null);
    setIsLoading(true);
    try {
      // Phase 1: Generate slide text and visual descriptions
      setLoadingMessage('Crafting your presentation...');
      const initialPresentation = await generationFn();
      initialPresentation.theme = 'obsidian'; // Set default theme
      setPresentation(initialPresentation);
      setCurrentSlideIndex(0);

      // Phase 2: Generate images for slides that requested them
      const slidesWithImageRequests = initialPresentation.slides
        .map((slide, index) => ({ slide, index }))
        .filter(({ slide }) => slide.visual?.type === 'image' && slide.visual.description);

      if (slidesWithImageRequests.length > 0) {
        for (let i = 0; i < slidesWithImageRequests.length; i++) {
          const { slide, index } = slidesWithImageRequests[i];
          setLoadingMessage(`Generating image ${i + 1} of ${slidesWithImageRequests.length}...`);
          
          try {
            const imageDataUrl = await generateImageFromPrompt(slide.visual!.description);
            // Update the presentation state with the new image data
            setPresentation(currentPresentation => {
                if (!currentPresentation) return null;
                const newSlides = [...currentPresentation.slides];
                const newVisual: VisualElement = { ...newSlides[index].visual!, dataUrl: imageDataUrl };
                newSlides[index] = { ...newSlides[index], visual: newVisual };
                return { ...currentPresentation, slides: newSlides };
            });
          } catch (imgErr: any) {
             console.warn(`Could not generate image for slide ${index + 1}: ${imgErr.message}`);
             // Image generation can fail, we can just continue without it.
          }
        }
      }
    } catch (err: any) {
        console.error(err);
        setError(`Failed to create presentation: ${err.message}`);
        setPresentation(null);
    } finally {
        setIsLoading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoadingMessage('Reading your PDF...');
    setIsLoading(true);
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await (window as any).pdfjsLib.getDocument(arrayBuffer).promise;
        
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          setLoadingMessage(`Analyzing page ${i} of ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        
        await processAndSetPresentation(() => generateSlidesFromPdfText(fullText, file.name));

    } catch (err: any) {
        console.error(err);
        setError(`Failed to process PDF: ${err.message}`);
        setIsLoading(false);
    } finally {
        if (event.target) {
            event.target.value = '';
        }
    }
  };
  
  const handleGenerateFromTopic = async (topic: string) => {
    setIsTopicDialogOpen(false);
    await processAndSetPresentation(() => generateSlidesFromTopic(topic));
  };

  const handleGenerateFromUrl = async (url: string) => {
    setIsUrlDialogOpen(false);
    await processAndSetPresentation(() => generateSlidesFromUrl(url));
  };
  
  const handlePresentationUpdate = useCallback((updatedPresentation: Presentation) => {
    setPresentation(updatedPresentation);
  }, []);

  const handleSelectSlide = useCallback((index: number) => {
    setCurrentSlideIndex(index);
  }, []);

  if (presentation) {
    return <SlideEditor 
              presentation={presentation} 
              currentSlideIndex={currentSlideIndex}
              onPresentationUpdate={handlePresentationUpdate}
              onSelectSlide={handleSelectSlide}
            />;
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center p-4">
      {isLoading && <Loader message={loadingMessage} />}
      {isTopicDialogOpen && <CreatePresentationDialog onClose={() => setIsTopicDialogOpen(false)} onSubmit={handleGenerateFromTopic} />}
      {isUrlDialogOpen && <CreateFromUrlDialog onClose={() => setIsUrlDialogOpen(false)} onSubmit={handleGenerateFromUrl} />}
      
      <div className="text-center">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          AI Presentation Generator
        </h1>
        <p className="mt-4 text-lg text-gray-400 max-w-3xl mx-auto">
          Instantly transform your documents, ideas, or web articles into stunning, editable presentations with AI-generated visuals.
        </p>
      </div>

      {error && (
        <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md max-w-3xl w-full">
          <p className="font-bold">An error occurred:</p>
          <p>{error}</p>
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 flex flex-col items-center text-center hover:border-violet-500 transition-all duration-300">
          <Icon name="upload" className="w-12 h-12 text-violet-400" />
          <h2 className="mt-4 text-2xl font-bold">Create from PDF</h2>
          <p className="mt-2 text-gray-400">Upload a PDF document and we'll automatically summarize it into a presentation.</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-6 rounded-md transition duration-300"
          >
            Upload PDF
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden"
          />
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 flex flex-col items-center text-center hover:border-teal-500 transition-all duration-300">
          <Icon name="text" className="w-12 h-12 text-teal-400" />
          <h2 className="mt-4 text-2xl font-bold">Create from Topic</h2>
          <p className="mt-2 text-gray-400">Just provide a topic or a brief description, and AI will craft a presentation for you.</p>
          <button
            onClick={() => setIsTopicDialogOpen(true)}
            className="mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-md transition duration-300"
          >
            Enter Topic
          </button>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 flex flex-col items-center text-center hover:border-cyan-500 transition-all duration-300">
          <Icon name="link" className="w-12 h-12 text-cyan-400" />
          <h2 className="mt-4 text-2xl font-bold">Create from URL</h2>
          <p className="mt-2 text-gray-400">Provide a link to an article or webpage, and AI will generate a presentation from its content.</p>
          <button
            onClick={() => setIsUrlDialogOpen(true)}
            className="mt-6 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-md transition duration-300"
          >
            Enter URL
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;