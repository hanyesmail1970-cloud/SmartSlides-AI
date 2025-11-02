export interface Theme {
  id: string;
  name: string;
  styles: {
    bg: string;
    title: string;
    content: string;
    accent: string;
    preview: {
      bg: string;
      primary: string;
      secondary: string;
    };
  };
  pptx: {
    background: string;
    titleColor: string;
    contentColor: string;
  };
}

export const themes: Theme[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    styles: {
      bg: 'bg-gray-800',
      title: 'text-violet-300',
      content: 'text-gray-300',
      accent: 'border-gray-700',
      preview: { bg: 'bg-gray-800', primary: 'bg-violet-400', secondary: 'bg-gray-300' },
    },
    pptx: { background: '374151', titleColor: 'C4B5FD', contentColor: 'D1D5DB' },
  },
  {
    id: 'nebula',
    name: 'Nebula',
    styles: {
      bg: 'bg-gradient-to-br from-indigo-900 to-purple-900',
      title: 'text-pink-300',
      content: 'text-indigo-200',
      accent: 'border-purple-700',
      preview: { bg: 'bg-gradient-to-br from-indigo-900 to-purple-900', primary: 'bg-pink-300', secondary: 'bg-indigo-200' },
    },
    pptx: { background: '3730A3', titleColor: 'F9A8D4', contentColor: 'C7D2FE' },
  },
  {
    id: 'ivory',
    name: 'Ivory',
    styles: {
      bg: 'bg-slate-100',
      title: 'text-gray-800',
      content: 'text-gray-600',
      accent: 'border-gray-300',
      preview: { bg: 'bg-slate-100', primary: 'bg-gray-800', secondary: 'bg-gray-600' },
    },
    pptx: { background: 'F1F5F9', titleColor: '1F2937', contentColor: '4B5563' },
  },
  {
    id: 'minty',
    name: 'Minty',
    styles: {
      bg: 'bg-teal-900',
      title: 'text-white',
      content: 'text-teal-200',
      accent: 'border-teal-700',
      preview: { bg: 'bg-teal-900', primary: 'bg-white', secondary: 'bg-teal-200' },
    },
    pptx: { background: '134E4A', titleColor: 'FFFFFF', contentColor: 'A7F3D0' },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    styles: {
      bg: 'bg-gradient-to-r from-gray-800 via-red-900 to-orange-900',
      title: 'text-orange-300',
      content: 'text-red-200',
      accent: 'border-orange-800',
      preview: { bg: 'bg-gradient-to-r from-red-900 to-orange-900', primary: 'bg-orange-300', secondary: 'bg-red-200' },
    },
    pptx: { background: '450A0A', titleColor: 'FDBA74', contentColor: 'FECACA' },
  },
    {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    styles: {
      bg: 'bg-black',
      title: 'text-cyan-400',
      content: 'text-fuchsia-400',
      accent: 'border-cyan-500',
      preview: { bg: 'bg-black', primary: 'bg-cyan-400', secondary: 'bg-fuchsia-400' },
    },
    pptx: { background: '000000', titleColor: '22D3EE', contentColor: 'E879F9' },
  },
];