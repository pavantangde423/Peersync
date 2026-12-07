import mongoose from 'mongoose';
import ConnectionRequest from '../models/ConnectionRequest.js';
import User from '../models/User.js';
import { getStudentBundlesByUserIds } from '../utils/studentRecords.js';

/**
 * @desc    Send a connection request to another student (prevents duplicates)
 * @route   POST /api/connections/request
 * @access  Private
 */
export const sendConnectionRequest = async (req, res, next) => {
  try {
    const senderId = req.user._id;
    const receiverId =
      typeof req.body.receiverId === 'string' ? req.body.receiverId.trim() : '';
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';

    if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid target student ID is required.'
      });
    }

    if (String(senderId) === receiverId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a connection request to yourself.'
      });
    }

    const receiverUser = await User.findById(receiverId).select('_id name');
    if (!receiverUser) {
      return res.status(404).json({
        success: false,
        message: 'Target student account not found.'
      });
    }

    const existingRequests = await ConnectionRequest.find({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
    });

    const accepted = existingRequests.find((r) => r.status === 'accepted');
    if (accepted) {
      return res.status(409).json({
        success: false,
        message: 'You are already connected with this learning partner.'
      });
    }

    const pending = existingRequests.find((r) => r.status === 'pending');
    if (pending) {
      const msg =
        String(pending.sender) === String(senderId)
          ? 'You already have a pending connection request to this student.'
          : 'This student already sent you a request. Check your incoming requests.';
      return res.status(409).json({ success: false, message: msg });
    }

    // Reuse previously rejected outgoing record if present to respect unique (sender, receiver) index
    const ownRejected = existingRequests.find(
      (r) => String(r.sender) === String(senderId) && r.status === 'rejected'
    );

    let connectionRequest;
    if (ownRejected) {
      ownRejected.status = 'pending';
      ownRejected.note = note;
      connectionRequest = await ownRejected.save();
    } else {
      connectionRequest = await ConnectionRequest.create({
        sender: senderId,
        receiver: receiverId,
        status: 'pending',
        note
      });
    }

    return res.status(201).json({
      success: true,
      message: `Connection request sent to ${receiverUser.name}.`,
      request: connectionRequest.toJSON()
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Accept or reject an incoming pending connection request
 * @route   PATCH /api/connections/:id/respond
 * @access  Private
 */
export const respondToConnectionRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const action =
      typeof req.body.action === 'string'
        ? req.body.action.trim().toLowerCase()
        : '';

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid connection request ID.'
      });
    }

    if (action !== 'accept' && action !== 'reject') {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "accept" or "reject".'
      });
    }

    const request = await ConnectionRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found.'
      });
    }

    if (String(request.receiver) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can respond to this connection request.'
      });
    }

    if (request.status !== 'pending') {
      return res.status(409).json({
        success: false,
        message: `This request has already been ${request.status}.`
      });
    }

    request.status = action === 'accept' ? 'accepted' : 'rejected';
    await request.save();

    return res.status(200).json({
      success: true,
      message:
        action === 'accept'
          ? 'Connection request accepted! You are now learning partners.'
          : 'Connection request declined.',
      request: request.toJSON()
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    List incoming requests, sent requests, and accepted learning partners
 * @route   GET /api/connections
 * @access  Private
 */
export const getMyConnections = async (req, res, next) => {
  try {
    const myId = String(req.user._id);

    const requests = await ConnectionRequest.find({
      $or: [{ sender: myId }, { receiver: myId }],
      status: { $in: ['pending', 'accepted'] }
    }).sort({ updatedAt: -1 });

    const peerIds = [
      ...new Set(
        requests.map((r) =>
          String(r.sender) === myId ? String(r.receiver) : String(r.sender)
        )
      )
    ];

    const peerBundles = await getStudentBundlesByUserIds(peerIds);

    const incoming = [];
    const sent = [];
    const partners = [];

    for (const reqDoc of requests) {
      const isSender = String(reqDoc.sender) === myId;
      const peerId = isSender ? String(reqDoc.receiver) : String(reqDoc.sender);
      const bundle = peerBundles.get(peerId) || {
        profile: null,
        skills: null,
        availability: null
      };

      const item = {
        id: String(reqDoc._id),
        status: reqDoc.status,
        note: reqDoc.note || '',
        createdAt: reqDoc.createdAt,
        updatedAt: reqDoc.updatedAt,
        peer: {
          userId: peerId,
          profile: bundle.profile,
          skills: bundle.skills,
          availability: bundle.availability
        }
      };

      if (reqDoc.status === 'accepted') {
        partners.push(item);
      } else if (isSender) {
        sent.push(item);
      } else {
        incoming.push(item);
      }
    }

    return res.status(200).json({
      success: true,
      incoming,
      sent,
      partners
    });
  } catch (error) {
    return next(error);
  }
};
