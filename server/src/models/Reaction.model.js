import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const ReactionSchema = new Schema(
  {
    messageId: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    emoji: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// A user can have only one reaction per message.
ReactionSchema.index({ messageId: 1, userId: 1 }, { unique: true });

ReactionSchema.plugin(mongooseAggregatePaginate);

export const Reaction = mongoose.model("Reaction", ReactionSchema);
