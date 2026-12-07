import Availability from '../models/Availability.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import Profile from '../models/Profile.js';
import Skill from '../models/Skill.js';
import { calculateCompatibility } from '../services/matchingService.js';
import { getStudentBundlesByUserIds } from '../utils/studentRecords.js';

/**
 * Derive directional connection status between signed-in user and a peer.
 */
const resolveConnectionState = (myUserId, peerUserId, requests) => {
  const me = String(myUserId);
  const peer = String(peerUserId);

  const matchingReqs = requests.filter(
    (r) =>
      (String(r.sender) === me && String(r.receiver) === peer) ||
      (String(r.sender) === peer && String(r.receiver) === me)
  );

  if (matchingReqs.length === 0) {
    return { status: 'none', requestId: null };
  }

  const accepted = matchingReqs.find((r) => r.status === 'accepted');
  if (accepted) {
    return { status: 'accepted', requestId: String(accepted._id) };
  }

  const pending = matchingReqs.find((r) => r.status === 'pending');
  if (pending) {
    return {
      status: String(pending.sender) === me ? 'sent_pending' : 'received_pending',
      requestId: String(pending._id)
    };
  }

  const latestRejected = matchingReqs[0];
  return { status: 'rejected', requestId: String(latestRejected._id) };
};

/**
 * @desc    Browse other student profiles ranked by real database compatibility scores
 * @route   GET /api/matches
 * @access  Private
 */
export const getMatches = async (req, res, next) => {
  try {
    const myUserId = req.user._id;

    const [myProfile, mySkills, myAvailability, otherProfiles, myRequests] =
      await Promise.all([
        Profile.findOne({ user: myUserId }),
        Skill.findOne({ user: myUserId }),
        Availability.findOne({ user: myUserId }),
        Profile.find({ user: { $ne: myUserId } }).sort({ updatedAt: -1 }),
        ConnectionRequest.find({
          $or: [{ sender: myUserId }, { receiver: myUserId }]
        }).sort({ updatedAt: -1 })
      ]);

    const peerUserIds = otherProfiles.map((p) => p.user);
    const peerBundles = await getStudentBundlesByUserIds(peerUserIds);

    const isCurrentStudentComplete = Boolean(
      myProfile && mySkills && myAvailability
    );
    const currentBundle = {
      profile: myProfile,
      skills: mySkills,
      availability: myAvailability
    };

    const peers = otherProfiles.map((otherProfile) => {
      const peerId = String(otherProfile.user);
      const bundle = peerBundles.get(peerId) || {
        profile: null,
        skills: null,
        availability: null
      };

      const compatibility = isCurrentStudentComplete
        ? calculateCompatibility(currentBundle, {
            profile: otherProfile,
            skills: bundle.skills,
            availability: bundle.availability
          })
        : null;

      const connection = resolveConnectionState(myUserId, peerId, myRequests);

      return {
        userId: peerId,
        profile: bundle.profile,
        skills: bundle.skills,
        availability: bundle.availability,
        compatibility,
        connection
      };
    });

    peers.sort((a, b) => {
      const scoreA = a.compatibility?.totalScore ?? -1;
      const scoreB = b.compatibility?.totalScore ?? -1;
      if (scoreB !== scoreA) return scoreB - scoreA;

      const recipA = a.compatibility?.isReciprocal ? 1 : 0;
      const recipB = b.compatibility?.isReciprocal ? 1 : 0;
      if (recipB !== recipA) return recipB - recipA;

      return (a.profile?.name || '').localeCompare(b.profile?.name || '');
    });

    return res.status(200).json({
      success: true,
      currentStudentComplete: isCurrentStudentComplete,
      count: peers.length,
      peers
    });
  } catch (error) {
    return next(error);
  }
};
