export async function onRequest(context) {
  const cf = context.request.cf || {};
  const lat = cf.latitude || 30.89;
  const lon = cf.longitude || 120.09;
  const city = cf.city || '湖州';
  const region = cf.region || '浙江';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=4`;
  const res = await fetch(url);
  const data = await res.json();
  data._city = city;
  data._region = region;
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=900' } });
}
