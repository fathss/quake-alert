import { useEffect, useState } from 'react';
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { X, AlertCircle, BellRing } from 'lucide-react';

interface NotificationData {
  id: number;
  magnitude: number;
  location: string;
  dateTime: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onNewNotification?: () => void;
}

export default function NotificationPanel({ isOpen, onClose, onNewNotification }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  useEffect(() => {
    const connection = new HubConnectionBuilder()
      .withUrl("http://localhost:5000/quakehub") 
      .configureLogging(LogLevel.Information)
      .withAutomaticReconnect()
      .build();

    connection.start()
      .then(() => console.log("Terhubung ke QuakeHub SignalR!"))
      .catch(err => console.error("Gagal terhubung ke Hub: ", err));

    connection.on("ReceiveNewQuake", (newQuake: NotificationData) => {
      console.log("Gempa Baru Terdeteksi:", newQuake);
      
      setNotifications(prev => [newQuake, ...prev]);
      
      const audio = new Audio('/beep.mp3');
      audio.play().catch(e => {
        console.warn("Auto-play audio dicegah oleh browser. User harus interaksi dulu.", e);
      });

      if (onNewNotification) {
        onNewNotification();
      }
    });

    return () => {
      connection.stop();
    };
  }, [onNewNotification]);

  return (
    <>
      <div 
        className={`fixed top-0 right-0 bottom-0 w-80 bg-glass backdrop-blur-md border-l border-glass-border shadow-2xl z-[200] transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-white/60">
          <div className="flex items-center gap-2 text-navy font-display font-bold text-lg">
            <BellRing size={20} className="text-orange" /> Notifikasi Live
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-gray-100 text-gray-500 rounded-full hover:bg-red hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto h-[calc(100vh-73px)] flex flex-col gap-3 custom-scrollbar">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center mt-10 opacity-50">
              <AlertCircle size={48} className="text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 text-center">Belum ada peringatan baru.</p>
              <p className="text-xs text-gray-400 text-center mt-1">Mendengarkan radar SignalR...</p>
            </div>
          ) : (
            notifications.map((notif, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl border-l-4 shadow-sm animate-fade-in-down ${
                  notif.magnitude >= 6 
                    ? 'border-red bg-red-light' 
                    : notif.magnitude >= 4 
                      ? 'border-orange bg-orange/10' 
                      : 'border-gray-400 bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span 
                    className={`font-display font-bold text-sm px-2 py-0.5 rounded-md ${
                      notif.magnitude >= 6 
                        ? 'bg-red text-white' 
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    M {notif.magnitude}
                  </span>
                  <span className="text-[10px] text-gray-500 font-medium">Baru Saja</span>
                </div>
                <p className="text-[13px] font-semibold text-navy mt-2 leading-tight">
                  {notif.location}
                </p>
                <p className="text-xs text-gray-600 mt-1">Cek peta untuk melihat radius area terdampak.</p>
              </div>
            ))
          )}
        </div>

      </div>
    </>
  );
}