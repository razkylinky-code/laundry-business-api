const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
});

module.exports = mongoose.model('User', userSchema);

// "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZDQ3MGRiYmUyYTA5Zjk2OWMyY2IzZCIsIm5hbWUiOiJBYmR1bHJhemFxIElzbWFpbCIsImVtYWlsIjoicmF6a3lsaW5reUBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjM0MDU4OCwiZXhwIjoxNzkyMzQ0MTg4fQ.V4Vb8-Yb4k4wMvfGlbFSsGmwCF1rnL7zvSBKGAD2fvA"