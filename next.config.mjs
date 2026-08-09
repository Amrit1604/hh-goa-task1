/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: false,
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      sharp$: false,
      'onnxruntime-node$': false,
    };

    if (isServer) {
      config.externals = [...(config.externals || []), '@imgly/background-removal', 'onnxruntime-web'];
    }

    return config;
  },
};

export default nextConfig;
