import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-slate max-w-none text-sm leading-relaxed break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ node, ...props }) => <h1 className="text-xl font-bold text-slate-800 my-4 pb-2 border-b border-slate-200" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-lg font-bold text-slate-800 my-3" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-base font-semibold text-slate-700 my-2" {...props} />,
          p: ({ node, ...props }) => <p className="mb-3 text-slate-600" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 text-slate-600" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-4 text-slate-600" {...props} />,
          li: ({ node, ...props }) => <li className="mb-1 pl-1" {...props} />,
          strong: ({ node, ...props }) => <strong className="font-semibold text-slate-900 bg-slate-100 px-1 rounded" {...props} />,
          a: ({ node, ...props }) => <a className="text-blue-600 hover:text-blue-800 hover:underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />,
          blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-blue-500 pl-4 py-1 my-4 bg-blue-50 text-slate-700 italic rounded-r" {...props} />,
          hr: ({ node, ...props }) => <hr className="my-6 border-slate-200" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
