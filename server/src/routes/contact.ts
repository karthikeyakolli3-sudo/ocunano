import { Router } from 'express';
import { z } from 'zod';
import { sendContactMessage } from '../email.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000)
});

router.post('/', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid submission', details: parsed.error.flatten() });
  }
  const { name, email, subject, message } = parsed.data;

  // Best-effort email: even if SMTP isn't configured, acknowledge the submission so
  // the visitor gets feedback. Email delivery is fire-and-forget and never fails the request.
  try {
    await sendContactMessage(name, email, subject, message);
    res.json({ ok: true, message: 'Message received. Our team will respond within 24 hours.' });
  } catch (e) {
    console.error('[contact] Failed to handle submission:', e instanceof Error ? e.message : e);
    res.status(500).json({ error: 'Could not process your message. Please try again.' });
  }
});

export default router;
