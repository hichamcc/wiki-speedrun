import { NextResponse } from 'next/server';

// Configure runtime for Vercel
export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');

    if (!page) {
      return NextResponse.json(
        { error: 'Page parameter is required' },
        { status: 400 }
      );
    }

    const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
      page
    )}&format=json&prop=text&redirects=1`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'WikiSpeedrunGame/1.0'
      }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch from Wikipedia' },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (data.error) {
      return NextResponse.json(
        { error: data.error.info || 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Wikipedia API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Wikipedia article: ' + error.message },
      { status: 500 }
    );
  }
}
