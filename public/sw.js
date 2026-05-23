// public/sw.js

// Mendengarkan sinyal "push" dari backend
self.addEventListener('push', function(event) {
  // Jika backend mengirim data, kita pakai data itu. Jika tidak, pakai fallback.
  const data = event.data ? event.data.json() : { 
    title: 'Peringatan Gempa!', 
    body: 'Terjadi aktivitas seismik baru.' 
  };

  const options = {
    body: data.body,
    icon: '/vite.svg', // Ganti dengan logo aplikasimu yang ada di folder public
    badge: '/vite.svg', // Icon kecil di status bar Android
    vibrate: [200, 100, 200, 100, 200, 100, 200], // Pola getaran HP saat notif masuk
    data: {
      url: data.url || '/' // URL yang dibuka saat notif diklik
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Aksi ketika user mengklik pop-up notifikasi
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  // Buka aplikasi/tab web kita jika diklik
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});