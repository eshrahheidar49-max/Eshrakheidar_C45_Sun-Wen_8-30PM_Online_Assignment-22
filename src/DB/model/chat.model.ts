import mongoose, { Types } from "mongoose";

export interface IMessage {
  content: string;
  createdBy: Types.ObjectId;
}

export interface IChat {
  // one vs one
  createdBy: Types.ObjectId;
  participants: Types.ObjectId[];
  messages: IMessage[];
  // one vs many
  group: boolean;
  roomId: string;
  groupImage?: { url: string; publicId: string };
}

const messageSchema = new mongoose.Schema<IMessage>(
  {
    content: {
      type: String,
      required: true,
    },
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const chatSchema = new mongoose.Schema<IChat>(
  {
    messages: [messageSchema],
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "User",
    },
    participants: [
      {
        type: Types.ObjectId,
        required: true,
        ref: "User",
      },
    ],
    roomId: String,
    group: {
      type: Boolean,
      default: false,
    },
    groupImage: {
      url: { type: String },
      publicId: { type: String },
    },
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const chatModel =
  mongoose.models.Chat || mongoose.model<IChat>("Chat", chatSchema);
export default chatModel;