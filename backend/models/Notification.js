import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    userId: {
        type: Number, // linking to PostgreSQL user ID
        required: true,
        index: true
    },
    type: {
        type: String,
        enum: ['achievement', 'accuracy_improved', 'new_quiz', 'system'],
        default: 'system'
    },
    message: {
        type: String,
        required: true
    },
    read: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
