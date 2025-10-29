import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    ownerName: { type: String, required: true },
    propertyId: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    area: { type: String, required: true },
    price: { type: Number, required: true },
    documents: [
      {
        name: String,
        dataUrl: String, // base64 or link to uploaded doc
      },
    ],
  },
  { timestamps: true }
);

const Property = mongoose.model("Property", propertySchema);

export default Property;
