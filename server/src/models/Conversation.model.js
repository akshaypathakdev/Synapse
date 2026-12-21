import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const ConversationSchema = new Schema(
  {
    participants: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      required: true,
      validate: {
        validator: (participants) => participants.length === 2,
        message: "A private conversation must have exactly 2 participants.",
      },
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    deletedFor: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },

    conversationKey: {
      //uniquely identifies a conversation to avoid duplicacy
      type: String,
      required: true,
      unique: true,
    },
    
    readStatus: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        lastReadMessageId: {
          type: Schema.Types.ObjectId,
          ref: "Message",
          default: null,
        },

        lastReadAt: {
          type: Date,
          default: null,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

ConversationSchema.plugin(mongooseAggregatePaginate);
export const Conversation = mongoose.model("Conversation", ConversationSchema);
