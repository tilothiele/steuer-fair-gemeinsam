import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(appDir, '../..');
const inMonorepo = fs.existsSync(
	path.join(monorepoRoot, 'packages/shared/package.json')
);
const root = inMonorepo ? monorepoRoot : appDir;

/** @type {import('next').NextConfig} */
const nextConfig = {
	output: 'standalone',
	// Im Docker-Image liegt die App direkt unter /app, lokal im Monorepo.
	// Beide Roots müssen übereinstimmen, damit Turbopack das Paket
	// @steuer-fair/shared außerhalb von apps/web auflöst.
	outputFileTracingRoot: root,
	turbopack: {
		root,
	},
	transpilePackages: ['@steuer-fair/shared'],
	agentRules: false,
	experimental: {
		agentUpgrade: false,
	},
	env: {
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
	},
};

export default nextConfig;
