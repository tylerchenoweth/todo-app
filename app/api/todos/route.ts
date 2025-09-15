import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../lib/db';

// GET - Fetch all todos
export async function GET() {
  try {
    const result = await pool.query(
      'SELECT id, text, completed FROM todos ORDER BY created_at DESC'
    );
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json({ error: 'Failed to fetch todos' }, { status: 500 });
  }
}

// POST - Create new todo
export async function POST(request: NextRequest) {
  try {
    const { text, description = '' } = await request.json();
    
    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const result = await pool.query(
      'INSERT INTO todos (text, description) VALUES ($1, $2) RETURNING id, text, description, completed',
      [text.trim(), description.trim()]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json({ error: 'Failed to create todo' }, { status: 500 });
  }
}