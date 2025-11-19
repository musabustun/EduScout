import React, { useState } from 'react';
import { SchoolSearchForm } from './components/SchoolSearchForm';
import { SchoolReport } from './components/SchoolReport';
import { ChatBot } from './components/ChatBot';
import { SchoolData } from './types';
import { analyzeSchool } from './services/geminiService';
import { GraduationCap, Search } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [schoolData, setSchoolData] = useState<SchoolData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (schoolName: string, address: string) => {
    setLoading(true);
    setError(null);
    setSchoolData(null);
    try {
      const data = await analyzeSchool(schoolName, address);
      setSchoolData(data);
    } catch (err) {
      console.error(err);
      setError("Bilgi toplanamadı. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 p-2 rounded-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
              EduScout
            </span>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Öğretmenler için Yapay Zeka Destekli İçgörüler
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full gap-8 flex flex-col lg:flex-row">
        
        {/* Left Column: Search & Report */}
        <div className="flex-1 flex flex-col gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-800 mb-2">Yeni Okulunuzu Bulun</h1>
              <p className="text-slate-600">
                İncelemeleri, okul kültürünü, ilçe detaylarını ve ulaşım sürelerini anında analiz etmek için bir okul adı girin.
              </p>
            </div>
            
            <SchoolSearchForm onSearch={handleSearch} isLoading={loading} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 flex flex-col items-center justify-center text-center animate-pulse">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-primary-600 animate-bounce" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">Okul Verileri Analiz Ediliyor...</h3>
              <p className="text-slate-500 max-w-md mt-2">
                Google'da güncel yorumları arıyor, bölge bilgilerini inceliyor, Haritalar'dan ulaşım verilerini kontrol ediyor ve raporunuzu hazırlıyoruz.
              </p>
            </div>
          )}

          {schoolData && !loading && (
            <SchoolReport data={schoolData} />
          )}
        </div>

        {/* Right Column: Chat Assistant */}
        <div className="w-full lg:w-[400px] flex-shrink-0 h-[600px] lg:h-[calc(100vh-8rem)] sticky top-24">
           <ChatBot contextData={schoolData?.markdownReport} />
        </div>

      </main>
    </div>
  );
}