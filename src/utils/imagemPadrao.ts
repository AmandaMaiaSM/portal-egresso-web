// Imagem padrão (degradê nas cores do portal) usada quando um item não tem
// imagem cadastrada. É um SVG em data URI: não depende de arquivo no projeto
// e continua sendo um <img>, então os estilos existentes valem para ela.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#204181"/><stop offset="1" stop-color="#BF2C38"/>
</linearGradient></defs>
<rect width="1600" height="900" fill="url(#g)"/>
</svg>`;

export const IMAGEM_PADRAO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
