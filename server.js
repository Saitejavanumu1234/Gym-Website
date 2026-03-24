const express = require('express');
const path = require('path');
const fs = require('fs');

let cors;
try { cors = require('cors'); } catch (e) { cors = null; }

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (cors) app.use(cors());
app.use(express.static(path.join(__dirname)));

// ── IN-MEMORY STORE (persists while server runs) ──────────────
const store = {
  contacts: [],
  members: [],
  trainers: [
    { id: 1, name: 'Marcus King', specialty: 'Strength & Power', email: 'marcus@imperium.fit', bio: 'World-record powerlifter with 15 years coaching.', rating: 5.0, members_count: 200 },
    { id: 2, name: 'Sofia Aurelius', specialty: 'Performance & Science', email: 'sofia@imperium.fit', bio: 'Olympic athlete and sports scientist.', rating: 5.0, members_count: 500 },
    { id: 3, name: 'Raj Vikram', specialty: 'Combat & Conditioning', email: 'raj@imperium.fit', bio: 'Pro MMA fighter turned coach.', rating: 4.9, members_count: 150 },
  ],
  sessions: [],
  bookings: [],
  newsletter: [],
  nextId: { contacts: 1, members: 1, sessions: 1, bookings: 1, newsletter: 1 }
};

// ── LOG TO FILE ───────────────────────────────────────────────
function logToFile(data) {
  const logPath = path.join(__dirname, 'submissions.log');
  const entry = `[${new Date().toISOString()}] ${JSON.stringify(data)}\n`;
  fs.appendFileSync(logPath, entry);
}

// ── HEALTH ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: '♛ The Kingdom stands strong!', timestamp: new Date().toISOString() });
});

// ── CONTACT FORM ──────────────────────────────────────────────
app.post('/api/contact', (req, res) => {
  const { name, email, phone, membership, message } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required.' });

  const contact = {
    id: store.nextId.contacts++,
    name, email,
    phone: phone || '',
    membership: membership || '',
    message: message || '',
    status: 'new',
    created_at: new Date().toISOString()
  };

  store.contacts.push(contact);
  logToFile({ type: 'contact', ...contact });
  console.log(`✅ Contact saved — ${name} (${email})`);

  res.json({ success: true, id: contact.id, message: 'Your royal inquiry has been received. We will contact you within 24 hours.' });
});

// ── GET CONTACTS ──────────────────────────────────────────────
app.get('/api/contacts', (req, res) => {
  res.json({ contacts: store.contacts, total: store.contacts.length });
});

// ── MEMBERS ───────────────────────────────────────────────────
app.get('/api/members', (req, res) => {
  res.json({ members: store.members, total: store.members.length });
});

app.post('/api/members', (req, res) => {
  const { name, email, phone, plan, start_date, end_date, trainer_id } = req.body;
  if (!name || !email || !plan) return res.status(400).json({ error: 'Name, email and plan are required.' });

  if (store.members.find(m => m.email === email)) {
    return res.status(409).json({ error: 'A member with this email already exists.' });
  }

  const member = {
    id: store.nextId.members++,
    name, email,
    phone: phone || '',
    plan, start_date: start_date || null,
    end_date: end_date || null,
    trainer_id: trainer_id || null,
    status: 'active',
    created_at: new Date().toISOString()
  };

  store.members.push(member);
  console.log(`✅ Member added — ${name} (${plan})`);
  res.status(201).json({ success: true, member });
});

app.get('/api/members/:id', (req, res) => {
  const member = store.members.find(m => m.id === parseInt(req.params.id));
  if (!member) return res.status(404).json({ error: 'Member not found' });
  res.json({ member });
});

app.patch('/api/members/:id', (req, res) => {
  const member = store.members.find(m => m.id === parseInt(req.params.id));
  if (!member) return res.status(404).json({ error: 'Member not found' });
  const { status, plan, trainer_id, end_date } = req.body;
  if (status) member.status = status;
  if (plan) member.plan = plan;
  if (trainer_id !== undefined) member.trainer_id = trainer_id;
  if (end_date) member.end_date = end_date;
  res.json({ success: true, member });
});

// ── TRAINERS ──────────────────────────────────────────────────
app.get('/api/trainers', (req, res) => {
  res.json({ trainers: store.trainers });
});

// ── SESSIONS ──────────────────────────────────────────────────
app.post('/api/sessions', (req, res) => {
  const { member_id, trainer_id, date, time, program, notes } = req.body;
  if (!member_id || !trainer_id || !date || !time) {
    return res.status(400).json({ error: 'member_id, trainer_id, date and time are required.' });
  }
  const session = {
    id: store.nextId.sessions++,
    member_id, trainer_id, date, time,
    program: program || '',
    notes: notes || '',
    status: 'scheduled',
    created_at: new Date().toISOString()
  };
  store.sessions.push(session);
  res.status(201).json({ success: true, session });
});

app.get('/api/sessions', (req, res) => {
  let sessions = [...store.sessions];
  if (req.query.member_id) sessions = sessions.filter(s => s.member_id == req.query.member_id);
  if (req.query.trainer_id) sessions = sessions.filter(s => s.trainer_id == req.query.trainer_id);
  if (req.query.date) sessions = sessions.filter(s => s.date === req.query.date);
  res.json({ sessions });
});

// ── BOOKINGS ──────────────────────────────────────────────────
app.post('/api/bookings', (req, res) => {
  const { name, email, phone, preferred_plan, preferred_date, message } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email required.' });

  const booking = {
    id: store.nextId.bookings++,
    name, email,
    phone: phone || '',
    preferred_plan: preferred_plan || '',
    preferred_date: preferred_date || '',
    message: message || '',
    status: 'pending',
    created_at: new Date().toISOString()
  };
  store.bookings.push(booking);
  logToFile({ type: 'booking', ...booking });
  res.status(201).json({ success: true, id: booking.id, message: 'Tour booked! See you soon.' });
});

// ── NEWSLETTER ────────────────────────────────────────────────
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required.' });
  if (store.newsletter.find(n => n.email === email)) {
    return res.status(409).json({ error: 'Already subscribed.' });
  }
  store.newsletter.push({ id: store.nextId.newsletter++, email, subscribed_at: new Date().toISOString() });
  logToFile({ type: 'newsletter', email });
  res.json({ success: true, message: 'Welcome to the royal newsletter!' });
});

// ── STATS ─────────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  res.json({
    stats: {
      total_contacts: store.contacts.length,
      total_members: store.members.length,
      active_members: store.members.filter(m => m.status === 'active').length,
      total_sessions: store.sessions.length,
      pending_bookings: store.bookings.filter(b => b.status === 'pending').length,
      newsletter_subscribers: store.newsletter.length,
      plans: {
        knight: store.members.filter(m => m.plan === 'knight').length,
        emperor: store.members.filter(m => m.plan === 'emperor').length,
        sovereign: store.members.filter(m => m.plan === 'sovereign').length,
      }
    }
  });
});

// ── SERVE FRONTEND ────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ── START ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n♛ IMPERIUM ELITE FITNESS SERVER ♛`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`🏛  Website:   http://localhost:${PORT}`);
  console.log(`📊  Stats:     http://localhost:${PORT}/api/stats`);
  console.log(`💬  Contacts:  http://localhost:${PORT}/api/contacts`);
  console.log(`👥  Members:   http://localhost:${PORT}/api/members`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

module.exports = app;