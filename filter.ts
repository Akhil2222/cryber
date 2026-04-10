import Bun from 'bun';

const m = 70,
  g = 9.8,
  μ = 0.04;
const π = Math.PI;
const output: any = {};

const text = await Bun.file('./export.geojson').json();

console.log(`Processing ${text.features.length} features...`);

for (const { properties, geometry } of text.features) {
  const id = properties['@id'];
  let incline = properties['incline'];

  // Validation
  if (
    incline == null ||
    isNaN(Number(incline.slice(0, -1))) ||
    properties.network == null
  ) {
    continue;
  }

  const [lng, lat] = geometry.coordinates;

  try {
    // 1. API CALL: This replaces the local geocoder.
    // It returns City and Province (principalSubdivision)
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
    );

    if (!response.ok) throw new Error(`API Error: ${response.statusText}`);

    const geoData: any = await response.json();
    const cityName = geoData.city || geoData.locality || 'Unknown City';
    const province = geoData.principalSubdivision || 'Unknown Province';

    // 2. PHYSICS: Adjusted x to be the angle in radians using your atan logic
    // If incline is "10%", x becomes Math.atan(0.1)
    const x = Math.atan(Math.abs(Number(incline.slice(0, -1))) / 100);

    // F = mg(cosθ - μsinθ)
    const F = Math.max(m * g * (Math.sin(x) - μ * Math.cos(x)));
    if (F <= 0) continue;

    console.log(
      `✅ ID: ${id} | ${cityName}, ${province} | Force: ${F.toFixed(2)}N`,
    );

    output[id] = {
      force: F,
      city: cityName,
      province: province,
      location: properties.network,
      coords: geometry,
    };

    // 3. RATE LIMITING: A tiny 50ms pause to ensure the API doesn't throttle you
    await new Promise((r) => setTimeout(r, 50));
  } catch (err) {
    console.error(`Skipping ${id} due to geocode error:`, err);
  }
}

// Bun's optimized way to write files
await Bun.write('out.json', JSON.stringify(output, null, 2));
console.log('\nDone! Results saved to out.json');
