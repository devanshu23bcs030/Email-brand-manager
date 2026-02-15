import mongoose from "mongoose";


const TierSchema = new mongoose.Schema({
  price: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ''
  }
}, { _id: false });


const UserSchema = new mongoose.Schema({
    // --- Core User & Auth Fields (No changes needed here) ---
    googleId: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    picture: {
        type: String,
        required: true
    },
    accessToken: {
        type: String,
        required: true
    },
    refreshToken: {
        type: String,
        required: true
    },
    hasCompletedOnboarding: {
        type: Boolean,
        default: false,
    },
    creatorProfile: {
        managerName: {
            type: String,
            default: ''
        },
        brandIdentity: {
            type: String,
            default: ''
        },
        audienceDescription: {
            type: String,
            default: ''
        },
        forbiddenCategories: {
            type: [String],
            default: []
        },
        
        pricingTiers: {
          type: Map,
          of: TierSchema, // Specifies that every value in the map must match the TierSchema structure
          default: {}
        },
        
        absoluteMinimum: {
            type: Number,
            default: 0
        }
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", UserSchema);
export default User;