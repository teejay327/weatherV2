const  WindyRadar = ({ lat, lon }) => {

  const windyUrl =
    `https://embed.windy.com/embed2.html` +
    `?lat=${lat}&lon=${lon}` +
    `&detailLat=${lat}&detailLon=${lon}` +
    `&width=650&height=500` +
    `&zoom=8&level=surface&overlay=rain` +
    `&menu=&message=true&marker=true` +
    `&calendar=now&pressure=&type=map` +
    `&location=coordinates&detail=` +
    `&metricWind=default&metricTemp=default` +
    `&radarRange=-1`;
  
  return (
    <div className="border-spacing-0">
      <iframe
        title="Windy radar"
        width="100%"
        height="500"
        src={windyUrl}
        allowFullScreen
    ></iframe>
    </div>
  )
}

export default WindyRadar;