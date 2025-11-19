import React, { useState } from 'react';
import { Search, MapPin, Navigation, Loader2, ExternalLink } from 'lucide-react';

interface Props {
  onSearch: (schoolName: string, address: string) => void;
  isLoading: boolean;
}

export const SchoolSearchForm: React.FC<Props> = ({ onSearch, isLoading }) => {
  const [schoolName, setSchoolName] = useState('');
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim()) return;
    onSearch(schoolName, address);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Tarayıcınız konum servisini desteklemiyor.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Format: "lat, long"
        setAddress(`${latitude}, ${longitude}`);
        setIsLocating(false);
      }, 
      (error) => {
        setIsLocating(false);
        let msg = "Konuma erişilemedi.";
        // Handle specific error codes for better user feedback
        switch (error.code) {
            case error.PERMISSION_DENIED:
                msg = "Konum izni reddedildi. Lütfen tarayıcı ayarlarından izin verin.";
                break;
            case error.POSITION_UNAVAILABLE:
                msg = "Konum bilgisi alınamadı. Lütfen cihazınızın Konum/GPS servislerinin açık olduğundan ve tarayıcıya yetki verdiğinizden emin olun.";
                break;
            case error.TIMEOUT:
                msg = "Konum isteği zaman aşımına uğradı.";
                break;
        }
        console.error("Geolocation Error:", error.message || error.code);
        alert(msg);
      },
      {
        // 'enableHighAccuracy: true' can fail on desktop or if GPS signal is weak.
        // False is more robust for general area/travel time calculation.
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };

  // Check if address looks like coordinates (e.g. "41.00, 29.00")
  const isCoordinates = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(address);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Okul Adı</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            required
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            placeholder="örn. Atatürk Anadolu Lisesi"
            disabled={isLoading || isLocating}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
            Adresiniz <span className="text-slate-400 font-normal">(İsteğe bağlı - ulaşım bilgisi için)</span>
        </label>
        <div className="relative flex gap-2">
          <div className="relative flex-grow group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-slate-400" />
            </div>
            <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`block w-full pl-10 ${isCoordinates ? 'pr-10' : 'pr-3'} py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors`}
                placeholder="örn. Bağdat Caddesi No:1, İstanbul"
                disabled={isLoading || isLocating}
            />
            
            {/* Quick Link to verify location on map if coordinates are present */}
            {isCoordinates && (
                <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${address.replace(/\s/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-primary-500 hover:text-primary-700 transition-colors"
                    title="Konumu Haritada Gör"
                >
                    <ExternalLink className="h-4 w-4" />
                </a>
            )}
          </div>
          <button
            type="button"
            onClick={handleUseLocation}
            className="p-3 border border-slate-300 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors flex items-center justify-center min-w-[48px]"
            title="Mevcut Konumu Kullan"
            disabled={isLoading || isLocating}
          >
            {isLocating ? <Loader2 className="h-5 w-5 animate-spin text-primary-600" /> : <Navigation className="h-5 w-5" />}
          </button>
        </div>
        {isCoordinates && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1 px-1">
                <MapPin className="w-3 h-3" />
                Konum koordinatları alındı.
            </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading || !schoolName.trim() || isLocating}
        className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all ${
            (isLoading || isLocating) ? 'opacity-75 cursor-not-allowed' : ''
        }`}
      >
        {isLoading ? 'Bilgi Toplanıyor...' : 'Okul Raporu Oluştur'}
      </button>
    </form>
  );
};