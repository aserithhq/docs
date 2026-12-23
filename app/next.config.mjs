/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development';

const nextConfig = {
  ...(isDev ? {} : { output: 'export' }),
  trailingSlash: false,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
