import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

// PUT - Update todo (toggle completed status or update text/description)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();

    let query = '';
    let values = [];

    // Check if we're just toggling completion
    if ('completed' in body && Object.keys(body).length === 1) {
      query = 'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, text, description, completed';
      values = [body.completed, id];
    } 
    // Or if we're updating text and/or description
    else if ('text' in body || 'description' in body) {
      const updates = [];
      const params = [];
      let paramCount = 1;

      if ('text' in body) {
        updates.push(`text = ${paramCount}`);
        params.push(body.text.trim());
        paramCount++;
      }
      
      if ('description' in body) {
        updates.push(`description = ${paramCount}`);
        params.push(body.description.trim());
        paramCount++;
      }

      params.push(id);
      query = `UPDATE todos SET ${updates.join(', ')} WHERE id = ${paramCount} RETURNING id, text, description, completed`;
      values = params;
    } else {
      return NextResponse.json({ error: 'Invalid update data' }, { status: 400 });
    }

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json({ error: 'Failed to update todo' }, { status: 500 });
  }
}

// DELETE - Delete todo
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    const result = await pool.query('DELETE FROM todos WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json({ error: 'Failed to delete todo' }, { status: 500 });
  }
}