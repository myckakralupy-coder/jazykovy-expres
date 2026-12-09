/* Nastavení Jazykového expresu.
   googleClientId – nepovinné. ID klienta Google pro automatickou zálohu na Google Disk (návod v NAVOD.md).
   Když zůstane prázdné, aplikace funguje normálně a zálohuje se jedním klepnutím (týdenní připomínka).
   sync – propojení zařízení rodiny (Supabase). Adresa projektu a veřejný klíč; když jsou prázdné, propojení se nezobrazí. */
window.JX_CONFIG = {
  googleClientId: '',
  sync: {
    url: 'https://xmooikwmmnzpqwfckflg.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhtb29pa3dtbW56cHF3ZmNrZmxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MzQ3MTcsImV4cCI6MjExMjMxMDcxN30.BSnlfsk2xI412ys5301xcwn8xUjRJ7hbVs1OlTVYm1Q'
  }
};
