const express = require("express");
const router = express.Router();
const {
    generateCopy,
    generateSocial,
    generateHashtags,
} = require("../controllers/generate.controller");

router.post("/copy", generateCopy);
router.post("/social", generateSocial);
router.post("/hashtags", generateHashtags);

module.exports = router;