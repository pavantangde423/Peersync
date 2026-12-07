import mongoose from 'mongoose';
import ConnectionRequest from '../models/ConnectionRequest.js';

/**
 * Deterministic Socket.IO room identifier for a pair of student user IDs.
 */
export const getChatRoomName = (userAId, userBId) => {
  const [first, second] = [String(userAId), String(userBId)].sort();
  return `chat:${first}:${second}`;
};

/**
 * Verify that two students have an ACCEPTED connection request in MongoDB.
 * Pending, rejected, or non-existent requests return false.
 */
export const areUsersConnected = async (userAId, userBId) => {
  if (
    !mongoose.Types.ObjectId.isValid(userAId) ||
    !mongoose.Types.ObjectId.isValid(userBId)
  ) {
    return false;
  }

  if (String(userAId) === String(userBId)) {
    return false;
  }

  const acceptedConnection = await ConnectionRequest.exists({
    status: 'accepted',
    $or: [
      { sender: userAId, receiver: userBId },
      { sender: userBId, receiver: userAId }
    ]
  });

  return Boolean(acceptedConnection);
};
