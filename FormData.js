import mongoose from "mongoose";

const formSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  // Add other form fields here (according to your form)
});

const FormData = mongoose.model("FormData", formSchema);

export default FormData;
