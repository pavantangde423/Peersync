/**
 * Deterministic, database-driven reciprocal peer compatibility calculator.
 * Weights:
 * - Mutual skill compatibility: 50%
 * - Availability overlap: 25%
 * - Learning goal compatibility: 15%
 * - Common subjects: 10%
 */

const normalizeList = (items = []) => {
  const map = new Map();
  for (const item of items) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!map.has(key)) {
      map.set(key, trimmed);
    }
  }
  return map;
};

const intersectLists = (listA = [], listB = []) => {
  const mapA = normalizeList(listA);
  const mapB = normalizeList(listB);
  const matches = [];

  for (const [key, label] of mapA.entries()) {
    if (mapB.has(key)) {
      matches.push(label);
    }
  }
  return matches;
};

const scoreMutualSkills = (mySkills, peerSkills, peerName) => {
  if (!mySkills || !peerSkills) {
    return { score: 0, reasons: [], myTeachMatches: [], peerTeachMatches: [] };
  }

  const myTeach = mySkills.teachSubjects || [];
  const myHelp = mySkills.helpSubjects || [];
  const peerTeach = peerSkills.teachSubjects || [];
  const peerHelp = peerSkills.helpSubjects || [];

  // Forward: what I can teach that peer needs help with
  const myTeachMatches = intersectLists(myTeach, peerHelp);
  // Reverse: what peer can teach that I need help with
  const peerTeachMatches = intersectLists(peerTeach, myHelp);

  const forwardRatio = myTeachMatches.length / Math.max(1, peerHelp.length);
  const reverseRatio = peerTeachMatches.length / Math.max(1, myHelp.length);

  let score = 0;
  if (myTeachMatches.length > 0 && peerTeachMatches.length > 0) {
    score = Math.round(25 * Math.min(1, forwardRatio) + 25 * Math.min(1, reverseRatio));
  } else if (myTeachMatches.length > 0 || peerTeachMatches.length > 0) {
    score = Math.round(18 * Math.min(1, forwardRatio + reverseRatio));
  }

  const reasons = [];
  if (myTeachMatches.length > 0) {
    reasons.push(`You can teach ${myTeachMatches.join(', ')} (${peerName} needs help)`);
  }
  if (peerTeachMatches.length > 0) {
    reasons.push(`${peerName} can teach ${peerTeachMatches.join(', ')} (you need help)`);
  }

  return {
    score: Math.min(50, score),
    reasons,
    myTeachMatches,
    peerTeachMatches
  };
};

const scoreAvailability = (myAvail, peerAvail) => {
  if (!myAvail || !peerAvail) {
    return { score: 0, reasons: [], sharedDays: [], sharedSlots: [] };
  }

  const sharedDays = intersectLists(myAvail.preferredDays, peerAvail.preferredDays);
  const sharedSlots = intersectLists(myAvail.timeSlots, peerAvail.timeSlots);

  const dayRatio = sharedDays.length / Math.max(1, (myAvail.preferredDays || []).length);
  const slotRatio = sharedSlots.length / Math.max(1, (myAvail.timeSlots || []).length);

  let modePoints = 0;
  let modeReason = '';
  if (myAvail.studyMode && peerAvail.studyMode) {
    if (myAvail.studyMode === peerAvail.studyMode) {
      modePoints = 5;
      modeReason = `Both prefer ${peerAvail.studyMode} study`;
    } else if (myAvail.studyMode === 'Both' || peerAvail.studyMode === 'Both') {
      modePoints = 4;
      modeReason = `Compatible study modes (${myAvail.studyMode} & ${peerAvail.studyMode})`;
    }
  }

  const score = Math.min(25, Math.round(10 * Math.min(1, dayRatio) + 10 * Math.min(1, slotRatio) + modePoints));
  const reasons = [];

  if (sharedDays.length > 0 && sharedSlots.length > 0) {
    reasons.push(`Overlapping schedule on ${sharedDays.join(', ')} (${sharedSlots.join(', ')})`);
  } else if (sharedDays.length > 0) {
    reasons.push(`Shared study days: ${sharedDays.join(', ')}`);
  } else if (sharedSlots.length > 0) {
    reasons.push(`Shared time slots: ${sharedSlots.join(', ')}`);
  }

  if (modeReason) {
    reasons.push(modeReason);
  }

  return { score, reasons, sharedDays, sharedSlots };
};

