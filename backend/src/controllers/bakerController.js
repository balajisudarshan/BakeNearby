const { eq, and, ne } = require('drizzle-orm');
const { bakers } = require('../db/schema');
const { db } = require('../db');

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function isValidNum(num) {
    return /^\d{11,15}$/.test(num);
}

const profile = async (req, res) => {
    try {
        const userId = req.user.userId || req.user.id;
        const baker = await db.query.bakers.findFirst({
            where: eq(bakers.userId, userId)
        });

        if (!baker) {
            return res.status(404).json({ error: 'Storefront profile not created yet.' });
        }

        return res.json({ baker });
    } catch (error) {
        console.error('Get baker profile error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const {
            displayName,
            slug: requestedSlug,
            bio,
            city,
            whatsappNumber,
            pickupNotes,
            deliveryNotes,
            logoUrl,
            coverUrl,
            isPublished,
        } = req.body;

        if (!displayName || !whatsappNumber) {
            return res.status(400).json({
                error: 'Display name and WhatsApp number are required.',
            });
        }

        const cleanWhatsapp = whatsappNumber.replace(/[\s+()-]/g, '');
        if (!isValidNum(cleanWhatsapp)) {
            return res.status(400).json({
                error: 'Invalid WhatsApp number. Include country code + 10 to 13 digits (e.g., 919876543210).',
            });
        }

        const generatedSlug = slugify(requestedSlug || displayName);
        if (!generatedSlug) {
            return res.status(400).json({ error: 'Valid display name or slug is required.' });
        }

        const userId = req.user.userId || req.user.id;
        const existingProfile = await db.query.bakers.findFirst({
            where: eq(bakers.userId, userId)
        });

        const slugTaken = await db.query.bakers.findFirst({
            where: existingProfile
                ? and(eq(bakers.slug, generatedSlug), ne(bakers.id, existingProfile.id))
                : eq(bakers.slug, generatedSlug),
        });

        if (slugTaken) {
            return res.status(409).json({
                error: 'That storefront URL slug is already taken. Try another one.',
            });
        }

        if (existingProfile) {
            const [updated] = await db
                .update(bakers)
                .set({
                    displayName: displayName.trim(),
                    slug: generatedSlug,
                    bio: bio?.trim() || null,
                    city: city?.trim() || null,
                    whatsappNumber: cleanWhatsapp,
                    pickupNotes: pickupNotes?.trim() || null,
                    deliveryNotes: deliveryNotes?.trim() || null,
                    logoUrl: logoUrl || existingProfile.logoUrl,
                    coverUrl: coverUrl || existingProfile.coverUrl,
                    isPublished: typeof isPublished === 'boolean' ? isPublished : existingProfile.isPublished,
                })
                .where(eq(bakers.id, existingProfile.id))
                .returning();

            return res.json({ baker: updated });
        }

        const [created] = await db
            .insert(bakers)
            .values({
                userId,
                displayName: displayName.trim(),
                slug: generatedSlug,
                bio: bio?.trim() || null,
                city: city?.trim() || null,
                whatsappNumber: cleanWhatsapp,
                pickupNotes: pickupNotes?.trim() || null,
                deliveryNotes: deliveryNotes?.trim() || null,
                logoUrl: logoUrl || null,
                coverUrl: coverUrl || null,
                isPublished: Boolean(isPublished),
            })
            .returning();

        return res.status(201).json({ baker: created });

    } catch (error) {
        console.error('Save baker profile error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const getBaker = async (req, res) => {
    try {
        const baker = await db.query.bakers.findFirst({
            where: and(
                eq(bakers.slug, req.params.slug.toLowerCase()),
                eq(bakers.isPublished, true)
            ),
        });

        if (!baker) {
            return res.status(404).json({ error: 'Storefront not found or currently paused.' });
        }

        return res.json({ baker });
    } catch (error) {
        console.error('Public baker fetch error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { profile, updateProfile, getBaker };
