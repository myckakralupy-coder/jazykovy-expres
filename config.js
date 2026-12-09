/* Nastavení Jazykového expresu.
   googleClientId – nepovinné. ID klienta Google pro automatickou zálohu na Google Disk (návod v NAVOD.md).
   Když zůstane prázdné, aplikace funguje normálně a zálohuje se jedním klepnutím (týdenní připomínka).
   sync – propojení zařízení rodiny (Supabase). Adresa projektu a veřejný klíč; když jsou prázdné, propojení se nezobrazí. */
window.JX_CONFIG = {
  googleClientId: '',
  sync: { url: '', key: '' }
};
