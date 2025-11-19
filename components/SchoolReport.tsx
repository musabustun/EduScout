import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { SchoolData } from '../types';
import { ExternalLink, Map, Globe, Car, BarChart3, School } from 'lucide-react';

interface Props {
  data: SchoolData;
}

export const SchoolReport: React.FC<Props> = ({ data }) => {
  const { markdownReport, groundingChunks } = data;

  // Helper to extract sections based on headers
  const extractSection = (text: string, header: string, nextHeader?: string) => {
    const startIndex = text.indexOf(header);
    if (startIndex === -1) return null;

    const contentStart = startIndex + header.length;
    let contentEnd = text.length;

    if (nextHeader) {
      const nextIndex = text.indexOf(nextHeader, contentStart);
      if (nextIndex !== -1) {
        contentEnd = nextIndex;
      }
    }
    
    return text.slice(contentStart, contentEnd).trim();
  };

  // Memoize parsed sections
  const sections = useMemo(() => {
    return {
      stats: extractSection(markdownReport, '## İstatistikler', '## Ulaşım'),
      transport: extractSection(markdownReport, '## Ulaşım', '## İnceleme ve Analiz'),
      analysis: extractSection(markdownReport, '## İnceleme ve Analiz') || extractSection(markdownReport, '## İnceleme ve Analiz', undefined) // Fallback if it's the last section
    };
  }, [markdownReport]);

  // Fallback: If parsing fails (model didn't follow structure), show raw report
  if (!sections.stats && !sections.transport && !sections.analysis) {
    return (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 prose prose-slate max-w-none">
            <ReactMarkdown>{markdownReport}</ReactMarkdown>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">{data.schoolName}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Box 1: Statistics */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-blue-50 border-b border-blue-100 px-6 py-4 flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-800">Okul İstatistikleri</h3>
          </div>
          <div className="p-6 prose prose-sm prose-slate max-w-none flex-grow">
             {sections.stats ? <ReactMarkdown>{sections.stats}</ReactMarkdown> : <p className="text-slate-400 italic">Veri bulunamadı.</p>}
          </div>
        </div>

        {/* Box 2: Travel */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-amber-50 border-b border-amber-100 px-6 py-4 flex items-center gap-3">
             <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                <Car className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-800">Ulaşım & Konum</h3>
          </div>
          <div className="p-6 prose prose-sm prose-slate max-w-none flex-grow">
            {sections.transport ? <ReactMarkdown>{sections.transport}</ReactMarkdown> : <p className="text-slate-400 italic">Ulaşım bilgisi hesaplanamadı.</p>}
          </div>
        </div>
      </div>

      {/* Box 3: Analysis & Comments (Full Width) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-purple-50 border-b border-purple-100 px-6 py-4 flex items-center gap-3">
             <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                <School className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-800">İnceleme ve Değerlendirme</h3>
          </div>
          <div className="p-6 prose prose-slate max-w-none">
            {sections.analysis ? <ReactMarkdown>{sections.analysis}</ReactMarkdown> : <p className="text-slate-400 italic">İnceleme bulunamadı.</p>}
          </div>
      </div>

      {/* Grounding Sources Section */}
      {groundingChunks.length > 0 && (
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            KAYNAKLAR
          </h3>
          <div className="flex flex-wrap gap-3">
            {groundingChunks.map((chunk, index) => {
              if (chunk.web && chunk.web.uri) {
                return (
                  <a 
                    key={`web-${index}`}
                    href={chunk.web.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-primary-300 hover:shadow-sm transition-all text-xs text-slate-600 hover:text-primary-600"
                  >
                    <Globe className="w-3 h-3" />
                    <span className="truncate max-w-[200px]">{chunk.web.title || chunk.web.uri}</span>
                  </a>
                );
              }
              if (chunk.maps && chunk.maps.uri) {
                return (
                   <a 
                    key={`map-${index}`}
                    href={chunk.maps.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-green-300 hover:shadow-sm transition-all text-xs text-slate-600 hover:text-green-600"
                  >
                    <Map className="w-3 h-3" />
                    <span className="truncate max-w-[200px]">{chunk.maps.title || "Harita"}</span>
                  </a>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}
    </div>
  );
};