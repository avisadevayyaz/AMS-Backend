import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
    name: {
        required: true,
        maxlength: 100,
        type: String,
        unique: true,
        trim: true,
    },
    description: {
        maxlength: 500,
        type: String,
        trim: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    status: {
        type: String,
        enum: {
            values: ['active', 'inactive'],
            message: 'Invalid status',
        },
        default: 'active',
        required: true,
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
}, {
    timestamps: true,
});

departmentSchema.index({ name: 1, status: 1, createdBy: 1, manager: 1 });

const Department = mongoose.model('Department', departmentSchema);

export default Department;
