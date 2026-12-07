import mongoose from 'mongoose';
import ConnectionRequest from '../models/ConnectionRequest.js';
import Message from '../models/Message.js';
import { areUsersConnected, getChatRoomName } from '../utils/connectionGuard.js';
import { getStudentBundlesByUserIds } from '../utils/studentRecords.js';

/**
 * @desc    List accepted learning partners eligible for chat along with last message
 * @route   GET /api/chat/conversations
 * @access  Private
 */
export const getConversations = async (req, res, next) => {
  try {
    const myId = String(req.user._id);

    const acceptedConnections = await ConnectionRequest.find({
      status: 'accepted',
      $or: [{ sender: myId }, { receiver: myId }]
    }).sort({ updatedAt: -1 });

    const partnerIds = [
      ...new Set(
        acceptedConnections.map((conn) =>
          String(conn.sender) === myId
            ? String(conn.receiver)
            : String(conn.sender)
        )
      )
    ];

    if (partnerIds.length === 0) {
      return res.status(200).json({
        success: true,
        conversations: []
      });
    }

    const partnerObjectIds = partnerIds.map((id) => new mongoose.Types.ObjectId(id));

    const [bundles, recentMessages] = await Promise.all([
      getStudentBundlesByUserIds(partnerIds),
      Message.find({
        $or: [
          { sender: req.user._id, receiver: { $in: partnerObjectIds } },
          { sender: { $in: partnerObjectIds }, receiver: req.user._id }
        ]
      }).sort({ createdAt: -1 })
    ]);

    const latestByPartner = new Map();
    for (const msg of recentMessages) {
      const partnerKey =
        String(msg.sender) === myId ? String(msg.receiver) : String(msg.sender);
      if (!latestByPartner.has(partnerKey)) {
        latestByPartner.set(partnerKey, msg.toJSON());
      }
    }

    const conversations = partnerIds.map((partnerId) => {
      const bundle = bundles.get(partnerId) || {
        profile: null,
        skills: null,
        availability: null
      };
      const lastMessage = latestByPartner.get(partnerId) || null;

      return {
        partnerId,
        profile: bundle.profile,
        skills: bundle.skills,
        availability: bundle.availability,
        lastMessage
      };
    });

    conversations.sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return timeB - timeA;
    });

    return res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Fetch chat message history with an accepted learning partner
 * @route   GET /api/chat/messages/:partnerId
 * @access  Private (Accepted connections only)
 */
export const getMessagesWithPartner = async (req, res, next) => {
  try {
    const myId = req.user._id;
    const { partnerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(partnerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid partner ID.'
      });
    }

    const connected = await areUsersConnected(myId, partnerId);
    if (!connected) {
      return res.status(403).json({
        success: false,
        message:
          'Chat is locked. Both students must have an accepted connection before messaging.'
      });
    }

    const [messages, bundles] = await Promise.all([
      Message.find({
        $or: [
          { sender: myId, receiver: partnerId },
          { sender: partnerId, receiver: myId }
        ]
      }).sort({ createdAt: 1 }),
      getStudentBundlesByUserIds([partnerId])
    ]);

    const partnerBundle = bundles.get(String(partnerId)) || {
      profile: null,
      skills: null,
      availability: null
    };

    return res.status(200).json({
      success: true,
      partner: {
        userId: String(partnerId),
        profile: partnerBundle.profile,
        skills: partnerBundle.skills,
        availability: partnerBundle.availability
      },
      messages: messages.map((m) => m.toJSON())
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Send a message to an accepted learning partner via REST
 * @route   POST /api/chat/messages/:partnerId
 * @access  Private (Accepted connections only)
 */
export const sendMessageToPartner = async (req, res, next) => {
  try {
    const myId = req.user._id;
    const { partnerId } = req.params;
    const content =
      typeof req.body.content === 'string' ? req.body.content.trim() : '';

    if (!mongoose.Types.ObjectId.isValid(partnerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid partner ID.'
      });
    }

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Message content cannot be empty.'
      });
    }

    const connected = await areUsersConnected(myId, partnerId);
    if (!connected) {
      return res.status(403).json({
        success: false,
        message:
          'Chat is locked. You can only message students who accepted your connection request.'
      });
    }

    const message = await Message.create({
      sender: myId,
      receiver: partnerId,
      content
    });

    const payload = message.toJSON();
    const io = req.app.get('io');
    if (io) {
      const roomName = getChatRoomName(myId, partnerId);
      io.to(roomName).emit('receive_message', payload);
      io.to(`user:${String(partnerId)}`).emit('conversation_updated', payload);
      io.to(`user:${String(myId)}`).emit('conversation_updated', payload);
    }

    return res.status(201).json({
      success: true,
      message: payload
    });
  } catch (error) {
    return next(error);
  }
};
