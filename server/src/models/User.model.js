import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { ENV } from "../config/env.config.js";

const UserSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationTokenHash: {
      type: String,
      default: null,
    },

    emailVerificationTokenExpires: {
      type: Date,
      default: null,
    },

    sessionVersion: {
      type: Number,
      default: 0,
    },

    forgotPasswordToken: {
      type: String,
      default: null,
    },

    forgotPasswordTokenExpires: {
      type: Date,
      default: null,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    avatar: {
      type: String, //Cloudinary URL
      default: null,
    },

    password: {
      type: String,
      required: [true, "Password is required!"],
    },

    refreshToken: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

UserSchema.methods.generateAccessToken = function () {
  const accessToken = jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
      fullName: this.fullName,
      sessionVersion: this.sessionVersion,
    },
    ENV.JWT_ACCESS_SECRET,
    {
      expiresIn: ENV.JWT_ACCESS_EXPIRY,
    }
  );

  return accessToken;
};

UserSchema.methods.generateRefreshToken = function (rememberMe) {
  const refreshToken = jwt.sign(
    {
      _id: this._id,
      rememberMe,
      sessionVersion: this.sessionVersion,
    },
    ENV.JWT_REFRESH_SECRET,
    {
      expiresIn: rememberMe
        ? ENV.JWT_REFRESH_LONG_EXPIRY
        : ENV.JWT_REFRESH_SHORT_EXPIRY,
    }
  );

  return refreshToken;
};

UserSchema.plugin(mongooseAggregatePaginate);

export const User = mongoose.model("User", UserSchema);
