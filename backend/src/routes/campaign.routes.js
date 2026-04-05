const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const {
    getCampaigns,
    getCampaignById,
    createCampaign,
    updateCampaign,
    softDeleteCampaign,
} = require("../controllers/campaign.controller");

router.use(auth);

router.get("/", getCampaigns);
router.get("/:id", getCampaignById);
router.post("/", createCampaign);
router.put("/:id", updateCampaign);
router.delete("/:id", softDeleteCampaign);

module.exports = router;