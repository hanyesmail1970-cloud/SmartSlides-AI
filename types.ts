
export interface VisualElement {
  type: 'image' | 'chart' | 'statistic';
  description: string;
  dataUrl?: string; // To store base64 image data
}

export interface Slide {
  id: string;
  title: string;
  content: string[];
  layout: 'title_and_content' | 'title_only' | 'section_header';
  speakerNotes?: string;
  visual?: VisualElement;
}

export interface Presentation {
  title: string;
  slides: Slide[];
  theme?: string;
}