import React, { useState } from 'react';
import { Icon } from './Icons';

type Props = {
  onClose: () => void;
  onSubmit: (url: string) => void;
};

const CreateFromUrlDialog: React.FC<Props> = ({ onClose, onSubmit }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex justify-center items-center z-40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-lg relative border border-gray-700" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <Icon name="close" />
        </button>
        <h2 className="text-2xl font-bold mb-4 text-cyan-300">Create Presentation from URL</h2>
        <p className="text-gray-400 mb-6">Enter the URL of a webpage or article, and our AI will summarize it into a presentation.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full p-3 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none placeholder-gray-500"
            placeholder="e.g., https://en.wikipedia.org/wiki/Artificial_intelligence"
          />
          <button
            type="submit"
            disabled={!url.trim()}
            className="mt-6 w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300"
          >
            Generate Slides
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateFromUrlDialog;