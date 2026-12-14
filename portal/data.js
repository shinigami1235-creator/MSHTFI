// Demo data only. Every person, case and number here is made up for the preview.
window.DEMO = {
  batch: { name: 'Batch 30', start: '2026-07-04', end: '2027-06-26' },
  trainee: { id: 't1', name: 'Dr. Ana Reyes', email: 'ana.reyes@example.com', prc: '0123456', batch: 'Batch 30', photo: '' },
  faculty: { id: 'f1', name: 'Dr. Paolo Santos', role: 'Faculty, aesthetic medicine' },
  admin: { id: 'a1', name: 'MSHTFI office', role: 'Training coordinator' },
  requirements: [
    { id: 'acne', name: 'Acne and rosacea', need: 10, group: 'Clinical' },
    { id: 'derm', name: 'Eczema and dermatitis', need: 10, group: 'Clinical' },
    { id: 'fungal', name: 'Fungal infections', need: 10, group: 'Clinical' },
    { id: 'psor', name: 'Psoriasis', need: 5, group: 'Clinical' },
    { id: 'pig', name: 'Melasma and pigmentation', need: 10, group: 'Clinical' },
    { id: 'surg', name: 'Warts and minor surgery', need: 10, group: 'Procedures' },
    { id: 'peel', name: 'Chemical peels', need: 10, group: 'Procedures' },
    { id: 'laser', name: 'Laser and energy devices', need: 15, group: 'Procedures' },
    { id: 'toxin', name: 'Botulinum toxin', need: 10, group: 'Aesthetic' },
    { id: 'filler', name: 'Dermal fillers', need: 10, group: 'Aesthetic' }
  ],
  sites: ['Medical Skin Health Clinic, Quezon City', 'Fe Del Mundo Medical Center Mt. Grace Hospital', 'MSHTFI community center outreach'],
  supervisors: ['Dr. Grace M. Lopez', 'Dr. Sarah J. De Los Reyes-Bosselaar', 'Dr. Rowena Aguilar-Joven', 'Dr. Paolo Santos'],
  // counts of verified cases per category for the signed-in trainee; cases[] adds detail rows
  done: { acne: 8, derm: 7, fungal: 5, psor: 4, pig: 6, surg: 9, peel: 9, laser: 6, toxin: 3, filler: 2 },
  cases: [
    { id: 'c12', date: '2026-12-12', cat: 'laser', site: 0, sup: 3, code: 'MSH-26-1204', note: 'Q-switched Nd:YAG for melasma, session 3', status: 'pending' },
    { id: 'c11', date: '2026-12-12', cat: 'toxin', site: 0, sup: 3, code: 'MSH-26-1203', note: 'Glabellar lines, 20 units', status: 'pending' },
    { id: 'c10', date: '2026-12-10', cat: 'fungal', site: 1, sup: 1, code: 'FDM-26-0332', note: 'Tinea corporis, KOH positive', status: 'verified' },
    { id: 'c9', date: '2026-12-06', cat: 'peel', site: 0, sup: 0, code: 'MSH-26-1166', note: 'Salicylic acid 30% for comedonal acne', status: 'verified' },
    { id: 'c8', date: '2026-12-05', cat: 'surg', site: 2, sup: 2, code: 'OUT-26-0091', note: 'Electrocautery of plantar warts', status: 'returned', reason: 'Add the chart code from the outreach logbook.' },
    { id: 'c7', date: '2026-11-28', cat: 'acne', site: 0, sup: 0, code: 'MSH-26-1120', note: 'Moderate acne, started doxycycline and adapalene', status: 'verified' },
    { id: 'c6', date: '2026-11-28', cat: 'pig', site: 0, sup: 1, code: 'MSH-26-1118', note: 'Melasma, triple combination cream', status: 'verified' },
    { id: 'c5', date: '2026-11-21', cat: 'derm', site: 1, sup: 1, code: 'FDM-26-0301', note: 'Atopic dermatitis flare, topical steroid ladder', status: 'verified' }
  ],
  // faculty sees pending cases from several trainees
  queue: [
    { id: 'q1', trainee: 'Dr. Ana Reyes', date: '2026-12-12', cat: 'laser', code: 'MSH-26-1204', note: 'Q-switched Nd:YAG for melasma, session 3' },
    { id: 'q2', trainee: 'Dr. Ana Reyes', date: '2026-12-12', cat: 'toxin', code: 'MSH-26-1203', note: 'Glabellar lines, 20 units' },
    { id: 'q3', trainee: 'Dr. Miguel Cruz', date: '2026-12-11', cat: 'filler', code: 'MSH-26-1198', note: 'Hyaluronic acid filler, nasolabial folds' },
    { id: 'q4', trainee: 'Dr. Liza Tan', date: '2026-12-11', cat: 'peel', code: 'MSH-26-1195', note: 'Glycolic 35%, post-acne marks' },
    { id: 'q5', trainee: 'Dr. Jomar Villanueva', date: '2026-12-09', cat: 'laser', code: 'MSH-26-1180', note: 'Fractional CO2, acne scars, session 1' }
  ],
  classes: [
    { date: '2026-12-19', time: '9:00 AM to 12:00 PM', title: 'Pigmentary disorders and melasma', room: 'Lecture room', by: 'Dr. Sarah J. De Los Reyes-Bosselaar' },
    { date: '2026-12-19', time: '1:00 PM to 4:00 PM', title: 'Chemical peel workshop', room: 'Procedure room', by: 'Dr. Grace M. Lopez' },
    { date: '2027-01-09', time: '9:00 AM to 12:00 PM', title: 'Laser physics and safety', room: 'Lecture room', by: 'Dr. Paolo Santos' },
    { date: '2027-01-09', time: '1:00 PM to 4:00 PM', title: 'Laser hands-on: Nd:YAG and fractional CO2', room: 'Laser room', by: 'Dr. Paolo Santos' },
    { date: '2027-01-16', time: '9:00 AM to 12:00 PM', title: 'Superficial fungal infections and mycology lab', room: 'Lecture room', by: 'Dr. Rowena Aguilar-Joven' },
    { date: '2027-01-23', time: '9:00 AM to 4:00 PM', title: 'Botulinum toxin anatomy and injection workshop', room: 'Procedure room', by: 'Dr. Paolo Santos' }
  ],
  rotations: [
    { from: '2026-07-04', to: '2026-09-26', site: 'Medical Skin Health Clinic, Quezon City', focus: 'General dermatology clinic', state: 'done' },
    { from: '2026-10-03', to: '2026-12-26', site: 'Medical Skin Health Clinic, Quezon City', focus: 'Procedures and aesthetic clinic', state: 'now' },
    { from: '2027-01-04', to: '2027-03-27', site: 'Fe Del Mundo Medical Center Mt. Grace Hospital', focus: 'Hospital dermatology rotation', state: 'next' },
    { from: '2027-04-03', to: '2027-06-26', site: 'MSHTFI community center outreach', focus: 'Community skin clinics', state: 'next' }
  ],
  announcements: [
    { date: '2026-12-13', title: 'Pamaskong Handog on Dec 15', body: 'Trainees on outreach duty meet at the clinic at 7:00 AM. Wear the MSHTFI white coat.' },
    { date: '2026-12-08', title: 'No classes on Dec 26 and Jan 2', body: 'Classes resume on Saturday, January 9.' },
    { date: '2026-11-30', title: 'Hospital rotation orientation', body: 'Orientation for the Fe Del Mundo rotation is on January 4 at 8:00 AM.' }
  ],
  // admin view: whole batch progress (% of required cases verified)
  roster: [
    { name: 'Dr. Ana Reyes', pct: 59, pending: 2, rot: 'Clinic, procedures' },
    { name: 'Dr. Miguel Cruz', pct: 64, pending: 1, rot: 'Clinic, procedures' },
    { name: 'Dr. Liza Tan', pct: 71, pending: 1, rot: 'Clinic, procedures' },
    { name: 'Dr. Jomar Villanueva', pct: 48, pending: 1, rot: 'Clinic, procedures' },
    { name: 'Dr. Kristine Flores', pct: 55, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Ramon Bautista', pct: 39, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Patricia Garcia', pct: 67, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Leo Mendoza', pct: 52, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Carmela Ramos', pct: 61, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Noel Aquino', pct: 44, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Bea Castillo', pct: 58, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Arnel Dizon', pct: 50, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Joy Navarro', pct: 69, pending: 0, rot: 'Clinic, procedures' },
    { name: 'Dr. Mark Torres', pct: 46, pending: 0, rot: 'Clinic, procedures' }
  ]
};
