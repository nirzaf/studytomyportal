'use client'
import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { MarkdownImageLink } from './MarkdownImageLink'
import { CitationMarker } from './AIAnswerSources'
import type { AnswerCitations } from './answerSources'

type AIMarkdownRendererProps = {
  content: string
  isStreaming?: boolean
  theme?: 'light' | 'dark'
  /** Number the page and time mentions the answer's sources support. */
  citations?: AnswerCitations
}

function AIMarkdownRenderer({ content, isStreaming = false, theme = 'dark', citations }: AIMarkdownRendererProps) {
  const light = theme === 'light'
  // Text runs inside prose elements may name a cited page or moment; code
  // blocks and links never get markers.
  const cite = (children: React.ReactNode) => !citations?.cited.length ? children
    : React.Children.map(children, (child) => typeof child !== 'string' ? child
      : citations.split(child).map((segment, index) => segment.kind === 'text'
        ? <React.Fragment key={index}>{segment.text}</React.Fragment>
        : <React.Fragment key={index}>{segment.text}<CitationMarker number={segment.number} source={segment.source} /></React.Fragment>))
  return (
    <div className={`ai-markdown-content prose prose-sm max-w-none ${light ? 'text-foreground' : 'prose-invert'}`}>
      <style jsx global>{`
        @keyframes cursor-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .streaming-cursor {
          animation: cursor-blink 0.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .streaming-cursor { animation: none; }
        }
      `}</style>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Headings
          h1: ({ children }) => (
            <h1 className={`text-lg font-bold ${light ? 'text-foreground' : 'text-white/90'} mt-4 mb-2 first:mt-0`}>{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className={`text-base font-bold ${light ? 'text-foreground' : 'text-white/90'} mt-3 mb-2 first:mt-0`}>{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className={`${light ? 'text-[15px] text-foreground' : 'text-sm text-white/90'} font-bold mt-3 mb-1 first:mt-0`}>{children}</h3>
          ),
          // Paragraph
          p: ({ children }) => (
            <p className={`${light ? 'text-foreground text-[15px] leading-7 mb-3' : 'text-white/80 text-sm leading-relaxed mb-2'} last:mb-0`}>{cite(children)}</p>
          ),
          // Bold and italic
          strong: ({ children }) => (
            <strong className={`font-semibold ${light ? 'text-foreground' : 'text-white/90'}`}>{cite(children)}</strong>
          ),
          em: ({ children }) => (
            <em className={`italic ${light ? 'text-foreground' : 'text-white/80'}`}>{cite(children)}</em>
          ),
          // Lists
          ul: ({ children }) => (
            <ul className={`list-disc ${light ? 'list-outside ps-5 text-foreground text-[15px] leading-7 mb-3 marker:text-primary' : 'list-inside text-white/80 text-sm mb-2 ms-2'} space-y-1`}>
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className={`list-decimal ${light ? 'list-outside ps-5 text-foreground text-[15px] leading-7 mb-3 marker:font-semibold marker:text-primary' : 'list-inside text-white/80 text-sm mb-2 ms-2'} space-y-1`}>
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className={`${light ? 'text-foreground ps-1' : 'text-white/80'}`}>{cite(children)}</li>
          ),
          // Code blocks
          code: ({ className, children, ...props }) => {
            const isInline = !className
            if (isInline) {
              return (
                <code
                  className={`${light ? 'bg-muted text-foreground ring-1 ring-inset ring-border' : 'bg-white/10 text-purple-300'} px-1.5 py-0.5 rounded text-xs font-mono`}
                  {...props}
                >
                  {children}
                </code>
              )
            }
            return (
              <code
                className={`${className} block ${light ? 'bg-muted' : 'bg-black/40'} rounded-lg p-3 text-xs font-mono overflow-x-auto my-2`}
                {...props}
              >
                {children}
              </code>
            )
          },
          pre: ({ children }) => (
            <pre className={`${light ? 'bg-muted' : 'bg-black/40'} rounded-lg overflow-x-auto my-2`}>
              {children}
            </pre>
          ),
          // Blockquote
          blockquote: ({ children }) => (
            <blockquote className={`border-s-2 ps-3 my-2 ${light ? 'border-primary/40 bg-secondary/60 py-1.5 pe-2 rounded-e-md text-foreground not-italic' : 'border-purple-500/50 text-white/70 italic'}`}>
              {children}
            </blockquote>
          ),
          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${light ? 'text-primary font-medium underline-offset-2 hover:decoration-2' : 'text-purple-400 hover:text-purple-300'} underline`}
            >
              {children}
            </a>
          ),
          // Images render as links, never loaded
          img: ({ src, alt }) => (
            <MarkdownImageLink src={src} alt={alt} className={`${light ? 'text-primary font-medium underline-offset-2' : 'text-purple-400 hover:text-purple-300'} underline`} />
          ),
          // Horizontal rule
          hr: () => <hr className={`${light ? 'border-border' : 'border-white/10'} my-3`} />,
          // Table
          table: ({ children }) => (
            <div className="overflow-x-auto my-2">
              <table className="min-w-full text-xs border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className={`${light ? 'bg-secondary' : 'bg-white/10'}`}>{children}</thead>
          ),
          th: ({ children }) => (
            <th className={`border ${light ? 'border-border text-foreground' : 'border-white/20 text-white/90'} px-2 py-1 text-start font-semibold`}>
              {cite(children)}
            </th>
          ),
          td: ({ children }) => (
            <td className={`border ${light ? 'border-border text-foreground' : 'border-white/20 text-white/80'} px-2 py-1`}>
              {cite(children)}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
      {isStreaming && (
        <span aria-hidden="true" className={`streaming-cursor inline-block w-1.5 h-4 ${light ? 'bg-primary/60' : 'bg-purple-400/90'} ms-0.5 align-middle rounded-sm`} />
      )}
    </div>
  )
}

export default AIMarkdownRenderer