const scoreLearningGoals = (myProfile, peerProfile) => {
  if (!myProfile || !peerProfile) {
    return { score: 0, reasons: [], sharedGoals: [] };
  }

  const myGoals = myProfile.learningGoals || [];
  const peerGoals = peerProfile.learningGoals || [];
  const sharedGoals = intersectLists(myGoals, peerGoals);

  const denom = Math.max(1, Math.min(myGoals.length, peerGoals.length));
  const score = Math.min(15, Math.round(15 * (sharedGoals.length / denom)));
  const reasons =
    sharedGoals.length > 0 ? [`Aligned learning goals: ${sharedGoals.join(', ')}`] : [];

  return { score, reasons, sharedGoals };
};

const scoreCommonSubjects = (mySkills, peerSkills) => {
  if (!mySkills || !peerSkills) {
    return { score: 0, reasons: [], commonSubjects: [] };
  }

  const myAll = [
    ...(mySkills.teachSubjects || []),
    ...(mySkills.strongSubjects || []),
    ...(mySkills.helpSubjects || [])
  ];
  const peerAll = [
    ...(peerSkills.teachSubjects || []),
    ...(peerSkills.strongSubjects || []),
    ...(peerSkills.helpSubjects || [])
  ];

  const commonSubjects = intersectLists(myAll, peerAll);
  const myUniqueCount = normalizeList(myAll).size;
  const peerUniqueCount = normalizeList(peerAll).size;
  const denom = Math.max(1, Math.min(myUniqueCount, peerUniqueCount));
  const score = Math.min(10, Math.round(10 * (commonSubjects.length / denom)));

  const reasons =
    commonSubjects.length > 0 ? [`Common subjects: ${commonSubjects.join(', ')}`] : [];

  return { score, reasons, commonSubjects };
};

/**
 * Compute full compatibility breakdown between the signed-in student and a candidate peer.
 */
export const calculateCompatibility = (currentStudent, candidateStudent) => {
  const peerName = candidateStudent.profile?.name || 'This student';

  const skillResult = scoreMutualSkills(
    currentStudent.skills,
    candidateStudent.skills,
    peerName
  );
  const availabilityResult = scoreAvailability(
    currentStudent.availability,
    candidateStudent.availability
  );
  const goalResult = scoreLearningGoals(
    currentStudent.profile,
    candidateStudent.profile
  );
  const subjectResult = scoreCommonSubjects(
    currentStudent.skills,
    candidateStudent.skills
  );

  const totalScore = Math.min(
    100,
    skillResult.score +
      availabilityResult.score +
      goalResult.score +
      subjectResult.score
  );

  const reasons = [
    ...skillResult.reasons,
    ...availabilityResult.reasons,
    ...goalResult.reasons,
    ...subjectResult.reasons
  ];

  return {
    totalScore,
    isReciprocal:
      skillResult.myTeachMatches.length > 0 &&
      skillResult.peerTeachMatches.length > 0,
    breakdown: {
      mutualSkillScore: skillResult.score,
      availabilityScore: availabilityResult.score,
      learningGoalScore: goalResult.score,
      commonSubjectsScore: subjectResult.score
    },
    reasons,
    highlights: {
      youCanTeach: skillResult.myTeachMatches,
      peerCanTeach: skillResult.peerTeachMatches,
      sharedDays: availabilityResult.sharedDays,
      sharedSlots: availabilityResult.sharedSlots,
      sharedGoals: goalResult.sharedGoals,
      commonSubjects: subjectResult.commonSubjects
    }
  };
};
