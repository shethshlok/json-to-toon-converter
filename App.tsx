
import React, { useState, useEffect, useCallback } from 'react';
// The @toon-format/toon library is imported from a CDN that supports ES modules.
import { encode } from 'https://esm.sh/@toon-format/toon';

const sampleJson = {
  users: [
    { id: 1, name: 'Alice', role: 'admin', active: true },
    { id: 2, name: 'Bob', role: 'user', active: false },
    { id: 3, name: 'Charlie', role: 'guest', active: true }
  ],
  settings: {
    theme: 'dark',
    notifications_enabled: true
  },
  tags: ['dev', 'llm', 'serialization']
};

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const estimateTokens = (text: string): number => {
  if (!text?.trim()) return 0;
  // A common heuristic for token estimation is ~4 characters per token.
  return Math.ceil(text.length / 4);
};


const App: React.FC = () => {
  const [jsonInput, setJsonInput] = useState<string>('');
  const [toonOutput, setToonOutput] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  useEffect(() => {
    // Pre-populate with sample data on initial render
    setJsonInput(JSON.stringify(sampleJson, null, 2));
  }, []);

  useEffect(() => {
    if (!jsonInput.trim()) {
      setToonOutput('');
      setIsError(false);
      return;
    }

    try {
      const parsedJson = JSON.parse(jsonInput);
      try {
        const encodedToon = encode(parsedJson);
        setToonOutput(encodedToon);
        setIsError(false);
      } catch (encodeError) {
        setToonOutput(`TOON Encoding Error:\n${(encodeError as Error).message}`);
        setIsError(true);
      }
    } catch (parseError) {
      // Don't show an error while the user is typing potentially incomplete JSON
      if (jsonInput.trim().slice(-1) !== ',' && jsonInput.trim().slice(-1) !== '{' && jsonInput.trim().slice(-1) !== '[') {
        setToonOutput('Invalid JSON format.');
        setIsError(true);
      }
    }
  }, [jsonInput]);
  
  const handleCopy = useCallback(() => {
    if (toonOutput && !isError) {
      navigator.clipboard.writeText(toonOutput).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      });
    }
  }, [toonOutput, isError]);

  const jsonTokenCount = estimateTokens(jsonInput);
  const toonTokenCount = estimateTokens(toonOutput);

  let savings = 0;
  if (jsonTokenCount > 0 && toonTokenCount > 0 && !isError) {
    savings = Math.round(((jsonTokenCount - toonTokenCount) / jsonTokenCount) * 100);
  }

  return (
    <div className="min-h-screen bg-black text-teal-300 font-mono p-4 sm:p-6 md:p-8 flex flex-col">
      <header className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-wider">
          JSON <span className="text-teal-400">&lt;&gt;</span> TOON
        </h1>
        <p className="text-teal-500 mt-2 text-sm sm:text-base">
          A live converter for the token-efficient TOON format.
        </p>
      </header>
      
      <main className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* JSON Input Panel */}
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="json-input" className="text-lg font-bold text-white">JSON Input</label>
            <span className="text-sm text-gray-400 font-medium">~{jsonTokenCount} tokens</span>
          </div>
          <div className="relative flex-grow">
            <textarea
              id="json-input"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full h-full p-4 bg-gray-900 border-2 border-gray-700 rounded-md resize-none focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 transition-colors duration-300 text-white"
              spellCheck="false"
            />
          </div>
        </div>

        {/* TOON Output Panel */}
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-baseline gap-x-3">
              <label htmlFor="toon-output" className="text-lg font-bold text-white">TOON Output</label>
              <span className="text-sm text-gray-400 font-medium">~{toonTokenCount} tokens</span>
               {savings > 0 && (
                <span className="text-sm font-bold text-teal-300 bg-teal-900/60 px-2 py-0.5 rounded-md">
                    {savings}% smaller
                </span>
              )}
            </div>
            <button 
              onClick={handleCopy}
              disabled={isError || !toonOutput}
              className={`px-3 py-1.5 flex items-center gap-2 text-sm rounded-md transition-all duration-300 ${isCopied ? 'bg-teal-500 text-black' : 'bg-gray-800 hover:bg-teal-500 hover:text-black disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed'}`}
            >
              {isCopied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <div className="relative flex-grow">
            <textarea
              id="toon-output"
              value={toonOutput}
              readOnly
              className={`w-full h-full p-4 bg-gray-900 border-2 rounded-md resize-none focus:outline-none transition-colors duration-300 ${isError ? 'border-red-500 text-red-400' : 'border-gray-700 text-white'}`}
              spellCheck="false"
            />
          </div>
        </div>
      </main>

      <footer className="text-center mt-8">
        <p className="text-gray-500 text-sm">
          Powered by <a href="https://blog.shloksheth.tech/posts/toon" target="_blank" rel="noopener noreferrer" className="text-teal-400 hover:underline">TOON</a>. 
          Made by Shlok.
        </p>
      </footer>
    </div>
  );
};

export default App;
