import { NextResponse } from 'next/server';

/**
 * Health check endpoint for monitoring and deployment verification.
 * Returns basic status without exposing any secrets or sensitive data.
 */
export async function GET() {
    return NextResponse.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
    });
}
