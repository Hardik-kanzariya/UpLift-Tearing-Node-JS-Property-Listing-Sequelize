const { Op } = require("sequelize");

const cron = require("node-cron");
const Property = require("../models/Property"); 
const Review = require("../models/Review"); 

cron.schedule("0 * * * *", async () => {
  try {
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);

    // Get all properties
    const properties = await Property.findAll({ attributes: ["id", "ownerId"] });

    for (const property of properties) {
      // Count owner reviews
      const ownerReviewCount = await Review.count({
        where: {
          propertyId: property.id,
          isOwner: true,
          createdAt: { [Op.gte]: twelveHoursAgo },
        },
      });

      // Count user reviews
      const userReviewCount = await Review.count({
        where: {
          propertyId: property.id,
          isOwner: false,
          createdAt: { [Op.gte]: twelveHoursAgo },
        },
      });

      // Update property review counts
      await Property.update(
        { ownerReviewCount, userReviewCount },
        { where: { id: property.id } }
      );

      console.log(
        `Property ${property.id} - Owner Reviews: ${ownerReviewCount}, User Reviews: ${userReviewCount}`
      );
    }

    console.log("Cron Job: Property review counts updated ✅");
  } catch (err) {
    console.error("Cron Job Error:", err);
  }
});

