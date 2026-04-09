import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Mic, MicOff, Plus } from 'lucide-react';

const StickyNotesApp = () => {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('sticky_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState("");

  // Load from LocalStorage
  useEffect(() => {
    const savedNotes = JSON.parse(localStorage.getItem('sticky_notes')) || [];
    setNotes(savedNotes);
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('sticky_notes', JSON.stringify(notes));
  }, [notes]);

  // Voice Recognition Setup
  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser does not support Speech Recognition");

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      addNote(transcript);
    };

    recognition.start();
  };

  const addNote = (text) => {
    if (!text.trim()) return;
    const newNote = {
      id: Date.now(),
      text,
      color: ['bg-yellow-200', 'bg-blue-200', 'bg-green-200', 'bg-pink-200'][Math.floor(Math.random() * 4)],
      date: new Date().toLocaleDateString()
    };
    setNotes([newNote, ...notes]);
    setInputText("");
    localStorage.setItem("sticky_notes", JSON.stringify(notes))
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
    localStorage.setItem("sticky_notes", JSON.stringify(notes))
  };

  return (
    <div className="min-h-screen bg-stone-100 p-8 font-sans">
      <header className="max-w-4xl mx-auto mb-10 text-center">
        <h1 className="text-4xl font-bold text-stone-800! mb-8">Sticky Notes</h1>

        <div className="w-full max-w-2xl mx-auto px-4 sm:px-6">
          <div className="relative group">
            {/* Subtle Animated Border Gradient - Responsive scale */}
            <div className="absolute -inset-0.5 bg-linear-to-r from-yellow-400 via-orange-400 to-yellow-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>

            {/* Main Container */}
            <div className="relative flex items-center bg-white/90 backdrop-blur-xl border border-white/20 rounded-2xl p-1.5 sm:p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-black/5">

              {/* Voice Status Indicator - Hidden on very small screens to save space */}
              <div className="hidden xs:flex items-center justify-center pl-3">
                {isListening ? (
                  <div className="flex gap-0.5 sm:gap-1">
                    <motion.span animate={{ height: [6, 12, 6] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 sm:w-1 bg-red-500 rounded-full" />
                    <motion.span animate={{ height: [10, 4, 10] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-0.5 sm:w-1 bg-red-500 rounded-full" />
                    <motion.span animate={{ height: [14, 6, 14] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.2 }} className="w-0.5 sm:w-1 bg-red-500 rounded-full" />
                  </div>
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                )}
              </div>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addNote(inputText)}
                placeholder="Drop a thought..."
                className="flex-1 bg-transparent border-none outline-none text-stone-800 placeholder-stone-400 px-3 sm:px-4 py-2.5 sm:py-3 text-base sm:text-lg font-medium selection:bg-yellow-200 min-w-0"
              />

              <div className="flex items-center gap-1 sm:gap-1.5 pl-1.5 sm:pl-2 border-l border-stone-100">
                {/* Voice Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleVoice}
                  className={`relative p-2.5 sm:p-3 rounded-xl transition-colors ${isListening ? 'text-red-500 bg-red-50' : 'text-stone-400 hover:text-stone-600'
                    }`}
                >
                  {isListening ? <MicOff size={20} className="sm:w-[22px]" /> : <Mic size={20} className="sm:w-[22px]" />}
                  {isListening && (
                    <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                    </span>
                  )}
                </motion.button>

                {/* Create Note Button - Adaptive Width */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addNote(inputText)}
                  className="bg-stone-900 text-white p-2.5 sm:px-6 sm:py-3 rounded-xl font-semibold tracking-tight flex items-center gap-2 hover:bg-black transition-all group/btn shadow-lg shadow-stone-200"
                >
                  <span className="text-yellow-400 group-hover/btn:rotate-90 transition-transform duration-300">
                    <Plus size={20} strokeWidth={3} />
                  </span>
                  <span className="hidden sm:inline">Add Note</span>
                </motion.button>
              </div>
            </div>

            {/* Keyboard Shortcut Hint - Hidden on touch devices */}
            <p className="hidden md:block text-center mt-3 text-stone-400 text-xs font-medium uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              Press <span className="bg-stone-200 px-1.5 py-0.5 rounded text-stone-600">Enter</span> to save
            </p>
          </div>
        </div>

      </header>

      <main className="columns-1 sm:columns-2 lg:columns-3 gap-4 max-w-6xl mx-auto">
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
              layout
              className={`${note.color} p-6 rounded-sm shadow-md mb-4 break-inside-avoid transform hover:rotate-1 transition-transform cursor-default relative group`}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-700 hover:text-red-600"
              >
                <Trash2 size={18} />
              </button>
              <p className="text-stone-800 text-lg leading-relaxed">{note.text}</p>
              <div className="mt-4 text-xs text-stone-500 font-medium uppercase tracking-wider">
                {note.date}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default StickyNotesApp;