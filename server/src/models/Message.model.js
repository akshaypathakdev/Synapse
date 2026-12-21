import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const AttachmentSchema = new Schema(
  {
    fileId: {
      type: String,
      required: true,
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    fileType: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },

    storageKey: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const MessageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },

    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      default: "",
    },

    attachments: {
      type: [AttachmentSchema],
      default: [],
    },

    replyTo: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },

    editedAt: {
      type: Date,
      default: null,
    },

    // Timestamp when the recipient acknowledged receiving the message
    deliveredAt: {
      type: Date,
      default: null,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// A message must contain text, an attachment, or both.
MessageSchema.pre("validate", function () {
  if (!this.content?.trim() && this.attachments.length === 0) {
    this.invalidate(
      "content",
      "A message must contain text or at least one attachment."
    );
  }
});

MessageSchema.plugin(mongooseAggregatePaginate);

export const Message = mongoose.model("Message", MessageSchema);
