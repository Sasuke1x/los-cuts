import type { NextConfig } from 'next';
const config: NextConfig = { output: 'standalone', async redirects() { return [{source:'/capobello',destination:'/Capbello',permanent:true}]; } };
export default config;
