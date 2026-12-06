import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
};

export default withMDX(config);
