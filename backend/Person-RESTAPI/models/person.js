const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const personSchema = new mongoose.Schema({
    name: String,
    email: {
        type: String,
        unique: true
    },
    password: String,
    tokens: [{
        token: String
    }]
})


// 🔑 TOKEN
personSchema.methods.generateAuthToken = async function () {
    const user = this

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET)

    user.tokens = user.tokens.concat({ token })
    await user.save()

    return token
}


// 🔐 LOGIN
personSchema.statics.findByCredentials = async (email, password) => {
    const user = await Person.findOne({ email })

    if (!user) throw new Error("User not found")

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) throw new Error("Wrong password")

    return user
}


// 🔒 HASH PASSWORD
personSchema.pre('save', async function (next) {
    const user = this

    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8)
    }

    next()
})

const Person = mongoose.model('Person', personSchema)

module.exports = Person