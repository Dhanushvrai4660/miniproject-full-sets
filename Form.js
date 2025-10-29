import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  name: String,
  fileName: String,
  fileContent: String, // base64 data URL of the uploaded file
});

const formSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true },
    acquisitionType: { type: String, required: true },
    surveyNumber: { type: String, required: true },
    khataNumber: { type: String, required: true },
    owner: { type: String, required: true },
    aadhaar: { type: String, required: true },
    pan: { type: String, required: true },
    location: { type: String, required: true },

    // Documents uploaded with the property
    documents: [documentSchema],
  },
  { timestamps: true }
);

const Form = mongoose.model("Form", formSchema);

export default Form;
