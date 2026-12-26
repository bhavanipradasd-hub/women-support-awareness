
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 5000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors({
    origin: [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// =====================================
// USER SCHEMA
// =====================================

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }
});

const User = mongoose.model("User", userSchema);

// =====================================
// RESOURCE SCHEMA
// =====================================

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ["Rights", "Scheme", "Helpline", "Organization"]
    },
    description: {
        type: String,
        required: true,
        minlength: 20
    },
    contactNumber: {
        type: String,
        trim: true
    },
    websiteLink: {
        type: String,
        trim: true,
        validate: {
            validator: function(value) {
                if (!value) return true;

                try {
                    const url = new URL(value);
                    return ["http:", "https:"].includes(url.protocol);
                } catch {
                    return false;
                }
            },
            message: "Invalid website URL"
        }
    },
    dateAdded: {
        type: Date,
        default: Date.now
    }
});

const Resource = mongoose.model(
    "Resource",
    resourceSchema,
    "addresources"
);

// =====================================
// ERROR HANDLER
// =====================================

function handleError(error, res) {
    console.error(error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: Object.values(error.errors)
                .map(item => item.message)
                .join(", ")
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    if (error.name === "CastError") {
        return res.status(404).json({
            message: "Resource not found"
        });
    }

    return res.status(500).json({
        message: "Server error"
    });
}

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
    res.send(
        "Women Support and Awareness Portal is running successfully!"
    );
});

// =====================================
// USER REGISTRATION
// =====================================

app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "user"
        });

        return res.status(201).json({
            message: "Registration successful",
            user: {
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        return handleError(error, res);
    }
});

// =====================================
// USER LOGIN
// =====================================

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        return res.status(200).json({
            message: "Login successful",
            user: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return handleError(error, res);
    }
});

// =====================================
// GET ALL RESOURCES
// =====================================

app.get("/api/resources", async (req, res) => {
    try {
        const filter = {};

        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.search) {
            filter.title = {
                $regex: req.query.search.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                ),
                $options: "i"
            };
        }

        const resources = await Resource.find(filter)
            .sort({ dateAdded: -1 });

        res.status(200).json(resources);

    } catch (error) {
        handleError(error, res);
    }
});

// =====================================
// GET RESOURCE BY ID
// =====================================

app.get("/api/resources/:id", async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.status(200).json(resource);

    } catch (error) {
        handleError(error, res);
    }
});

// =====================================
// ADD RESOURCE
// =====================================

app.post("/api/resources", async (req, res) => {
    try {
        const resource = await Resource.create(req.body);

        res.status(201).json({
            message: "Resource added successfully",
            resource
        });

    } catch (error) {
        handleError(error, res);
    }
});

// =====================================
// UPDATE RESOURCE
// =====================================

async function updateResource(req, res) {
    try {
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.status(200).json({
            message: "Resource updated successfully",
            resource
        });

    } catch (error) {
        handleError(error, res);
    }
}

app.put("/api/resources/:id", updateResource);
app.patch("/api/resources/:id", updateResource);

// =====================================
// DELETE RESOURCE
// =====================================

app.delete("/api/resources/:id", async (req, res) => {
    try {
        const resource = await Resource.findByIdAndDelete(
            req.params.id
        );

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.status(200).json({
            message: "Resource deleted successfully"
        });

    } catch (error) {
        handleError(error, res);
    }
});

// =====================================
// SAMPLE RESOURCES
// =====================================

const sampleResources = [
    {
        title: "Protection of Women from Domestic Violence Act, 2005",
        category: "Rights",
        description: "Law protecting women from domestic violence and allowing them to seek legal protection.",
        websiteLink: "https://wcd.gov.in"
    },
    {
        title: "POSH Act, 2013",
        category: "Rights",
        description: "Law requiring workplaces to establish committees to address sexual harassment complaints.",
        websiteLink: "https://wcd.gov.in"
    },
    {
        title: "Beti Bachao Beti Padhao",
        category: "Scheme",
        description: "Government campaign promoting the protection and education of girl children.",
        websiteLink: "https://wcd.gov.in"
    },
    {
        title: "Pradhan Mantri Matru Vandana Yojana",
        category: "Scheme",
        description: "Maternity benefit scheme providing financial support to eligible pregnant women.",
        websiteLink: "https://wcd.gov.in"
    },
    {
        title: "Women Helpline 181",
        category: "Helpline",
        description: "Helpline providing assistance and support to women in need.",
        contactNumber: "181"
    },
    {
        title: "Emergency Response Support System",
        category: "Helpline",
        description: "Emergency assistance number for police, fire and ambulance services.",
        contactNumber: "112"
    },
    {
        title: "National Commission for Women",
        category: "Organization",
        description: "Organization working to protect women's rights and address complaints.",
        websiteLink: "https://ncw.nic.in"
    },
    {
        title: "One Stop Centre Sakhi",
        category: "Organization",
        description: "Centres providing medical, legal and counselling support to women.",
        contactNumber: "181",
        websiteLink: "https://wcd.gov.in"
    }
];

// =====================================
// DATABASE SEEDING
// =====================================

async function seedIfEmpty() {
    const admin = await User.findOne({
        email: "admin@portal.com"
    });

    if (!admin) {
        const hashedPassword = await bcrypt.hash(
            "admin123",
            10
        );

        await User.create({
            name: "Admin",
            email: "admin@portal.com",
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created");
    }

    const count = await Resource.countDocuments();

    if (count === 0) {
        await Resource.insertMany(sampleResources);
        console.log("Sample resources added");
    }
}

// =====================================
// START SERVER
// =====================================

async function startServer() {
    try {
        await mongoose.connect(
            process.env.MONGO_URI ||
            "mongodb://localhost:27017/women-support-awareness-portal"
        );
        console.log("MongoDB connected successfully!");

        await seedIfEmpty();

        app.listen(PORT, () => {
            console.log("================================");
            console.log("Women Support Awareness Portal");
            console.log("Backend running successfully");
            console.log(`http://localhost:${PORT}`);
            console.log("================================");
        });

    } catch (error) {
        console.error("Server startup error:", error);
        process.exit(1);
    }
}

startServer();
