const https = require('https');

https.get('https://raw.githubusercontent.com/spa5k/tafsir_api/main/edition.json', (resp) => {
  let data = '';
  resp.on('data', (chunk) => { data += chunk; });
  resp.on('end', () => {
    try {
      const editions = JSON.parse(data);
      const urdu = Object.keys(editions).filter(k => editions[k].language === 'ur' || editions[k].name.toLowerCase().includes('urdu') || editions[k].name.toLowerCase().includes('asbab'));
      console.log('Urdu or Asbab Editions:', urdu.map(k => editions[k]));
    } catch (e) {
      console.log('Parse error', e.message);
    }
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
