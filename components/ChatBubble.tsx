import React from 'react';
import { Message } from '../types';
import ReactMarkdown from 'react-markdown';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  // Format time HH:MM
  const timeString = message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. Clean up spaces before punctuation (e.g., "Hello ." -> "Hello.")
  let content = message.text.replace(/\s+([.,!?])/g, '$1');
  
  // 2. Clean up spaces between bold/italic end and punctuation (e.g., "**Hello** ." -> "**Hello**.")
  content = content.replace(/(\*\*|\*|_)(\s+)([.,!?])/g, '$1$3');

  // 3. Pre-process text to ensure single newlines render as line breaks
  // Replace single \n with two spaces + \n for standard markdown line break
  content = content.replace(/\n/g, '  \n');

  return (
    <div className={`flex w-full mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`relative max-w-[85%] px-3 py-2 rounded-lg shadow-sm text-sm md:text-base leading-snug
          ${isUser 
            ? 'bg-[#005c4b] rounded-tr-none text-white' 
            : 'bg-[#202c33] rounded-tl-none text-[#e9edef]'
          }`}
      >
        <div className="break-words markdown-content">
          <ReactMarkdown
            components={{
              strong: ({node, ...props}) => <span className="font-bold text-inherit" {...props} />,
              p: ({node, ...props}) => <p className="mb-0" {...props} />,
              ul: ({node, ...props}) => <ul className="list-disc pl-4" {...props} />,
              ol: ({node, ...props}) => <ol className="list-decimal pl-4" {...props} />,
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
        <div className={`text-[10px] mt-1 text-right ${isUser ? 'text-[#86c5b9]' : 'text-[#8696a0]'}`}>
          {timeString}
        </div>
        
        {/* Triangle / Tail */}
        <div className={`absolute top-0 w-0 h-0 border-[6px] border-transparent 
          ${isUser 
            ? 'right-[-6px] border-t-[#005c4b] border-l-[#005c4b]' 
            : 'left-[-6px] border-t-[#202c33] border-r-[#202c33]'
          }`} 
        />
      </div>
    </div>
  );
};

export default ChatBubble;