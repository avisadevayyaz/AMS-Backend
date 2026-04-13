import mongoose from "mongoose";

const HolidaySchema = new mongoose.Schema({
    name: {
        required: true,
        maxlength: 100,
        type: String,
        trim: true,
    },
    
    dates: [{ type: Date, required: true, unique: true }],
    type: {
        type: String,
        enum: {
            values: ['national', 'company', 'religious', 'other'],
            message: 'Invalid holiday type'
        },
        default: 'national',
        required: true,
    },
    description: {
        maxlength: 500,
        type: String,
        trim: true,
    },
    status: {
        type: String,
        enum: {
            values: ['active', 'inactive'],
            message: 'Invalid status'
        },
        default: 'active',
        required: true,
    },
   

}, {

});




const Holiday = mongoose.model("Holiday", HolidaySchema);

export default Holiday;