export async function onRequest() {
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=30.89&longitude=120.09&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FShanghai&forecast_days=4';
  const res = await fetch(url, { cf: { cacheTtl: 1800, cacheEverything: true } });
  const data = await res.text();
  return new Response(data, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=1800' } });
}
