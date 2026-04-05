const express = require('express')
const ROUTE = express.Router()

const jwt = require('jsonwebtoken')
const Person = require('../model/person')


// 🔐 AUTH
const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '')

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await Person.findOne({
            _id: decoded._id,
            "tokens.token": token
        })

        if (!user) throw new Error()

        req.user = user
        req.token = token

        next()

    } catch (err) {
        res.status(401).send({ error: "Please authenticate" })
    }
}


// ✅ REGISTER
ROUTE.post('/person/register', async (req, res) => {
    try {
        const user = new Person(req.body)

        await user.save()

        // 🔥 FORCE CHECK
        const allUsers = await Person.find()

        res.send({
            message: "User saved",
            savedUser: user,
            allUsersNow: allUsers   // 👈 THIS WILL PROVE DB
        })

    } catch (err) {
        res.send(err)
    }
})


// ✅ LOGIN
ROUTE.post('/person/login', async (req, res) => {
    try {
        const user = await Person.findByCredentials(
            req.body.email,
            req.body.password
        )

        const token = await user.generateAuthToken()

        res.send({ user, token })

    } catch (err) {
        res.status(400).send({ error: err.message })
    }
})


// 📋 LIST USERS
ROUTE.get('/person/list', async (req, res) => {
    try {
        const users = await Person.find()

        console.log("📋 USERS FROM DB:", users)  // DEBUG

        res.send(users)

    } catch (err) {
        res.send(err)
    }
})


// 🔍 GET BY ID
ROUTE.get('/person/:id', async (req, res) => {
    try {
        const user = await Person.findById(req.params.id)

        if (!user) {
            return res.status(404).send({ message: "User not found" })
        }

        res.send(user)

    } catch (err) {
        res.send(err)
    }
})


// 👤 PROFILE
ROUTE.get('/person/profile', auth, (req, res) => {
    res.send(req.user)
})


// ✏️ UPDATE PROFILE
ROUTE.put('/person/updateProfile', auth, async (req, res) => {
    try {
        const updates = Object.keys(req.body)

        updates.forEach((key) => {
            req.user[key] = req.body[key]
        })

        await req.user.save()

        res.send(req.user)

    } catch (err) {
        res.send(err)
    }
})


// ❌ DELETE PROFILE
ROUTE.delete('/person/deleteProfile', auth, async (req, res) => {
    try {
        await req.user.deleteOne()

        res.send({ message: "Account deleted successfully" })

    } catch (err) {
        res.send(err)
    }
})


// 🚪 LOGOUT
ROUTE.post('/person/logout', auth, async (req, res) => {
    try {
        req.user.tokens = req.user.tokens.filter(t => t.token !== req.token)

        await req.user.save()

        res.send({ message: "Logged out" })

    } catch (err) {
        res.send(err)
    }
})


// 🚪🚪 LOGOUT ALL
ROUTE.post('/person/logoutAll', auth, async (req, res) => {
    try {
        req.user.tokens = []

        await req.user.save()

        res.send({ message: "Logged out from all devices" })

    } catch (err) {
        res.send(err)
    }
})

module.exports = ROUTE