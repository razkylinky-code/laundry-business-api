const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");

test("MongoDB ObjectId should be valid", () => {
    const id = new mongoose.Types.ObjectId();

    assert.strictEqual(
        mongoose.Types.ObjectId.isValid(id),
        true
    );
});

test("Invalid MongoDB ID should be rejected", () => {
    assert.strictEqual(
        mongoose.Types.ObjectId.isValid("12345"),
        false
    );
});