import assert from 'node:assert/strict';
import { answerFollowUp } from './followup.js';
import { parseJourneyInput } from './parser.js';
import { findRoutes } from './routerEngine.js';

async function runTests() {
  console.log('Running NammaRoute backend tests...');

  // Test 1: Core hackathon prompt
  const t1 = await parseJourneyInput({
    transcript: 'Sathyamangalam la irundhu BIT ku 9 AM kulla poganum.',
    language: 'tanglish',
  });
  assert.equal(t1.origin?.id, 'sathyamangalam');
  assert.equal(t1.destination?.id, 'bit');
  assert.equal(t1.arrivalTime, 'Before 9:00 AM');
  assert.equal(t1.needsClarification, false);

  // Test 2: Short alias "Sathy la irundhu BIT ku poganum."
  const t2 = await parseJourneyInput({
    transcript: 'Sathy la irundhu BIT ku poganum.',
    language: 'tanglish',
  });
  assert.equal(t2.origin?.id, 'sathyamangalam');
  assert.equal(t2.destination?.id, 'bit');
  assert.equal(t2.needsClarification, false);

  // Test 3: "I need to reach the hospital before 10 AM." -> Ambiguous hospital + missing origin
  const t3 = await parseJourneyInput({
    transcript: 'I need to reach the hospital before 10 AM.',
    language: 'en',
  });
  assert.equal(t3.arrivalTime, 'Before 10:00 AM');
  assert.equal(t3.needsClarification, true);
  assert.equal(t3.clarificationReason, 'ambiguous_destination');
  assert.ok(t3.destinationCandidates.some((c) => c.id === 'sathy_gh'));
  assert.ok(t3.destinationCandidates.some((c) => c.id === 'erode_gh'));

  // Test 4: "நான் சத்தியமங்கலத்திலிருந்து கல்லூரிக்கு போகணும்." -> Origin Sathyamangalam, ambiguous college
  const t4 = await parseJourneyInput({
    transcript: 'நான் சத்தியமங்கலத்திலிருந்து கல்லூரிக்கு போகணும்.',
    language: 'ta',
  });
  assert.equal(t4.origin?.id, 'sathyamangalam');
  assert.equal(t4.needsClarification, true);
  assert.equal(t4.clarificationReason, 'ambiguous_destination');
  assert.ok(t4.destinationCandidates.some((c) => c.id === 'bit'));
  assert.ok(t4.destinationCandidates.some((c) => c.id === 'gobi_college'));

  // Test 5: Unclear destination requiring clarification
  const t5 = await parseJourneyInput({
    transcript: 'Bus stand ku poganum somewhere nearby',
    language: 'tanglish',
  });
  assert.equal(t5.needsClarification, true);

  // Test 6: Route recommendation Sathy -> BIT
  const routes = findRoutes({
    originId: 'sathyamangalam',
    destinationId: 'bit',
    arrivalMinutesFromMidnight: 9 * 60,
    language: 'tanglish',
  });
  assert.ok(routes.length >= 1);
  assert.equal(routes[0].isDemoData, true);
  assert.ok(routes[0].startingBusStop.includes('Sathyamangalam'));
  assert.ok(routes[0].alightingStop.includes('BIT Gate'));

  // Test 7: Follow-up questions
  const f1 = answerFollowUp({
    question: 'How long will it take?',
    language: 'en',
    route: routes[0],
  });
  assert.ok(f1.answer.includes('20'));

  const f2 = answerFollowUp({
    question: 'Bus miss aana enna panradhu?',
    language: 'tanglish',
    route: routes[0],
  });
  assert.ok(f2.answer.toLowerCase().includes('bannari') || f2.answer.toLowerCase().includes('14a'));

  const f3 = answerFollowUp({
    question: 'Tamil la sollunga.',
    language: 'en',
    route: routes[0],
  });
  assert.equal(f3.language, 'ta');
  assert.equal(f3.switchedLanguage, true);
  assert.ok(f3.answer.includes('சத்தியமங்கலம்'));

  const f4 = answerFollowUp({
    question: 'Where should I get down?',
    language: 'en',
    route: routes[0],
  });
  assert.ok(f4.answer.includes('BIT Gate'));

  console.log('All 7 backend test suites passed!');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
