import { useState, useRef, useEffect, type ChangeEvent, type KeyboardEvent, type ClipboardEvent } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { X, MapPin } from 'lucide-react';
import OtpModalSection from './OtpModalSection';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'register';
  onVerified: (user: { name?: string; email: string; lat?: number; lng?: number }) => void;
}

export default function ProfileModal({ isOpen, onClose, mode, onVerified }: ProfileModalProps) {
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({ name: '', email: '', radius: 200, lat: 0, lng: 0 });
  const [otpArray, setOtpArray] = useState<string[]>(Array(6).fill(''));
  const [loadingLoc, setLoadingLoc] = useState<boolean>(false);
  const [isRequestingOtp, setIsRequestingOtp] = useState<boolean>(false);
  const [canResend, setCanResend] = useState<boolean>(true);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const isLoginMode = mode === 'login';

  useEffect(() => {
    if (step === 2) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 50);
    }
  }, [step]);

  // timer ref for countdown
  const timerRef = useRef<number | null>(null);

  // when entering OTP step, query resend-status to initialize countdown
  useEffect(() => {
    if (step !== 2) {
      if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
      return;
    }

    const fetchStatus = async () => {
      try {
        const res = await axios.get(`http://localhost:5100/api/users/${encodeURIComponent(formData.email)}/resend-status`);
        const data = res.data;
        const rem = data.remainingSeconds ?? 0;
        setRemainingSeconds(rem);
        setCanResend(Boolean(data.canResend));

        if (rem > 0) {
          setCanResend(false);
          // start countdown
          timerRef.current = window.setInterval(() => {
            setRemainingSeconds(prev => {
              if (prev <= 1) {
                if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
                setCanResend(true);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          setCanResend(true);
        }
      } catch (err) {
        console.error('failed to fetch resend status', err);
        // default: allow resend
        setCanResend(true);
        setRemainingSeconds(0);
      }
    };

    fetchStatus();

    return () => {
      if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    };
  }, [step, formData.email]);

  const getLocation = () => {
    setLoadingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude }));
        setLoadingLoc(false);
          toast.success('Lokasi berhasil didapatkan!');
      },
      (err) => {
        setLoadingLoc(false);
        console.error(err);
          toast.error('Gagal mengambil lokasi. Pastikan izin GPS di browser aktif.');
      }
    );
  };

  const handleRequestOtp = async () => {
    if (isRequestingOtp) return; // prevent duplicate clicks

    if (!formData.email) {
      return toast.error('Email wajib diisi!');
    }

    setIsRequestingOtp(true);
    try {
      if (isLoginMode) {
        await axios.post('http://localhost:5100/api/users/login', {
          email: formData.email,
        });
      } else {
        if (formData.lat === 0) {
          setIsRequestingOtp(false);
          return toast.error('Email dan Lokasi wajib diisi!');
        }

        await axios.post('http://localhost:5100/api/users/register', formData);
      }

        setStep(2);
        toast.success('OTP dikirim ke email.');
    } catch (err) {
      console.error(err);
      toast.error(isLoginMode ? 'Gagal mengirim OTP login.' : 'Gagal mendaftarkan profil. Cek koneksi backend.');
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleVerify = async () => {
    const combinedOtp = otpArray.join('');
    if (combinedOtp.length !== 6) {
      return toast.error('OTP harus 6 digit!');
    }

    try {
      const res = await axios.post('http://localhost:5100/api/users/verify-otp', { 
        email: formData.email, 
        otp: combinedOtp 
      });
      
      if (res.data?.success) {
        toast.success(res.data.message || 'Verifikasi berhasil');
        onVerified({
          name: isLoginMode ? undefined : formData.name,
          email: formData.email,
          lat: typeof res.data.lat === 'number' ? res.data.lat : undefined,
          lng: typeof res.data.lng === 'number' ? res.data.lng : undefined,
        });
        handleClose();
      } else {
        toast.error(res.data?.message || 'OTP salah atau kadaluarsa');
      }
    } catch {
      toast.error('OTP salah atau kadaluarsa!');
    }
  };

  const handleResend = async () => {
    if (!canResend || isResending) return;
    setIsResending(true);
    try {
      await axios.post(`http://localhost:5100/api/users/${encodeURIComponent(formData.email)}/resend`, { state: mode });
      toast.success('OTP telah dikirim ulang.');

      // refresh status
      const res = await axios.get(`http://localhost:5100/api/users/${encodeURIComponent(formData.email)}/resend-status`);
      const rem = res.data.remainingSeconds ?? 0;
      setRemainingSeconds(rem);
      setCanResend(Boolean(res.data.canResend));

      if (rem > 0) {
        setCanResend(false);
        if (timerRef.current) { window.clearInterval(timerRef.current); }
        timerRef.current = window.setInterval(() => {
          setRemainingSeconds(prev => {
            if (prev <= 1) {
              if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
              setCanResend(true);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setCanResend(true);
      }
    } catch (err) {
      console.error('resend failed', err);
      toast.error('Gagal mengirim ulang OTP.');
    } finally {
      setIsResending(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) return;

    const newOtp = [...otpArray];
    // Ambil karakter terakhir jika user mencoba mengetik ulang di kotak yang sudah terisi
    newOtp[index] = val.substring(val.length - 1);
    setOtpArray(newOtp);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otpArray];
      
      if (newOtp[index] !== '') {
        newOtp[index] = '';
        setOtpArray(newOtp);
      } else if (index > 0) {
        newOtp[index - 1] = '';
        setOtpArray(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').substring(0, 6);
    
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtpArray(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleClose = () => {
    setStep(1);
    setFormData({ name: '', email: '', radius: 200, lat: 0, lng: 0 });
    setOtpArray(Array(6).fill(''));
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-navy/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl transition-all">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="font-display font-bold text-lg text-navy">
            {step === 1 ? (isLoginMode ? 'Masuk' : 'Pengaturan Notifikasi') : 'Verifikasi Email'}
          </h2>
          <button 
            onClick={handleClose} 
            className="p-2 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 hover:text-navy transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {step === 1 ? (
            <div className="flex flex-col gap-4">
              {!isLoginMode && (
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
              )}
              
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

              {!isLoginMode && (
                <>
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
                </>
              )}

                <button
                  onClick={handleRequestOtp}
                  disabled={isRequestingOtp}
                  className={`w-full p-3 text-white rounded-xl font-semibold mt-2 transition-colors ${isRequestingOtp ? 'bg-gray-400 cursor-wait' : 'bg-[#1C2434] hover:bg-navy-light'}`}
                  aria-busy={isRequestingOtp}
                >
                  {isRequestingOtp ? 'Mengirim...' : (isLoginMode ? 'Kirim OTP' : 'Simpan & Kirim OTP')}
                </button>
            </div>
            ) : (
              <OtpModalSection
                email={formData.email}
                otpArray={otpArray}
                inputRefs={inputRefs}
                onPaste={handlePaste}
                onInputChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onVerify={handleVerify}
                onBack={() => {
                  setOtpArray(Array(6).fill('')); // Bersihkan input
                  setStep(1);
                }}
                canVerify={otpArray.join('').length === 6}
                canResend={canResend}
                remainingSeconds={remainingSeconds}
                onResend={handleResend}
                isResending={isResending}
              />
          )}
        </div>
      </div>
    </div>
  );
}