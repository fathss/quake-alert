import { useState } from 'react';
import axios from 'axios';
import { X, MapPin } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ name: '', email: '', radius: 200, lat: 0, lng: 0 });
  const [otp, setOtp] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);

  const getLocation = () => {
    setLoadingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData({ ...formData, lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingLoc(false);
        alert('Lokasi berhasil didapatkan!');
      },
      (err) => {
        setLoadingLoc(false);
        console.error(err);
        alert('Gagal mengambil lokasi. Pastikan izin GPS di browser aktif.');
      }
    );
  };

  const handleRegister = async () => {
    if (!formData.email || formData.lat === 0) {
      return alert('Email dan Lokasi wajib diisi!');
    }
    
    try {
      await axios.post('http://localhost:5000/api/users/register', formData);
      setStep(2); 
    } catch (err) {
      console.error(err);
      alert('Gagal mendaftarkan profil. Cek koneksi backend.');
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 4) {
      return alert('OTP harus 4 digit!');
    }

    try {
      const res = await axios.post('http://localhost:5000/api/users/verify', { 
        email: formData.email, 
        otp 
      });
      
      if (res.data.success) {
        localStorage.setItem('quake_user_email', formData.email);
        alert('Verifikasi Berhasil! Notifikasi aktif.');
        onClose(); 
      }
    } catch (err) {
      alert('OTP Salah atau kadaluarsa!');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-navy/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl transition-all">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="font-display font-bold text-lg text-navy">
            {step === 1 ? 'Pengaturan Notifikasi' : 'Verifikasi Email'}
          </h2>
          <button 
            onClick={onClose} 
            className="p-2 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 hover:text-navy transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {step === 1 ? (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  placeholder="Misal: Budi Santoso"
                  className="w-full p-3 border rounded-xl bg-gray-50 focus:border-navy focus:bg-white outline-none transition-all" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Email Notifikasi</label>
                <input 
                  type="email" 
                  placeholder="email@domain.com"
                  className="w-full p-3 border rounded-xl bg-gray-50 focus:border-navy focus:bg-white outline-none transition-all" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Radius Peringatan (km)</label>
                <input 
                  type="number" 
                  min="10"
                  className="w-full p-3 border rounded-xl bg-gray-50 focus:border-navy focus:bg-white outline-none transition-all" 
                  value={formData.radius} 
                  onChange={e => setFormData({...formData, radius: Number(e.target.value)})} 
                />
              </div>
              
              <button 
                onClick={getLocation} 
                className={`flex items-center justify-center gap-2 w-full p-3 border-2 rounded-xl font-semibold transition-all ${
                  formData.lat !== 0 
                    ? 'border-green-500 text-green-600 bg-green-50' 
                    : 'border-navy text-navy hover:bg-navy/5'
                }`}
              >
                <MapPin size={18} /> 
                {loadingLoc ? 'Mencari...' : (formData.lat !== 0 ? 'Lokasi Tersimpan' : 'Dapatkan Lokasi Saya')}
              </button>
              
              <button 
                onClick={handleRegister} 
                className="w-full p-3 bg-navy text-white rounded-xl font-semibold hover:bg-navy-light mt-2 transition-colors"
              >
                Simpan & Kirim OTP
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 text-center">
              <p className="text-sm text-gray-600">
                Masukkan 4 angka OTP yang dikirim ke <br/><b className="text-navy">{formData.email}</b>
              </p>
              <input 
                type="text" 
                maxLength={4} 
                placeholder="••••"
                className="w-full p-4 border rounded-xl bg-gray-50 text-center text-3xl tracking-[1em] font-display font-bold outline-none focus:border-navy focus:bg-white transition-all" 
                value={otp} 
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '');
                  setOtp(val);
                }} 
              />
              <button 
                onClick={handleVerify} 
                disabled={otp.length !== 4}
                className="w-full p-3 bg-navy text-white rounded-xl font-semibold hover:bg-navy-light mt-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Verifikasi
              </button>
              <button 
                onClick={() => setStep(1)} 
                className="text-sm text-gray-500 hover:text-navy underline mt-2"
              >
                Kembali untuk edit email
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}