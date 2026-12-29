import { NextResponse } from 'next/server';
import { buildNumerologyNote, computeNumerology } from '@/lib/numerology';

const WORKER_URL = process.env.WORKER_URL;

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || '').trim().slice(0, 120);
  const dob = String(body.dob || '').trim().slice(0, 20);
  const gender = body.gender === 'female' ? 'female' : 'male';

  if (!name || !dob) {
    return NextResponse.json({ ok: false, error: 'name and dob are required.' }, { status: 400 });
  }

  const result = computeNumerology({ name, dob, gender });
  const fallback = buildNumerologyNote({ name, dob, gender });

  if (!WORKER_URL) {
    return NextResponse.json({ ok: true, note: fallback, provider: 'deterministic' });
  }

  try {
    const response = await fetch(`${WORKER_URL.replace(/\/$/, '')}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content:
              'You are a senior Vedic numerology editor. Write a warm, concise, practical personalized note (250-400 words) from the supplied numbers. Do not fear-monger. Do not give medical, legal or financial advice. End with a short practical focus.'
          },
          {
            role: 'user',
            content: `Name: ${name}\nDOB: ${dob}\nGender: ${gender}\nNumerology: ${JSON.stringify({
              mulank: result.mulank,
              bhagyank: result.bhagyank,
              kua: result.kua,
              nameNumber: result.nameNumber,
              notes: result.notes,
              planes: result.planes
            })}\n\nWrite the personalized note.`
          }
        ]
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Worker error');
    const note = (data.reply || '').replace(/```json[\s\S]*?```/gi, '').trim();
    return NextResponse.json({ ok: true, note: note || fallback, provider: data.provider || 'worker' });
  } catch (error) {
    return NextResponse.json({
      ok: true,
      note: fallback,
      provider: 'deterministic',
      warning: String(error)
    });
  }
}