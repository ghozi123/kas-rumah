// Terang atau gelap: ikut setelan HP.
{
  const r = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const pasang = () => {
    const t = mq.matches ? 'dark' : 'light', j = new Date().getHours();
    r.dataset.mode = t === 'dark' ? 'gelap' : 'terang';
    r.dataset.waktu = t === 'dark' ? 'malam' : j >= 5 && j < 10 ? 'pagi' : j >= 10 && j < 15 ? 'siang' : 'sore';
  };
  pasang();
  mq.addEventListener('change', pasang);
  document.addEventListener('visibilitychange', pasang);
}
