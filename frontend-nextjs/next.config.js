/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // no exponer la tecnología del servidor
  compress: true // compresión gzip de las respuestas
};

module.exports = nextConfig;
