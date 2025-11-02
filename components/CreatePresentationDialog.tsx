
import React, { useState } from 'react';
import { Icon } from './Icons';

type Props = {
  onClose: () => void;
  onSubmit: (topic: string) => void;
};

const CreatePresentationDialog: React.FC<Props> = ({ onClose, onSubmit }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onSubmit(topic.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex justify-center items-center z-40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-lg relative border border-gray-700" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <Icon name="close" />
        </button>
        <h2 className="text-2xl font-bold mb-4 text-violet-300">Create Presentation from Topic</h2>
        <p className="text-gray-400 mb-6">Describe the topic for your presentation, and our AI will generate the slides for you.</p>
        <form onSubmit={handleSubmit}>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full h-32 p-3 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none resize-none placeholder-gray-500"
            placeholder="e.g., 'The future of renewable energy sources'"
          />
          <button
            type="submit"
            disabled={!topic.trim()}
            className="mt-6 w-full bg-violet-600 hover:bg-violet-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300"
          >
            Generate Slides
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePresentationDialog;
